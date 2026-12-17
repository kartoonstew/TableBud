import { workshops } from './fieldwork.js'
import React, { useState } from 'react'
import {
  ArrowRight,
  ArrowCounterClockwise,
  CheckCircle,
  CaretDown,
  Compass,
  BookOpen,
  ArrowUpRight,
} from '@phosphor-icons/react'
import { Plant } from './art'
import { recommendLab, labs, countLabs, milestones } from './labs.js'
import { syllabus } from './labModel.js'
import { PlanLinks, RepairLink } from './Plans.jsx'
import { lessons } from './course'
import { stages, goals, stageFor, recommend, firstOpen } from './guidance'
import { SymbolPair } from './Shop.jsx'
import './path.css'

function Scene({ stage }) {
  return (
    <div className={'scene scene-' + stage} aria-hidden="true">
      {stage === 2 && (
        <svg
          viewBox="0 0 100 80"
          className="glasshouse"
          shapeRendering="crispEdges"
        >
          <path fill="#bcdfd3" d="M8 73V31L50 5L92 31V73Z" />
          <path fill="#e3f6eb" d="M12 34H88V70H12Z" />
          <path
            fill="#a3cfbc"
            d="M12 59H21V52H25V56H32V47H38V70H12ZM57 56H63V46H70V40H76V52H83V48H88V70H57Z"
          />
          <path
            fill="#509073"
            d="M7 31H93V35H7ZM8 35H12V70H8ZM88 35H92V70H88ZM30 35H33V70H30ZM67 35H70V70H67ZM49 6H52V35H49ZM8 48H92V51H8Z"
          />
          <path
            stroke="#37684f"
            strokeWidth="4"
            fill="none"
            d="M3 34L50 4L97 34M6 72H94"
          />
          <path fill="#f1b77a" d="M36 70V42H64V70Z" />
          <path
            stroke="#925d37"
            strokeWidth="3"
            d="M36 70V42H64V70M50 42V70"
            fill="none"
          />
          <path fill="#ffeac6" d="M40 46H47V57H40ZM54 46H61V57H54Z" />
        </svg>
      )}
      {stage === 1 && (
        <svg viewBox="0 0 100 40" className="vine">
          <path
            d="M9 34V25Q9 13 21 13H79Q91 13 91 25V34"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <circle cx="50" cy="13" r="4" fill="currentColor" />
        </svg>
      )}
      {stage === 0 ? (
        <Plant name="Monstera" />
      ) : (
        <>
          <Plant name={stage === 1 ? 'Cactus' : 'Fern'} />
          <Plant name="Daisy" />
        </>
      )}
      <i />
    </div>
  )
}
export function LearningPath({
  index,
  completed,
  history,
  go,
  openCheck,
  roadmap,
  openPlan,
  checks,
  progress,
  launch,
}) {
  const upcoming = recommendLab(progress)
  const pending = Object.keys(workshops).find(
    (key) =>
      !progress[key]?.done &&
      (progress[key]?.step ||
        (completed.includes(index) && workshops[key].after === index + 1)),
  )
  const suggested = recommend(index, completed)
  const allDone = completed.length === lessons.length
  const [expanded, setExpanded] = useState(null)
  const started =
    completed.length > 0 ||
    Object.values(history).some(
      (s) => s.step || s.added?.length || s.selected?.length,
    )
  return (
    <main className="path-home">
      <div className="eyebrow">Relational databases</div>
      <div className="path-heading">
        <h1>
          {allDone
            ? countLabs(progress) === 32
              ? 'All 44 lessons complete'
              : 'Foundations complete'
            : suggested === null
              ? 'Stage complete'
              : 'Your learning path'}
        </h1>
        <button className="find-start" onClick={() => openCheck('placement')}>
          <Compass size={20} />
          Find my starting point
        </button>
      </div>
      <p className="intro">
        {allDone
          ? 'Explore advanced labs or revisit a foundation lesson.'
          : suggested === null
            ? 'You’ve finished your chosen stages. Earlier lessons are here for optional review.'
            : started
              ? 'Continue with the highlighted lesson, or open any stage to review a concept.'
              : 'Build a database for a plant shop. Start with Beginner or choose a later stage.'}
      </p>
      {pending && (
        <button className="hint-btn mt-3" onClick={() => launch(pending)}>
          Continue practice · {workshops[pending].title} <ArrowRight />
        </button>
      )}
      <div className="stages">
        {stages.map((stage, i) => {
          const remaining = firstOpen(i, completed)
          const finished = remaining === undefined
          const current = stageFor(suggested) === i
          const target = current ? suggested : (remaining ?? stage.ids[0])
          const count = stage.ids.filter((id) => completed.includes(id)).length
          const label = finished
            ? 'Review'
            : current
              ? started || index !== 0
                ? 'Continue'
                : 'Start here'
              : count
                ? 'Resume'
                : 'Start'
          return (
            <section
              key={i}
              className={'stage ' + (current ? 'recommended' : '')}
            >
              <div className="stage-main">
                <Scene stage={i} />
                <div className="stage-copy">
                  <div className="stage-meta">
                    <strong>{stage.name}</strong>
                    <span>
                      {finished
                        ? 'Complete'
                        : count
                          ? count + ' of ' + stage.ids.length + ' lessons'
                          : stage.ids.length + ' lessons'}
                    </span>
                    {finished && <CheckCircle weight="fill" size={17} />}
                  </div>
                  <h2>{stage.title}</h2>
                  <p>{stage.goal}</p>
                  <button
                    className="peek"
                    aria-expanded={expanded === i}
                    onClick={() => setExpanded(expanded === i ? null : i)}
                  >
                    {expanded === i
                      ? 'Hide lessons'
                      : current && started
                        ? 'Up next · ' + lessons[target].title
                        : 'See lessons'}
                    <CaretDown size={14} weight="bold" />
                  </button>
                </div>
                <button
                  className={'stage-action ' + (current ? 'primary' : '')}
                  aria-label={label + ' · ' + stage.name}
                  onClick={() => go(target)}
                >
                  {label}
                  <ArrowRight size={17} weight="bold" />
                </button>
              </div>
              {expanded === i && (
                <div className="stage-list">
                  <p>{stage.entry}</p>
                  {stage.ids.map((id, j) => (
                    <button key={id} onClick={() => go(id)}>
                      {completed.includes(id) ? (
                        <CheckCircle weight="fill" size={20} />
                      ) : (
                        <b>{j + 1}</b>
                      )}
                      <div>
                        <strong>{lessons[id].title}</strong>
                        <span>{goals[id]}</span>
                      </div>
                      <ArrowRight size={17} />
                    </button>
                  ))}
                  <button onClick={() => openCheck(i)}>
                    {checks.includes(i) ? (
                      <CheckCircle size={20} weight="fill" />
                    ) : (
                      <BookOpen size={20} />
                    )}
                    <div>
                      <strong>{stage.review}</strong>
                      <span>Optional practice in a library</span>
                    </div>
                    <ArrowRight size={17} />
                  </button>
                  <RepairLink
                    {...{ progress, launch }}
                    after={stage.ids.at(-1) + 1}
                  />
                </div>
              )}
            </section>
          )
        })}
      </div>
      <div className="lab-menu">
        <h3 className="eyebrow mt-6">Foundation workshops</h3>
        {Object.entries(workshops).map(([id, w]) => (
          <button className="road-row" key={id} onClick={() => launch(id)}>
            <b>After {w.after}</b>
            {w.title}
            <span>
              {progress[id]?.done
                ? 'Complete'
                : progress[id]?.step
                  ? 'Continue'
                  : ''}
            </span>
            <ArrowRight />
          </button>
        ))}
        <PlanLinks openPlan={openPlan} />
        {upcoming && (
          <button className="hint-btn mt-3" onClick={() => launch(upcoming)}>
            {Object.keys(progress).length ? 'Continue' : 'Start advanced labs'}{' '}
            · {(syllabus[upcoming] || labs[upcoming]).title} <ArrowRight />
          </button>
        )}
        <h3 className="eyebrow mt-6">
          Troubleshooting · {countLabs(progress, true)} of 7
        </h3>
        {milestones.map((n) => (
          <RepairLink key={n} {...{ progress, launch }} after={n.slice(3)} />
        ))}
      </div>
      <div className="path-extras">
        <span>Each stage ends with optional practice in a library.</span>
        <button onClick={roadmap}>
          Full course roadmap
          <ArrowUpRight size={16} />
        </button>
      </div>
    </main>
  )
}

