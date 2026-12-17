import React, { useState } from 'react'
import {
  ArrowRight,
  ArrowUp,
  ArrowDown,
  ArrowCounterClockwise,
  CheckCircle,
  Lightbulb,
  Table,
  WarningCircle,
  X,
  XCircle,
} from '@phosphor-icons/react'
import { buildTasks, initial, verify } from './buildTasks.js'
import './build.css'

const show = (v) =>
  v === null ? <em>NULL</em> : v === undefined ? '' : String(v)
const toggle = (list, id, multi) =>
  list.includes(id)
    ? list.filter((x) => x !== id)
    : multi
      ? [...list, id]
      : [id]

// A read-only table. With `mark` it offers headings, cells or rows to select.
function Sheet({ grid, mark }) {
  const { name, cols, rows } = grid
  const on = (id) => mark?.picks.includes(id)
  const was = (id) => mark?.prior.includes(id)
  const pick = (id) => mark.pick(id)
  const mode = mark?.locked ? null : mark?.mode
  return (
    <div className="build-sheet">
      <div>
        <Table size={18} />
        {name}
        <small>
          {rows.length} {rows.length === 1 ? 'row' : 'rows'}
        </small>
      </div>
      <div className="build-scroll">
        <table aria-label={name}>
          <thead>
            <tr>
              {cols.map((c) => {
                const id = name + '.' + c
                return (
                  <th
                    key={c}
                    className={on(id) ? 'picked' : was(id) ? 'prior' : ''}
                  >
                    {mode === 'col' ? (
                      <button
                        aria-label={name + ' ' + c}
                        aria-pressed={!!on(id)}
                        onClick={() => pick(id)}
                      >
                        {c}
                      </button>
                    ) : (
                      c
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const row = name + ':' + i
              return (
                <tr
                  key={i}
                  className={on(row) ? 'picked' : was(row) ? 'prior' : ''}
                >
                  {cols.map((c, j) => {
                    const id = name + '.' + c + ':' + i
                    const state = on(id) ? 'picked' : was(id) ? 'prior' : ''
                    return (
                      <td
                        key={c}
                        className={state}
                        onClick={
                          mode === 'row'
                            ? (e) => {
                                if (!e.target.closest('button')) pick(row)
                              }
                            : undefined
                        }
                        style={
                          mode === 'row' ? { cursor: 'pointer' } : undefined
                        }
                      >
                        {mode === 'cell' ? (
                          <button
                            aria-label={[
                              name,
                              'row',
                              i + 1,
                              c,
                              r[c] ?? 'NULL',
                            ].join(' ')}
                            aria-pressed={!!on(id)}
                            onClick={() => pick(id)}
                          >
                            {show(r[c])}
                          </button>
                        ) : mode === 'row' && !j ? (
                          <button
                            aria-pressed={!!on(row)}
                            aria-label={`${name} row ${i + 1}`}
                            onClick={() => pick(row)}
                          >
                            {show(r[c])}
                          </button>
                        ) : (
                          show(r[c])
                        )}
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function Place({ part, state, set, locked }) {
  const [held, setHeld] = useState(null)
  const pool = part.pool.filter((c) => !state[c])
  const drop = (table, fact = held) => {
    if (!fact || locked) return
    set({ ...state, [fact]: table })
    setHeld(null)
  }
  return (
    <>
      <Sheet
        grid={{
          name: part.sheet,
          cols: Object.keys(part.flat[0]),
          rows: part.flat,
        }}
      />
      <div className="build-pool" role="group" aria-label="Facts to place">
        <strong>Facts</strong>
        {pool.map((c) => (
          <button
            key={c}
            className="build-chip"
            draggable
            aria-pressed={held === c}
            onDragStart={() => setHeld(c)}
            onClick={() => setHeld(held === c ? null : c)}
          >
            {c}
          </button>
        ))}
        {!pool.length && <span>Every fact has a table.</span>}
      </div>
      <div className="build-tables">
        {part.tables.map((t) => (
          <div
            key={t.name}
            className={'build-table' + (held ? ' ready' : '')}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => drop(t.name)}
          >
            <button
              className="build-drop"
              disabled={!held || locked}
              onClick={() => drop(t.name)}
            >
              <strong>{t.name}</strong>
              <small>
                {held ? `Put ${held} here` : 'one row per ' + t.key.join(' + ')}
              </small>
            </button>
            <div className="build-held">
              {t.key.map((c) => (
                <span key={c} className="build-chip fixed">
                  {c} · key
                </span>
              ))}
              {(t.fixed || []).map((c) => (
                <span key={c} className="build-chip fixed">
                  {c}
                </span>
              ))}
              {part.pool
                .filter((c) => state[c] === t.name)
                .map((c) => (
                  <button
                    key={c}
                    className="build-chip placed"
                    disabled={locked}
                    aria-label={`Take ${c} out of ${t.name}`}
                    onClick={() => set({ ...state, [c]: null })}
                  >
                    {c}
                    <X size={13} />
                  </button>
                ))}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

const marks = { pk: 'PK', uq: 'UQ', nn: 'NN' }
const legend = {
  pk: 'PK · primary key',
  uq: 'UQ · unique together',
  nn: 'NN · required',
}
function Design({ part, state, set, locked }) {
  const flags = (part.flags || '').split(' ')
  const put = (k, patch) =>
    set({
      ...state,
      cols: { ...state.cols, [k]: { ...state.cols[k], ...patch } },
    })
  return (
    <>
      {part.tables && (
        <div className="build-tables">
          {part.tables.map((t) => {
            const fixed = locked || !part.flags || part.lock?.includes(t.name)
            return (
              <div key={t.name} className="build-table">
                <div className="build-drop">
                  <strong>{t.name}</strong>
                </div>
                {t.cols.map((c) => {
                  const k = t.name + '.' + c
                  const f = state.cols[k] || {}
                  return (
                    <div key={c} className="build-col">
                      <code>{c}</code>
                      <span>
                        {Object.keys(marks).map((m) =>
                          flags.includes(m) && !fixed ? (
                            <button
                              key={m}
                              className="build-flag"
                              title={legend[m]}
                              aria-label={`${k} ${legend[m]}`}
                              aria-pressed={!!f[m]}
                              onClick={() => put(k, { [m]: !f[m] })}
                            >
                              {marks[m]}
                            </button>
                          ) : (
                            f[m] && (
                              <span key={m} className="build-flag set">
                                {marks[m]}
                              </span>
                            )
                          ),
                        )}
                        {flags.includes('ref') && !fixed ? (
                          <select
                            aria-label={k + ' refers to'}
                            value={f.ref || ''}
                            onChange={(e) =>
                              put(k, { ref: e.target.value || undefined })
                            }
                          >
                            <option value="">no reference</option>
                            {part.tables
                              .filter((o) => o !== t)
                              .map((o) => (
                                <option key={o.name} value={o.name}>
                                  → {o.name}
                                </option>
                              ))}
                          </select>
                        ) : (
                          f.ref && (
                            <span className="build-flag set">→ {f.ref}</span>
                          )
                        )}
                        {flags.includes('del') && f.ref && !fixed && (
                          <select
                            aria-label={k + ' on delete'}
                            value={f.del || 'restrict'}
                            onChange={(e) => put(k, { del: e.target.value })}
                          >
                            <option value="restrict">ON DELETE RESTRICT</option>
                            <option value="cascade">ON DELETE CASCADE</option>
                            <option value="setnull">ON DELETE SET NULL</option>
                          </select>
                        )}
                      </span>
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>
      )}
      {part.flags && (
        <p className="build-legend">
          {flags
            .filter((f) => legend[f])
            .map((f) => legend[f])
            .join('  ·  ')}
        </p>
      )}
      {part.rules && (
        <div className="build-rules" role="group" aria-label="Rules">
          {part.rules.map((r) => (
            <label key={r.id}>
              <input
                type="checkbox"
                disabled={locked}
                checked={!!state.rules[r.id]}
                onChange={() =>
                  set({
                    ...state,
                    rules: { ...state.rules, [r.id]: !state.rules[r.id] },
                  })
                }
              />
              <code>{r.label}</code>
            </label>
          ))}
        </div>
      )}
    </>
  )
}

function Rows({ part, state, set, locked }) {
  return part.grids.map((g) => {
    const cols = Object.keys(g.rows[0])
    const open = g.edit || Object.keys(g.domain)
    return (
      <div key={g.name} className="build-sheet entry">
        <div>
          <Table size={18} />
          {g.name}
          <small>your rows</small>
        </div>
        <div className="build-scroll">
          <table aria-label={g.name}>
            <thead>
              <tr>
                {cols.map((c) => (
                  <th key={c}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {state[g.name].map((r, i) => (
                <tr key={i}>
                  {cols.map((c) => (
                    <td key={c}>
                      {open.includes(c) ? (
                        <select
                          aria-label={`${g.name} row ${i + 1} ${c}`}
                          disabled={locked}
                          value={
                            g.domain[c].indexOf(r[c]) < 0
                              ? ''
                              : g.domain[c].indexOf(r[c])
                          }
                          onChange={(e) =>
                            set({
                              ...state,
                              [g.name]: state[g.name].map((x, j) =>
                                j === i
                                  ? {
                                      ...x,
                                      [c]:
                                        e.target.value === ''
                                          ? undefined
                                          : g.domain[c][e.target.value],
                                    }
                                  : x,
                              ),
                            })
                          }
                        >
                          <option value="">choose</option>
                          {g.domain[c].map((v, j) => (
                            <option key={j} value={j}>
                              {v === null ? 'NULL' : v}
                            </option>
                          ))}
                        </select>
                      ) : (
                        show(r[c])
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
  })
}

function Predict({ part, state, set, locked, marks }) {
  return (
    <div className="build-predict">
      {part.cells.map((c, i) => (
        <label key={i} className={marks ? (marks[i] ? 'right' : 'wrong') : ''}>
          <span>{c.label}</span>
          {c.options ? (
            <select
              disabled={locked}
              value={state[i] ?? ''}
              onChange={(e) => set({ ...state, [i]: e.target.value })}
            >
              <option value="">choose</option>
              {c.options.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          ) : (
            <input
              inputMode="numeric"
              autoComplete="off"
              disabled={locked}
              value={state[i] ?? ''}
              onChange={(e) => set({ ...state, [i]: e.target.value })}
            />
          )}
          {marks &&
            (marks[i] ? (
              <CheckCircle size={18} aria-label="matches" />
            ) : (
              <XCircle size={18} aria-label="does not match" />
            ))}
        </label>
      ))}
    </div>
  )
}

function Script({ part, state, set, locked }) {
  const label = (id) => part.cards.find((c) => c.id === id).label
  const move = (i, d) => {
    const next = [...state]
    ;[next[i], next[i + d]] = [next[i + d], next[i]]
    set(next)
  }
  const spare = part.cards.filter((c) => !state.includes(c.id))
  return (
    <div className="build-script">
      <div role="group" aria-label="Available steps">
        <strong>Available</strong>
        {spare.map((c) => (
          <button
            key={c.id}
            className="build-card"
            disabled={locked}
            onClick={() => set([...state, c.id])}
          >
            <code>{c.label}</code>
          </button>
        ))}
        {!spare.length && <span>Every card is in use.</span>}
      </div>
      <div>
        <strong>Your order</strong>
        <ol>
          {state.map((id, i) => (
            <li key={id} className="build-card">
              <code>{label(id)}</code>
              <span>
                <button
                  disabled={locked || !i}
                  aria-label={`Move step ${i + 1} up`}
                  onClick={() => move(i, -1)}
                >
                  <ArrowUp size={15} />
                </button>
                <button
                  disabled={locked || i === state.length - 1}
                  aria-label={`Move step ${i + 1} down`}
                  onClick={() => move(i, 1)}
                >
                  <ArrowDown size={15} />
                </button>
                <button
                  disabled={locked}
                  aria-label={`Remove step ${i + 1}`}
                  onClick={() => set(state.filter((x) => x !== id))}
                >
                  <X size={15} />
                </button>
              </span>
            </li>
          ))}
        </ol>
        {!state.length && <span>Nothing yet. Add steps from the list.</span>}
      </div>
    </div>
  )
}

function Challenge({ task, onPass }) {
  const [n, setN] = useState(0)
  const [state, setState] = useState(() => initial(task.parts[0]))
  const [out, setOut] = useState(null)
  const [hint, setHint] = useState(false)
  // Reports are recomputed from the tables when a repair is tested.
  const [tested, setTested] = useState(state)
  const part = task.parts[n]
  const step = part.kind === 'mark' ? part.steps[state.step] : part
  const locked = !!out?.done
  const last = n === task.parts.length - 1
  const set = (next) => {
    setState(next)
    setOut(null)
  }
  const header = React.useRef(null)
  const feedback = React.useRef(null)
  function show(ref) {
    requestAnimationFrame(() =>
      ref.current?.scrollIntoView({ block: 'nearest' }),
    )
  }
  const begin = (i) => {
    show(header)
    const fresh = initial(task.parts[i])
    setN(i)
    setState(fresh)
    setTested(fresh)
    setOut(null)
    setHint(false)
  }
  const check = () => {
    const r = verify(part, state)
    setHint(false)
    setOut(r)
    setTested(state)
    if (part.kind === 'mark' && r.ok && !r.done) {
      setState({ ...state, step: state.step + 1 })
      show(header)
    } else show(feedback)
  }
  const props = { part, state, set, locked }
  const context =
    part.context || (['rows', 'mark'].includes(part.kind) ? null : part.grids)
  const trace = out?.results?.find((r) => !r.ok && r.trace)
  return (
    <section className="build" aria-label={task.title}>
      <div className="build-head">
        <h2>{task.title}</h2>
        {task.parts.length > 1 && (
          <span
            className="build-steps"
            aria-label={`Part ${n + 1} of ${task.parts.length}`}
          >
            {task.parts.map((_, i) => (
              <i
                key={i}
                className={
                  i < n || (i === n && locked)
                    ? 'complete'
                    : i === n
                      ? 'current'
                      : ''
                }
              />
            ))}
            Part {n + 1} of {task.parts.length}
          </span>
        )}
      </div>
      <p ref={header} aria-live="polite" className="build-prompt">
        {step.prompt}
      </p>
      {context && (
        <div className="build-data">
          {context.map((g) => (
            <Sheet key={g.name} grid={g} />
          ))}
        </div>
      )}
      {part.kind === 'place' && <Place {...props} />}
      {part.kind === 'design' && <Design {...props} />}
      {part.kind === 'rows' && (
        <div className="build-data">
          <Rows {...props} />
        </div>
      )}
      {part.report && (
        <div className="build-data">
          {part.report(tested).map((g) => (
            <Sheet key={g.name} grid={g} />
          ))}
        </div>
      )}
      {part.kind === 'mark' && (
        <div className="build-data">
          {part.grids.map((g) => (
            <Sheet
              key={g.name}
              grid={g}
              mark={{
                mode: step.mode,
                locked,
                picks: state.picks[state.step],
                prior: state.picks.slice(0, state.step).flat(),
                pick: (id) =>
                  set({
                    ...state,
                    picks: state.picks.map((p, i) =>
                      i === state.step ? toggle(p, id, step.multi) : p,
                    ),
                  }),
              }}
            />
          ))}
        </div>
      )}
      {part.kind === 'predict' && <Predict {...props} marks={out?.marks} />}
      {part.kind === 'script' && <Script {...props} />}
      {hint && !out && (
        <div className="feedback hint" role="status">
          <Lightbulb size={20} />
          <span>{step.hint}</span>
        </div>
      )}
      {out && (
        <div
          ref={feedback}
          className={'feedback' + (out.ok ? '' : ' error')}
          role="status"
        >
          {out.ok ? <CheckCircle size={20} /> : <WarningCircle size={20} />}
          <span>{out.msg}</span>
        </div>
      )}
      {out?.results && (
        <ul className="build-results">
          {out.results.map((r, i) => (
            <li key={i} className={r.ok ? 'right' : 'wrong'}>
              {r.ok ? <CheckCircle size={18} /> : <XCircle size={18} />}
              <span>
                <strong>{r.label}</strong>
                {r.detail && <small>{r.detail}</small>}
              </span>
            </li>
          ))}
        </ul>
      )}
      {trace && (
        <div className="build-trace">
          <strong>Replay · {trace.label}</strong>
          <ol>
            {trace.trace.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ol>
        </div>
      )}
      {out?.grids && (
        <div className="build-data">
          {out.grids.map((g) => (
            <Sheet key={g.name} grid={g} />
          ))}
        </div>
      )}
      <div className="build-actions">
        {locked ? (
          <button className="hint-btn" onClick={() => begin(n)}>
            <ArrowCounterClockwise />
            Try this part again
          </button>
        ) : (
          <span>
            <button
              className="hint-btn"
              aria-expanded={hint}
              onClick={() => {
                setHint(!hint)
                setOut(null)
              }}
            >
              <Lightbulb />
              {hint ? 'Hide hint' : 'Show hint'}
            </button>
            <button className="hint-btn" onClick={() => begin(n)}>
              <ArrowCounterClockwise />
              Start over
            </button>
          </span>
        )}
        {!locked ? (
          <button className="primary" onClick={check}>
            {part.kind === 'script'
              ? 'Run replays'
              : part.kind === 'design'
                ? 'Run tests'
                : 'Check'}
            <ArrowRight />
          </button>
        ) : last ? (
          <button className="primary" onClick={onPass}>
            Finish
            <ArrowRight />
          </button>
        ) : (
          <button className="primary" onClick={() => begin(n + 1)}>
            Next part
            <ArrowRight />
          </button>
        )}
      </div>
    </section>
  )
}

// Independent challenge for one lesson or repair. Calls onPass once the last
// part has been verified and the learner presses Finish.
export function Build({ id, onPass }) {
  const task = buildTasks[id]
  if (!task)
    return (
      <p role="alert">
        Challenge unavailable. Revisit the guided example to continue.
      </p>
    )
  return <Challenge key={id} task={task} onPass={onPass} />
}
