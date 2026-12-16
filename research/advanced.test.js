import test from 'node:test'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import assert from 'node:assert/strict'
import { reports } from './reports.js'
import { tracks, chapters } from '../src/advanced.js'

test('plans cover 13–44 once each and include valid source links', () => {
  const lessons = tracks.flatMap((t) =>
    t.chapters.flatMap((id) => chapters[id].lessons),
  )
  assert.deepEqual(
    lessons.map((l) => l.id),
    Array.from({ length: 32 }, (_, i) => i + 13),
  )
  for (const l of lessons) {
    for (const field of [
      'title',
      'goal',
      'predict',
      'activity',
      'result',
      'transfer',
    ])
      assert.ok(l[field]?.trim())
    assert.ok(l.refs.length)
    for (const ref of l.refs) assert.equal(new URL(ref.url).protocol, 'https:')
  }
})

test('query activities produce the illustrated rows in SQLite', () => {
  const db = new DatabaseSync(':memory:')
  try {
    db.exec('PRAGMA foreign_keys=ON')
    db.exec(readFileSync(new URL('./shop.sql', import.meta.url), 'utf8'))
    assert.throws(
      () => db.exec("INSERT INTO plants VALUES (16,'Fern',9,600)"),
      /FOREIGN KEY/,
    )
    for (const [lesson, sql, rows] of reports) {
      const stmt = db.prepare(sql)
      stmt.setReturnArrays(true)
      assert.deepEqual(stmt.all(), rows, 'Lesson ' + lesson + ' · ' + sql)
    }
  } finally {
    db.close()
  }
})
