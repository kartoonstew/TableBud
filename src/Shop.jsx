import React, { useState, useRef, useReducer, useLayoutEffect } from 'react'
import {
  ArrowLeft,
  ArrowCounterClockwise,
  ArrowBendDownRight,
  Table,
  WarningCircle,
  CaretDown,
  HandGrabbing,
  ArrowsClockwise,
} from '@phosphor-icons/react'
import { Plant } from './art'
import { shelves, symbols } from './model'
import {
  stock,
  newShop,
  shelfContents,
  shelfName,
  plantName,
  updateShop,
} from './shopModel'
import './shop.css'

export function SymbolPair({ type, flip = false }) {
  const zero = type % 2 === 0,
    many = type > 1
  return (
    <svg className="symbol" viewBox="0 0 68 34" aria-hidden="true">
      <g
        stroke="currentColor"
        fill="none"
        strokeWidth="2.5"
        transform={flip ? 'translate(68) scale(-1 1)' : undefined}
      >
        <path d={zero ? 'M0 17H24 M38 17H68' : 'M0 17H68'} />
        {zero ? <circle cx={31} cy={17} r={7} /> : <path d="M31 4V30" />}
        <path d={many ? 'M67 4L46 17L67 30' : 'M53 4V30'} />
      </g>
    </svg>
  )
}

