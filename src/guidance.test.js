import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lessons } from './course.js'
import {
  stages,
  stageFor,
  nextLesson,
  recommend,
  goals,
  bridges,
} from './guidance.js'

test('all existing lessons keep their order, a learning goal, and a bridge', () => {
  const ids = stages.flatMap((stage) => stage.ids)
  assert.deepEqual(
    ids,
    lessons.map((_, id) => id),
  )
  for (const id of ids) {
    assert.ok(goals[id])
    assert.ok(bridges[id])
  }
})
for (const [stageNumber, stage] of stages.entries()) {
  test(
    stage.name +
      ' guides forward to the end without backtracking to earlier stages',
    () => {
      let i = stage.ids[0]
      const completed = []
      assert.equal(stageFor(i), stageNumber)
      while (i !== null) {
        assert.equal(recommend(i, completed), i)
        assert.ok(!completed.includes(i))
        completed.push(i)
        const next = nextLesson(i, completed)
        assert.equal(recommend(i, completed), next)
        i = next
      }
      assert.deepEqual(
        completed,
        stages.slice(stageNumber).flatMap((s) => s.ids),
      )
    },
  )
}
test('review a gap within a stage before taking the next stage', () => {
  assert.equal(nextLesson(3, [0, 1, 3]), 2)
  assert.equal(nextLesson(2, [0, 1, 2, 3]), 4)
  assert.equal(nextLesson(8, [4, 5, 6, 7, 8, 9]), 10)
  assert.equal(recommend(11, [9, 10, 11]), null)
})