const practice = [
  [
    {
      ask: 'The library received Drift without a page count. Select the cell you need to fill.',
      answer: 'Drift pages',
      review: 1,
      why: 'Follow Drift’s row to the pages column.',
    },
    {
      ask: 'Choose the value below the table that means the page count is unknown.',
      choices: ['0', 'NULL', '1'],
      answer: 'NULL',
      review: 3,
      why: 'Zero is a known number. NULL lets the page count stay unknown.',
    },
  ],
  [
    {
      ask: 'Match copy 21’s branch_id to a row in Branches. Choose the branch name below.',
      choices: ['Lake', 'Hill'],
      answer: 'Hill',
      review: 5,
      why: 'Match branch_id 7 in Copies to branch_id 7 in Branches. That row says Hill.',
    },
    {
      ask: 'A branch can have no copies or many. Choose the symbols below that replace the ? beside Copies.',
      choices: ['One or many', 'Exactly one', 'Zero or many', 'Zero or one'],
      answer: 'Zero or many',
      review: 7,
      why: 'The circle allows an empty branch. The fork allows many copies.',
    },
  ],
  [
    {
      ask: 'A book can appear on many lists. Titles can repeat. Select two headings in List_items to prevent duplicate entries on the same list. Your second pick checks the pair.',
      answer: 'book_id,list_id',
      review: 9,
      why: 'A book ID or list ID can repeat alone. The pair must be unique.',
    },
    {
      ask: 'Book 8 appears on two lists. Choose the table that should store its title so one correction reaches both lists.',
      choices: ['Lists', 'Books', 'List_items'],
      answer: 'Books',
      review: 11,
      why: 'The book ID determines its title. Keep it once in Books and use the ID to link each list item.',
    },
  ],
]
function PracticeTable({ stage, step, pick, columns }) {
  if (stage === 0)
    return (
      <table aria-label="Books">
        <thead>
          <tr>
            <th>title</th>
            <th>pages</th>
          </tr>
        </thead>
        <tbody>
          {[
            ['Grove', 148],
            ['Drift', '?'],
          ].map(([title, pages]) => (
            <tr key={title}>
              {[title, pages].map((v, i) => (
                <td key={i} className={step && v === '?' ? 'marked' : ''}>
                  {step ? (
                    v
                  ) : (
                    <button
                      aria-label={title + ' ' + (i ? 'pages' : 'title')}
                      onClick={() =>
                        pick(title + ' ' + (i ? 'pages' : 'title'))
                      }
                    >
                      {v}
                    </button>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    )
  if (stage === 1)
    return step ? (
      <div className="mini-diagram">
        <span>Branches</span>
        <SymbolPair type={1} flip />
        <i />
        <b>?</b>
        <span>Copies</span>
      </div>
    ) : (
      <div className="branch-example">
        <table>
          <caption>Copies</caption>
          <thead>
            <tr>
              <th>copy_id</th>
              <th>branch_id</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>21</td>
              <td>7</td>
            </tr>
          </tbody>
        </table>
        <table>
          <caption>Branches</caption>
          <thead>
            <tr>
              <th>branch_id</th>
              <th>name</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>3</td>
              <td>Lake</td>
            </tr>
            <tr>
              <td>7</td>
              <td>Hill</td>
            </tr>
          </tbody>
        </table>
      </div>
    )
  return (
    <table>
      <caption>List_items</caption>
      <thead>
        <tr>
          {['list_id', 'book_id', 'title'].map((c) => (
            <th className={columns.includes(c) ? 'marked' : ''} key={c}>
              {step ? (
                c
              ) : (
                <button
                  aria-pressed={columns.includes(c)}
                  onClick={() => pick(c)}
                >
                  {c}
                </button>
              )}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {[
          [2, 4, 'Grove'],
          [2, 8, 'Drift'],
          [6, 8, 'Drift'],
        ].map((row) => (
          <tr key={row.join()}>
            {row.map((v, i) => (
              <td key={i} className={step && v === 'Drift' ? 'marked' : ''}>
                {v}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function CheckIn({ mode, go, onPass, completed, showPath }) {
  const placement = mode === 'placement'
  const [stage, setStage] = useState(placement ? 0 : mode)
  const [step, setStep] = useState(0)
  const [result, setResult] = useState(null)
  const [columns, setColumns] = useState([])
  const task = practice[stage][step]
  function pick(answer) {
    if (stage === 2 && step === 0) {
      const next = columns.includes(answer)
        ? columns.filter((c) => c !== answer)
        : [...columns, answer]
      setColumns(next)
      if (next.length < 2) return
      answer = [...next].sort().join(',')
    }
    const right = answer === task.answer
    if (!right) {
      setResult('review')
      return
    }
    if (step === 0) {
      setStep(1)
      return
    }
    if (!placement) onPass(stage)
    if (placement && stage === 0) {
      setStage(1)
      setStep(0)
      return
    }
    setResult('pass')
  }
  const success = result === 'pass'
  const destination = success ? stage + 1 : stage
  const target = placement
    ? (firstOpen(destination, completed) ?? stages[destination].ids[0])
    : success
      ? firstOpen(destination, completed)
      : task.review
  const nextAction =
    target === undefined
      ? 'Learning path'
      : placement || success
        ? (completed.includes(target) ? 'Review ' : 'Start ') +
          stages[destination].name
        : 'Review lesson'
  return (
    <div className="checkin">
      {!result ? (
        <>
          <div className="eyebrow">
            {placement
              ? 'Starting point · ' + (stage * 2 + step + 1) + ' of 4'
              : stages[stage].name + ' practice · ' + (step + 1) + ' of 2'}
          </div>
          <p aria-live="polite">{task.ask}</p>
          <PracticeTable {...{ stage, step, pick, columns }} />
          {task.choices && (
            <div className="choices">
              {task.choices.map((text, i) => (
                <button key={text} onClick={() => pick(text)}>
                  {stage === 1 && step === 1 ? (
                    <SymbolPair type={[3, 1, 2, 0][i]} />
                  ) : null}
                  {text}
                </button>
              ))}
            </div>
          )}
          <button className="hint-btn" onClick={() => setResult('review')}>
            I’m not sure
          </button>
        </>
      ) : (
        <>
          <div className="eyebrow">
            {placement
              ? 'Suggested starting point'
              : success
                ? 'Practice complete'
                : 'Worth revisiting'}
          </div>
          <h3>
            {target === undefined
              ? stage === 2
                ? 'A design that handles change'
                : stages[stage].name + ' practice complete'
              : stages[destination].name + ' · ' + lessons[target].title}
          </h3>
          <p>
            {placement && success
              ? 'You can read a table, follow a foreign key and interpret a crow’s foot. Try designing a relationship of your own.'
              : task.why}
            {placement &&
              !success &&
              (stage === 0
                ? ' Beginner gives you practice reading rows and handling missing values.'
                : ' Intermediate connects the IDs in your tables to the marks in a diagram.')}
          </p>
          <div className="check-actions">
            <button
              className="hint-btn flex items-center gap-2"
              onClick={() => {
                setResult(null)
                setColumns([])
                if (success) {
                  setStage(placement ? 0 : mode)
                  setStep(0)
                }
              }}
            >
              <ArrowCounterClockwise size={16} />
              Try again
            </button>
            <button
              className="primary"
              onClick={() => (target === undefined ? showPath() : go(target))}
            >
              {nextAction} <ArrowRight size={16} />
            </button>
          </div>
        </>
      )}
    </div>
  )
}
