import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import init from 'sql.js'
import {
  sqlExercises,
  readQuery,
  evaluateReport,
  testSchema,
  workshops,
} from './fieldwork.js'
import { exportProgress, readProgress, mergeProgress } from './progress.js'
import {
  validLabs,
  countLabs,
  nextCore,
  recommendLab,
  labs,
  mergeLabs,
} from './labs.js'
import { buildTasks } from './buildTasks.js'
const SQL = await init()
const db = new SQL.Database()
db.run(readFileSync(new URL('../research/shop.sql', import.meta.url), 'utf8'))
for (const [id, [, , answer]] of Object.entries(sqlExercises)) {
  test(id + ' · checks a second delivery without mutating the original', () => {
    assert.equal(evaluateReport(db, id, answer).ok, true)
    assert.equal(db.exec('SELECT COUNT(*) FROM plants')[0].values[0][0], 5)
    assert.ok(!evaluateReport(db, id, 'SELECT * FROM plants').ok)
  })
}
test('accept equivalent SQL and reject lucky matches', () => {
  assert.ok(
    evaluateReport(
      db,
      'firstSql',
      'select name from plants where 8 = shelf_id;',
    ).ok,
  )
  assert.equal(
    evaluateReport(
      db,
      'firstSql',
      'SELECT name FROM plants WHERE plant_id IN (12,13)',
    ).ok,
    false,
  )
  for (const text of [
    'SELECT ___',
    'SELECT 1; DELETE FROM plants',
    'DELETE FROM shelves',
    'SELECT * FROM sqlite_master',
    'SELECT randomblob(10000)',
  ])
    assert.throws(() => readQuery(text))
})
test('trial inserts reject missing data, keep zero and run independently', () => {
  assert.ok(testSchema(db, [1, 2, 4]).ok)
  assert.equal(testSchema(db, [1, 2, 3]).trials[3].accepted, true)
  assert.ok(!testSchema(db, [0, 2, 4]).ok)
})
test('track guided completion, independent work and workshops separately in old backups', () => {
  const pending = { step: 2, values: [1, 1], practice: true }
  const all = {
    completed: [],
    index: 0,
    checks: [],
    history: {},
    labs: { 13: pending },
  }
  for (const [key, w] of Object.entries(workshops))
    all.labs[key] = { step: w.steps, values: [], done: true }
  assert.deepEqual(readProgress(exportProgress(all)), all)
  assert.equal(countLabs(all.labs), 0)
  const verified = {
    ...all,
    labs: { 13: { ...pending, practice: false, done: true, earned: true } },
  }
  assert.equal(mergeProgress(verified, all).labs[13].earned, true)
  assert.ok(!validLabs({ rules: { step: 4, values: [], done: true } }))
})

test('the main path skips optional clusters without skipping a repair', () => {
  assert.equal(nextCore(33), 36)
  assert.equal(nextCore(39), 44)
  assert.equal(nextCore(44), 'fix44')
  const history = Object.fromEntries(
    Object.keys(labs)
      .filter((id) => Number(id.replace('fix', '')) <= 33)
      .map((id) => [id, { done: true }]),
  )
  assert.equal(recommendLab(history), 36)
})
test('a longer guided history cannot replace earned progress during an import', () => {
  const earned = { values: [0, 0], done: true, step: 0, earned: true }
  const legacy = { values: [1, 1], done: true, step: 2 }
  for (const [a, b] of [
    [earned, legacy],
    [legacy, earned],
  ])
    assert.deepEqual(mergeLabs({ 13: a }, { 13: b })[13], earned)
})
test('show the new delivery difference for a query fitted to the original data', () => {
  const run = evaluateReport(
    db,
    'firstSql',
    'SELECT name FROM plants WHERE plant_id IN (12,13)',
  )
  assert.ok(run.retry.rows.length < run.goal.rows.length)
  assert.equal(db.exec('SELECT COUNT(*) FROM plants')[0].values[0][0], 5)
})

test('all guided examples have exactly one independent challenge and keep stable IDs', () => {
  for (const [id, lab] of Object.entries(labs)) {
    assert.equal(Boolean(sqlExercises[id]), Boolean(lab.sql), id)
    assert.equal(Boolean(buildTasks[id]), !lab.sql, id)
  }
  assert.deepEqual(
    [
      ...Object.keys(buildTasks),
      ...Object.keys(sqlExercises).filter((k) => k !== 'firstSql'),
    ].sort(),
    Object.keys(labs).sort(),
  )
})
