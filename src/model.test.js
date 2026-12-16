import { test } from 'node:test'
import assert from 'node:assert/strict'
import { advance, initial, restoreProgress, taskPrompt } from './model.js'
import { lessons, future } from './course.js'

const plant = (id) => ({ side: 0, id })
const tag = (id) => ({ side: 1, id })
const paths = [
  [13, 12, 14],
  [12, 2, '12-2'],
  ['Integer', 'Text'],
  ['NULL'],
  [0, '16'],
  [2, 8, '2'],
  [12, 13, 'check'],
  [2, 1],
  [0, 3],
  [plant(12), tag(3), tag(3), plant(13), plant(12), tag(7)],
  [12, 13],
  [3, 8, 'example', 'split'],
]
function run(i, values) {
  return values.reduce(
    (state, answer) => advance(i, JSON.parse(JSON.stringify(state)), answer),
    initial(),
  )
}
lessons.forEach(({ title, steps }, i) =>
  test(title + ' can be completed across reloads', () => {
    const finished = run(i, paths[i])
    assert.equal(finished.step, steps.length)
    assert.equal(finished.error, false)
    assert.equal(advance(i, finished, 'anything'), finished)
  }),
)
test('no phantom rows or duplicate drops', () => {
  assert.deepEqual(run(0, [11, 0, 12, 12, 45]).added, [12])
})
test('invalid data and broken links do not advance', () => {
  for (const [i, values] of [
    [3, ['0']],
    [4, [0, '15']],
    [4, [0, 'NULL']],
    [5, [0]],
    [5, [1]],
    [5, [2, 5]],
    [5, [2, 8, '9']],
    [11, [3, 8, 'example', 'flat']],
  ]) {
    const result = run(i, values)
    assert.equal(result.error, true)
    assert.equal(result.step, values.length - 1)
  }
})
test('the entire set has to match a shelf', () => {
  assert.equal(run(6, [12, 11, 13, 'check']).error, true)
  assert.equal(run(6, [12, 11, 13, 11, 'check']).step, 1)
})
test('reject a duplicate junction pair without losing prior work', () => {
  const result = run(9, [plant(12), tag(3), tag(3), plant(12)])
  assert.equal(result.error, true)
  assert.deepEqual(result.pairs, [[12, 3]])
})
test('the outline includes every lesson', () => {
  assert.equal(paths.length, lessons.length)
  assert.equal(lessons.length + future.flatMap(([, group]) => group).length, 44)
})

test('the new column step preserves completed lessons and ongoing moves', () => {
  for (const [old, step] of [
    [0, 0],
    [1, 2],
    [2, 3],
  ]) {
    const save = {
      history: { 5: { ...initial(), step: old } },
      completed: old === 2 ? [5] : [],
    }
    const updated = restoreProgress(save)
    assert.equal(updated.history[5].step, step)
    assert.deepEqual(updated.completed, save.completed)
    if (old === 1) assert.equal(advance(5, updated.history[5], '2').step, 3)
    const current = { ...updated, fkVersion: 2 }
    assert.deepEqual(restoreProgress(current), current)
  }
})

test('each playable step has an action and a hint specific to that step', () => {
  lessons.forEach((lesson, i) => {
    assert.equal(lesson.hints.length, lesson.steps.length)
    let state = initial()
    for (const value of paths[i]) {
      assert.ok(lesson.hints[state.step].length > 10)
      assert.match(taskPrompt(i, state), /select|choose|press|drag/i)
      state = advance(i, state, value)
    }
    assert.equal(taskPrompt(i, state), '')
  })
})
test('the second link explains the next click, including after a reload or a mistake', () => {
  const first = [plant(12), tag(3)]
  const ask = (...picks) => taskPrompt(9, run(9, [...first, ...picks]))
  assert.match(ask(), /Daisy in Plants, then Sun in Tags/)
  assert.match(ask(plant(13)), /Now select Sun in Tags/)
  assert.match(ask(tag(3)), /Now select Daisy in Plants/)
  assert.match(ask(plant(12)), /Change your plant selection to Daisy/)
  assert.match(ask(plant(12), tag(3)), /Sun is selected. Now select Daisy/)
  assert.match(ask(plant(13), tag(7)), /Daisy is selected. Now select Sun/)
  assert.match(
    ask(plant(12), tag(3), plant(13)),
    /Cactus in Plants, then Bloom/,
  )
})
