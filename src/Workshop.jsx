import React, { useEffect, useState } from 'react'
import {
  ArrowRight,
  ArrowCounterClockwise,
  CheckCircle,
  Lightbulb,
} from '@phosphor-icons/react'
import { Plant } from './art.jsx'
import {
  workshops,
  freshWorkshop,
  sqlExercises,
  evaluateReport,
  testSchema,
} from './fieldwork.js'
import { database, report } from './database.js'
import './workshop.css'

const prompts = {
  grain: [
    'A truck brought these three pots in one shipment. Enter the number of rows needed if each row describes one physical pot.',
    'Now record one row per plant variety in this shipment. How many rows do you need?',
  ],
  match: [
    'Each parcel travels on one route. Select the column heading in Parcels that stores a route reference.',
    'Select the value of that column for parcel 42.',
    'Select the matching row in Routes. Follow the value, even if the row order changes.',
    'Parcel 42 now travels to Harbor. Enter its new via value. Keep the parcel’s own ID.',
  ],
  rules: [
    'CREATE TABLE sets the rules for each new row. Give id a PRIMARY KEY. Require a town and a quantity using NOT NULL. For quantity also CHECK that it is zero or more. Then select Test table.',
    'INSERT adds a row. Add box 2 for Elm with zero items. Type all three values in column order, separated by commas. Put text in single quotes.',
    'Can a new box have a missing quantity? Enter the SQL value for unknown and try it. A rejection here means the rule worked.',
  ],
  firstSql: [
    'On the familiar shop data, select the heading to show just the plant names. Watch the SELECT list below.',
    'Keep the name column. Select the shelf number that returns only Cactus and Daisy. WHERE filters rows before the result is displayed.',
    'A delivery added a new shelf named North and a price column. Fern 15 now waits for a shelf. Write the query again on this changed shop.',
  ],
}
const explanations = {
  grain:
    'There are three pots but just two varieties. Before making a table, finish the sentence “One row represents one …”.',
  match:
    'Parcel 42 keeps its identity. The via column is a foreign key, 7 is its new value and Routes holds the matching row.',
  rules:
    'The database accepted a known zero and rejected NULL. CHECK alone lets unknown through, so the NOT NULL rule matters.',
  firstSql:
    'SELECT names columns, FROM names the source and WHERE tests each row. Different pots can produce identical names.',
}
function SmallTable({
  name,
  head,
  rows,
  header,
  cell,
  marked = () => false,
  rowPick,
}) {
  return (
    <div className="lab-grid">
      <div>{name}</div>
      <div className="lab-scroll">
        <table>
          <thead>
            <tr>
              {head.map((h, j) => (
                <th key={h}>
                  {header ? <button onClick={() => header(j)}>{h}</button> : h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                {r.map((v, j) => (
                  <td className={marked(i, j) ? 'changed' : ''} key={j}>
                    {cell || rowPick ? (
                      <button
                        aria-label={
                          name + ' row ' + (i + 1) + ' ' + head[j] + ' ' + v
                        }
                        onClick={() => (rowPick ? rowPick(i) : cell(i, j))}
                      >
                        {v}
                      </button>
                    ) : (
                      (v ?? <em>NULL</em>)
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
export function PassedReport({ data }) {
  return (
    data && (
      <div className="write-sql">
        <pre className="sql-preview">{data.code}</pre>
        <SmallTable
          name="Your report"
          head={data.output.columns}
          rows={data.output.rows}
        />
        <p className="trace-tip">
          Your query also worked after a second delivery changed the shop.
        </p>
      </div>
    )
  )
}
export function WriteSQL({ id, onPass }) {
  const [goal, starter, , hint] = sqlExercises[id]
  const [code, setCode] = useState(starter),
    [guess, setGuess] = useState(''),
    [out, setOut] = useState(null),
    [help, setHelp] = useState(false),
    [db, setDb] = useState(null)
  useEffect(() => {
    database()
      .then(setDb)
      .catch(() => setOut({ message: 'Reload the page to start SQLite.' }))
  }, [])
  const status = React.useRef(null)
  useEffect(() => {
    if (out) status.current?.scrollIntoView({ block: 'nearest' })
  }, [out])
  const names =
    id === '19'
      ? ['tags', 'sales']
      : +id >= 16 || id === 'fix20'
        ? ['shelves', 'plants']
        : ['plants']
  function run() {
    try {
      const checked = evaluateReport(db, id, code)
      if (checked.ok && Number(guess) !== checked.output.rows.length)
        setOut({
          ...checked,
          ok: false,
          message:
            'The query works. Compare your prediction with the returned rows and try the count again.',
        })
      else {
        setOut(checked)
        if (checked.ok) onPass({ code, output: checked.output })
      }
    } catch (e) {
      setOut({ message: e.message })
    }
  }
  return (
    <div className="write-sql">
      <h2>Your turn · Write SQL</h2>
      <p>{goal}</p>
      <details className="brief">
        <summary>What SQL can I use?</summary>
        <p>
          Use one SELECT statement on the tables shown here. Use single quotes
          around plant names. The practice editor accepts the lesson operators,
          COUNT, SUM and short aliases such as p and s. It compares the values
          and order of the result on two sets of data.
        </p>
      </details>
      {db && (
        <div className="lab-data">
          {names.map((name) => {
            const { columns, rows } = report(db, 'SELECT * FROM ' + name, name)
            return (
              <SmallTable key={name} name={name} head={columns} rows={rows} />
            )
          })}
        </div>
      )}
      <label>
        Predict the number of result rows{' '}
        <input
          aria-label="Predicted row count"
          type="number"
          min="0"
          max="75"
          value={guess}
          onChange={(e) => setGuess(e.target.value)}
        />
      </label>
      <label>
        {starter.includes('___')
          ? 'Replace each ___ with SQL. You can also rewrite the query.'
          : 'Enter one SELECT query.'}
        <textarea
          value={code}
          autoCapitalize="off"
          spellCheck={false}
          autoCorrect="off"
          onChange={(e) => {
            setCode(e.target.value)
            setOut(null)
          }}
        />
      </label>
      <div className="lab-actions">
        <button className="hint-btn" onClick={() => setHelp(!help)}>
          <Lightbulb />
          {help ? 'Hide hint' : 'Show hint'}
        </button>
        <button
          disabled={!db || !code.trim() || guess === ''}
          className="primary"
          onClick={run}
        >
          Run & test
        </button>
      </div>
      {help && <p>{hint}</p>}
      {out && (
        <div role="status">
          <p ref={status} className={'feedback ' + (out.ok ? '' : 'error')}>
            {out.message}
          </p>
          <div className="lab-data">
            {[out.output, out.target, out.retry, out.goal]
              .filter(Boolean)
              .map((x) => (
                <SmallTable
                  key={x.title}
                  name={x.title}
                  head={x.columns}
                  rows={x.rows}
                />
              ))}
          </div>
        </div>
      )}
    </div>
  )
}
const pots = [
  [11, 'Fern', 5],
  [12, 'Cactus', 8],
  [13, 'Daisy', 8],
  [14, 'Monstera', 2],
  [15, 'Fern', 5],
]
export function Workshop({ id, progress, save, home, go, launch }) {
  const info = workshops[id],
    s = progress[id] || freshWorkshop(),
    step = s.step,
    finished = step === info.steps
  const [solution, setSolution] = useState(null)
  const [input, setInput] = useState(''),
    [message, setMessage] = useState(''),
    [fields, setFields] = useState([0, 0, 0]),
    [audit, setAudit] = useState(null)
  const [col, setCol] = useState(null),
    [filter, setFilter] = useState(null)
  function grade(ok, why) {
    if (!ok) {
      setMessage(why)
      return
    }
    setInput('')
    setMessage('')
    if (step + 1 === info.steps || (id === 'firstSql' && step === 1))
      window.scrollTo(0, 0)
    save({ ...s, step: step + 1, done: !!s.done || step + 1 === info.steps })
  }
  async function checkRules() {
    try {
      await runRules()
    } catch (e) {
      setMessage('Could not test the table. ' + e.message)
    }
  }
  async function runRules() {
    const db = await database()
    if (step === 0) {
      const outcome = testSchema(db, fields)
      setAudit(outcome)
      grade(
        outcome.ok,
        'Find the trial that breaks your rule. PRIMARY KEY identifies one row. NOT NULL makes a value required. CHECK tests a condition.',
      )
    } else {
      const value = input.trim()
      const record = value.match(/^2\s*,\s*'Elm'\s*,\s*0$/)
      if (step === 1 && !record)
        return setMessage(
          'Write the ID, town in single quotes and count, separated by commas.',
        )
      if (step === 2 && !/^null$/i.test(value))
        return setMessage(
          'Use the SQL keyword for an unknown value. Zero is a known count.',
        )
      db.run('SAVEPOINT trial')
      try {
        db.run(
          "CREATE TEMP TABLE boxes(id INTEGER PRIMARY KEY,town TEXT NOT NULL,qty INTEGER NOT NULL CHECK(qty>=0)); INSERT INTO boxes VALUES (1,'Bay',2)",
        )
        if (step === 1) {
          db.run("INSERT INTO boxes VALUES (2,'Elm',0)")
          grade(
            db.exec('SELECT * FROM boxes WHERE id=2')[0].values[0][2] === 0,
            'Try again.',
          )
        } else {
          try {
            db.run("INSERT INTO boxes VALUES (3,'Hill',NULL)")
          } catch (e) {
            grade(e.message.includes('NOT NULL'), 'Inspect the constraint.')
            return
          }
        }
      } finally {
        db.run('ROLLBACK TO trial;RELEASE trial')
      }
    }
  }
  const ask = (f, button = 'Check answer') => (
    <form
      className="work-input"
      onSubmit={(e) => {
        e.preventDefault()
        f(input.trim())
      }}
    >
      <input
        autoComplete="off"
        autoCapitalize="off"
        aria-label="Your answer"
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />
      <button className="primary" disabled={!input.trim()}>
        {button}
      </button>
    </form>
  )
  return (
    <main className="lab workshop">
      <button className="eyebrow path-crumb" onClick={home}>
        Learning path · After lesson {info.after}
      </button>
      <h1>{info.title}</h1>
      <p className="intro">{info.goal}</p>
      <div className="canvas">
        <div className="lab-head">
          <strong>
            {finished
              ? 'Complete'
              : 'Practice ' + (step + 1) + ' of ' + info.steps}
          </strong>
          <button
            className="icon"
            aria-label="Restart practice"
            onClick={() => {
              save({ ...freshWorkshop(), done: !!s.done })
              setMessage('')
              setSolution(null)
              setAudit(null)
              setFields([0, 0, 0])
              setInput('')
              setCol(null)
              setFilter(null)
            }}
          >
            <ArrowCounterClockwise size={20} />
          </button>
        </div>
        <div className="lab-task" aria-live="polite">
          {finished ? (
            <>
              <CheckCircle size={22} />
              {explanations[id]}
            </>
          ) : (
            prompts[id][step]
          )}
        </div>
        {id === 'grain' && (
          <>
            <div className="stock-line">
              {['Fern', 'Cactus', 'Fern'].map((name, i) => (
                <div key={i}>
                  <Plant name={name} />
                  {name} · {i + 1}
                </div>
              ))}
            </div>
            {step > 0 && (
              <SmallTable
                name={finished ? 'Varieties' : 'Pots'}
                head={finished ? ['name'] : ['pot', 'name']}
                rows={
                  finished
                    ? [['Fern'], ['Cactus']]
                    : [
                        [1, 'Fern'],
                        [2, 'Cactus'],
                        [3, 'Fern'],
                      ]
                }
              />
            )}
            {!finished &&
              ask((v) =>
                grade(
                  Number(v) === (step ? 2 : 3),
                  step
                    ? 'Count the different names. Two pots share a name.'
                    : 'Each physical pot needs a place, even if two names match.',
                ),
              )}
          </>
        )}
        {id === 'match' && (
          <>
            <div className="lab-data">
              <SmallTable
                name="Parcels"
                head={['id', 'via', 'weight']}
                rows={[
                  [41, 7, 300],
                  [42, finished ? 7 : 3, 510],
                ]}
                header={
                  step === 0
                    ? (j) =>
                        grade(
                          j === 1,
                          'Look for the column whose values identify routes.',
                        )
                    : null
                }
                cell={
                  step === 1
                    ? (i, j) =>
                        grade(
                          i === 1 && j === 1,
                          'Find the intersection of parcel 42 and via.',
                        )
                    : null
                }
                marked={(i, j) =>
                  step > 0 && j === 1 && (step === 1 || i === 1)
                }
              />
              <SmallTable
                name="Routes"
                head={['number', 'town']}
                rows={[
                  [3, 'Elm'],
                  [7, 'Harbor'],
                ]}
                rowPick={
                  step === 2
                    ? (i) =>
                        grade(
                          i === 0,
                          'Match via to number. Row order does not matter.',
                        )
                    : null
                }
                marked={(i) => step >= 3 && i === (finished ? 1 : 0)}
              />
            </div>
            {step === 3 &&
              ask(
                (v) => grade(v === '7', 'Look up Harbor’s route number.'),
                'Move parcel',
              )}
          </>
        )}
        {id === 'rules' && !finished && (
          <>
            {step === 0 ? (
              <>
                <pre className="sql-preview">
                  {'CREATE TABLE boxes (\n' +
                    ['id INTEGER', 'town TEXT', 'qty INTEGER']
                      .map(
                        (f, i) =>
                          '  ' +
                          f +
                          [
                            '',
                            ' PRIMARY KEY',
                            ' NOT NULL',
                            ' CHECK(qty >= 0)',
                            ' NOT NULL CHECK(qty >= 0)',
                          ][fields[i]],
                      )
                      .join(',\n') +
                    '\n)'}
                </pre>
                {['id INTEGER', 'town TEXT', 'qty INTEGER'].map((n, i) => (
                  <label className="constraint" key={i}>
                    {n}
                    <select
                      value={fields[i]}
                      onChange={(e) => {
                        setAudit(null)
                        setFields(
                          fields.map((f, j) => (j === i ? +e.target.value : f)),
                        )
                      }}
                    >
                      {[
                        'No rule',
                        'PRIMARY KEY',
                        'NOT NULL',
                        'CHECK(qty >= 0)',
                        'NOT NULL CHECK(qty >= 0)',
                      ].map(
                        (v, j) =>
                          (j < 3 || i === 2) && (
                            <option key={v} value={j}>
                              {v}
                            </option>
                          ),
                      )}
                    </select>
                  </label>
                ))}

                <button className="primary" onClick={checkRules}>
                  Test table
                </button>
              </>
            ) : (
              <>
                <SmallTable
                  name="Boxes"
                  head={['id', 'town', 'qty']}
                  rows={[
                    [1, 'Bay', 2],
                    [2, 'Elm', 0],
                  ].slice(0, step)}
                />
                <pre className="sql-preview">
                  {step === 1
                    ? 'INSERT INTO boxes VALUES (___)'
                    : "INSERT INTO boxes VALUES (3, 'Hill', ___)"}
                </pre>
                {ask(checkRules, 'Try insert')}
              </>
            )}
            {audit && step === 0 && (
              <SmallTable
                name="Trial inserts"
                head={['Test', 'Your table', 'Wanted']}
                rows={audit.trials.map((t) => [
                  t.label,
                  t.accepted ? 'Allowed' : 'Blocked',
                  t.expected ? 'Allowed' : 'Blocked',
                ])}
              />
            )}
          </>
        )}
        {id === 'firstSql' &&
          !finished &&
          (step === 2 ? (
            <WriteSQL
              id={id}
              onPass={(data) => {
                setSolution(data)
                grade(true)
              }}
            />
          ) : (
            <>
              <SmallTable
                name="Plants"
                head={['plant_id', 'name', 'shelf_id']}
                rows={pots}
                header={
                  !step
                    ? (j) => {
                        setCol(j)
                        grade(
                          j === 1,
                          'Which heading describes the text on the label?',
                        )
                      }
                    : null
                }
                cell={
                  step
                    ? (i, j) => {
                        setFilter(j === 2 ? pots[i][2] : null)
                        setMessage(
                          j === 2 && pots[i][2] === 8
                            ? ''
                            : 'Choose a cell in shelf_id shared by Cactus and Daisy.',
                        )
                      }
                    : null
                }
                marked={(i, j) =>
                  j === (step ? 1 : col) && (!filter || filter === pots[i][2])
                }
              />
              <pre className="sql-preview">
                SELECT{' '}
                {step
                  ? 'name'
                  : col === null
                    ? '*'
                    : ['plant_id', 'name', 'shelf_id'][col]}{' '}
                FROM plants {filter ? 'WHERE shelf_id = ' + filter : ''}
              </pre>
              <SmallTable
                name="Result"
                head={
                  step
                    ? ['name']
                    : col === null
                      ? ['plant_id', 'name', 'shelf_id']
                      : [['plant_id', 'name', 'shelf_id'][col]]
                }
                rows={pots
                  .filter((r) => !filter || r[2] === filter)
                  .map((r) => (step ? [r[1]] : col === null ? r : [r[col]]))}
              />
              {step === 1 && filter === 8 && (
                <div className="lab-actions">
                  <p>Two rows match. SELECT keeps only their names.</p>
                  <button className="primary" onClick={() => grade(true)}>
                    Write this query <ArrowRight />
                  </button>
                </div>
              )}
            </>
          ))}
        {finished && solution && <PassedReport data={solution} />}
        {message && (
          <p role="alert" className="feedback error">
            {message}
          </p>
        )}
        {finished && (
          <div className="lab-actions">
            {[9, 12].includes(info.after) ? (
              <button
                className="hint-btn"
                onClick={() => launch('fix' + info.after)}
              >
                Troubleshoot
              </button>
            ) : (
              <button className="hint-btn" onClick={home}>
                Learning path
              </button>
            )}
            <button
              className="primary"
              onClick={() => (info.after === 12 ? launch(13) : go(info.after))}
            >
              Next lesson <ArrowRight />
            </button>
          </div>
        )}
      </div>
    </main>
  )
}
