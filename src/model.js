import { lessons } from './course.js'

export const plants = [
  [11, 'Fern', 'Low', 3, 5],
  [12, 'Cactus', 'Full sun', 21, 8],
  [13, 'Daisy', 'Full sun', 4, 8],
  [14, 'Monstera', 'Indirect', 7, 2],
  [15, 'Fern', 'Low', 3, 5],
]
export const tags = [
  [3, 'Sun'],
  [7, 'Bloom'],
]
export const shelves = [
  [2, 'Bright'],
  [5, 'Shade'],
  [8, 'Sunny'],
]
export const displayPlants = [plants[3], plants[1], plants[2]]
export const symbols = [
  'Zero or one',
  'Exactly one',
  'Zero or many',
  'One or many',
]
export function initial() {
  return {
    step: 0,
    added: [],
    selected: [],
    pairs: [],
    message: '',
    error: false,
  }
}
// The original lesson started at the row match and ended with the shop.
export function restoreProgress(save) {
  const prior = save.history?.[5]
  if (save.fkVersion || !prior?.step) return save
  return {
    ...save,
    history: { ...save.history, 5: { ...prior, step: prior.step + 1 } },
  }
}

const answers = [
  null,
  [12, 2, '12-2'],
  ['Integer', 'Text'],
  ['NULL'],
  [0, '16'],
  [2, 8, '2'],
  null,
  [2, 1],
  [0, 3],
  [
    [12, 3],
    [13, 3],
    [12, 7],
  ],
  [12, 13],
  [3, 8, 'example', 'split'],
]
const errors = [
  [],
  [
    'Find the row with the cactus picture.',
    'Look for the column with intervals in days.',
    'Check both the plant and the column.',
  ],
  [
    'Choose a whole number type for arithmetic.',
    'A plant name is a string of letters.',
  ],
  [
    'Zero would say we know the interval. An empty string doesn’t fit an integer column.',
  ],
  [
    'The ferns share both a name and a watering interval. Choose the unique tag.',
    'An existing ID would identify two plants. A primary key also cannot be NULL.',
  ],
  [
    'Look for a column that holds the ID of a shelf. A name describes the plant itself.',
    'Look for ID 8 in Shelves.',
    'Check the ID next to Bright. The foreign key must match it.',
  ],
  ['Select every row with shelf_id 8 and no other rows.'],
  [
    'Look at the circle and fork near Plants. The circle allows zero.',
    'Read both bars beside Shelves. Each means one.',
  ],
  [
    'We need a minimum of zero and a maximum of one.',
    'We need a minimum of one and a maximum of many.',
  ],
  [],
  [
    'Start with the shelf label in the Cactus row.',
    'Look for the other plant on shelf 8 that still says Sunny.',
  ],
  [
    'The label describes the shelf. Keep shelf_id in Plants to preserve the link.',
    'Find Sunny in Shelves.',
    '',
    'In this design, deleting the last book also deletes the branch address. Give the branch a row of its own.',
  ],
]
// Use the same target as the answer check, including after a reload or a tag-first pick.
export function taskPrompt(index, state) {
  const { step, selected, added } = state
  const prompt = lessons[index].steps[step]?.[0]
  if (!prompt) return ''
  if (index === 0 && added.length) {
    const remaining = displayPlants
      .filter(([id]) => !added.includes(id))
      .map(([, name]) => name)
    return 'Select ' + remaining.join(' and ') + ' to finish adding the plants.'
  }
  if (index === 6 && selected.length)
    return (
      selected.length +
      ' selected. Choose all plants on Sunny, then press Check selection. Tap again to deselect.'
    )
  if (index !== 9 || !selected.length) return prompt
  const [plant, tag] = answers[9][step]
  const name = plants.find(([id]) => id === plant)[1]
  const label = tags.find(([id]) => id === tag)[1]
  if (selected[0] === plant)
    return (
      name + ' is selected. Now select ' + label + ' in Tags to add the row.'
    )
  if (selected[1] === tag)
    return (
      label + ' is selected. Now select ' + name + ' in Plants to add the row.'
    )
  if (selected[0])
    return (
      'Change your plant selection to ' +
      name +
      ' in Plants. Then select ' +
      label +
      ' in Tags.'
    )
  return (
    'Change your tag selection to ' +
    label +
    ' in Tags. Then select ' +
    name +
    ' in Plants.'
  )
}
export function advance(index, state, value) {
  const { step, selected } = state
  if (step >= lessons[index].steps.length) return state
  const reset = { ...state, error: false, message: '' }
  const wrong = (message) => ({ ...reset, error: true, message })
  let next = reset
  if (index === 0) {
    if (
      !displayPlants.some((p) => p[0] === value) ||
      state.added.includes(value)
    )
      return state
    next = { ...reset, added: [...state.added, value] }
    if (next.added.length < 3) return next
  } else if (index === 6) {
    if (value !== 'check')
      return {
        ...reset,
        selected: selected.includes(value)
          ? selected.filter((id) => id !== value)
          : [...selected, value],
      }
    if (
      selected.length !== 2 ||
      !selected.includes(12) ||
      !selected.includes(13)
    )
      return wrong(errors[index][0])
  } else if (index === 9) {
    const pair = [...selected]
    pair[value.side] = value.id
    if (!pair[0] || !pair[1]) return { ...reset, selected: pair }
    const target = answers[index][step]
    if (pair.join() !== target.join()) {
      const duplicate = state.pairs.some((p) => p.join() === pair.join())
      const keep = []
      pair.forEach((v, i) => {
        if (v === target[i]) keep[i] = v
      })
      const attempt = '(' + pair.join(', ') + ')'
      const plantName = plants.find(([id]) => id === pair[0])?.[1]
      const tagName = tags.find(([id]) => id === pair[1])?.[1]
      return {
        ...wrong(
          duplicate
            ? 'Plant_tags already contains ' +
                attempt +
                '. A primary key pair can appear only once.'
            : attempt +
                ' would give ' +
                plantName +
                ' the ' +
                tagName +
                ' tag. That link is possible, but this step asks for a different pair.',
        ),
        selected: keep,
      }
    }
    next = { ...reset, selected: [], pairs: [...state.pairs, pair] }
  } else if (value !== answers[index][step]) {
    if (index === 4 && step === 1 && value === 'NULL')
      return wrong('A primary key must have a value. Choose a new ID.')
    if (index === 5 && step === 0 && value === 0)
      return wrong(
        'plant_id is the primary key. It answers “Which plant?” Find the column that answers “Which shelf?”',
      )
    if (index === 5 && step === 2 && value === '9')
      return wrong(
        'There’s no shelf 9. The foreign key prevents this broken link.',
      )
    return wrong(errors[index][step])
  }
  return { ...next, step: step + 1, message: lessons[index].steps[step][1] }
}
