import React, { useState, useRef } from 'react'
import {
  Table,
  Plus,
  Check,
  Key,
  Sun,
  Drop,
  TextAa,
  Minus,
} from '@phosphor-icons/react'
import { Shop, SymbolPair } from './Shop.jsx'
import { Plant } from './art'
import { plants, displayPlants, shelves, symbols, tags } from './model'

const iconSet = [TextAa, Sun, Drop]
function Grid({
  title = 'Plants',
  headers,
  rows,
  select,
  trace,
  action,
  marked = () => false,
  badges = [],
  draft,
  cue,
  toggle = false,
  classic = false,
  children,
}) {
  const render = (body, key, label) => (
    <button
      type="button"
      className="hot"
      aria-label={label}
      aria-pressed={toggle ? marked(key) : undefined}
      onClick={() => action(key)}
    >
      {body}
    </button>
  )
  return (
    <div className={'data-grid ' + (classic ? 'classic' : '')}>
      <div className="grid-name flex items-center gap-2.5">
        <Table size={20} weight="bold" />
        {title}
        {cue ? (
          <span className="count ml-auto">{cue}</span>
        ) : (
          <span className="count ml-auto">
            {rows.length} {rows.length === 1 ? 'row' : 'rows'}
          </span>
        )}
      </div>
      <table aria-label={title}>
        <thead>
          <tr>
            {headers.map((h, i) => {
              const Icon = iconSet[i]
              const body = (
                <span className="flex items-center gap-2">
                  {classic && <Icon size={17} />}
                  {h}
                  {badges[i] && <b className="key-mark">{badges[i]}</b>}
                </span>
              )
              const active = select === 'col'
              return (
                <th key={h} className={active ? 'target' : ''}>
                  {active ? render(body, i) : body}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map(([id, ...cells]) => (
            <tr
              key={id}
              onMouseEnter={() => trace?.(id)}
              onMouseLeave={() => trace?.(null)}
              className={select === 'row' ? 'row-target' : ''}
            >
              {cells.map((cell, i) => {
                const selectable =
                  select === 'cell' || select === i || select === 'row'
                const key = select === 'cell' ? id + '-' + i : id
                const body =
                  typeof cell === 'string' &&
                  plants.some((p) => p[1] === cell) ? (
                    <span className="flex items-center gap-2.5">
                      <Plant className="mini" name={cell} />
                      {cell}
                    </span>
                  ) : (
                    cell
                  )
                const row = select === 'row'
                return (
                  <td
                    key={i}
                    onClick={select === 'col' ? () => action(i) : undefined}
                    className={
                      (select === 'col' ? 'pick-col ' : '') +
                      (selectable ? 'target ' : '') +
                      (marked(id, i) ? 'marked' : '')
                    }
                  >
                    {selectable ? (
                      row && i > 0 ? (
                        <span className="hot" onClick={() => action(key)}>
                          {body}
                        </span>
                      ) : (
                        render(
                          body,
                          key,
                          row
                            ? cells.join(', ')
                            : select === 3
                              ? cells[1] + ', ' + cell
                              : undefined,
                        )
                      )
                    ) : (
                      body
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
          {draft && (
            <tr className="draft-row" aria-label="New link">
              {['plant', 'tag'].map((name, i) => (
                <td key={name}>
                  {draft[i] ? (
                    <strong>
                      <Check size={15} weight="bold" />
                      {draft[i]}
                    </strong>
                  ) : (
                    'Choose a ' + name
                  )}
                </td>
              ))}
            </tr>
          )}
        </tbody>
      </table>
      {children}
    </div>
  )
}
function FirstTable({ state, action, done }) {
  const [hover, setHover] = useState(false)
  const [preview, setPreview] = useState(null)
  const [pin, setPin] = useState(null)
  const focused = preview ?? pin ?? state.added.at(-1)
  function add(id) {
    setPin(id)
    if (!state.added.includes(id)) action(id)
  }
  const destination = useRef()
  const gesture = useRef(null)
  const suppressClick = useRef(false)
  const overTable = (e) => {
    const box = destination.current.getBoundingClientRect()
    return (
      e.clientX >= box.left &&
      e.clientX <= box.right &&
      e.clientY >= box.top &&
      e.clientY <= box.bottom
    )
  }
  function start(e) {
    if (!e.isPrimary || e.button !== 0 || e.currentTarget.disabled) return
    suppressClick.current = false
    gesture.current = { x: e.clientX, y: e.clientY, pointer: e.pointerId }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function move(e) {
    const g = gesture.current
    if (!g || g.pointer !== e.pointerId) return
    const dx = e.clientX - g.x,
      dy = e.clientY - g.y
    if (!suppressClick.current && Math.hypot(dx, dy) < 6) return
    suppressClick.current = true
    const el = e.currentTarget
    el.classList.add('held')
    el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'
    setHover(overTable(e))
  }
  function release(e, id) {
    if (gesture.current?.pointer !== e.pointerId) return
    gesture.current = null
    const el = e.currentTarget
    el.classList.remove('held')
    el.style.transform = ''
    setHover(false)
    if (id && suppressClick.current && overTable(e)) add(id)
  }
  const rows = [
    plants[0],
    ...state.added.map((id) => plants.find((p) => p[0] === id)),
  ]
  return (
    <div className="first">
      <div className="plant-row">
        {displayPlants.map(([id, name]) => {
          const added = state.added.includes(id)
          return (
            <button
              className={
                'plant ' +
                (added ? 'planted ' : '') +
                (added && focused === id ? 'matched' : '')
              }
              key={id}
              onMouseEnter={() => {
                if (added) setPreview(id)
              }}
              onMouseLeave={() => setPreview(null)}
              onPointerDown={added ? undefined : start}
              onPointerMove={move}
              onPointerUp={(e) => release(e, id)}
              onLostPointerCapture={(e) => release(e)}
              onPointerCancel={(e) => release(e)}
              onClick={(e) => {
                if (added || !suppressClick.current || e.detail === 0) add(id)
              }}
              aria-label={added ? 'Trace ' + name + ' row' : 'Add ' + name}
            >
              <span className="sprite">
                <Plant name={name} />
                <span className="badge">
                  {added ? (
                    <Check size={14} weight="bold" />
                  ) : (
                    <Plus size={14} weight="bold" />
                  )}
                </span>
              </span>
              {name}
            </button>
          )
        })}
      </div>
      <div
        className={'destination ' + (hover ? 'dragging' : '')}
        ref={destination}
      >
        <Grid
          headers={['Name', 'Sunlight', 'Water every']}
          classic
          select={state.added.length ? 'row' : undefined}
          trace={setPreview}
          action={setPin}
          marked={(id) => id === focused}
          rows={rows.map(([id, name, light, days]) => [
            id,
            name,
            light,
            days + ' days',
          ])}
        >
          {!done && (
            <div className="dropbox">
              <Plus size={16} weight="bold" />
              Drop a plant here
            </div>
          )}
        </Grid>
      </div>
    </div>
  )
}
function TestRule({ shelvesPerPlant, minimum }) {
  const [count, setCount] = useState(shelvesPerPlant ? 1 : 2)
  const [blocked, setBlocked] = useState('')
  const max = shelvesPerPlant ? 1 : 4
  function change(to) {
    if (to < minimum)
      return setBlocked(
        shelvesPerPlant
          ? 'The inner bar requires one shelf for this plant.'
          : 'The inner bar requires at least one plant on this shelf.',
      )
    if (to > max)
      return setBlocked('The outer bar limits this plant to one shelf.')
    setBlocked('')
    setCount(to)
  }
  const unit = shelvesPerPlant ? 'shelf' : 'plant'
  const plural = count === 1 ? unit : shelvesPerPlant ? 'shelves' : 'plants'
  return (
    <div className="rule-test">
      <div className="specimen">
        {shelvesPerPlant ? (
          <Plant name="Daisy" />
        ) : (
          plants
            .slice(0, count)
            .map(([id, name]) => <Plant name={name} key={id} />)
        )}
        {(!shelvesPerPlant || count === 1) && <div className="rack" />}
        {!shelvesPerPlant && !count && <span>Empty shelf</span>}
      </div>
      <div className="test-controls">
        <button
          aria-label={'Remove a ' + unit}
          onClick={() => change(count - 1)}
          disabled={!count}
        >
          <Minus size={17} />
        </button>
        <strong>
          {count} {plural}
        </strong>
        <button
          aria-label={'Add a ' + unit}
          onClick={() => change(count + 1)}
          disabled={!shelvesPerPlant && count === 4}
        >
          <Plus size={17} />
        </button>
      </div>
      <p role="status" className={blocked ? 'denied' : ''}>
        {blocked ||
          (shelvesPerPlant
            ? count
              ? 'Can Daisy go without a shelf? Try removing it.'
              : 'Daisy is waiting. With no shelf, shelf_id is NULL.'
            : count === 4
              ? 'All four pots fit. The fork sets no specific upper limit.'
              : count === 0
                ? 'An empty shelf is allowed. The circle means zero.'
                : 'Try emptying the shelf. Does the diagram allow it?')}
      </p>
    </div>
  )
}
function Diagram({ index, step, done, action }) {
  // The optional tester must apply the proposed rule even while its symbol is hidden.
  const left = index === 8 ? 0 : 1,
    right = index === 8 && step > 0 ? 3 : 2
  const focusLeft = index === 7 ? step >= 1 : step === 0
  return (
    <>
      <div className="diagram flex items-center justify-center">
        <div className="node">
          <Table />
          Shelves
        </div>
        <span
          className={focusLeft && !done ? 'focus-end' : ''}
          aria-label={
            index === 8 && focusLeft && !done
              ? 'Choose the shelves end'
              : 'Shelves: ' + symbols[left]
          }
          role="img"
        >
          {index === 8 && focusLeft && !done ? (
            '?'
          ) : (
            <SymbolPair type={left} flip />
          )}
        </span>
        <i />
        <span
          className={!focusLeft && !done ? 'focus-end' : ''}
          aria-label={
            index === 8 && !focusLeft && !done
              ? 'Choose the plants end'
              : 'Plants: ' + symbols[right]
          }
          role="img"
        >
          {index === 8 && !focusLeft && !done ? (
            '?'
          ) : (
            <SymbolPair type={right} />
          )}
        </span>
        <div className="node">
          <Table />
          Plants
        </div>
      </div>
      {!done && (
        <div className="choices">
          {symbols.map((s, i) => (
            <button key={s} onClick={() => action(i)}>
              {index === 8 && <SymbolPair type={i} flip={focusLeft} />}
              {s}
            </button>
          ))}
        </div>
      )}
      <div className="test-block">
        <span className="eyebrow">Optional · Try the rule with + and −</span>
        <TestRule
          key={step}
          shelvesPerPlant={focusLeft}
          minimum={focusLeft ? left : right === 3 ? 1 : 0}
        />
      </div>
      {done && (
        <p>
          One plant → {symbols[left].toLowerCase()}{' '}
          {left === 1 ? 'shelf' : 'shelves'}
          <br />
          One shelf → {symbols[right].toLowerCase()} plants
        </p>
      )}
    </>
  )
}
function Links({ rows }) {
  return (
    <div className="link-layer" aria-hidden="true">
      {rows.map(([from, to]) => {
        const y1 = 110.5 + from * 49,
          y2 = 110.5 + to * 49
        return (
          <svg key={from + '-' + to}>
            <path pathLength="1" d={`M0 ${y1} C31 ${y1} 23 ${y2} 54 ${y2}`} />
            <circle cx="0" cy={y1} r="4" />
            <circle cx="54" cy={y2} r="4" />
          </svg>
        )
      })}
    </div>
  )
}
function Library({ action, done }) {
  return (
    <div className="library">
      {['flat', 'split'].map((choice, i) => (
        <button
          key={choice}
          disabled={done}
          className={done && i ? 'marked' : ''}
          onClick={() => action(choice)}
        >
          <strong>
            {i ? 'Books and Branches' : 'Books only'}
            {done && i === 1 && <Check size={18} />}
          </strong>
          <span>Books</span>
          <p>
            {i
              ? 'book_id, title, branch_id'
              : 'book_id, title, branch_id, address'}
          </p>
          {i === 1 && (
            <>
              <span>Branches</span>
              <p>branch_id, address</p>
            </>
          )}
        </button>
      ))}
    </div>
  )
}
export function Exercise({ index, state, action, done, order }) {
  const { step, selected, pairs } = state
  const [pairHover, setPairHover] = useState(null)
  const [pinnedPair, setPinnedPair] = useState(null)
  const displayedPair = done
    ? (pairHover ?? pinnedPair ?? pairs.at(-1)?.join('-'))
    : null
  const traced = displayedPair ? displayedPair.split('-').map(Number) : selected
  const main =
    index === 1 && order?.length === 3
      ? [plants[0], ...order.map((id) => plants.find((p) => p[0] === id))]
      : plants.slice(0, 4)
  const simple = main.map(([id, name, , , s]) => [id, name, s])
  const active = done ? undefined : action
  const choices = (list) => (
    <div className="choices">
      {!done &&
        list.map((v) => (
          <button key={v} onClick={() => action(v)}>
            {v}
          </button>
        ))}
    </div>
  )
  const lines = simple.flatMap(([id, , shelf], row) => {
    const show =
      index === 6 ? selected.includes(id) : index === 11 && shelf === 8
    return show ? [[row, shelves.findIndex(([sid]) => sid === shelf)]] : []
  })
  const dual = (plantProps, shelfProps) => (
    <div className="dual connected">
      <Grid headers={['name', 'shelf_id']} rows={simple} {...plantProps} />
      <Links rows={lines} />
      <Grid
        title="Shelves"
        headers={['shelf_id', 'label']}
        rows={shelves.map(([id, label]) => [
          id,
          id,
          index === 11 && step >= 2 && id === 8 ? 'South' : label,
        ])}
        {...shelfProps}
      />
    </div>
  )
  switch (index) {
    case 0:
      return (
        <FirstTable
          key={state.added.length === 0 ? 'empty' : 'playing'}
          {...{ state, action, done }}
        />
      )
    case 1:
      return (
        <Grid
          classic
          headers={['Name', 'Sunlight', 'Water every']}
          rows={main.map(([id, name, light, d]) => [
            id,
            name,
            light,
            d + ' days',
          ])}
          select={['row', 'col', 'cell'][step]}
          action={action}
          marked={(id, i) =>
            done
              ? id === 12 && i === 2
              : step === 1
                ? id === 12
                : step === 2 && i === 2
          }
        />
      )
    case 2:
    case 3:
      return (
        <>
          <Grid
            headers={['name', 'water_days']}
            rows={main.map(([id, n, , d]) => [
              id,
              n,
              index === 3 && id === 11 ? (done ? 'NULL' : '?') : d,
            ])}
            marked={(id, i) =>
              index === 2 ? done || i === 1 - step : id === 11 && i === 1
            }
          />
          {index === 2
            ? choices(['Text', 'Integer', 'Boolean'])
            : choices(['0', 'NULL', "'' (empty text)"])}
        </>
      )
    case 4:
      return (
        <>
          <Grid
            headers={[
              step ? (
                <span className="flex items-center gap-1" key="pk">
                  <Key />
                  plant_id
                </span>
              ) : (
                'plant_id'
              ),
              'name',
              'water_days',
            ]}
            rows={[
              ...plants.map(([id, n, , d]) => [id, id, n, d]),
              ...(step ? [[16, done ? 16 : '?', 'Fern', 3]] : []),
            ]}
            select={step === 0 ? 'col' : null}
            action={action}
            marked={(id, i) =>
              state.error && step === 0
                ? [11, 15].includes(id) && i > 0
                : step > 0 && i === 0
            }
          />
          {step > 0 && choices(['15', '16', 'NULL'])}
        </>
      )
    case 5:
      if (step >= 2) return <Shop guide action={action} done={done} />
      return (
        <div className={step ? 'dual keys tracing' : 'dual keys'}>
          <Grid
            headers={['plant_id', 'name', 'shelf_id']}
            badges={['PK', null, step ? 'FK' : null]}
            rows={simple.map((row) => [row[0], ...row])}
            select={step === 0 ? 'col' : null}
            marked={(id, i) => step === 1 && id === 12 && i === 2}
            action={action}
          />
          <Grid
            title="Shelves"
            headers={['shelf_id', 'label']}
            badges={['PK']}
            rows={shelves.map(([id, label]) => [id, id, label])}
            select={step === 1 ? 'row' : null}
            action={action}
          />
        </div>
      )
    case 6:
      return (
        <>
          {dual(
            {
              select: active ? 'row' : null,
              action,
              toggle: true,
              marked: (id) => selected.includes(id),
            },
            { marked: (id) => id === 8 },
          )}
          {!done && (
            <button className="primary" onClick={() => action('check')}>
              Check selection
            </button>
          )}
        </>
      )
    case 7:
    case 8:
      return <Diagram {...{ index, step, done, action }} />
    case 9:
      return (
        <div className="junction">
          <div className="dual">
            {[main.slice(1, 3), tags].map((list, side) => (
              <Grid
                key={side}
                title={side ? 'Tags' : 'Plants'}
                headers={['id', side ? 'tag' : 'name']}
                rows={list.map(([id, n]) => [id, id, n])}
                cue={done ? null : selected[side] ? '✓ Selected' : 'Pick a row'}
                select={active ? 'row' : null}
                toggle={!done}
                action={(id) => {
                  setPinnedPair(null)
                  setPairHover(null)
                  action({ side, id })
                }}
                marked={(id) => id === traced[side]}
              />
            ))}
          </div>
          <div className="feeds" aria-hidden="true">
            <span>↓</span>
            <span>↓</span>
          </div>
          <Grid
            title="Plant_tags"
            select={done ? 'row' : null}
            trace={done ? setPairHover : undefined}
            action={setPinnedPair}
            marked={(id) => id === displayedPair}
            headers={['plant_id', 'tag_id']}
            badges={['FK', 'FK']}
            draft={done ? null : selected}
            rows={pairs.map(([a, b]) => [a + '-' + b, a, b])}
          />
          {done && (
            <p className="pair-note">
              Select a row in Plant_tags to trace its two IDs back to the tables
              above.
            </p>
          )}
        </div>
      )
    case 10:
    case 11:
      if (index === 11 && step >= 3)
        return <Library action={action} done={done} />
      if (index === 11 && step)
        return (
          <>
            {dual(
              { marked: (id, i) => [12, 13].includes(id) && i === 1 },
              {
                select: step === 1 ? 1 : null,
                action,
                marked: (id) => id === 8,
              },
            )}
            {step === 2 && (
              <button className="primary" onClick={() => action('example')}>
                Try a library example
              </button>
            )}
          </>
        )
      return (
        <Grid
          headers={['plant_id', 'name', 'shelf_id', 'label']}
          rows={simple.map(([id, n, s]) => [
            id,
            id,
            n,
            s,
            (step && id === 12) || (done && id === 13)
              ? 'South'
              : shelves.find((r) => r[0] === s)[1],
          ])}
          select={done ? null : index === 10 ? 3 : 'col'}
          action={action}
          marked={(id, i) => i === 3 && step && [12, 13].includes(id)}
        />
      )
  }
}
