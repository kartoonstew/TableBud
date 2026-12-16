import test from 'node:test'
import assert from 'node:assert/strict'
import init from 'sql.js'
import { readFileSync } from 'node:fs'
import {
  labKeys,
  labs,
  nextLab,
  recommendLab,
  countLabs,
  milestones,
  validLabs,
} from './labs.js'
import { advanceLab, start, syllabus } from './labModel.js'
import { traceResult } from './queries.js'
import { readProgress, exportProgress, mergeProgress } from './progress.js'
const SQL = await init()
const db = new SQL.Database()
db.run(readFileSync(new URL('../research/shop.sql', import.meta.url), 'utf8'))
function read(sql, title) {
  const st = db.prepare(sql)
  try {
    const rows = []
    while (st.step()) rows.push(st.get())
    return { title, columns: st.getColumnNames(), rows }
  } finally {
    st.free()
  }
}
const complete = {}
for (const id of labKeys) {
  const lab = labs[id]
  test(id + ' · ' + (syllabus[id] || lab).title, () => {
    const sets = lab.groups.reduce(
      (acc, g) => acc.flatMap((a) => g.slice(1).map((_, i) => [...a, i])),
      [[]],
    )
    for (const values of sets) {
      const tables = lab.sql ? [read(lab.sql(values))] : lab.model(values)
      assert.ok(tables.length > 0)
      for (const { columns, rows } of tables)
        for (const r of rows) {
          assert.equal(r.length, columns.length)
          assert.ok(r.every((v) => v !== undefined))
        }
      if (lab.sql) {
        const sources = lab.sources.map((name) =>
          read(
            'SELECT * FROM ' +
              name +
              (name === 'plants' ? ' ORDER BY plant_id' : ''),
            name,
          ),
        )
        for (const i of tables[0].rows.keys()) {
          const linked = traceResult(id, values, tables[0], i, sources)
          assert.ok(linked.some((t) => t.rows.length))
        }
      }
    }
    let state = start(lab)
    for (const [step, { target, goal, hint }] of lab.steps.entries()) {
      assert.ok(goal && hint)
      assert.equal(advanceLab(lab, state), state)
      const values = target.map((v, i) => v ?? state.values[i])
      assert.ok(validLabs({ [id]: { step, values } }))
      state = advanceLab(lab, { step, values })
      assert.equal(state.step, step + 1)
    }
    complete[id] = { ...state, done: true }
  })
}
test('guided route visits every advanced lesson and its four repairs', () => {
  const visited = []
  for (let n = 13; n; n = nextLab(n)) visited.push(String(n))
  assert.equal(visited.length, 36)
  assert.deepEqual(
    visited.filter((n) => !n.startsWith('fix')),
    Object.keys(syllabus),
  )
  assert.equal(milestones.length, 7)
  assert.equal(recommendLab(complete), null)
  assert.equal(countLabs(complete), 32)
})
test('every lesson and repair survives backup alongside pre-upgrade progress', () => {
  const base = { index: 2, history: {}, checks: [], completed: [2] }
  const all = readProgress(exportProgress({ ...base, labs: complete }))
  assert.deepEqual(all.labs, complete)
  const prior = readProgress(exportProgress(base))
  assert.deepEqual(mergeProgress(all, prior).labs, complete)
  for (const bad of [
    { 45: { step: 0, values: [] } },
    { 13: { step: 2, values: [0, 0] } },
    { 16: { values: [null, 44], step: 0 } },
  ])
    assert.throws(() => readProgress(exportProgress({ ...base, labs: bad })))
})
test('query results survive duplicate Fern names, empty shelves and repeated amounts', () => {
  const q = (id, values) => read(labs[id].sql(values)).rows
  assert.deepEqual(q(13, [0, 1]), [
    ['Cactus'],
    ['Daisy'],
    ['Fern'],
    ['Monstera'],
  ])
  assert.deepEqual(
    q(14, [1, 1, 1]).map((r) => r[0]),
    [11, 13, 15],
  )
  assert.deepEqual(q(15, [1, 1]), [
    [11, 5],
    [14, 2],
    [15, null],
  ])
  assert.deepEqual(q(16, [1, 1]), [
    [12, 8, 'Sunny'],
    [13, 8, 'Sunny'],
  ])
  assert.deepEqual(
    q(17, [2]).filter((r) => r[1] === null),
    [
      ['Shade', null],
      ['North', null],
    ],
  )
  assert.deepEqual(q(18, [1, 1]), [['Sunny', 2]])
  assert.deepEqual(q(19, [3]), [[2, 3, 20]])
  assert.deepEqual(q(20, [0, 0]), [])
  assert.deepEqual(q(20, [2, 0]), [['North']])
  assert.deepEqual(q('fix20', [1, 1, 1, 1]), [
    ['Bright', 1],
    ['Shade', 1],
    ['Sunny', 2],
    ['North', 0],
  ])
})
test('transaction, booking and foreign key models show actual consequences', () => {
  assert.deepEqual(labs[39].model([0, 0])[1].rows, [[0, 2]])
  assert.deepEqual(labs[39].model([1, 0])[1].rows, [[0, 1]])
  assert.deepEqual(
    labs[36].model([2, 1, 1])[0].rows.map((r) => r[3]),
    ['Blocked', 'Allowed', 'Allowed', 'Allowed', 'Blocked'],
  )
  assert.deepEqual(labs.fix9.model([1, 1, 1])[1].rows, [
    [41, 7, 'Jo Lee'],
    [42, 7, 'Jo Lee'],
  ])
})