// Pointer capture lets the same pot move with a mouse, pen or finger.
function Pots({ shop, dispatch, move, trace, active, guide, done }) {
  const drag = useRef(null)
  const dragged = useRef(false)
  const board = useRef()
  const [over, setOver] = useState()
  const last = useRef(new Map())
  const dropped = useRef(false)
  // Keep the same pot visible while a table edit changes its position.
  useLayoutEffect(() => {
    const next = new Map()
    for (const el of board.current.querySelectorAll('[data-pot]')) {
      const id = el.dataset.pot
      const lane = el.closest('[data-slot]')
      const x = lane.offsetLeft + el.offsetLeft + el.offsetWidth / 2
      if (
        last.current.has(id) &&
        !dropped.current &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        const delta = last.current.get(id) - x
        if (delta)
          el.animate(
            [
              { translate: delta + 'px 0' },
              { translate: delta * 0.5 + 'px -16px' },
              { translate: '0 0' },
            ],
            { duration: 410, easing: 'ease-in-out' },
          )
      }
      next.set(id, x)
    }
    last.current = next
    dropped.current = false
  }, [shop])
  const lanes = shop.allowNull ? [...shelves, [null, 'Bench']] : shelves
  const selected = guide && !done ? 13 : shop.picked
  function pick(id) {
    dispatch({ kind: 'pick', plant: id })
  }
  function place(id, shelf) {
    move(id, shelf)
  }
  function target(e) {
    const slot = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest('[data-slot]')
    if (slot && board.current.contains(slot))
      return lanes[Number(slot.dataset.slot)][0]
  }
  function begin(e, id) {
    if (!e.isPrimary || e.button !== 0) return
    dragged.current = false
    drag.current = { pointer: e.pointerId, x: e.clientX, y: e.clientY, id }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function follow(e) {
    const d = drag.current
    if (!d || e.pointerId !== d.pointer) return
    const x = e.clientX - d.x,
      y = e.clientY - d.y
    if (!dragged.current && Math.hypot(x, y) < 5) return
    if (!dragged.current) pick(d.id)
    dragged.current = true
    e.currentTarget.classList.add('carried')
    e.currentTarget.style.transform = 'translate(' + x + 'px,' + y + 'px)'
    setOver(target(e))
  }
  function end(e, cancel = false) {
    const d = drag.current
    if (!d || e.pointerId !== d.pointer) return
    const shelf = target(e)
    drag.current = null
    e.currentTarget.style.transform = ''
    e.currentTarget.classList.remove('carried')
    setOver(undefined)
    if (!cancel && dragged.current && shelf !== undefined) {
      dropped.current = true
      place(d.id, shelf)
    }
    trace(null)
  }
  return (
    <div
      className="shelf-board"
      ref={board}
      style={{ '--lanes': lanes.length }}
    >
      {lanes.map(([shelf, label], slot) => {
        const items = shelfContents(shop, shelf)
        return (
          <div
            key={label}
            data-slot={slot}
            className={
              'lane ' +
              (shelf === over ? 'landing ' : '') +
              (shelf === null ? 'bench' : '')
            }
          >
            <button
              className="place"
              disabled={done}
              aria-label={
                (selected
                  ? 'Move ' + plantName(selected) + ' to '
                  : 'Inspect ') + label
              }
              onClick={() =>
                selected
                  ? place(selected, shelf)
                  : dispatch({ kind: 'shelf', shelf })
              }
            >
              <span className="plank" />
              <strong>{label}</strong>
              <small>{shelf ?? 'NULL'}</small>
            </button>
            <div
              className="occupants"
              style={{ '--pots': Math.max(items.length, 1) }}
            >
              {items.length === 0 && (
                <span className="empty">
                  {shelf === null ? 'No shelf' : 'Empty'}
                </span>
              )}
              {items.map(([id, name]) => (
                <button
                  data-pot={id}
                  key={id}
                  disabled={done || (guide && id !== 13)}
                  className={
                    'pot ' +
                    (active(id) ? 'lit ' : '') +
                    (selected === id ? 'picked' : '')
                  }
                  aria-label={'Pick up ' + name + ' on ' + label}
                  title={name}
                  onPointerDown={(e) => begin(e, id)}
                  onPointerMove={follow}
                  onPointerUp={(e) => end(e)}
                  onLostPointerCapture={(e) => end(e, true)}
                  onPointerCancel={(e) => end(e, true)}
                  onMouseEnter={() => {
                    if (!drag.current) trace({ plant: id })
                  }}
                  onMouseLeave={() => trace(null)}
                  onClick={(e) => {
                    if (!dragged.current || e.detail === 0) pick(id)
                  }}
                >
                  <Plant name={name} />
                </button>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function Cords({ shop, active }) {
  return (
    <svg
      aria-hidden="true"
      className="cords"
      viewBox="0 0 104 168"
      preserveAspectRatio="none"
    >
      {stock.map(([id], i) => {
        const j = shelves.findIndex(([sid]) => sid === shop.locations[id])
        if (j < 0) return null
        const y = 21 + 42 * i,
          end = 21 + 42 * j
        return (
          <g key={id + '-' + j} className={active(id) ? 'live' : ''}>
            <path pathLength="1" d={`M0 ${y} C52 ${y} 52 ${end} 104 ${end}`} />
            <circle cx="0" cy={y} r="3.4" />
            <circle cx="104" cy={end} r="3.4" />
          </g>
        )
      })}
    </svg>
  )
}
function LiveTables({
  shop,
  move,
  trace,
  dispatch,
  active,
  litShelf,
  guide,
  done,
}) {
  return (
    <div className="shop-tables">
      <div className="record">
        <h3>
          <Table size={18} /> Plants
        </h3>
        <div className="fields">
          <span>Name</span>
          <span>
            shelf_id <b title="Foreign key">FK</b>
          </span>
        </div>
        {stock.map(([id, name]) => {
          const loc = shop.locations[id]
          return (
            <div
              className={'record-row ' + (active(id) ? 'lit' : '')}
              key={id}
              onMouseEnter={() => trace({ plant: id })}
              onMouseLeave={() => trace(null)}
            >
              <button
                disabled={done || (guide && id !== 13)}
                onClick={() => dispatch({ kind: 'pick', plant: id })}
              >
                <Plant name={name} className="mini" />
                {name}
              </button>
              <label className="select-wrap">
                <select
                  aria-label={name + ' shelf ID'}
                  value={loc ?? 'NULL'}
                  disabled={done || (guide && id !== 13)}
                  onChange={(e) => {
                    trace(null)
                    move(
                      id,
                      e.target.value === 'NULL' ? null : Number(e.target.value),
                    )
                  }}
                >
                  {shelves.map(([sid]) => (
                    <option key={sid} value={sid}>
                      {sid}
                    </option>
                  ))}
                  {!guide && <option value="NULL">NULL</option>}
                  <option value={9}>9</option>
                </select>
                {!done && (!guide || id === 13) && <CaretDown size={13} />}
              </label>
            </div>
          )
        })}
      </div>
      <Cords shop={shop} active={active} />
      <div className="record shelf-record">
        <h3>
          <Table size={18} /> Shelves
        </h3>
        <div className="fields">
          <span>
            <b title="Primary key">PK</b> shelf_id
          </span>
          <span>Label</span>
        </div>
        {shelves.map(([sid, label]) => (
          <button
            className={'record-row ' + (litShelf(sid) ? 'lit' : '')}
            key={sid}
            onMouseEnter={() => trace({ shelf: sid })}
            onMouseLeave={() => trace(null)}
            disabled={done}
            onClick={() =>
              guide || shop.picked
                ? move(guide ? 13 : shop.picked, sid)
                : dispatch({ kind: 'shelf', shelf: sid })
            }
          >
            <span>{sid}</span>
            <span>{label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export function RuleDiagram({ shop, dispatch }) {
  const sides = [
    ['Plants per shelf', shop.requireStock ? 3 : 2, 'requireStock'],
    ['Shelves per plant', shop.allowNull ? 0 : 1, 'allowNull'],
  ]
  return (
    <div className="rules">
      <span className="rule-title">Plants</span>
      {sides.map(([title, type, kind], i) => (
        <React.Fragment key={kind}>
          {i === 1 && <div className="wire" />}
          <button
            onClick={() => dispatch({ kind })}
            aria-label={title + ', ' + symbols[type] + '. Change minimum'}
          >
            <SymbolPair type={type} flip={!i} />
            <span>
              {title}
              <strong>
                {symbols[type]} <ArrowsClockwise size={14} />
              </strong>
            </span>
          </button>
        </React.Fragment>
      ))}
      <span className="rule-title">Shelves</span>
    </div>
  )
}

export function Shop({ guide = false, action, back, done = false }) {
  const [sandbox, dispatch] = useReducer(updateShop, null, newShop)
  const shop = done
    ? updateShop(newShop(), { kind: 'move', plant: 13, shelf: 2 })
    : sandbox
  const [hover, trace] = useState(null)
  const focus = hover ?? shop
  const active = (id) =>
    focus.plant != null
      ? focus.plant === id
      : focus.shelf === shop.locations[id]
  const litShelf = (sid) =>
    focus.plant != null
      ? shop.locations[focus.plant] === sid
      : focus.shelf === sid
  function move(plant, shelf) {
    trace(null)
    if (guide) {
      action(String(shelf))
      return
    }
    dispatch({ kind: 'move', plant, shelf })
  }
  const body = (
    <div className="shop">
      <Pots {...{ shop, dispatch, trace, move, active, guide, done }} />
      <LiveTables
        {...{ shop, move, trace, dispatch, active, litShelf, guide, done }}
      />
      {guide && done && (
        <div className="shop-log">
          <ArrowBendDownRight size={19} />
          <code>Daisy.shelf_id 8 → 2</code> Sunny now holds just the cactus.
        </div>
      )}
      {!guide && (
        <>
          <div
            className={'shop-log ' + (shop.error ? 'blocked' : '')}
            role="status"
          >
            {shop.error ? (
              <WarningCircle size={20} />
            ) : (
              <ArrowBendDownRight size={20} />
            )}
            {shop.before && (
              <code>
                shelf_id {shop.before.old ?? 'NULL'} →{' '}
                {shop.locations[shop.before.plant] ?? 'NULL'}
              </code>
            )}
            {shop.message}
          </div>
          <RuleDiagram shop={shop} dispatch={dispatch} />
        </>
      )}
    </div>
  )
  if (guide) return body
  return (
    <main className="playground">
      <button className="eyebrow flex items-center gap-2" onClick={back}>
        <ArrowLeft size={15} />
        Back to lesson
      </button>
      <h1>How tables connect</h1>
      <p className="intro">
        Move a plant between shelves, or edit its <strong>shelf_id</strong>.
        Follow the line to see where it lives.
      </p>
      <div className="canvas">
        <div className="toolbar flex items-center">
          <div className="task flex items-center gap-2">
            <HandGrabbing size={20} />
            Drag a plant, or tap it and then a shelf label.
          </div>
          <button
            className="icon ml-auto"
            title="Reset playground"
            aria-label="Reset playground"
            onClick={() => {
              dispatch({ kind: 'reset' })
              trace(null)
            }}
          >
            <ArrowCounterClockwise size={19} />
          </button>
        </div>
        {body}
      </div>
      <p className="play-note">
        The lines show what’s stored now. The crow’s feet show what’s allowed.
        Click either end of the diagram to change the rule.
      </p>
    </main>
  )
}
