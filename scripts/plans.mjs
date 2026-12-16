import { readFileSync, writeFileSync } from 'node:fs'
import { tracks, chapters } from '../src/advanced.js'
const intro = readFileSync('research/approach.md', 'utf8').trim()
const sections = [intro]
for (const track of tracks) {
  sections.push('## ' + track.name, track.entry, track.scenario)
  for (const chapter of track.chapters) {
    const { name, lessons } = chapters[chapter]
    sections.push('### ' + name)
    for (const {
      id,
      title,
      goal,
      predict,
      activity,
      result,
      transfer,
      refs,
    } of lessons) {
      const links = refs
        .map(({ title, url }) => '[' + title + '](' + url + ')')
        .join(' · ')
      sections.push(
        '#### ' + id + ' · ' + title,
        goal,
        '**Predict** ' + predict,
        '**Manipulate** ' + activity,
        '**Inspect** ' + result,
        '**Transfer** ' + transfer,
        '**Reading** ' + links,
      )
    }
  }
}
writeFileSync('ADVANCED.md', sections.join('\n\n') + '\n')
