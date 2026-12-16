// Keep the lesson indices stable so existing local progress survives the new navigation.
export const stages = [
  {
    name: 'Beginner',
    title: 'Build your first table',
    ids: [0, 1, 2, 3],
    goal: 'Turn plants into rows, choose data types and handle missing values.',
    entry: 'Start here if you’ve never worked with a database.',
    outcome:
      'You can describe one row, locate a value and tell the difference between zero and an unknown value.',
    review: 'Record a missing page count',
  },
  {
    name: 'Intermediate',
    title: 'Connect your tables',
    ids: [4, 5, 6, 7, 8],
    goal: 'Give each plant an ID, link it to a shelf and read crow’s foot diagrams.',
    entry: 'Start here if you can already read a table and explain NULL.',
    outcome:
      'You can follow a foreign key and explain how many rows are allowed at either end of a relationship.',
    review: 'Trace a book to its branch',
  },
  {
    name: 'Advanced',
    title: 'Design a better schema',
    ids: [9, 10, 11],
    goal: 'Model many-to-many links, spot conflicting data and repair the design.',
    entry:
      'Start here if you can trace a foreign key and read both ends of a relationship.',
    outcome:
      'You can spot a duplicated fact, decide where it belongs and explain which data survives a deletion.',
    review: 'Design a reading list',
  },
]
export const stageFor = (id) =>
  stages.findIndex((stage) => stage.ids.includes(id))
export const goals = [
  'Make one row for each pot in the shop.',
  'Find one fact at the intersection of a row and a column.',
  'Choose a type that lets you calculate a watering interval.',
  'Record an unknown value without inventing a number.',
  'Tell two identical ferns apart with permanent IDs.',
  'Find the foreign key column, then change one value.',
  'Trace every plant that points to the same shelf.',
  'Translate a diagram into two sentences.',
  'Change the minimum number allowed at each end.',
  'Give plants several tags without duplicating either one.',
  'Rename a shelf and find the contradiction.',
  'Store one copy of each fact and test the result in a library.',
]
export const bridges = [
  'You’ve made four rows. Now find one fact about a single plant.',
  'You found “21 days”. How should we store it so the shop can add two days?',
  'An integer works for a known interval. What if a plant arrives without instructions?',
  'A care value can be missing, but a plant still needs an identity. How can the shop tell two ferns apart?',
  'An ID tells us which plant we mean. Can another ID tell us where it lives?',
  'You followed one plant to its shelf. Follow the link backward to find all the plants on it.',
  'You found two plants on one shelf. How do we draw a rule that also allows an empty shelf?',
  'You read the symbols. Now change them to allow plants without shelves.',
  'A plant can have at most one shelf here. What changes when each plant can have several tags?',
  'Several links can share an ID. What happens when they also copy a fact that can change?',
  'You had to rename one shelf twice. Move its label so a single edit is enough.',
  'Try the same reasoning on a reading list. Decide which facts need their own rows.',
]

export function firstOpen(stage, completed) {
  return stages[stage]?.ids.find((id) => !completed.includes(id))
}
// Start at any stage. If a lesson was skipped within this stage, fill that
// gap before introducing a new stage. Earlier stages remain optional.
export function nextLesson(index, completed) {
  const current = stageFor(index)
  const pending = stages[current].ids.filter(
    (id) => !completed.includes(id) && id !== index,
  )
  if (pending.length) return pending.find((id) => id > index) ?? pending[0]
  for (let i = current + 1; i < stages.length; i++) {
    const next = firstOpen(i, completed)
    if (next !== undefined) return next
  }
  return null
}
export function recommend(index, completed) {
  return completed.includes(index) ? nextLesson(index, completed) : index
}
