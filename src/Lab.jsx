import { WriteSQL, PassedReport } from './Workshop.jsx'
import { Build } from './Build.jsx'
import { buildTasks } from './buildTasks.js'
import sqlLicense from '../node_modules/sql.js/LICENSE?raw'
import React, { useState, useEffect, useRef } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowCounterClockwise,
  CheckCircle,
  CursorClick,
  Lightbulb,
  Table,
  WarningCircle,
} from '@phosphor-icons/react'
import { tracks } from './advanced.js'
import { start, advanceLab, syllabus, trackFor } from './labModel.js'
import { labs, nextLab, nextCore, optionalLab } from './labs.js'
import { database, report } from './database.js'
import './labs.css'

import { traceResult } from './queries.js'
function Grid({ data, prior, trace, selected }) {
  const { title, columns, rows } = data
  return (
    <div className="lab-grid">
      <div>
        <Table size={18} />
        {title}
        <small>
          {rows.length} {rows.length === 1 ? 'row' : 'rows'}
        </small>
      </div>
      <div className="lab-scroll">
        <table aria-label={title}>
          <thead>
            <tr>
              {columns.map((c, i) => (
                <th key={i}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr
                key={i}
                className={
                  trace ? 'traceable ' + (selected === i ? 'traced' : '') : ''
                }
                onClick={trace ? () => trace(i) : undefined}
              >
                {r.map((v, j) => (
                  <td
                    key={j}
                    className={
                      (selected == null || !trace) &&
                      prior &&
                      prior.rows[i]?.[j] !== v
                        ? 'changed'
                        : ''
                    }
                  >
                    {trace && j === 0 ? (
                      <button
                        type="button"
                        aria-pressed={selected === i}
                        aria-label={
                          'Trace row ' + (i + 1) + ' · ' + (v ?? 'NULL')
                        }
                      >
                        {v ?? <em>NULL</em>} ↗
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
        {!rows.length && <p>No rows</p>}
      </div>
    </div>
  )
}
export function Lab({ id, progress, save, openPlan, launch, home, go }) {
  const lab = labs[id],
    info = syllabus[id] || lab
  const repair = id.startsWith('fix'),
    num = Number(id.replace('fix', '')),
    track = trackFor(num)
  const [db, setDb] = useState(null),
    [failure, setFailure] = useState(false)
  const [hint, setHint] = useState(false),
    [miss, setMiss] = useState(false)
  const [prior, setPrior] = useState(null)
  const [selected, select] = useState(null)
  const ref = useRef()
  useEffect(() => {
    if (!lab.sql) return
    let cancelled = false
    database()
      .then((db) => {
        if (!cancelled) setDb(db)
      })
      .catch(() => setFailure(true))
    return () => {
      cancelled = true
    }
  }, [lab])
  const state = progress[id] || start(lab)
  const { values, step } = state
  const current = lab.steps[step],
    finished = !current
  const query = lab.sql?.(values)
  const tables = query
    ? db
      ? [report(db, query, 'Query result')]
      : []
    : lab.model(values)
  const sources = db
    ? lab.sources.map((name) =>
        report(
          db,
          'SELECT * FROM ' +
            name +
            (name === 'plants' ? ' ORDER BY plant_id' : ''),
          name,
        ),
      )
    : []
  const traced =
    selected !== null && tables[0]?.rows[selected] && db
      ? traceResult(id, values, tables[0], selected, sources)
      : null
  const next = nextLab(id)
  const clear = () => {
    setHint(false)
    setMiss(false)
  }
  function change(i, v) {
    select(null)
    setPrior(tables)
    setMiss(false)
    save({ ...state, values: values.map((x, j) => (i === j ? v : x)) })
  }
  function check() {
    const after = advanceLab(lab, state)
    if (after === state) {
      setMiss(true)
      setHint(false)
      return
    }
    clear()
    save({ ...after, practice: after.step === lab.steps.length })
    if (after.step === lab.steps.length) window.scrollTo(0, 0)
    requestAnimationFrame(() =>
      ref.current?.scrollIntoView({ block: 'nearest' }),
    )
  }
  const back = () => (num <= 12 ? go(num - 1) : openPlan(track))
  const [solution, setSolution] = useState(null)
  const verify = (report) => {
    setSolution(query ? report : null)
    save({
      ...state,
      step: lab.steps.length,
      practice: false,
      done: true,
      earned: true,
    })
    window.scrollTo(0, 0)
  }
  const core = optionalLab(next) ? nextCore(id) : null
  const proceed = () =>
    id === 'fix12' && !progress.firstSql?.done
      ? launch('firstSql')
      : num < 12
        ? go(num)
        : next
          ? launch(next)
          : home()
  function startChallenge() {
    save({ ...state, practice: true })
    window.scrollTo(0, 0)
  }
  const independent = state.practice
  if (independent || (state.earned && state.done && finished))
    return (
      <main className="lab">
        <button className="eyebrow path-crumb" onClick={back}>
          {repair ? 'Troubleshooting' : 'Lesson ' + id} · Independent practice
        </button>
        <h1>
          {repair && !query
            ? independent
              ? 'Troubleshoot'
              : buildTasks[id].title
            : info.title}
        </h1>
        {independent ? (
          <>
            <div className="canvas">
              {query ? (
                <WriteSQL id={id} onPass={verify} />
              ) : (
                <Build id={id} onPass={verify} />
              )}
            </div>
            <button
              className="hint-btn mt-5"
              onClick={() => {
                save(
                  finished
                    ? {
                        ...start(lab),
                        done: !!state.done,
                        earned: !!state.earned,
                      }
                    : { ...state, practice: false },
                )
                window.scrollTo(0, 0)
              }}
            >
              Revisit guided example
            </button>
          </>
        ) : (
          <>
            <div className="feedback">
              <CheckCircle size={22} />{' '}
              {repair ? 'Repair verified.' : 'Independent check passed.'}{' '}
              {query
                ? 'Your result matched the requested report.'
                : 'You applied the rule to a new case.'}
            </div>
            {solution && <PassedReport data={solution} />}
            <div className="field-actions">
              <button
                onClick={() => {
                  save({ ...start(lab), done: true, earned: true })
                }}
              >
                Review example
              </button>
              <button onClick={startChallenge}>Practice again</button>
              {core && (
                <button className="hint-btn" onClick={() => launch(core)}>
                  Skip optional lessons · Go to {core}
                </button>
              )}
              <button className="primary" onClick={proceed}>
                {core
                  ? 'Optional lesson ' + next
                  : id === 'fix12' && !progress.firstSql?.done
                    ? 'First SQL query'
                    : !next
                      ? 'Learning path'
                      : String(next).startsWith('fix')
                        ? 'Troubleshoot'
                        : 'Next lesson'}
                <ArrowRight />
              </button>
            </div>
          </>
        )}
      </main>
    )
  return (
    <main className="lab">
      <button className="eyebrow path-crumb" onClick={back}>
        {repair
          ? 'Troubleshoot · After lesson ' + num
          : tracks[track].name + ' · Lesson ' + num + ' of 44'}
      </button>
      <h1>{info.title}</h1>
      <p className="intro">
        {optionalLab(id) && <strong>Optional · </strong>}
        {info.goal}
      </p>
      {id === '13' && (
        <p className="trace-tip">
          A new shipment added prices and an empty shelf named North. Fern 15 is
          waiting.{' '}
          <button className="hint-btn" onClick={() => launch('firstSql')}>
            Practice the first query
          </button>
        </p>
      )}
      {id === '19' && (
        <p className="trace-tip">
          Here a tag belongs to a variety across many sales. Lesson 10 tagged
          individual pots. Check what each row represents before joining.
        </p>
      )}
      {!finished && (
        <div className="trace-tip">
          Start with the guided example below. Finish the independent challenge
          to complete this {repair ? 'repair' : 'lesson'}.
          <button className="hint-btn mt-2" onClick={startChallenge}>
            Try the independent challenge <ArrowRight />
          </button>
        </div>
      )}
      <div className="canvas">
        <div className="lab-head">
          <span className="eyebrow">
            {query
              ? 'Live SQLite'
              : repair
                ? 'Repair workshop'
                : 'Interactive model'}
          </span>
          <div
            className="lab-steps"
            aria-label={step + ' of ' + lab.steps.length + ' steps complete'}
          >
            {lab.steps.map((s, i) => (
              <i
                key={i}
                className={i < step ? 'complete' : i === step ? 'current' : ''}
              />
            ))}
          </div>
          <button
            className="icon"
            aria-label="Restart activity"
            onClick={() => {
              save({
                ...start(lab),
                done: !!state.done,
                earned: !!state.earned,
              })
              clear()
              select(null)
              setPrior(null)
            }}
          >
            <ArrowCounterClockwise size={20} />
          </button>
        </div>
        <div ref={ref} className="lab-task" aria-live="polite">
          {finished ? (
            <>
              <CheckCircle weight="fill" size={23} />
              <div>
                <strong>Guided example complete</strong>
                <p>{info.result}</p>
              </div>
            </>
          ) : (
            <>
              <CursorClick size={23} />
              <div>
                <strong>
                  Step {step + 1} of {lab.steps.length}
                </strong>{' '}
                · {current.goal}
                <small>
                  Change the options below, inspect the rows, then select{' '}
                  {repair ? 'Test repair' : 'Check step'}.
                </small>
              </div>
            </>
          )}
        </div>
        {db && (
          <details className="source-tables">
            <summary>Inspect source rows · {lab.sources.join(' + ')}</summary>
            <div className="lab-data">
              {sources.map((data) => (
                <Grid key={data.title} data={data} />
              ))}
            </div>
          </details>
        )}
        <div className="lab-choices">
          {lab.groups.map(([name, ...options], i) => (
            <div role="group" key={name} aria-label={name}>
              <strong>{name}</strong>
              <div>
                {options
                  .map((option, j) => ({ option, j }))
                  .sort(
                    (a, b) =>
                      ((a.j + num + i) % options.length) -
                      ((b.j + num + i) % options.length),
                  )
                  .map(({ option, j }) => (
                    <button
                      key={j}
                      disabled={finished}
                      aria-pressed={values[i] === j}
                      onClick={() => change(i, j)}
                    >
                      {option}
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </div>
        {query && <pre className="sql-preview">{query}</pre>}
        <div className="lab-data" aria-live="polite">
          {tables.map((data, i) => (
            <Grid
              key={i}
              data={data}
              prior={prior?.[i]}
              trace={db ? (i) => select(selected === i ? null : i) : null}
              selected={selected}
            />
          ))}
          {query && !db && (
            <p>
              {failure
                ? 'SQLite could not load. Reload this page to retry.'
                : 'Opening SQLite…'}
            </p>
          )}
        </div>
        {db && tables[0].rows.length > 0 && (
          <div className="trace-tip">
            {traced
              ? 'Row ' +
                (selected + 1) +
                ' comes from these records. Select it again to close.'
              : 'Select a result row to trace its source records.'}
          </div>
        )}
        {traced && (
          <div className="lab-data">
            {traced.map((d) => (
              <Grid key={d.title} data={d} />
            ))}
          </div>
        )}
        {!finished && (miss || hint) && (
          <div
            className={'feedback ' + (miss ? 'error' : 'hint')}
            role="status"
          >
            {miss ? <WarningCircle size={20} /> : <Lightbulb size={20} />}
            <span>
              {miss
                ? 'That result still misses part of the goal. Compare the changed cells with the step above, or open the hint.'
                : current.hint}
            </span>
          </div>
        )}
        <div className="lab-actions">
          {finished ? (
            <button className="hint-btn" onClick={next ? home : back}>
              <ArrowLeft />
              {next ? 'Learning path' : 'Browse Engineering'}
            </button>
          ) : (
            <button
              className="hint-btn"
              aria-expanded={hint}
              onClick={() => {
                setHint(!hint)
                setMiss(false)
              }}
            >
              <Lightbulb />
              {hint ? 'Hide hint' : 'Show hint'}
            </button>
          )}
          {finished ? (
            <button className="primary" onClick={startChallenge}>
              Independent challenge <ArrowRight />
            </button>
          ) : (
            <button
              className="primary"
              disabled={!!query && !db}
              onClick={check}
            >
              {repair ? 'Test repair' : 'Check step'}
              <ArrowRight />
            </button>
          )}
        </div>
      </div>
      {info.refs && (
        <details className="lab-notes">
          <summary>Think it through · {info.predict}</summary>
          <p>{info.activity}</p>
          <p>
            <strong>Try another example</strong> · {info.transfer}
          </p>
          <div className="plan-refs">
            {info.refs.map((r) => (
              <a key={r.url} href={r.url} target="_blank" rel="noreferrer">
                {r.title} ↗
              </a>
            ))}
          </div>
        </details>
      )}
      {query && (
        <details className="lab-notes">
          <summary>SQLite runtime · sql.js license</summary>
          <pre className="whitespace-pre-wrap">{sqlLicense}</pre>
        </details>
      )}
      <button className="hint-btn mt-5" onClick={back}>
        <ArrowLeft />
        {num <= 12 ? 'Back to lesson' : 'Browse ' + tracks[track].name}
      </button>
    </main>
  )
}
