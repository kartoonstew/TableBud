import test from 'node:test'
import assert from 'node:assert/strict'
import { initial, advance } from './model.js'
import { readProgress, exportProgress, mergeProgress } from './progress.js'

const base = { completed: [], checks: [], index: 0, history: {} }
const roundTrip = (progress) => readProgress(exportProgress(progress))
test('progress files carry partial work, including selecting a tag first', () => {
  const progress = {
    ...base,
    checks: [1],
    index: 9,
    history: {
      0: advance(0, initial(), 12),
      5: advance(5, initial(), 2),
      6: advance(6, initial(), 13),
      9: advance(9, initial(), { side: 1, id: 3 }),
    },
  }
  const copy = roundTrip(progress)
  assert.deepEqual(copy, JSON.parse(JSON.stringify(progress)))
  const next = advance(9, copy.history[9], { side: 0, id: 12 })
  assert.deepEqual(
    roundTrip({ ...base, history: { 9: next } }).history[9].pairs,
    [[12, 3]],
  )
})
test('merging an older file preserves completions, checks and later steps', () => {
  const incoming = roundTrip({
    ...base,
    index: 5,
    checks: [1],
    completed: [2],
    history: { 5: advance(5, initial(), 2) },
  })
  const advanced = advance(5, incoming.history[5], 8)
  const local = {
    ...base,
    checks: [2],
    completed: [2, 3],
    history: { 5: advanced },
  }
  const merged = mergeProgress(local, incoming)
  assert.deepEqual(merged, {
    index: 5,
    checks: [2, 1],
    completed: [2, 3],
    history: { 5: advanced },
  })
  assert.deepEqual(mergeProgress(merged, incoming), merged)
  assert.deepEqual(mergeProgress(base, incoming), incoming)
})
test('unsupported files, illegal steps, and unknown IDs are rejected', () => {
  const save = JSON.parse(exportProgress(base))
  for (const invalid of [
    { format: 'other' },
    { index: 900 },
    { checks: [4] },
    { completed: [0, 0] },
    { history: { 5: { ...initial(), step: 25 } } },
    { history: { 0: { ...initial(), added: [300] } } },
    { history: { 9: { ...initial(), pairs: [[11, 7]], step: 1 } } },
    { history: { 6: { ...initial(), selected: [{}] } } },
  ]) {
    assert.throws(() => readProgress(JSON.stringify({ ...save, ...invalid })))
  }
  assert.throws(() => readProgress('broken'))
  assert.throws(() => readProgress(' '.repeat(66000)))
})
