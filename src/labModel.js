import { chapters } from './advanced.js'
export const syllabus = Object.fromEntries(
  chapters.flatMap((c) => c.lessons.map((l) => [l.id, l])),
)
export const trackFor = (id) => (id <= 20 ? 0 : id <= 36 ? 1 : 2)
export const table = (title, fields, rows) => ({
  title,
  columns: fields.split('|'),
  rows,
})
export function lab(groups, steps, model) {
  return {
    groups: groups.map((g) => g.split('|')),
    steps: steps.map(([goal, target, hint]) => ({ goal, target, hint })),
    model,
  }
}
export function start(lab) {
  return { step: 0, values: lab.groups.map(() => 0) }
}
export function matches(lab, state) {
  const goal = lab.steps[state.step]
  return Boolean(
    goal && goal.target.every((v, i) => v === null || state.values[i] === v),
  )
}
export function advanceLab(lab, state) {
  return matches(lab, state) ? { ...state, step: state.step + 1 } : state
}
export function query(groups, steps, sources, sql) {
  return { ...lab(groups, steps), sources, sql }
}
