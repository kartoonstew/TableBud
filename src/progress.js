import { validLabs, mergeLabs } from './labs.js'
import { lessons } from './course.js'
import { stages } from './guidance.js'
import { displayPlants, initial, advance } from './model.js'

const format = 'tablebud-progress-v1'
export const backupLimit = 65536
export function exportProgress({ completed, history, checks, index, labs }) {
  const saved = Object.fromEntries(
    Object.entries(history).map(([id, { step, added, selected, pairs }]) => [
      id,
      { step, added, selected, pairs },
    ]),
  )
  return JSON.stringify(
    { format, index, completed, checks, history: saved, labs },
    null,
    2,
  )
}

function requireValid(ok) {
  if (!ok) throw new Error('Invalid Tablebud progress file')
}
function idIn(id, max) {
  return Number.isInteger(id) && id >= 0 && id < max
}
function checkList(values, allowed) {
  requireValid(
    Array.isArray(values) &&
      values.every(allowed) &&
      new Set(values).size === values.length,
  )
}

// Only accept exercise data. Recreate the feedback from this version of the course.
export function readProgress(text) {
  requireValid(text.length <= backupLimit)
  const {
    format: version,
    labs,
    index,
    completed,
    checks,
    history,
  } = JSON.parse(text)
  if (labs !== undefined) requireValid(validLabs(labs))
  const validLesson = (id) => idIn(id, lessons.length)
  requireValid(version === format && validLesson(index))
  checkList(completed, validLesson)
  checkList(checks, (id) => idIn(id, stages.length))
  requireValid(
    history && typeof history === 'object' && !Array.isArray(history),
  )
  const clean = {}
  for (const [key, { step, added, selected, pairs }] of Object.entries(
    history,
  )) {
    const id = Number(key)
    requireValid(validLesson(id) && String(id) === key)
    const steps = lessons[id].steps
    requireValid(
      idIn(step, steps.length + 1) &&
        (step < steps.length || completed.includes(id)),
    )
    checkList(added, (v) => id === 0 && displayPlants.some(([p]) => p === v))
    if (id === 0)
      requireValid(step === Number(added.length === displayPlants.length))
    requireValid(Array.isArray(pairs) && pairs.length === (id === 9 ? step : 0))
    if (id === 9) {
      let replay = initial()
      for (const pair of pairs) {
        requireValid(
          Array.isArray(pair) &&
            pair.length === 2 &&
            pair.every(Number.isInteger),
        )
        pair.forEach((value, side) => {
          replay = advance(9, replay, { side, id: value })
        })
      }
      requireValid(replay.step === step)
      requireValid(
        Array.isArray(selected) &&
          selected.length <= 2 &&
          (selected.length === 0 ||
            (selected.length === 1
              ? [12, 13].includes(selected[0])
              : selected[0] === null && [3, 7].includes(selected[1]))),
      )
    } else checkList(selected, (v) => id === 6 && [11, 12, 13, 14].includes(v))
    clean[id] = {
      ...initial(),
      step,
      added,
      selected,
      pairs,
      message: step ? steps[step - 1][1] : '',
    }
  }
  return {
    completed,
    checks,
    history: clean,
    index,
    ...(labs ? { labs } : {}),
  }
}

export function mergeProgress(local, incoming) {
  const history = { ...local.history }
  const union = (a, b) => [...new Set([...a, ...b])]
  for (const [id, state] of Object.entries(incoming.history)) {
    const current = history[id]
    if (
      !current ||
      state.step > current.step ||
      (state.step === current.step &&
        state.added.length + state.selected.length >
          current.added.length + current.selected.length)
    )
      history[id] = state
  }
  return {
    index: incoming.index,
    ...(local.labs || incoming.labs
      ? { labs: mergeLabs(local.labs, incoming.labs) }
      : {}),
    history,
    completed: union(local.completed, incoming.completed),
    checks: union(local.checks, incoming.checks),
  }
}
