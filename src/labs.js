import { workshops, freshWorkshop } from './fieldwork.js'
import { queries } from './queries.js'
import { design } from './designLabs.js'
import { engineering } from './engineering.js'
import { repairs } from './repairs.js'
import { start } from './labModel.js'
export const labs = { ...queries, ...design, ...engineering, ...repairs }
export const labKeys = Object.keys(labs)
export const milestones = labKeys
  .filter((k) => k.startsWith('fix'))
  .sort((a, b) => Number(a.slice(3)) - Number(b.slice(3)))
export const totalLessons = 44
export const countLabs = (history = {}, fix = false) =>
  labKeys.filter((k) => k.startsWith('fix') === fix && history[k]?.done).length
export const nextLab = (id) => {
  const n = Number(String(id).replace('fix', ''))
  return labs['fix' + id] ? 'fix' + id : n < 44 ? n + 1 : null
}
export const optionalLab = (id) => [34, 35, 40, 41, 42, 43].includes(Number(id))
export function nextCore(id) {
  let next = nextLab(id)
  while (optionalLab(next)) next = nextLab(next)
  return next
}
export function recommendLab(progress) {
  let id = 13
  while (id && progress[id]?.done) id = nextCore(id)
  return id
}
export function validLabs(history) {
  return (
    history !== null &&
    typeof history === 'object' &&
    !Array.isArray(history) &&
    Object.entries(history).every(([key, s]) => {
      const bridge = Object.hasOwn(workshops, key)
      const lab = bridge
        ? { steps: { length: workshops[key].steps }, groups: [] }
        : labs[key]
      return (
        (bridge || labKeys.includes(key)) &&
        s &&
        typeof s === 'object' &&
        Object.keys(s).every((k) =>
          ['step', 'values', 'done', 'practice', 'earned'].includes(k),
        ) &&
        Number.isInteger(s.step) &&
        s.step >= 0 &&
        s.step <= lab.steps.length &&
        (s.done === undefined || typeof s.done === 'boolean') &&
        (s.practice === undefined ||
          (!bridge && typeof s.practice === 'boolean')) &&
        (s.earned === undefined ||
          (!bridge &&
            typeof s.earned === 'boolean' &&
            (!s.earned || s.done))) &&
        (s.step < lab.steps.length || s.done || s.practice) &&
        Array.isArray(s.values) &&
        s.values.length === lab.groups.length &&
        s.values.every(
          (v, i) =>
            Number.isInteger(v) && v >= 0 && v < lab.groups[i].length - 1,
        )
      )
    })
  )
}
export function mergeLabs(a = {}, b = {}) {
  const merged = { ...a }
  for (const [id, state] of Object.entries(b)) {
    const prior = a[id] || (labs[id] ? start(labs[id]) : freshWorkshop())
    // Prefer a verified independent pass to a longer replay of a guided example.
    const rank = (s) => (s.earned ? Infinity : s.step)
    merged[id] = {
      ...(rank(prior) > rank(state) ? prior : state),
      done: !!(prior.done || state.done),
    }
  }
  return merged
}
