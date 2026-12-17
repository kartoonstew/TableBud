// Independent build challenges for lessons 21–44 and the six non-SQL repairs.
// Every check runs the learner's work against rows, probe writes or schedules.
// Nothing here compares control positions to a stored answer.

const K = (r, cols) => cols.map((c) => String(r[c])).join('\u0001')
const T = (cols, rows) => {
  const names = cols.split(' ')
  return rows.map((r) => Object.fromEntries(names.map((c, i) => [c, r[i]])))
}
const G = (name, cols, rows) => ({
  name,
  cols: cols.split(' '),
  rows: T(cols, rows),
})
const blank = (cols, n, fixed = []) =>
  Array.from({ length: n }, (_, i) =>
    Object.fromEntries(cols.split(' ').map((c) => [c, fixed[i]?.[c]])),
  )
const complete = (rows) =>
  rows.every((r) => Object.values(r).every((v) => v !== undefined))
const need = { ok: false, msg: 'Fill every open cell first.' }
const plural = (n, one, many = one + 's') => n + ' ' + (n === 1 ? one : many)

// X → Y holds in these rows when rows agreeing on X always agree on Y.
export function determines(rows, X, Y) {
  const seen = new Map()
  for (const r of rows) {
    const k = K(r, X)
    const v = K(r, Y)
    if (seen.has(k) && seen.get(k) !== v) return false
    seen.set(k, v)
  }
  return true
}
const count = (rows, cols) => new Set(rows.map((r) => K(r, cols))).size
const project = (rows, cols) => [
  ...new Map(rows.map((r) => [K(r, cols), r])).values(),
]
const pick = (rows, cols) =>
  project(rows, cols).map((r) => Object.fromEntries(cols.map((c) => [c, r[c]])))

// ---------- place: each fact goes where its table's key determines it, once
function checkPlace(part, state) {
  const { flat, tables, pool } = part
  const home = (c) => tables.find((t) => t.name === state[c])
  const open = pool.filter((c) => !home(c))
  if (open.length)
    return {
      ok: false,
      msg:
        plural(open.length, 'fact still needs', 'facts still need') +
        ' a table.',
    }
  for (const c of pool) {
    const t = home(c)
    if (determines(flat, t.key, [c])) continue
    const seen = new Map()
    for (const r of flat) {
      const k = K(r, t.key)
      if (seen.has(k) && seen.get(k)[c] !== r[c])
        return {
          ok: false,
          msg: `${t.name} keeps one row per ${t.key.join(' + ')}. ${t.key
            .map((k) => r[k])
            .join(
              ' · ',
            )} would need two values for ${c}: ${seen.get(k)[c]} and ${r[c]}.`,
        }
      seen.set(k, r)
    }
  }
  for (const c of pool) {
    const t = home(c)
    const best = Math.min(
      ...tables
        .filter((u) => determines(flat, u.key, [c]))
        .map((u) => count(flat, u.key)),
    )
    if (count(flat, t.key) === best) continue
    const tally = {}
    for (const r of project(flat, t.key)) tally[r[c]] = (tally[r[c]] || 0) + 1
    const [value, n] = Object.entries(tally).sort((a, b) => b[1] - a[1])[0]
    return {
      ok: false,
      msg: `${c} “${value}” would be written in ${n} rows of ${t.name}. One real-world change would need ${n} edits that must agree.`,
    }
  }
  return {
    ok: true,
    msg: part.done,
    grids: tables.map((t) => {
      const cols = [...t.key, ...pool.filter((c) => state[c] === t.name)]
      return { name: t.name, cols, rows: project(flat, t.key) }
    }),
  }
}

// ---------- design: a small constraint engine replays seed rows and probes
function checkDesign(part, state) {
  if (part.run) return part.run(state)
  const flag = (t, c) => state.cols[t + '.' + c] || {}
  const def = (name) => part.tables.find((t) => t.name === name)
  let db = Object.fromEntries(part.tables.map((t) => [t.name, []]))
  const insert = (name, row) => {
    const t = def(name)
    const rows = db[name]
    const full = Object.fromEntries(t.cols.map((c) => [c, row[c] ?? null]))
    for (const c of t.cols)
      if ((flag(name, c).pk || flag(name, c).nn) && full[c] === null)
        return c + ' is required'
    const pk = t.cols.filter((c) => flag(name, c).pk)
    if (pk.length && rows.some((r) => K(r, pk) === K(full, pk)))
      return 'key ' + pk.join(' + ') + ' is already used'
    const uq = t.cols.filter((c) => flag(name, c).uq)
    if (
      uq.length &&
      uq.every((c) => full[c] !== null) &&
      rows.some((r) => K(r, uq) === K(full, uq))
    )
      return uq.join(' + ') + ' must be unique'
    for (const c of t.cols) {
      const to = flag(name, c).ref
      if (
        to &&
        full[c] !== null &&
        !db[to].some((r) => r[def(to).cols[0]] === full[c])
      )
        return `${to} has no row ${full[c]}`
    }
    for (const rule of part.rules || [])
      if (state.rules[rule.id] && rule.bad(full, rows, db)) return rule.label
    rows.push(full)
    return ''
  }
  const remove = (name, id) => {
    for (const t of part.tables)
      for (const c of t.cols) {
        const f = flag(t.name, c)
        if (f.ref !== name) continue
        const kids = db[t.name].filter((r) => r[c] === id)
        if (!kids.length) continue
        const act = f.del || 'restrict'
        if (act === 'restrict') return `${t.name} still refers to it`
        if (act === 'setnull') {
          if (f.pk || f.nn) return `${t.name}.${c} cannot be left empty`
          kids.forEach((k) => (k[c] = null))
        } else
          for (const k of kids) {
            const why = remove(t.name, k[t.cols[0]])
            if (why) return why
          }
      }
    db[name] = db[name].filter((r) => r[def(name).cols[0]] !== id)
    return ''
  }
  for (const [name, ...row] of part.seed) {
    const t = def(name)
    const why = insert(
      name,
      Object.fromEntries(t.cols.map((c, i) => [c, row[i]])),
    )
    if (why)
      return {
        ok: false,
        msg: `This design refuses a record already on file (${name} ${row[0]}): ${why}.`,
      }
  }
  const results = part.probes.map((p) => {
    const t = def(p.table)
    const before = structuredClone(db)
    const why =
      'del' in p
        ? remove(p.table, p.del)
        : insert(
            p.table,
            Object.fromEntries(t.cols.map((c, i) => [c, p.row[i]])),
          )
    if (why) db = before
    return {
      label: p.label,
      ok: !why === !p.no,
      detail: why ? 'Refused: ' + why : 'Accepted',
    }
  })
  for (const a of part.after?.(db) || []) results.push(a)
  const wrong = results.filter((r) => !r.ok).length
  return {
    ok: !wrong,
    results,
    msg: wrong
      ? plural(wrong, 'outcome is', 'outcomes are') +
        ' not what the desk needs.'
      : part.done,
  }
}
const overlap = (
  id,
  label,
  { closed, live, by, s = 'starts', e = 'ends', st = 'status' },
) => ({
  id,
  label,
  bad: (row, rows) =>
    (!live || row[st] === 'active') &&
    rows.some(
      (r) =>
        (!by || r[by] === row[by]) &&
        (!live || r[st] === 'active') &&
        (closed
          ? r[s] <= row[e] && row[s] <= r[e]
          : r[s] < row[e] && row[s] < r[e]),
    ),
})
const ordered = (s = 'starts', e = 'ends') => ({
  id: 'order',
  label: `CHECK (${s} < ${e})`,
  bad: (r) => r[s] !== null && r[e] !== null && !(r[s] < r[e]),
})

// ---------- script: run a procedure alone, with crashes, and interleaved
const WRITES = ['writeSeen', 'guard', 'dec', 'addB']
function finish(w, i) {
  const me = w.sess[i]
  if (me.tx) {
    for (const [k, v] of me.undo.reverse())
      if (k === 'order') w.s.orders.splice(w.s.orders.lastIndexOf(me.id), 1)
      else w.s[k] = v
    me.tx = false
    if (w.lock === i) w.lock = null
  }
  me.undo = []
  me.done = true
}
function exec(w, i, op) {
  const me = w.sess[i]
  const s = w.s
  const other = w.lock !== null && w.lock !== i
  if (WRITES.includes(op)) {
    if (other) return 'blocked'
    if (me.tx && w.lock === null) {
      w.lock = i
      w.snap = s.qty
    }
  }
  const undo = (k, v) => me.tx && me.undo.push([k, v])
  if (op === 'begin') me.tx = true
  if (op === 'read') me.seen = other ? w.snap : s.qty
  if (op === 'stopSeen' && me.seen < 1) return 'stop'
  if (op === 'writeSeen') {
    if (me.seen === null) return 'stop'
    undo('qty', s.qty)
    s.qty = me.seen - 1
  }
  if (op === 'dec') {
    undo('qty', s.qty)
    s.qty--
  }
  if (op === 'guard') {
    me.n = s.qty > 0 ? 1 : 0
    if (me.n) {
      undo('qty', s.qty)
      s.qty--
    }
  }
  if (op === 'stopNone' && me.n === 0) return 'stop'
  if (op === 'order') {
    s.orders.push(me.id)
    undo('order')
  }
  if (op === 'addB') {
    undo('b', s.b)
    s.b++
  }
  if (op === 'pay' && w.fail === me.id) return 'stop'
  if (op === 'refresh') {
    undo('cache', s.cache)
    s.cache = other ? w.snap : s.qty
  }
  if (op === 'commit' && me.tx) {
    me.tx = false
    me.undo = []
    if (w.lock === i) w.lock = null
  }
}
const copy = (w) => ({
  ...w,
  s: { ...w.s, orders: [...w.s.orders] },
  sess: w.sess.map((m) => ({ ...m, undo: [...m.undo] })),
})
// Depth-first over every schedule. Returns the first schedule that ends badly.
function explore(order, names, sc, crash) {
  const start = {
    s: { qty: 1, b: 0, cache: 1, orders: [], ...sc.start },
    lock: null,
    snap: 0,
    fail: sc.fail || null,
    sess: sc.who.map((id) => ({
      id,
      pc: 0,
      tx: false,
      undo: [],
      seen: null,
      n: null,
      done: false,
    })),
  }
  const clean = new Set()
  const go = (w, trace) => {
    const key = JSON.stringify([w.s, w.lock, w.snap, w.sess])
    if (clean.has(key)) return null
    const bad = walk(w, trace)
    if (!bad) clean.add(key)
    return bad
  }
  const walk = (w, trace) => {
    const live = w.sess.map((m, i) => i).filter((i) => !w.sess[i].done)
    if (!live.length) {
      const err = sc.final(w.s)
      return err ? { err, trace } : null
    }
    let moved = false
    for (const i of live) {
      const c = copy(w)
      const me = c.sess[i]
      const line = [...trace]
      if (crash === me.pc) {
        line.push('Power cut. Uncommitted work is undone.')
        finish(c, i)
      } else {
        const op = order[me.pc]
        const out = exec(c, i, op)
        if (out === 'blocked') continue
        me.pc++
        line.push(
          me.id +
            ' · ' +
            names[op] +
            (out === 'stop' ? ' → stops' + (me.tx ? ', rolls back' : '') : ''),
        )
        if (out === 'stop' || me.pc === order.length) {
          if (out !== 'stop' && me.tx)
            line.push(me.id + ' · connection closes without COMMIT → undone')
          finish(c, i)
        }
      }
      moved = true
      const bad = go(c, line)
      if (bad) return bad
    }
    return moved ? null : { err: 'Both sessions wait forever.', trace }
  }
  return go(start, [])
}
export function simulate(part, order) {
  if (!order.length) return { ok: false, msg: 'Add at least one step.' }
  const names = Object.fromEntries(part.cards.map((c) => [c.id, c.label]))
  const results = part.scenarios.map((sc) => {
    let bad = null
    const cuts = sc.crash ? order.map((_, k) => k + 1).slice(0, -1) : [null]
    for (const cut of cuts) if ((bad = explore(order, names, sc, cut))) break
    return {
      label: sc.label,
      ok: !bad,
      detail: bad ? bad.err : sc.pass,
      trace: bad?.trace,
    }
  })
  const wrong = results.filter((r) => !r.ok).length
  return {
    ok: !wrong,
    results,
    msg: wrong
      ? plural(wrong, 'replay ends', 'replays end') +
        ' in a state the shop cannot explain.'
      : part.done,
  }
}
const sold = (thing) => (s) =>
  s.orders.length > 1
    ? `${s.orders.join(' and ')} both hold an order for one ${thing}.`
    : s.qty !== 1 - s.orders.length
      ? `${plural(s.orders.length, 'booking')} on file for the last ${thing}, but ${s.qty} left is recorded.`
      : ''
const cards = (text) =>
  text
    .trim()
    .split('\n')
    .map((l) => {
      const [id, label] = l.trim().split(' | ')
      return { id, label }
    })

// ---------- 43: rollout with an old client writing at every gap
const rollout = cards(`
  add | ADD COLUMN location (optional)
  writers | Release checkout clients that send a location
  retire | Switch off the old checkout clients
  backfill | Fill location on existing rows, in batches
  verify | Count rows without a location; pause if any
  enforce | SET NOT NULL on location`)
function migrate(order, at, cut) {
  const names = Object.fromEntries(rollout.map((c) => [c.id, c.label]))
  const st = {
    col: false,
    nn: false,
    fresh: false,
    old: true,
    rows: [0, 0, 0],
  }
  const trace = []
  const missing = () => st.rows.filter((r) => !r).length
  for (let i = 0; i <= order.length; i++) {
    if (i === at && st.old) {
      trace.push('An old client saves a sale with no location')
      if (st.nn)
        return {
          trace,
          err: 'The database refused the old client’s sale. Checkout is down for those tills.',
        }
      st.rows.push(0)
    }
    if (i === order.length) break
    const op = order[i]
    trace.push(names[op])
    if (op === 'add') st.col = true
    else if (op === 'retire') {
      if (!st.fresh)
        return {
          trace,
          err: 'The old clients were switched off before a replacement was live. Nobody can check out.',
        }
      st.old = false
    } else if (!st.col)
      return {
        trace,
        err: 'This step needs a column that does not exist yet.',
      }
    else if (op === 'writers') st.fresh = true
    else if (op === 'backfill') {
      st.rows = st.rows.map(() => 1)
      if (cut) {
        st.rows[0] = 0
        trace.push('The backfill is interrupted with one row left')
      }
    } else if (op === 'verify') {
      if (missing())
        return cut
          ? { trace, paused: true }
          : {
              trace,
              err: `The count found ${plural(missing(), 'row')} without a location and paused the rollout. Nothing later fills them.`,
            }
    } else if (op === 'enforce') {
      if (missing())
        return {
          trace,
          err: `SET NOT NULL failed: ${plural(missing(), 'row has', 'rows have')} no location. The release stopped half-applied.`,
        }
      st.nn = true
    }
  }
  if (!st.nn) return { trace, err: 'The location is still optional.' }
  return { trace }
}
function checkRollout(order) {
  if (!order.length) return { ok: false, msg: 'Add at least one step.' }
  const run = (cut) => {
    for (let at = 0; at <= order.length; at++) {
      const r = migrate(order, at, cut)
      if (r.err) return r
    }
  }
  const results = [
    ['An old client writes at every possible moment', false],
    ['The backfill is interrupted once', true],
  ].map(([label, cut]) => {
    const bad = run(cut)
    return {
      label,
      ok: !bad,
      detail: bad
        ? bad.err
        : cut
          ? 'The rollout pauses safely or completes.'
          : 'Every sale is accepted and every row ends with a location.',
      trace: bad?.trace,
    }
  })
  const ok = results.every((r) => r.ok)
  return {
    ok,
    results,
    msg: ok
      ? 'No sale was refused, no change failed half-applied, and location is required.'
      : 'The rollout breaks in at least one replay.',
  }
}

// ---------- 40: entries an ordered index must read
const loans = Array.from({ length: 30 }, (_, i) => ({
  loan_id: i + 1,
  member_id: [3, 7, 9, 12, 7][i % 5],
  loaned_on: 1 + ((i * 7) % 30),
  branch: 'NS'[i % 2],
}))
// Equality on leading columns narrows the scan. The first range ends the prefix.
export function indexRead(rows, order, preds) {
  let hit = rows
  for (const c of order) {
    const p = preds[c]
    if (!p) break
    if ('eq' in p) hit = hit.filter((r) => r[c] === p.eq)
    else {
      hit = hit.filter((r) => r[c] >= p.gte)
      break
    }
  }
  return hit.length
}
const matches = (rows, preds) =>
  rows.filter((r) =>
    Object.entries(preds).every(([c, p]) =>
      'eq' in p ? r[c] === p.eq : r[c] >= p.gte,
    ),
  ).length
const recent = { member_id: { eq: 7 }, loaned_on: { gte: 20 } }
const mine = { member_id: { eq: 7 } }
const lately = { loaned_on: { gte: 20 } }
function checkIndex(order) {
  if (!order.length) return { ok: false, msg: 'Add at least one column.' }
  const results = [
    ['Member 7’s loans since day 20', recent],
    ['All of member 7’s loans', mine],
  ].map(([label, q]) => {
    const read = indexRead(loans, order, q)
    const want = matches(loans, q)
    return {
      label,
      ok: read === want,
      detail: `Reads ${plural(read, 'index entry', 'index entries')} to return ${plural(want, 'row')}.`,
    }
  })
  results.push({
    label: 'Upkeep on every new loan',
    ok: order.length <= 2,
    detail: plural(order.length, 'column') + ' kept in order on each write.',
  })
  const ok = results.every((r) => r.ok)
  return {
    ok,
    results,
    msg: ok
      ? 'Both reports read only the entries they return, within the upkeep budget.'
      : 'The index does more reading or more upkeep than the budget allows.',
  }
}

// ---------- shared data for prompts and their computed answers
const joinOn = (a, b, on) =>
  a.flatMap((x) =>
    b.filter((y) => y[on] === x[on]).map((y) => ({ ...x, ...y })),
  )
const mentors = T('student topic mentor', [
  ['Ava', 'SQL', 'Red'],
  ['Ava', 'Art', 'Blue'],
  ['Ben', 'SQL', 'Red'],
  ['Cy', 'SQL', 'Gold'],
  ['Cy', 'Art', 'Blue'],
])
const rejoin = (rows, on, a, b) =>
  joinOn(pick(rows, [on, a]), pick(rows, [on, b]), on).length
const mentorRules = (rows) =>
  !determines(rows, ['mentor'], ['topic'])
    ? 'A mentor teaches one topic. These rows give one mentor two.'
    : !determines(rows, ['student', 'topic'], ['mentor'])
      ? 'A student has one mentor per topic. These rows give one student two.'
      : ''

const rentals = T(
  'res_id item_id item_name daily_rate item_status customer_id customer_name phone starts ends agreed_rate res_status',
  [
    [
      1,
      'I1',
      'Canoe',
      4000,
      'ok',
      'C1',
      'Mara',
      '555-01',
      1,
      3,
      3500,
      'active',
    ],
    [
      2,
      'I1',
      'Canoe',
      4000,
      'ok',
      'C2',
      'Jules',
      '555-02',
      3,
      5,
      4000,
      'active',
    ],
    [
      3,
      'I2',
      'Tent',
      2500,
      'lost',
      'C1',
      'Mara',
      '555-01',
      1,
      3,
      2500,
      'cancelled',
    ],
    [
      4,
      'I3',
      'Stove',
      1500,
      'ok',
      'C2',
      'Jules',
      '555-02',
      2,
      4,
      1200,
      'cancelled',
    ],
    [
      5,
      'I3',
      'Stove',
      1500,
      'ok',
      'C3',
      'Mara',
      '555-03',
      4,
      6,
      1500,
      'active',
    ],
  ],
)
const invoice = (id) => {
  const r = rentals.find((r) => r.res_id === id)
  return (r.ends - r.starts) * r.agreed_rate
}
const held = (item, day) =>
  rentals.filter(
    (r) =>
      r.item_id === item &&
      r.res_status === 'active' &&
      r.starts <= day &&
      day < r.ends,
  ).length

const shelves = { 8: 204, 5: 24, 2: 9, 10: 3 }
const pages = Math.ceil(Object.values(shelves).reduce((a, b) => a + b) / 12)
const viaIndex = (n) => 2 + n
const plan = T('node estimated actual', [
  ['Seq Scan on plants', 230, 240],
  ['Index Scan on sales (plant_id)', 40, 44],
  ['Hash Join', 600, 31],
  ['Sort', 600, 31],
])
const firstBad = plan.find(
  (n) =>
    Math.max(n.estimated, n.actual) / Math.min(n.estimated, n.actual) >= 10,
).node

// Three displays of one stock count, replayed event by event.
const displays = (() => {
  let live = 3
  let stored = live
  const snapshot = live
  const log = {}
  for (const [name, change] of [
    ['sale1', -1],
    ['sale2', -1],
    ['refresh', 0],
    ['restock', 2],
    ['sale3', -1],
  ]) {
    live += change
    if (name === 'refresh') stored = live
    log[name] = { live, view: live, stored }
  }
  return { log, snapshot }
})()

const tree = T('id name parent', [
  [1, 'Seeds', null],
  [2, 'Vegetables', 1],
  [3, 'Roots', 2],
  [4, 'Carrots', 3],
  [5, 'Herbs', 1],
  [6, 'Mint', 5],
  [7, 'Beets', 3],
])
const under = (id) => [
  id,
  ...tree.filter((n) => n.parent === id).flatMap((n) => under(n.id)),
]

const hireLog = T('booking boat starts ends status', [
  [1, 'Heron', 10, 12, 'active'],
  [2, 'Heron', 11, 13, 'active'],
  [3, 'Otter', 11, 13, 'active'],
  [4, 'Heron', 12, 14, 'cancelled'],
  [5, 'Heron', 13, 15, 'active'],
  [6, 'Otter', 12, 14, 'active'],
  [7, 'Otter', 13, 14, 'cancelled'],
])
const collides = (a, b) =>
  a !== b &&
  a.boat === b.boat &&
  a.status === 'active' &&
  b.status === 'active' &&
  a.starts < b.ends &&
  b.starts < a.ends

const sample = T('plant shelf label waterer', [
  ['Fern', 5, 'Shade', 'Ana'],
  ['Fern', 8, 'Sunny', 'Ana'],
  ['Ivy', 5, 'Shade', 'Bo'],
  ['Aloe', 8, 'Sunny', 'Bo'],
  ['Ivy', 2, 'Bright', 'Bo'],
])
const claims = [
  ['plant', 'shelf'],
  ['shelf', 'label'],
  ['label', 'shelf'],
  ['plant', 'waterer'],
  ['shelf', 'waterer'],
  ['waterer', 'plant'],
]

const ivies = T('plant_id name shelf_id price_cents supplier', [
  [31, 'Ivy', 3, 700, 'Moss & Co'],
  [32, 'Ivy', 4, 700, 'Moss & Co'],
  [33, 'Ivy', 4, 650, 'Petal'],
  [34, 'Aloe', 3, 700, 'Petal'],
])
const late = {
  plant_id: 35,
  name: 'Ivy',
  shelf_id: 3,
  price_cents: 700,
  supplier: 'Moss & Co',
}
const filters = [
  ['name', "name = 'Ivy'", (r) => r.name === 'Ivy'],
  ['shelf', 'shelf_id = 3', (r) => r.shelf_id === 3],
  ['price', 'price_cents = 700', (r) => r.price_cents === 700],
  ['supplier', "supplier = 'Moss & Co'", (r) => r.supplier === 'Moss & Co'],
  ['id', 'plant_id = 31', (r) => r.plant_id === 31],
  ['ids', 'plant_id IN (31, 32)', (r) => [31, 32].includes(r.plant_id)],
]
const grants = [
  ['select', 'SELECT ON plants'],
  ['update', 'UPDATE ON plants'],
  ['price', 'UPDATE (price_cents) ON plants'],
  ['insert', 'INSERT ON plants'],
  ['delete', 'DELETE ON plants'],
]

const tools = {
  Sheds: T('code spot', [
    ['NW', 'North wall'],
    ['GR', 'Greenhouse'],
    ['YD', 'Yard'],
  ]),
  Members: T('no name', [
    [3, 'Pia'],
    [8, 'Rolf'],
    [12, 'Sana'],
  ]),
  Tools: T('tag name kept_at', [
    [8, 'Loppers', 'GR'],
    [3, 'Spade', 'NW'],
    [12, 'Rake', 'NW'],
    [20, 'Saw', 'GR'],
  ]),
  Loans: T('slip item borrower due', [
    [1, 12, 3, 'Fri'],
    [2, 8, 12, 'Sat'],
    [3, 3, 8, 'Sun'],
  ]),
}
const shedGrids = Object.entries(tools).map(([name, rows]) => ({
  name,
  cols: Object.keys(rows[0]),
  rows,
}))
const references = {
  'Tools.kept_at': ['Sheds', 'code'],
  'Loans.item': ['Tools', 'tag'],
  'Loans.borrower': ['Members', 'no'],
}
const shedReport = (Tools) =>
  tools.Sheds.map((s) => ({
    shed: s.spot,
    holds:
      Tools.filter((t) => t.kept_at === s.code)
        .map((t) => t.name)
        .sort()
        .join(', ') || 'nothing',
  }))
const loanReport = (Loans) =>
  Loans.flatMap((l) => {
    const tool = tools.Tools.find((t) => t.tag === l.item)
    const who = tools.Members.find((m) => m.no === l.borrower)
    return tool && who
      ? [{ slip: l.slip, tool: tool.name, borrower: who.name }]
      : []
  })
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

const slips = T('bay paint tins', [
  [1, 'Slate', 0],
  [2, 'Moss', null],
  [3, 'Moss', 6],
  [4, 'Slate', 2],
])
const stockReports = (rows) => ({
  reorder: rows
    .filter((r) => r.tins === 0)
    .map((r) => r.bay)
    .sort(),
  uncounted: rows
    .filter((r) => r.tins === null)
    .map((r) => r.bay)
    .sort(),
  slate: rows
    .filter((r) => r.paint === 'Slate')
    .reduce((n, r) => n + (r.tins || 0), 0),
  moss: rows
    .filter((r) => r.paint === 'Moss')
    .reduce((n, r) => n + (r.tins || 0), 0),
})

const zones = { A1: ['N1', 'N10'], A2: ['N1'], A3: ['N10', 'S2'] }

const moves = cards(`
  begin | BEGIN
  read | SELECT pots FROM stores WHERE store = 'Quay'
  stopSeen | If that read was 0 → stop
  dec | UPDATE stores SET pots = pots − 1 WHERE store = 'Quay'
  guard | UPDATE stores SET pots = pots − 1 WHERE store = 'Quay' AND pots > 0
  stopNone | If the update changed 0 rows → stop
  addB | UPDATE stores SET pots = pots + 1 WHERE store = 'Hill'
  commit | COMMIT`)
const total = (s) =>
  s.qty < 0
    ? `Quay now reads ${s.qty} pots.`
    : s.qty + s.b !== 1
      ? `One pot went in. The two stores now hold ${s.qty + s.b}.`
      : ''
const seat = cards(`
  begin | BEGIN
  read | SELECT seats_left FROM workshops WHERE id = 6
  stopSeen | If that read was 0 → stop
  writeSeen | UPDATE workshops SET seats_left = (the value read) − 1
  guard | UPDATE workshops SET seats_left = seats_left − 1 WHERE id = 6 AND seats_left > 0
  stopNone | If the update changed 0 rows → stop
  order | INSERT INTO bookings (workshop_id, buyer)
  commit | COMMIT`)
const oneSeat = (s) =>
  s.orders.length !== 1 || s.qty !== 0
    ? s.orders.length
      ? `A booking exists but seats_left reads ${s.qty}.`
      : 'Nobody holds the seat. Was the work committed?'
    : ''

const place = (
  prompt,
  hint,
  flat,
  tables,
  pool,
  done,
  sheet = 'Flat sheet',
) => ({
  kind: 'place',
  prompt,
  hint,
  flat,
  tables,
  pool: pool.split(' '),
  done,
  sheet,
})
const rules = (list) => list.map(([id, label]) => ({ id, label }))
const pk = (...keys) => Object.fromEntries(keys.map((k) => [k, { pk: true }]))

export const buildTasks = {
  21: {
    title: 'Deliveries at the library',
    parts: [
      place(
        'Two vans brought five books. The desk typed everything onto one sheet. Give each fact a table so that it is written once. Select a fact, then select a table.',
        'For each fact, ask what it describes: the work, one van visit, or the single book in your hand.',
        T(
          'copy_id title_id title author delivery_id delivered_on courier shelf condition',
          [
            [
              501,
              'T1',
              'Tidewater',
              'A. Mbeki',
              'D7',
              'Mon',
              'Swift',
              'Fiction A',
              'new',
            ],
            [
              502,
              'T1',
              'Tidewater',
              'A. Mbeki',
              'D9',
              'Thu',
              'Parcelo',
              'Fiction A',
              'worn',
            ],
            [
              503,
              'T2',
              'Night Orchard',
              'R. Vance',
              'D7',
              'Mon',
              'Swift',
              'Returns cart',
              'new',
            ],
            [
              504,
              'T2',
              'Night Orchard',
              'R. Vance',
              'D9',
              'Thu',
              'Parcelo',
              'Fiction A',
              'new',
            ],
            [
              505,
              'T3',
              'Salt Roads',
              'L. Okafor',
              'D8',
              'Tue',
              'Parcelo',
              'Fiction B',
              'new',
            ],
          ],
        ),
        [
          { name: 'Titles', key: ['title_id'] },
          { name: 'Deliveries', key: ['delivery_id'] },
          {
            name: 'Copies',
            key: ['copy_id'],
            fixed: ['title_id →', 'delivery_id →'],
          },
        ],
        'title author delivered_on courier shelf condition',
        'Each fact is written once. Lending copy 502 changes one row in Copies and nothing else.',
        'Delivery sheet',
      ),
    ],
  },
  22: {
    title: 'Branch copy numbers',
    parts: [
      {
        kind: 'rows',
        prompt:
          'Each branch numbers its own copies 1, 2, 3… and every copy also has a global ID. A colleague says copy_no alone identifies a copy. Enter two rows the library would accept that prove otherwise.',
        hint: 'The library refuses a repeated global ID, and a repeated number inside one branch.',
        grids: [
          {
            name: 'Copies',
            rows: blank('copy_id branch copy_no', 2),
            domain: {
              copy_id: [1, 2],
              branch: ['North', 'South'],
              copy_no: [1, 2],
            },
          },
        ],
        check: ({ Copies: r }) =>
          !complete(r)
            ? need
            : r[0].copy_id === r[1].copy_id
              ? {
                  ok: false,
                  msg: 'The library refuses the second row: that global ID is taken.',
                }
              : r[0].branch === r[1].branch && r[0].copy_no === r[1].copy_no
                ? {
                    ok: false,
                    msg: 'The library refuses the second row: that branch already used the number.',
                  }
                : r[0].copy_no !== r[1].copy_no
                  ? {
                      ok: false,
                      msg: 'copy_no still tells these two rows apart. The claim survives.',
                    }
                  : {
                      ok: true,
                      msg: 'Two accepted rows share a copy_no. It cannot identify a copy alone.',
                    },
      },
      {
        kind: 'design',
        prompt:
          'Now declare the rules. Mark the columns so the table accepts and refuses the right rows. UQ columns form one combined uniqueness rule.',
        hint: 'There are two different promises here. One is global. One only holds inside a branch.',
        flags: 'pk uq',
        tables: [
          { name: 'Copies', cols: ['copy_id', 'branch', 'copy_no', 'title'] },
        ],
        seed: [
          ['Copies', 1, 'North', 1, 'Dune'],
          ['Copies', 2, 'North', 2, 'Dune'],
        ],
        probes: [
          {
            table: 'Copies',
            row: [3, 'South', 1, 'Emma'],
            label: 'South numbers its first copy 1',
          },
          {
            table: 'Copies',
            row: [4, 'North', 2, 'Ulysses'],
            no: 1,
            label: 'North reuses its number 2 for another book',
          },
          {
            table: 'Copies',
            row: [2, 'South', 9, 'Emma'],
            no: 1,
            label: 'A new copy claims global ID 2',
          },
          {
            table: 'Copies',
            row: [5, 'South', 2, 'Dune'],
            label: 'South shelves another Dune as its copy 2',
          },
        ],
        done: 'Both promises are enforced: one global identity, one number per branch.',
      },
    ],
  },
  23: {
    title: 'Required page counts',
    parts: [
      {
        kind: 'design',
        prompt:
          'The catalogue needs a title and a page count of at least one for every book. Choose required columns and checks, then run six test rows through them.',
        hint: 'A check judges the values it is given. Ask what it is given when the value is missing.',
        flags: 'nn',
        preset: pk('Books.book_id'),
        tables: [{ name: 'Books', cols: ['book_id', 'title', 'pages'] }],
        rules: [
          {
            id: 'pos',
            label: 'CHECK (pages > 0)',
            bad: (r) => r.pages !== null && !(r.pages > 0),
          },
          {
            id: 'nonneg',
            label: 'CHECK (pages >= 0)',
            bad: (r) => r.pages !== null && !(r.pages >= 0),
          },
          {
            id: 'len',
            label: "CHECK (title <> '')",
            bad: (r) => r.title === '',
          },
        ],
        seed: [['Books', 1, 'Tidewater', 212]],
        probes: [
          {
            table: 'Books',
            row: [2, 'Salt Roads', 1],
            label: 'A one-page pamphlet',
          },
          {
            table: 'Books',
            row: [3, 'Night Orchard', 0],
            no: 1,
            label: 'A page count of zero',
          },
          {
            table: 'Books',
            row: [4, 'Comet', -5],
            no: 1,
            label: 'A page count of −5',
          },
          {
            table: 'Books',
            row: [5, 'Atlas', null],
            no: 1,
            label: 'A page count left unknown',
          },
          {
            table: 'Books',
            row: [6, null, 90],
            no: 1,
            label: 'A missing title',
          },
          {
            table: 'Books',
            row: [7, '', 90],
            no: 1,
            label: 'A title that is an empty string',
          },
        ],
        done: 'Zero, negative, unknown and blank are all refused. One page is accepted.',
      },
    ],
  },
  24: {
    title: 'Optional staff badges',
    parts: [
      {
        kind: 'design',
        prompt:
          'Every badge belongs to one employee. An employee has no badge or one badge. Mark keys, required columns and the reference so the database holds that shape.',
        hint: 'Existence and “at most one” are separate promises. Which mark gives each?',
        flags: 'pk uq nn ref',
        tables: [
          { name: 'Staff', cols: ['staff_id', 'name'] },
          { name: 'Badges', cols: ['badge_no', 'staff_id', 'issued'] },
        ],
        seed: [
          ['Staff', 4, 'Ines'],
          ['Staff', 5, 'Tao'],
          ['Badges', 'B10', 4, 'Mar'],
        ],
        probes: [
          {
            table: 'Badges',
            row: ['B11', 9, 'Apr'],
            no: 1,
            label: 'A badge for employee 9, who is not on staff',
          },
          {
            table: 'Badges',
            row: ['B12', 4, 'Apr'],
            no: 1,
            label: 'A second badge for Ines',
          },
          {
            table: 'Badges',
            row: ['B13', null, 'Apr'],
            no: 1,
            label: 'A badge with no holder',
          },
          {
            table: 'Staff',
            row: [6, 'Uma'],
            label: 'Uma joins and has no badge yet',
          },
          {
            table: 'Badges',
            row: ['B14', 5, 'Apr'],
            label: 'Tao’s first badge',
          },
          {
            table: 'Badges',
            row: ['B14', 6, 'May'],
            no: 1,
            label: 'Badge number B14 printed again for Uma',
          },
          {
            table: 'Staff',
            row: [4, 'Ilse'],
            no: 1,
            label: 'A second employee numbered 4',
          },
        ],
        done: 'A badge needs a real holder, a holder has at most one badge, and Uma is legal without one.',
      },
    ],
  },
  25: {
    title: 'Class retakes',
    parts: [
      {
        kind: 'design',
        prompt:
          'A student may retake a class. Each attempt keeps its own grade, awarded later. Choose the key, required columns and references for Attempts.',
        hint: 'State what one row means before picking the key. Then ask what two rows may share.',
        flags: 'pk nn ref',
        preset: pk('Students.student_id', 'Classes.class_id'),
        lock: ['Students', 'Classes'],
        tables: [
          { name: 'Students', cols: ['student_id', 'name'] },
          { name: 'Classes', cols: ['class_id', 'title'] },
          {
            name: 'Attempts',
            cols: ['student_id', 'class_id', 'attempt_no', 'grade'],
          },
        ],
        seed: [
          ['Students', 1, 'Lena'],
          ['Students', 2, 'Omar'],
          ['Classes', 'BIO1', 'Biology'],
          ['Classes', 'CHEM1', 'Chemistry'],
          ['Attempts', 1, 'BIO1', 1, 'F'],
        ],
        probes: [
          {
            table: 'Attempts',
            row: [1, 'BIO1', 2, 'B'],
            label: 'Lena retakes Biology',
          },
          {
            table: 'Attempts',
            row: [1, 'BIO1', 2, 'A'],
            no: 1,
            label: 'Another record claims to be Lena’s second attempt',
          },
          {
            table: 'Attempts',
            row: [2, 'BIO1', 1, 'C'],
            label: 'Omar’s first attempt at Biology',
          },
          {
            table: 'Attempts',
            row: [3, 'BIO1', 1, 'A'],
            no: 1,
            label: 'An attempt by student 3, who is not enrolled',
          },
          {
            table: 'Attempts',
            row: [2, 'ART9', 1, 'A'],
            no: 1,
            label: 'An attempt at ART9, which is not offered',
          },
          {
            table: 'Attempts',
            row: [2, 'CHEM1', 1, null],
            label: 'Omar starts Chemistry; no grade yet',
          },
        ],
        done: 'Retakes are separate rows, a repeated attempt number is refused, and a grade can arrive later.',
      },
      {
        kind: 'predict',
        prompt:
          'Yesterday’s order has two lines for the same trowel. Overnight the catalogue price changed. Work out each figure before you check.',
        hint: 'Which price did the customer agree to, and where is it written?',
        grids: [
          G('OrderLines · order 900', 'line product qty agreed_cents', [
            [1, 'Trowel', 3, 400],
            [2, 'Trowel', 1, 350],
          ]),
          G('Catalogue · today', 'product price_cents', [['Trowel', 550]]),
        ],
        cells: [
          {
            label:
              'Receipt total, in cents, using the price stored on each line',
            answer: 3 * 400 + 350,
          },
          {
            label:
              'Total a reprint would show if lines looked up today’s catalogue price',
            answer: 4 * 550,
          },
          {
            label:
              'Rows a key of (order, product) would have allowed for this order',
            answer: 1,
          },
        ],
        done: 'The receipt stays at 1550 because each line keeps what was agreed.',
      },
    ],
  },
  26: {
    title: 'Retiring a product',
    parts: [
      {
        kind: 'design',
        prompt:
          'Three tables refer to Products. When a product is retired: receipts must survive, its photos should go, and its display slot should stay but become empty. Choose what each reference does on delete.',
        hint: 'One of the three actions needs the column itself to allow something.',
        flags: 'nn del',
        preset: {
          ...pk(
            'Products.product_id',
            'Lines.line_id',
            'Photos.photo_id',
            'Slots.slot',
          ),
          'Lines.product_id': { ref: 'Products', nn: true },
          'Photos.product_id': { ref: 'Products', nn: true },
          'Slots.product_id': { ref: 'Products', nn: true },
        },
        lock: ['Products'],
        tables: [
          { name: 'Products', cols: ['product_id', 'name'] },
          { name: 'Lines', cols: ['line_id', 'product_id', 'qty'] },
          { name: 'Photos', cols: ['photo_id', 'product_id'] },
          { name: 'Slots', cols: ['slot', 'product_id'] },
        ],
        seed: [
          ['Products', 1, 'Daisy'],
          ['Products', 2, 'Aloe'],
          ['Lines', 'L1', 1, 2],
          ['Photos', 'F1', 1],
          ['Photos', 'F2', 2],
          ['Photos', 'F3', 2],
          ['Slots', 'counter', 1],
          ['Slots', 'window', 2],
        ],
        probes: [
          {
            table: 'Products',
            del: 1,
            no: 1,
            label: 'Retire Daisy, which is on receipt line L1',
          },
          {
            table: 'Products',
            del: 2,
            label: 'Retire Aloe, which was never sold',
          },
        ],
        after: (db) => [
          {
            label: 'Receipt line L1 and Daisy’s photo are untouched',
            ok:
              db.Lines.length === 1 &&
              db.Photos.some((p) => p.photo_id === 'F1'),
            detail: `${plural(db.Lines.length, 'line')}, ${plural(db.Photos.length, 'photo')} on file`,
          },
          {
            label: 'Aloe’s photos are gone',
            ok: !db.Photos.some((p) => p.product_id === 2),
            detail:
              plural(
                db.Photos.filter((p) => p.product_id === 2).length,
                'Aloe photo',
              ) + ' left',
          },
          {
            label: 'The window slot still exists, and is empty',
            ok: db.Slots.some(
              (s) => s.slot === 'window' && s.product_id === null,
            ),
            detail:
              'window → ' +
              (db.Slots.find((s) => s.slot === 'window')?.product_id ??
                'empty or missing'),
          },
        ],
        done: 'History is protected, dependent photos leave with the product, and the slot waits for a new plant.',
      },
    ],
  },
  27: {
    title: 'Reporting lines',
    parts: [
      {
        kind: 'rows',
        prompt:
          'Staff.manager must name an existing employee, and a check stops anyone managing themselves. Fill in the manager column so both rules accept every row, yet nobody’s chain of managers ever reaches the top.',
        hint: 'Each rule looks at one row at a time. Follow the chain across rows.',
        grids: [
          {
            name: 'Staff',
            rows: blank('staff_id name manager', 3, [
              { staff_id: 1, name: 'Ada' },
              { staff_id: 2, name: 'Ben' },
              { staff_id: 3, name: 'Cal' },
            ]),
            domain: { manager: [null, 1, 2, 3, 7] },
          },
        ],
        check: ({ Staff: r }) => {
          if (!complete(r)) return need
          for (const p of r) {
            if (p.manager !== null && !r.some((q) => q.staff_id === p.manager))
              return {
                ok: false,
                msg: `The reference refuses ${p.name}’s row: there is no employee ${p.manager}.`,
              }
            if (p.manager === p.staff_id)
              return {
                ok: false,
                msg: `The check refuses ${p.name}’s row: nobody manages themselves.`,
              }
          }
          for (const p of r) {
            const path = [p.name]
            let at = p
            while (at.manager !== null && path.length <= r.length) {
              at = r.find((q) => q.staff_id === at.manager)
              path.push(at.name)
            }
            if (at.manager !== null)
              return {
                ok: true,
                msg: `Both rules accepted every row. ${path.join(' → ')} never reaches a top.`,
              }
          }
          return {
            ok: false,
            msg: 'Every chain reaches someone with no manager. The rules held for these rows.',
          }
        },
      },
      {
        kind: 'mark',
        grids: [
          { name: 'Categories', cols: ['id', 'name', 'parent'], rows: tree },
        ],
        steps: [
          {
            mode: 'row',
            multi: true,
            prompt:
              'Vegetables is about to be moved under a new parent. Mark every row that must be refused as its new parent.',
            hint: 'Walk downward from Vegetables. What would each of those rows become?',
            check: (p) => {
              const bad = under(2).map(
                (id) => 'Categories:' + tree.findIndex((n) => n.id === id),
              )
              const extra = p.filter((x) => !bad.includes(x)).length
              const missed = bad.filter((x) => !p.includes(x)).length
              return extra || missed
                ? {
                    ok: false,
                    msg: `${plural(extra, 'marked row')} would be a safe parent. ${plural(missed, 'unsafe row is', 'unsafe rows are')} unmarked.`,
                  }
                : {
                    ok: true,
                    msg: 'Those are Vegetables and everything beneath it. Any of them as parent closes a loop.',
                  }
            },
          },
        ],
      },
    ],
  },
  28: {
    title: 'Loans and reservations',
    parts: [
      {
        kind: 'design',
        prompt:
          'A title has many copies. A copy is lent many times, one loan at a time. A member can reserve a title before any copy is assigned. Connect the tables, mark what is required and choose the loan rule.',
        hint: 'Read each line of the brief from both ends: “one … has how many …?” A blank is sometimes a legal answer.',
        flags: 'nn ref',
        preset: pk(
          'Titles.title_id',
          'Copies.copy_id',
          'Members.member_id',
          'Loans.loan_id',
          'Reservations.res_id',
        ),
        lock: ['Titles', 'Members'],
        tables: [
          { name: 'Titles', cols: ['title_id', 'name'] },
          { name: 'Members', cols: ['member_id', 'name'] },
          { name: 'Copies', cols: ['copy_id', 'title_id'] },
          {
            name: 'Loans',
            cols: ['loan_id', 'copy_id', 'member_id', 'returned'],
          },
          {
            name: 'Reservations',
            cols: ['res_id', 'title_id', 'member_id', 'copy_id'],
          },
        ],
        rules: [
          {
            id: 'one',
            label: 'Loans: UNIQUE (copy_id)',
            bad: (r, rows) =>
              'loan_id' in r && rows.some((x) => x.copy_id === r.copy_id),
          },
          {
            id: 'open',
            label: 'Loans: UNIQUE (copy_id) WHERE returned IS NULL',
            bad: (r, rows) =>
              'loan_id' in r &&
              r.returned === null &&
              rows.some((x) => x.copy_id === r.copy_id && x.returned === null),
          },
        ],
        seed: [
          ['Titles', 'T1', 'Atlas'],
          ['Titles', 'T2', 'Comet'],
          ['Members', 'M1', 'Noor'],
          ['Members', 'M2', 'Sam'],
          ['Copies', 'C1', 'T1'],
          ['Loans', 'L1', 'C1', 'M1', 'Tue'],
        ],
        probes: [
          {
            table: 'Loans',
            row: ['L2', 'C1', 'M2', null],
            label: 'Copy C1 goes out again after its return',
          },
          {
            table: 'Loans',
            row: ['L3', 'C1', 'M1', null],
            no: 1,
            label: 'C1 is lent again while still out',
          },
          {
            table: 'Loans',
            row: ['L4', 'C9', 'M1', null],
            no: 1,
            label: 'A loan of copy C9, which does not exist',
          },
          {
            table: 'Loans',
            row: ['L5', 'C1', 'M7', 'Wed'],
            no: 1,
            label: 'A loan to member M7, who never joined',
          },
          {
            table: 'Loans',
            row: ['L6', null, 'M1', null],
            no: 1,
            label: 'A loan that names no copy',
          },
          {
            table: 'Copies',
            row: ['C2', 'T8'],
            no: 1,
            label: 'A copy of title T8, which is not catalogued',
          },
          {
            table: 'Reservations',
            row: ['R1', 'T2', 'M1', null],
            label: 'Noor reserves Comet, which has no copies yet',
          },
          {
            table: 'Reservations',
            row: ['R2', 'T8', 'M1', null],
            no: 1,
            label: 'A reservation for title T8',
          },
          {
            table: 'Reservations',
            row: ['R3', 'T1', 'M2', 'C9'],
            no: 1,
            label: 'A reservation assigned to copy C9',
          },
          {
            table: 'Reservations',
            row: ['R4', null, 'M2', null],
            no: 1,
            label: 'A reservation that names no title',
          },
          {
            table: 'Reservations',
            row: ['R5', 'T1', 'M9', null],
            no: 1,
            label: 'A reservation by member M9',
          },
        ],
        done: 'Copies keep their loan history, one loan is open at a time, and a title with no copies can still be reserved.',
      },
    ],
  },
  29: {
    title: 'The enrolment sheet',
    parts: [
      {
        kind: 'rows',
        prompt:
          'A college keeps one sheet, keyed by enrolment number, that repeats each course description. Enter the smallest pair of rows the sheet would accept that makes it contradict itself.',
        hint: 'The sheet’s key only stops one thing from repeating. What is free to disagree?',
        grids: [
          {
            name: 'Enrolments',
            rows: blank('enrol_id student course description', 2, [
              { enrol_id: 1 },
              { enrol_id: 2 },
            ]),
            domain: {
              student: ['Noor', 'Sam'],
              course: ['C10', 'C20'],
              description: ['Lab-based', 'Field trips'],
            },
          },
        ],
        check: ({ Enrolments: r }) =>
          !complete(r)
            ? need
            : r[0].course !== r[1].course
              ? {
                  ok: false,
                  msg: 'Each course has one description in these rows. Nothing contradicts.',
                }
              : r[0].description === r[1].description
                ? {
                    ok: false,
                    msg: 'Both rows agree about the course. The sheet is repetitive but consistent.',
                  }
                : {
                    ok: true,
                    msg: `The sheet accepted both rows. ${r[0].course} is now “${r[0].description}” and “${r[1].description}”.`,
                  },
      },
      place(
        'Repair it. Sam is the only student on Grafting and is about to withdraw. Place each fact so the description is written once and survives that withdrawal.',
        'Which facts are about the course whether or not anyone has enrolled?',
        T('enrol_id student course_id course_title description grade', [
          [1, 'Noor', 'C10', 'Soil Science', 'Lab-based', 'A'],
          [2, 'Sam', 'C10', 'Soil Science', 'Lab-based', 'B'],
          [3, 'Noor', 'C20', 'Botany', 'Field trips', 'B'],
          [4, 'Ivo', 'C20', 'Botany', 'Field trips', 'A'],
          [5, 'Sam', 'C30', 'Grafting', 'Workshop', 'C'],
        ]),
        [
          { name: 'Courses', key: ['course_id'] },
          { name: 'Enrolments', key: ['enrol_id'], fixed: ['course_id →'] },
        ],
        'student course_title description grade',
        'Deleting enrolment 5 removes one Enrolments row. Grafting and its description stay in Courses.',
        'Enrolment sheet',
      ),
    ],
  },
  30: {
    title: 'The timetable',
    parts: [
      {
        kind: 'rows',
        prompt:
          'Someone claims instructor → room: knowing the instructor tells you the room. Enter two timetable rows that disprove it. The real rules still apply: nobody teaches in two rooms at once, and a room hosts one instructor at a time.',
        hint: 'A dependency must hold for every pair of rows that agree on its left side.',
        grids: [
          {
            name: 'Timetable',
            rows: blank('instructor slot room', 2),
            domain: {
              instructor: ['Reyes', 'Kim'],
              slot: ['Mon 9', 'Tue 9'],
              room: ['Lab 1', 'Lab 2'],
            },
          },
        ],
        check: ({ Timetable: r }) =>
          !complete(r)
            ? need
            : K(r[0], ['instructor', 'slot', 'room']) ===
                K(r[1], ['instructor', 'slot', 'room'])
              ? { ok: false, msg: 'That is the same row twice.' }
              : !determines(r, ['instructor', 'slot'], ['room'])
                ? {
                    ok: false,
                    msg: `Not a legal timetable: ${r[0].instructor} would be in two rooms at ${r[0].slot}.`,
                  }
                : !determines(r, ['room', 'slot'], ['instructor'])
                  ? {
                      ok: false,
                      msg: `Not a legal timetable: ${r[0].room} would host two instructors at ${r[0].slot}.`,
                    }
                  : determines(r, ['instructor'], ['room'])
                    ? {
                        ok: false,
                        msg: 'In these rows the instructor still tells you the room. The claim survives.',
                      }
                    : {
                        ok: true,
                        msg: `${r[0].instructor} teaches in two rooms on a legal timetable. One pair of rows is enough to disprove a dependency.`,
                      },
      },
      {
        kind: 'design',
        prompt:
          'Here are five rows from a shop’s watering rota. Select every dependency that these rows disprove. Leave the ones the rows merely fail to contradict.',
        hint: 'For each claim, hunt for two rows that agree on the left and differ on the right.',
        grids: [
          { name: 'Rota sample', cols: Object.keys(sample[0]), rows: sample },
        ],
        rules: claims.map(([x, y]) => ({ id: x + y, label: `${x} → ${y}` })),
        run: (state) => {
          const wrong = claims.filter(
            ([x, y]) => !!state.rules[x + y] === determines(sample, [x], [y]),
          )
          const picked = wrong.filter(([x, y]) => state.rules[x + y]).length
          return wrong.length
            ? {
                ok: false,
                msg: `${plural(picked, 'selected claim')} has no contradicting pair in the sample. ${plural(wrong.length - picked, 'disproved claim is', 'disproved claims are')} unselected.`,
              }
            : {
                ok: true,
                msg: 'Three claims are disproved. The other three only agree with this sample; a sixth row could still break them.',
              }
        },
      },
    ],
  },
  31: {
    title: 'Delivery zones',
    parts: [
      {
        kind: 'rows',
        prompt:
          'Each address lists its delivery zones in one cell. Drivers search for one exact zone. Rebuild the lists as AddressZone rows so each search returns the right addresses.',
        hint: 'One row should state one fact a driver could search for.',
        grids: [
          {
            name: 'AddressZone',
            rows: blank('address zone', 5),
            domain: {
              address: ['A1', 'A2', 'A3'],
              zone: ['N1', 'N10', 'S2', 'N1, N10', 'N10, S2'],
            },
          },
        ],
        context: [
          G('Addresses', 'address street zones', [
            ['A1', '12 Mill Rd', 'N1, N10'],
            ['A2', '4 Quay', 'N1'],
            ['A3', '9 Elm Row', 'N10, S2'],
          ]),
        ],
        check: ({ AddressZone: r }) => {
          if (!complete(r)) return need
          if (count(r, ['address', 'zone']) < r.length)
            return {
              ok: false,
              msg: 'The key (address, zone) refuses a repeated pair.',
            }
          const results = ['N1', 'N10', 'S2'].map((z) => {
            const got = r
              .filter((x) => x.zone === z)
              .map((x) => x.address)
              .sort()
            const want = Object.keys(zones).filter((a) => zones[a].includes(z))
            return {
              label: `Search zone = '${z}'`,
              ok: same(got, want),
              detail: `Returns ${got.join(', ') || 'no address'}. The paper lists show ${plural(want.length, 'address', 'addresses')} in ${z}.`,
            }
          })
          const ok = results.every((x) => x.ok)
          return {
            ok,
            results,
            msg: ok
              ? 'Every exact search matches the paper lists, and N1 never matches N10.'
              : 'At least one search disagrees with the paper lists.',
          }
        },
      },
    ],
  },
  32: {
    title: 'Order lines',
    parts: [
      place(
        'A hardware shop keys its sheet by order and line number. Place each fact so it is written once. Look closely at what the rows show before deciding about the price.',
        'A fact belongs with the smallest key that always fixes it. Check the rows for a case where it does not.',
        T(
          'order_id line_no order_date customer product_id product_name qty agreed_cents',
          [
            [900, 1, '3 May', 'Dana', 'P4', 'Trowel', 1, 1200],
            [900, 2, '3 May', 'Dana', 'P6', 'Twine', 2, 300],
            [901, 1, '4 May', 'Eli', 'P4', 'Trowel', 1, 1000],
            [901, 2, '4 May', 'Eli', 'P4', 'Trowel', 3, 1200],
            [902, 1, '4 May', 'Dana', 'P6', 'Twine', 1, 300],
          ],
        ),
        [
          { name: 'Orders', key: ['order_id'] },
          { name: 'Products', key: ['product_id'] },
          {
            name: 'OrderLines',
            key: ['order_id', 'line_no'],
            fixed: ['product_id →'],
          },
        ],
        'order_date customer product_name qty agreed_cents',
        'The date and customer are written once per order, the name once per product, and each line keeps the price that was agreed.',
        'Order sheet',
      ),
    ],
  },
  33: {
    title: 'Department extensions',
    parts: [
      place(
        'Each department shares one phone extension. Place the three facts.',
        'Follow the chain: what does the employee fix, and what does that fix in turn?',
        T('emp_id name dept_id dept_name extension', [
          [1, 'Ana', 'D1', 'Repairs', 'x40'],
          [2, 'Bo', 'D1', 'Repairs', 'x40'],
          [3, 'Cy', 'D2', 'Sales', 'x55'],
          [4, 'Di', 'D2', 'Sales', 'x55'],
        ]),
        [
          { name: 'Departments', key: ['dept_id'] },
          { name: 'Employees', key: ['emp_id'], fixed: ['dept_id →'] },
        ],
        'name dept_name extension',
        'Changing the Repairs extension is one edit in Departments.',
        'Staff sheet',
      ),
      place(
        'The brief changes: everyone now has a personal extension. Here is the new sheet. Place the same three facts again.',
        'The column names are the same. Is the rule behind them the same?',
        T('emp_id name dept_id dept_name extension', [
          [1, 'Ana', 'D1', 'Repairs', 'x41'],
          [2, 'Bo', 'D1', 'Repairs', 'x42'],
          [3, 'Cy', 'D2', 'Sales', 'x51'],
          [4, 'Di', 'D2', 'Sales', 'x52'],
        ]),
        [
          { name: 'Departments', key: ['dept_id'] },
          { name: 'Employees', key: ['emp_id'], fixed: ['dept_id →'] },
        ],
        'name dept_name extension',
        'The split follows the rule, not the column name. A personal extension belongs to the employee.',
        'Staff sheet · new rule',
      ),
    ],
  },
  34: {
    title: 'Mentors after the split',
    parts: [
      {
        kind: 'rows',
        prompt:
          'The mentoring table was split into MentorTopic and StudentMentor. The original rule was: a student has one mentor per topic. Enter two StudentMentor rows that its own key accepts, yet break that rule once the tables are joined.',
        hint: 'StudentMentor cannot see topics. What can it no longer compare?',
        context: [
          G('MentorTopic', 'mentor topic', [
            ['Red', 'SQL'],
            ['Blue', 'SQL'],
            ['Gold', 'Art'],
          ]),
        ],
        grids: [
          {
            name: 'StudentMentor',
            rows: blank('student mentor', 2),
            domain: {
              student: ['Ava', 'Ben'],
              mentor: ['Red', 'Blue', 'Gold'],
            },
          },
        ],
        check: ({ StudentMentor: r }) => {
          if (!complete(r)) return need
          if (count(r, ['student', 'mentor']) < 2)
            return {
              ok: false,
              msg: 'The key (student, mentor) refuses the repeated pair.',
            }
          const topics = [
            ['Red', 'SQL'],
            ['Blue', 'SQL'],
            ['Gold', 'Art'],
          ].map(([mentor, topic]) => ({ mentor, topic }))
          const joined = joinOn(r, topics, 'mentor')
          const grids = [
            {
              name: 'Joined',
              cols: ['student', 'topic', 'mentor'],
              rows: joined,
            },
          ]
          return determines(joined, ['student', 'topic'], ['mentor'])
            ? {
                ok: false,
                grids,
                msg: 'After the join each student still has one mentor per topic.',
              }
            : {
                ok: true,
                grids,
                msg: 'Each table accepted its rows. Only the join shows one student with two mentors for one topic, so this rule now needs a check across tables.',
              }
        },
      },
    ],
  },
  35: {
    title: 'Rejoining a split',
    parts: [
      {
        kind: 'rows',
        prompt:
          'Enter two legal rows (a mentor teaches one topic; a student has one mentor per topic) for which this split loses information: keep (student, topic) and (student, mentor), then join them back on student.',
        hint: 'The join pairs everything that shares a student. When does that pair things that were never together?',
        grids: [
          {
            name: 'Mentoring',
            rows: blank('student topic mentor', 2),
            domain: {
              student: ['Ava', 'Ben'],
              topic: ['SQL', 'Art'],
              mentor: ['Red', 'Blue'],
            },
          },
        ],
        check: ({ Mentoring: r }) => {
          if (!complete(r)) return need
          if (count(r, ['student', 'topic', 'mentor']) < 2)
            return { ok: false, msg: 'That is the same row twice.' }
          const why = mentorRules(r)
          if (why) return { ok: false, msg: why }
          const back = joinOn(
            pick(r, ['student', 'topic']),
            pick(r, ['student', 'mentor']),
            'student',
          )
          const grids = [
            {
              name: 'Rejoined on student',
              cols: ['student', 'topic', 'mentor'],
              rows: back,
            },
          ]
          return back.length > 2
            ? {
                ok: true,
                grids,
                msg: `Two rows went in and ${back.length} came back. The extra rows were never recorded.`,
              }
            : {
                ok: false,
                grids,
                msg: 'The rejoin returns exactly the rows you entered. Nothing was invented.',
              }
        },
      },
      {
        kind: 'predict',
        prompt:
          'Now a five-row table. Work out how many rows each rejoin returns before you check.',
        hint: 'Count per shared value: how many rows on the left meet how many on the right?',
        grids: [
          {
            name: 'Mentoring',
            cols: ['student', 'topic', 'mentor'],
            rows: mentors,
          },
        ],
        cells: [
          {
            label:
              'Rows after splitting to (student, topic) + (student, mentor) and joining on student',
            answer: rejoin(mentors, 'student', 'topic', 'mentor'),
          },
          {
            label:
              'Rows after splitting to (mentor, topic) + (mentor, student) and joining on mentor',
            answer: rejoin(mentors, 'mentor', 'topic', 'student'),
          },
          {
            label: 'Rows the first rejoin invented',
            answer:
              rejoin(mentors, 'student', 'topic', 'mentor') - mentors.length,
          },
        ],
        done: 'Joining on mentor returns the original five because a mentor fixes the topic. Joining on student invents four.',
      },
    ],
  },
  36: {
    title: 'Studio bookings',
    parts: [
      {
        kind: 'rows',
        prompt:
          'Studio A is booked 10 to 12. Row 1: enter a booking that UNIQUE (room, start) accepts but that puts two bands in one room. Row 2: enter a booking that shares no live time with booking 1, yet is refused by the rule “no two bookings in a room may touch, ends included”.',
        hint: 'Compare whole intervals, not starting points. Then ask whether 12 belongs to the band leaving or the band arriving.',
        context: [
          G('Bookings', 'booking room start end status', [
            [1, 'A', 10, 12, 'active'],
          ]),
        ],
        grids: [
          {
            name: 'New bookings',
            rows: blank('room start end status', 2),
            domain: {
              room: ['A', 'B'],
              start: [9, 10, 11, 12, 13],
              end: [10, 11, 12, 13, 14],
              status: ['active', 'cancelled'],
            },
          },
        ],
        check: (g) => {
          const [a, b] = g['New bookings']
          if (!complete([a, b])) return need
          const bad = [a, b].findIndex((r) => r.start >= r.end)
          if (bad >= 0)
            return { ok: false, msg: `Row ${bad + 1} ends before it starts.` }
          const shares = (r) =>
            r.room === 'A' &&
            r.status === 'active' &&
            r.start < 12 &&
            r.end > 10
          const touches = (r) => r.room === 'A' && r.start <= 12 && r.end >= 10
          const unique = !(a.room === 'A' && a.start === 10)
          const results = [
            {
              label: 'Row 1 · accepted by UNIQUE (room, start)',
              ok: unique,
              detail: unique
                ? 'Accepted.'
                : 'Refused: room A already has a booking starting at 10.',
            },
            {
              label: 'Row 1 · two bands in one room',
              ok: shares(a),
              detail: shares(a)
                ? `Both bands hold room A between ${Math.max(a.start, 10)} and ${Math.min(a.end, 12)}.`
                : 'No hour is shared with a live booking.',
            },
            {
              label: 'Row 2 · shares no live time with booking 1',
              ok: !shares(b),
              detail: shares(b)
                ? 'It collides with booking 1.'
                : 'No collision.',
            },
            {
              label: 'Row 2 · refused by the “ends included” rule',
              ok: touches(b),
              detail: touches(b)
                ? 'Refused, though nobody is double-booked.'
                : 'Accepted by that rule.',
            },
          ]
          const ok = results.every((r) => r.ok)
          return {
            ok,
            results,
            msg: ok
              ? 'One rule let a collision through. The other turned away a legal booking.'
              : 'Not both counterexamples yet.',
          }
        },
      },
    ],
  },
  37: {
    title: 'A price change by tag',
    parts: [
      {
        kind: 'design',
        prompt:
          'Pot 31, an Ivy on shelf 3, has a cracked pot and must be repriced to 550. Build the WHERE clause from conditions (they combine with AND). The check previews it, then commits after the afternoon delivery has been shelved.',
        hint: 'Which condition is still true of exactly one pot tomorrow?',
        grids: [{ name: 'plants', cols: Object.keys(ivies[0]), rows: ivies }],
        rules: filters.map(([id, label]) => ({ id, label })),
        run: (state) => {
          const on = filters.filter(([id]) => state.rules[id])
          if (!on.length)
            return {
              ok: false,
              msg: 'With no WHERE clause the update changes every pot.',
            }
          const hit = (rows) =>
            rows
              .filter((r) => on.every(([, , f]) => f(r)))
              .map((r) => r.plant_id)
          const now = hit(ivies)
          const then = hit([...ivies, late])
          const results = [
            {
              label: 'Preview before the update',
              ok: same(now, [31]),
              detail: `${plural(now.length, 'pot matches', 'pots match')}: ${now.join(', ') || 'none'}.`,
            },
            {
              label: 'Commit after the delivery is shelved',
              ok: same(then, [31]),
              detail: `${plural(then.length, 'price')} changed: ${then.join(', ') || 'none'}.`,
            },
          ]
          const ok = results.every((r) => r.ok)
          return {
            ok,
            results,
            msg: ok
              ? 'One pot before and one pot after. Rows that arrive later cannot match.'
              : 'The statement does not change exactly pot 31 in both replays.',
          }
        },
      },
      {
        kind: 'design',
        prompt:
          'A weekend clerk should be able to look up pots and correct prices, and nothing else. Choose the grants. Five actions are then attempted as the clerk.',
        hint: 'Grant what the job needs. Then try to break the shop with what you granted.',
        rules: grants.map(([id, label]) => ({ id, label: 'GRANT ' + label })),
        run: (state) => {
          const g = state.rules
          const results = [
            ['Look up pot 31', g.select, true],
            ['Set pot 31 to 550 cents', g.update || g.price, true],
            ['Rename pot 31 to “Rare ivy”', g.update, false],
            ['Add a pot that never arrived', g.insert, false],
            ['Delete pot 32 from inventory', g.delete, false],
          ].map(([label, can, want]) => ({
            label,
            ok: !!can === want,
            detail: can ? 'Permitted' : 'Permission denied',
          }))
          const ok = results.every((r) => r.ok)
          return {
            ok,
            results,
            msg: ok
              ? 'The clerk can do the job and cannot do the other three things.'
              : 'The clerk can do too little or too much.',
          }
        },
      },
    ],
  },
  38: {
    title: 'Moving a pot between stores',
    parts: [
      {
        kind: 'script',
        prompt:
          'Quay holds one pot and Hill holds none. Write the procedure that moves a pot from Quay to Hill. It will be run once, then with a power cut after every step, then against an empty Quay, then by two clerks at the same moment.',
        hint: 'After any interruption, count the pots in both stores.',
        cards: moves,
        scenarios: [
          {
            label: 'One clerk moves the pot',
            who: ['Clerk'],
            final: (s) =>
              s.qty === 0 && s.b === 1
                ? ''
                : `Quay reads ${s.qty} and Hill reads ${s.b}. Was the move committed?`,
            pass: 'Quay 0, Hill 1.',
          },
          {
            label: 'Power cut after each step in turn',
            who: ['Clerk'],
            crash: true,
            final: total,
            pass: 'One pot exists after every interruption.',
          },
          {
            label: 'Quay is already empty',
            who: ['Clerk'],
            start: { qty: 0 },
            final: (s) =>
              s.qty !== 0 || s.b !== 0
                ? `Nothing was there to move. Quay reads ${s.qty} and Hill reads ${s.b}.`
                : '',
            pass: 'Nothing moves.',
          },
          {
            label: 'Two clerks move the last pot at once',
            who: ['Ana', 'Bo'],
            final: total,
            pass: 'One pot exists under every interleaving.',
          },
        ],
        done: 'The pot is in exactly one store after success, failure, an empty shelf and a race.',
      },
    ],
  },
  39: {
    title: 'The last workshop seat',
    parts: [
      {
        kind: 'script',
        prompt:
          'One seat is left on Saturday’s grafting workshop. Write the checkout that each buyer’s session runs. It will be replayed for one buyer, with a power cut after every step, and under every possible interleaving of two buyers.',
        hint: 'What does each session know at the moment it writes, and how old is that knowledge?',
        cards: seat,
        scenarios: [
          {
            label: 'One buyer takes the seat',
            who: ['Ana'],
            final: oneSeat,
            pass: 'One booking, no seats left.',
          },
          {
            label: 'Power cut after each step in turn',
            who: ['Ana'],
            crash: true,
            final: sold('seat'),
            pass: 'Bookings and seats agree after every interruption.',
          },
          {
            label: 'Two buyers, every interleaving',
            who: ['Ana', 'Bo'],
            final: sold('seat'),
            pass: 'One booking under every schedule.',
          },
        ],
        done: 'Exactly one buyer wins in every schedule, and the count always matches the bookings.',
      },
    ],
  },
  40: {
    title: 'An index for member loans',
    parts: [
      {
        kind: 'script',
        prompt:
          'Loans has 30 rows. Two reports matter: one member’s loans since day 20, and all of one member’s loans. Build one index by adding columns in order. Budget: two columns, and each report should read only the entries it returns.',
        hint: 'An ordered list is searched from its first column. Where must the range come?',
        grids: [
          {
            name: 'Loans · first rows',
            cols: Object.keys(loans[0]),
            rows: loans.slice(0, 5),
          },
        ],
        cards: Object.keys(loans[0]).map((c) => ({ id: c, label: c })),
        run: checkIndex,
      },
      {
        kind: 'predict',
        prompt:
          'Suppose the index is (member_id, loaned_on) over these 30 loans. Model: equality on the leading columns narrows the scan; a missing leading column means every entry is read.',
        hint: 'Try looking up everyone called “Sam” in a phone book sorted by surname.',
        grids: [
          {
            name: 'Loans per member',
            cols: ['member_id', 'loans', 'since day 20'],
            rows: [3, 7, 9, 12].map((m) => ({
              member_id: m,
              loans: matches(loans, { member_id: { eq: m } }),
              'since day 20': matches(loans, {
                member_id: { eq: m },
                loaned_on: { gte: 20 },
              }),
            })),
          },
        ],
        cells: [
          {
            label: 'Entries read for “member 7 since day 20”',
            answer: indexRead(loans, ['member_id', 'loaned_on'], recent),
          },
          {
            label: 'Entries read for “all loans since day 20, any member”',
            answer: indexRead(loans, ['member_id', 'loaned_on'], lately),
          },
          {
            label:
              'Entries read for “member 7 since day 20” if the order were (loaned_on, member_id)',
            answer: indexRead(loans, ['loaned_on', 'member_id'], recent),
          },
        ],
        done: 'Column order decides which questions the index can narrow. The same two columns serve one report well and another poorly.',
      },
    ],
  },
  41: {
    title: 'Reading a plan',
    parts: [
      {
        kind: 'predict',
        prompt: `Plants has 240 rows on ${pages} pages. Model: a full scan reads every page once. The index reads 2 pages to descend, then one page per matching row, because matches are scattered.`,
        hint: 'Compare the two costs for each shelf before deciding. Then read the plan from the bottom up.',
        grids: [
          {
            name: 'Rows per shelf',
            cols: ['shelf_id', 'rows'],
            rows: Object.entries(shelves).map(([shelf_id, rows]) => ({
              shelf_id,
              rows,
            })),
          },
          {
            name: 'EXPLAIN ANALYZE · leaves first',
            cols: Object.keys(plan[0]),
            rows: plan,
          },
        ],
        cells: [
          {
            label: 'Page reads through the index for shelf_id = 10',
            answer: viaIndex(shelves[10]),
          },
          {
            label: 'Cheaper path for shelf_id = 10',
            options: ['Index', 'Full scan'],
            answer: viaIndex(shelves[10]) < pages ? 'Index' : 'Full scan',
          },
          {
            label: 'Page reads through the index for shelf_id = 8',
            answer: viaIndex(shelves[8]),
          },
          {
            label: 'Cheaper path for shelf_id = 8',
            options: ['Index', 'Full scan'],
            answer: viaIndex(shelves[8]) < pages ? 'Index' : 'Full scan',
          },
          {
            label:
              'Largest number of matching rows for which the index still reads fewer pages',
            answer: pages - 3,
          },
          {
            label:
              'First node, reading leaves first, whose estimate is off by ten times or more',
            options: plan.map((n) => n.node),
            answer: firstBad,
          },
        ],
        done: 'The index wins for the rare shelf and loses for the common one. The Sort only inherits the join’s bad estimate.',
      },
    ],
  },
  42: {
    title: 'Three displays',
    parts: [
      {
        kind: 'predict',
        prompt:
          'A hire shop shows its kayak count three ways: a live query, a normal view, and a stored (materialized) result. All three read 3 at opening. A stock-take report opens a snapshot at opening and keeps it open all day. Fill in what each shows.',
        hint: 'Ask of each display: when was this number actually computed?',
        grids: [
          G('Today', 'time event', [
            ['09:00', 'Sale commits'],
            ['10:00', 'Sale commits'],
            ['11:00', 'Stored result is refreshed'],
            ['12:00', 'Two kayaks returned; commit'],
            ['13:00', 'Sale commits'],
          ]),
        ],
        cells: [
          { label: '10:30 · live query', answer: displays.log.sale2.live },
          { label: '10:30 · normal view', answer: displays.log.sale2.view },
          { label: '10:30 · stored result', answer: displays.log.sale2.stored },
          { label: '12:30 · live query', answer: displays.log.restock.live },
          {
            label: '12:30 · stored result',
            answer: displays.log.restock.stored,
          },
          { label: '13:30 · stored result', answer: displays.log.sale3.stored },
          { label: '13:30 · normal view', answer: displays.log.sale3.view },
          {
            label: '13:30 · the stock-take’s open snapshot',
            answer: displays.snapshot,
          },
        ],
        done: 'The view recomputes on every read. The stored result and the snapshot each show the moment they were taken.',
      },
    ],
  },
  43: {
    title: 'Making location mandatory',
    parts: [
      {
        kind: 'script',
        prompt:
          'Every sale must soon record a location. Old checkout clients, which send none, are still running in some shops. Order the rollout. An old client will try to save a sale at every gap between your steps, and the backfill will be interrupted once.',
        hint: 'For each gap, ask who can still write a row without a location.',
        cards: rollout,
        run: checkRollout,
      },
    ],
  },
  44: {
    title: 'The rental desk',
    parts: [
      place(
        'Capstone. A rental desk has kept everything on one sheet. Start from three empty tables and place all nine facts. Two rates appear on the sheet; decide what each one is a fact about.',
        'Change one thing in the real world (a phone number, a catalogue rate, a cancelled booking) and count the rows that would need editing.',
        rentals,
        [
          { name: 'Items', key: ['item_id'] },
          { name: 'Customers', key: ['customer_id'] },
          {
            name: 'Reservations',
            key: ['res_id'],
            fixed: ['item_id →', 'customer_id →'],
          },
        ],
        'item_name daily_rate item_status customer_name phone starts ends agreed_rate res_status',
        'Three tables, each fact once. The agreed rate stays with the reservation; the catalogue rate with the item.',
        'Desk sheet',
      ),
      {
        kind: 'design',
        prompt:
          'Now make the desk enforce its promises: no two live reservations share an item and a day; returns and pick-ups may meet on the same day; a lost item cannot be newly booked; cancelled bookings stay on file; an invoice always has a rate. Ten writes are replayed against your design.',
        hint: 'Take the promises one at a time. For each, name the row that must be refused and the neighbouring row that must not.',
        flags: 'nn ref del',
        preset: pk(
          'Items.item_id',
          'Customers.customer_id',
          'Reservations.res_id',
        ),
        lock: ['Items', 'Customers'],
        tables: [
          { name: 'Items', cols: ['item_id', 'item_status'] },
          { name: 'Customers', cols: ['customer_id', 'name'] },
          {
            name: 'Reservations',
            cols: [
              'res_id',
              'item_id',
              'customer_id',
              'starts',
              'ends',
              'agreed_rate',
              'status',
            ],
          },
        ],
        rules: [
          {
            ...ordered(),
            bad: (r) =>
              'res_id' in r &&
              r.starts !== null &&
              r.ends !== null &&
              !(r.starts < r.ends),
          },
          overlap(
            'closed',
            'No two live reservations of an item overlap, end day included',
            { closed: true, live: true, by: 'item_id' },
          ),
          overlap(
            'half',
            'No two live reservations of an item overlap, end day excluded',
            { live: true, by: 'item_id' },
          ),
          overlap(
            'all',
            'No two reservations of an item overlap, cancelled ones too',
            { by: 'item_id' },
          ),
          {
            id: 'usable',
            label: "A new reservation needs an item whose status is 'ok'",
            bad: (r, rows, db) =>
              'res_id' in r &&
              db.Items.some(
                (i) => i.item_id === r.item_id && i.item_status !== 'ok',
              ),
          },
        ],
        seed: [
          ['Items', 'I1', 'ok'],
          ['Items', 'I2', 'lost'],
          ['Items', 'I3', 'ok'],
          ['Customers', 'C1', 'Mara'],
          ['Customers', 'C2', 'Jules'],
          ['Reservations', 1, 'I1', 'C1', 1, 3, 3500, 'active'],
        ],
        probes: [
          {
            table: 'Reservations',
            row: [2, 'I1', 'C2', 2, 4, 4000, 'active'],
            no: 1,
            label: 'Jules wants the canoe (I1) for days 2 to 4',
          },
          {
            table: 'Reservations',
            row: [3, 'I1', 'C2', 3, 5, 4000, 'active'],
            label: 'Jules takes the canoe from day 3, as Mara returns it',
          },
          {
            table: 'Reservations',
            row: [4, 'I3', 'C2', 2, 4, 1200, 'active'],
            label: 'Jules books the stove (I3) for days 2 to 4',
          },
          {
            table: 'Reservations',
            row: [5, 'I2', 'C1', 6, 8, 2500, 'active'],
            no: 1,
            label: 'Mara books the tent (I2), which is lost',
          },
          {
            table: 'Reservations',
            row: [6, 'I3', 'C1', 7, 6, 1500, 'active'],
            no: 1,
            label: 'A stove booking from day 7 back to day 6',
          },
          {
            table: 'Reservations',
            row: [7, 'I3', 'C1', 3, 5, 1500, 'cancelled'],
            label:
              'A cancelled stove booking for days 3 to 5 is filed as history',
          },
          {
            table: 'Reservations',
            row: [8, 'I9', 'C1', 8, 9, 1500, 'active'],
            no: 1,
            label: 'A booking for item I9, which is not in the catalogue',
          },
          {
            table: 'Reservations',
            row: [9, 'I1', 'C9', 8, 9, 4000, 'active'],
            no: 1,
            label: 'A booking by customer C9, who is unknown',
          },
          {
            table: 'Reservations',
            row: [10, 'I1', 'C1', 8, 9, null, 'active'],
            no: 1,
            label: 'A booking with no agreed rate',
          },
          {
            table: 'Items',
            del: 'I1',
            no: 1,
            label: 'Someone deletes the canoe from the catalogue',
          },
        ],
        after: (db) => [
          {
            label: 'Mara’s first reservation still names the canoe',
            ok: db.Reservations.some(
              (r) => r.res_id === 1 && r.item_id === 'I1',
            ),
            detail: db.Reservations.some((r) => r.res_id === 1)
              ? 'Reservation 1 → ' +
                (db.Reservations.find((r) => r.res_id === 1).item_id ??
                  'no item')
              : 'Reservation 1 is gone',
          },
        ],
        done: 'Competing bookings, lost items, reversed dates and orphaned rows are refused. Adjacent and cancelled bookings are kept.',
      },
      {
        kind: 'predict',
        prompt:
          'The desk now runs on your design with the original five reservations (days are numbered; a booking for days 1 to 3 is two days). The canoe’s catalogue rate has just risen from 4000 to 5000.',
        hint: 'Use the row that records what was agreed, and count only bookings that are live.',
        grids: [
          {
            name: 'Reservations',
            cols: [
              'res_id',
              'item_id',
              'starts',
              'ends',
              'agreed_rate',
              'res_status',
            ],
            rows: rentals,
          },
        ],
        cells: [
          {
            label: 'Reprinted invoice for reservation 1, in cents',
            answer: invoice(1),
          },
          { label: 'Invoice for reservation 2, in cents', answer: invoice(2) },
          {
            label: 'Days from 1 to 6 on which the canoe (I1) is free',
            answer: [1, 2, 3, 4, 5, 6].filter((d) => !held('I1', d)).length,
          },
          {
            label: 'Live reservations holding the stove (I3) on day 3',
            answer: held('I3', 3),
          },
        ],
        done: 'Past invoices are unchanged by the new rate, and availability counts live bookings on half-open days.',
      },
    ],
  },
  fix4: {
    title: 'The paint store count',
    parts: [
      {
        kind: 'rows',
        prompt:
          'Last week’s stock sheet told the buyer that Moss had run out, and a full shelf was reordered. These are the four slips from the count. Enter the stock table so the three reports come out right.',
        hint: '“We looked and found none” and “nobody looked” are different facts. So are two bays that hold the same paint.',
        context: [
          G('Count slips', 'slip written', [
            ['Bay 1', 'Slate. Counted: none left.'],
            ['Bay 2', 'Moss. Crate still sealed, not counted.'],
            ['Bay 3', 'Moss. 6 tins.'],
            ['Bay 4', 'Slate. 2 tins.'],
          ]),
        ],
        grids: [
          {
            name: 'Stock',
            rows: blank('bay paint tins', 4),
            domain: {
              bay: [1, 2, 3, 4],
              paint: ['Slate', 'Moss'],
              tins: [null, 0, 2, 6, 8],
            },
          },
        ],
        check: ({ Stock: r }) => {
          if (!complete(r)) return need
          if (count(r, ['bay']) < r.length)
            return {
              ok: false,
              msg: 'Two rows describe the same bay. The key refuses the second.',
            }
          const got = stockReports(r)
          const want = stockReports(slips)
          const line = (label, k, text) => ({
            label,
            ok: same(got[k], want[k]),
            detail: text(got[k]),
          })
          const results = [
            line('Reorder list · bays confirmed empty', 'reorder', (v) =>
              v.length ? 'Bay ' + v.join(', ') : 'No bay',
            ),
            line('To count · bays with no figure yet', 'uncounted', (v) =>
              v.length ? 'Bay ' + v.join(', ') : 'No bay',
            ),
            line('Slate tins on hand', 'slate', (v) => v + ' counted'),
            line('Moss tins on hand', 'moss', (v) => v + ' counted'),
          ]
          const ok = results.every((x) => x.ok)
          return {
            ok,
            results,
            msg: ok
              ? 'The buyer reorders Slate for bay 1 and sends someone to open the crate in bay 2.'
              : 'At least one report disagrees with the slips.',
          }
        },
      },
    ],
  },
  fix9: {
    title: 'The tool shed',
    parts: [
      {
        kind: 'mark',
        grids: shedGrids,
        steps: [
          {
            mode: 'col',
            multi: true,
            prompt:
              'A village tool library. Nothing is labelled. Mark every column whose values point at a row in another table.',
            hint: 'Read a value aloud and ask: is this a fact about this row, or the name of a row somewhere else?',
            check: (p) => {
              const want = Object.keys(references)
              const extra = p.filter((x) => !want.includes(x)).length
              const missed = want.filter((x) => !p.includes(x)).length
              return extra || missed
                ? {
                    ok: false,
                    msg: `${plural(extra, 'marked column')} only describes or identifies its own row. ${plural(missed, 'pointing column is', 'pointing columns are')} unmarked.`,
                  }
                : {
                    ok: true,
                    msg: 'Three columns point elsewhere. None shares a name with the column it points to.',
                  }
            },
          },
          {
            mode: 'cell',
            prompt:
              'Who has the rake? Mark the one cell whose value answers that.',
            hint: 'Find the rake’s own identity first. Then find the row that mentions it.',
            check: (p) => {
              const [grid, rest] = (p[0] || '').split('.')
              const [col, i] = (rest || '').split(':')
              const row = tools[grid]?.[i]
              const rake = tools.Tools.find((t) => t.name === 'Rake').tag
              return grid === 'Loans' && col === 'borrower' && row.item === rake
                ? {
                    ok: true,
                    msg: `Slip ${row.slip} lends item ${rake}. Its borrower value is ${row.borrower}.`,
                  }
                : !p.length
                  ? { ok: false, msg: 'Mark one cell.' }
                  : grid === 'Loans' && col === 'borrower'
                    ? {
                        ok: false,
                        msg: 'That is a borrower, but of a different tool.',
                      }
                    : {
                        ok: false,
                        msg: 'That value does not point at a person.',
                      }
            },
          },
          {
            mode: 'row',
            prompt: 'Now mark the row that value resolves to.',
            hint: 'The same number appears in more than one table. Which table does this column point into?',
            check: (p, all) => {
              const [cell] = all[1]
              const [grid, rest] = cell.split('.')
              const [col, i] = rest.split(':')
              const value = tools[grid][i][col]
              const [table, key] = references[grid + '.' + col]
              const [pg, pi] = (p[0] || '').split(':')
              if (!p.length) return { ok: false, msg: 'Mark one row.' }
              const row = tools[pg][pi]
              return pg === table && row[key] === value
                ? {
                    ok: true,
                    msg: `${value} in Loans.borrower means ${row.name} in ${table}, whatever else is numbered ${value}.`,
                  }
                : pg !== table && Object.values(row).includes(value)
                  ? {
                      ok: false,
                      msg: `That row also carries a ${value}, but this column does not point into ${pg}.`,
                    }
                  : {
                      ok: false,
                      msg: 'That row is not the one the value names.',
                    }
            },
          },
        ],
      },
      {
        kind: 'rows',
        prompt:
          'Two things are wrong in the records. The shed report and the on-loan report below are produced from the tables. Compare them with this morning’s walk-round, find the faulty values and correct them.',
        hint: 'Start from a line of a report that disagrees with the walk-round, and follow it back to the single value that produced it.',
        context: [
          G('Walk-round, this morning', 'seen', [
            ['North wall: Rake, Spade'],
            ['Greenhouse: Loppers, Saw'],
            ['Yard: nothing'],
            ['Paper slips: 1 Rake · Pia, 2 Loppers · Sana, 3 Spade · Rolf'],
          ]),
          { name: 'Members', cols: ['no', 'name'], rows: tools.Members },
          { name: 'Sheds', cols: ['code', 'spot'], rows: tools.Sheds },
        ],
        grids: [
          {
            name: 'Tools',
            rows: tools.Tools.map((t) =>
              t.name === 'Saw' ? { ...t, kept_at: 'YD' } : { ...t },
            ),
            edit: ['kept_at'],
            domain: { kept_at: ['NW', 'GR', 'YD'] },
          },
          {
            name: 'Loans',
            rows: tools.Loans.map((l) =>
              l.slip === 2 ? { ...l, borrower: 20 } : { ...l },
            ),
            edit: ['item', 'borrower'],
            domain: { item: [3, 8, 12, 20], borrower: [3, 8, 12, 20] },
          },
        ],
        report: (g) => [
          {
            name: 'Report · what each shed holds',
            cols: ['shed', 'holds'],
            rows: shedReport(g.Tools),
          },
          {
            name: 'Report · on loan',
            cols: ['slip', 'tool', 'borrower'],
            rows: loanReport(g.Loans),
          },
        ],
        check: (g) => {
          const results = [
            {
              label: 'Shed report matches the walk-round',
              ok: same(shedReport(g.Tools), shedReport(tools.Tools)),
              detail: shedReport(g.Tools)
                .map((s) => `${s.shed}: ${s.holds}`)
                .join(' · '),
            },
            {
              label: 'On-loan report matches the paper slips',
              ok: same(loanReport(g.Loans), loanReport(tools.Loans)),
              detail:
                plural(loanReport(g.Loans).length, 'loan') +
                ' listed of ' +
                g.Loans.length +
                ' slips',
            },
          ]
          const ok = results.every((r) => r.ok)
          return {
            ok,
            results,
            msg: ok
              ? 'One reference pointed at a real but wrong shed. The other pointed at nobody, so its loan silently dropped out of the report.'
              : 'A report still disagrees with what was seen.',
          }
        },
      },
    ],
  },
  fix12: {
    title: 'The film club watchlist',
    parts: [
      {
        kind: 'design',
        prompt:
          'Members report films appearing twice on their own watchlist. Give Watchlist a key and references that stop this without stopping anything legitimate.',
        hint: 'Name the thing that must not repeat. Is it a film, a member, or something made of both?',
        flags: 'pk nn ref',
        preset: pk('Members.member_id', 'Films.film_id'),
        lock: ['Members', 'Films'],
        tables: [
          { name: 'Members', cols: ['member_id', 'name'] },
          { name: 'Films', cols: ['film_id', 'title'] },
          { name: 'Watchlist', cols: ['member_id', 'film_id', 'saved_on'] },
        ],
        seed: [
          ['Members', 1, 'Jo'],
          ['Members', 2, 'Kai'],
          ['Films', 'F3', 'Drift'],
          ['Films', 'F4', 'Harbour'],
          ['Watchlist', 1, 'F3', 'Mon'],
        ],
        probes: [
          {
            table: 'Watchlist',
            row: [1, 'F3', 'Tue'],
            no: 1,
            label: 'Jo saves Drift a second time',
          },
          {
            table: 'Watchlist',
            row: [2, 'F3', 'Tue'],
            label: 'Kai saves Drift too',
          },
          {
            table: 'Watchlist',
            row: [1, 'F4', 'Tue'],
            label: 'Jo saves a second film',
          },
          {
            table: 'Watchlist',
            row: [9, 'F3', 'Wed'],
            no: 1,
            label: 'A save by member 9, who is unknown',
          },
          {
            table: 'Watchlist',
            row: [2, 'F7', 'Wed'],
            no: 1,
            label: 'A save of film F7, which is not listed',
          },
        ],
        done: 'A pair can appear once. Any member can save any film, and nobody can save it twice.',
      },
      place(
        'The second complaint: titles were typed on every watchlist row, and one was misspelled. Here is the cleaned export. Place each fact so a title correction is one edit.',
        'For each fact, ask which key owns it: the member, the film, or the pair.',
        T('member_id member_name film_id title year saved_on', [
          [1, 'Jo', 'F3', 'Drift', 2019, 'Mon'],
          [2, 'Kai', 'F3', 'Drift', 2019, 'Tue'],
          [1, 'Jo', 'F4', 'Harbour', 2021, 'Tue'],
          [3, 'Lux', 'F4', 'Harbour', 2021, 'Mon'],
          [2, 'Kai', 'F5', 'Ember', 2019, 'Fri'],
        ]),
        [
          { name: 'Members', key: ['member_id'] },
          { name: 'Films', key: ['film_id'] },
          { name: 'Watchlist', key: ['member_id', 'film_id'] },
        ],
        'member_name title year saved_on',
        'Renaming Drift is one edit in Films. Every watchlist row reads the new title through film_id.',
        'Watchlist export',
      ),
    ],
  },
  fix28: {
    title: 'The bakery invoice',
    parts: [
      {
        kind: 'design',
        prompt:
          'A customer’s invoice came back blank after a loaf was dropped from the menu, and a second purchase of the same loaf was refused. Repair InvoiceLines: key, required columns, reference and what happens on delete.',
        hint: 'Two separate faults. One is about what identifies a line. The other is about what a deletion is allowed to take with it.',
        flags: 'pk nn ref del',
        preset: {
          ...pk(
            'Products.product_id',
            'Invoices.invoice_id',
            'InvoiceLines.invoice_id',
            'InvoiceLines.product_id',
          ),
          'InvoiceLines.product_id': {
            pk: true,
            ref: 'Products',
            del: 'cascade',
          },
          'InvoiceLines.invoice_id': { pk: true, ref: 'Invoices' },
        },
        lock: ['Products', 'Invoices'],
        tables: [
          { name: 'Products', cols: ['product_id', 'name'] },
          { name: 'Invoices', cols: ['invoice_id', 'customer'] },
          {
            name: 'InvoiceLines',
            cols: ['invoice_id', 'line_no', 'product_id', 'unit_cents'],
          },
        ],
        seed: [
          ['Products', 'P1', 'Rye loaf'],
          ['Products', 'P2', 'Seed roll'],
          ['Invoices', 18, 'Café Luz'],
          ['InvoiceLines', 18, 1, 'P1', 500],
        ],
        probes: [
          {
            table: 'InvoiceLines',
            row: [18, 2, 'P1', 800],
            label: 'A second rye loaf on invoice 18, at the new price',
          },
          {
            table: 'InvoiceLines',
            row: [18, 2, 'P2', 150],
            no: 1,
            label: 'Another record claims to be line 2 of invoice 18',
          },
          {
            table: 'InvoiceLines',
            row: [18, 3, 'P2', null],
            no: 1,
            label: 'A line with no price written down',
          },
          {
            table: 'InvoiceLines',
            row: [18, 4, 'P9', 100],
            no: 1,
            label: 'A line for product P9, never on the menu',
          },
          {
            table: 'Products',
            del: 'P1',
            no: 1,
            label: 'The rye loaf is deleted from the menu',
          },
          {
            table: 'Products',
            del: 'P2',
            label: 'The seed roll, never sold, is deleted from the menu',
          },
        ],
        after: (db) => {
          const sum = db.InvoiceLines.filter((l) => l.invoice_id === 18).reduce(
            (n, l) => n + (l.unit_cents || 0),
            0,
          )
          return [
            {
              label: 'Invoice 18 still totals 13.00',
              ok: sum === 1300,
              detail: `Lines on file add up to ${(sum / 100).toFixed(2)}`,
            },
          ]
        },
        done: 'Both loaves are on the invoice at the prices agreed, and the menu cannot erase them.',
      },
      {
        kind: 'predict',
        prompt:
          'Replay the complaint on the repaired design. The rye loaf was 5.00 for the first purchase and 8.00 for the second.',
        hint: 'Read the figures from the lines, not from the menu.',
        grids: [
          G('InvoiceLines · invoice 18', 'line_no product qty unit_cents', [
            [1, 'Rye loaf', 1, 500],
            [2, 'Rye loaf', 1, 800],
          ]),
          G('Menu · today', 'product price_cents', [['Rye loaf', 800]]),
        ],
        cells: [
          { label: 'Invoice total in cents', answer: 500 + 800 },
          {
            label:
              'Cents the café would be overcharged if lines read today’s menu price',
            answer: 2 * 800 - (500 + 800),
          },
        ],
        done: 'The invoice reprints at 1300, whatever the menu says today.',
      },
    ],
  },
  fix36: {
    title: 'Kayak hire',
    parts: [
      {
        kind: 'mark',
        grids: [
          {
            name: 'Bookings log',
            cols: Object.keys(hireLog[0]),
            rows: hireLog,
          },
        ],
        steps: [
          {
            mode: 'row',
            multi: true,
            prompt:
              'Two parties arrived to find their kayak already on the water. Mark every booking that shares water time with another live booking of the same boat. A boat returned at 13 can go out again at 13.',
            hint: 'Check three things for each pair: the boat, whether both are live, and whether the hours truly overlap.',
            check: (p) => {
              const bad = hireLog.flatMap((b, i) =>
                hireLog.some((o) => collides(b, o))
                  ? ['Bookings log:' + i]
                  : [],
              )
              const extra = p.filter((x) => !bad.includes(x)).length
              const missed = bad.filter((x) => !p.includes(x)).length
              return extra || missed
                ? {
                    ok: false,
                    msg: `${plural(extra, 'marked booking')} did not collide with anything. ${plural(missed, 'colliding booking is', 'colliding bookings are')} unmarked.`,
                  }
                : {
                    ok: true,
                    msg: 'Four bookings, two collisions. The live rule let both through.',
                  }
            },
          },
        ],
      },
      {
        kind: 'design',
        prompt:
          'The live system has one rule, shown switched on. Replace it with rules that would have refused those collisions. Eight bookings are then replayed, including ones the desk must keep accepting.',
        hint: 'A repair that refuses too much is also a fault. Watch the bookings that should go through.',
        preset: pk('Bookings.booking'),
        lock: ['Bookings'],
        on: { u: true },
        tables: [
          {
            name: 'Bookings',
            cols: ['booking', 'boat', 'starts', 'ends', 'status'],
          },
        ],
        rules: [
          {
            id: 'u',
            label: 'UNIQUE (boat, starts)',
            bad: (r, rows) =>
              rows.some((x) => x.boat === r.boat && x.starts === r.starts),
          },
          ordered(),
          overlap(
            'closedAll',
            'No two bookings of a boat overlap, end hour included',
            { closed: true, by: 'boat' },
          ),
          overlap(
            'halfAll',
            'No two bookings of a boat overlap, end hour excluded',
            { by: 'boat' },
          ),
          overlap(
            'closedLive',
            'No two live bookings of a boat overlap, end hour included',
            { closed: true, live: true, by: 'boat' },
          ),
          overlap(
            'halfLive',
            'No two live bookings of a boat overlap, end hour excluded',
            { live: true, by: 'boat' },
          ),
          overlap('any', 'No two live bookings overlap, whichever boat', {
            live: true,
          }),
        ],
        seed: [['Bookings', 1, 'Heron', 10, 12, 'active']],
        probes: [
          {
            table: 'Bookings',
            row: [2, 'Heron', 11, 13, 'active'],
            no: 1,
            label: 'Heron again, 11 to 13',
          },
          {
            table: 'Bookings',
            row: [3, 'Otter', 11, 13, 'active'],
            label: 'Otter, 11 to 13',
          },
          {
            table: 'Bookings',
            row: [4, 'Heron', 12, 14, 'active'],
            label: 'Heron, 12 to 14, as the first party lands',
          },
          {
            table: 'Bookings',
            row: [5, 'Heron', 10, 11, 'cancelled'],
            label: 'A cancelled Heron booking at 10, kept on file',
          },
          {
            table: 'Bookings',
            row: [6, 'Otter', 15, 14, 'active'],
            no: 1,
            label: 'Otter, from 15 back to 14',
          },
          {
            table: 'Bookings',
            row: [7, 'Heron', 9, 10, 'active'],
            label: 'Heron, 9 to 10, before the first party',
          },
          {
            table: 'Bookings',
            row: [8, 'Otter', 12, 13, 'active'],
            no: 1,
            label: 'Otter, 12 to 13',
          },
          {
            table: 'Bookings',
            row: [9, 'Otter', 13, 15, 'active'],
            label: 'Otter, 13 to 15',
          },
        ],
        done: 'Both collisions are refused. Back-to-back trips, the other boat and cancelled history still go through.',
      },
    ],
  },
  fix44: {
    title: 'The oversold seat',
    parts: [
      {
        kind: 'script',
        prompt:
          'Saturday’s workshop had one seat left. Two people hold bookings, a third was charged nothing but kept a booking after her card failed, and the web page still says “1 seat left”. This is the checkout as it runs today. Rebuild it. Five replays must end cleanly.',
        hint: 'Take one replay at a time and read its trace from the top. Find the first line where a session acts on something no longer true.',
        cards: [
          ...seat.slice(0, 7),
          { id: 'pay', label: 'Charge the card; if it fails → stop' },
          seat[7],
          {
            id: 'refresh',
            label: 'Refresh the “seats left” shown on the page',
          },
        ],
        start: ['read', 'stopSeen', 'order', 'pay', 'writeSeen'],
        scenarios: [
          {
            label: 'One buyer pays',
            who: ['Ana'],
            final: (s) =>
              oneSeat(s) ||
              (s.cache !== s.qty
                ? `The page shows ${s.cache} seat left. The table says ${s.qty}.`
                : ''),
            pass: 'One booking, no seats left, and the page says so.',
          },
          {
            label: 'Power cut after each step in turn',
            who: ['Ana'],
            crash: true,
            final: sold('seat'),
            pass: 'Bookings and seats agree after every interruption.',
          },
          {
            label: 'Two buyers pay, every interleaving',
            who: ['Ana', 'Bo'],
            final: sold('seat'),
            pass: 'One booking under every schedule.',
          },
          {
            label: 'Ana’s card fails while Bo is buying, every interleaving',
            who: ['Ana', 'Bo'],
            fail: 'Ana',
            final: (s) =>
              s.orders.includes('Ana')
                ? 'Ana’s card failed, and she still holds a booking.'
                : !s.orders.length
                  ? `Bo was turned away. Nobody holds the seat and seats_left reads ${s.qty}.`
                  : sold('seat')(s) ||
                    (s.cache !== s.qty
                      ? `The page shows ${s.cache} seat left. The table says ${s.qty}.`
                      : ''),
            pass: 'Ana keeps nothing, Bo gets the seat, and the page is right.',
          },
        ],
        done: 'One decision on the live row picks the winner, a failure undoes everything it wrote, and the page is recomputed after the sale.',
      },
    ],
  },
}

export const buildIds = Object.keys(buildTasks)

export function initial(part) {
  if (part.kind === 'design')
    return {
      cols: structuredClone(part.preset || {}),
      rules: { ...part.on },
    }
  if (part.kind === 'rows')
    return Object.fromEntries(
      part.grids.map((g) => [g.name, g.rows.map((r) => ({ ...r }))]),
    )
  if (part.kind === 'mark') return { step: 0, picks: part.steps.map(() => []) }
  if (part.kind === 'script') return [...(part.start || [])]
  return {}
}

// Returns { ok, msg, results?, grids?, done }. `done` closes the part.
export function verify(part, state) {
  if (part.kind === 'place') return finishPart(checkPlace(part, state))
  if (part.kind === 'design') return finishPart(checkDesign(part, state))
  if (part.kind === 'rows') return finishPart(part.check(state))
  if (part.kind === 'script')
    return finishPart(part.run ? part.run(state) : simulate(part, state))
  if (part.kind === 'mark') {
    const r = part.steps[state.step].check(state.picks[state.step], state.picks)
    return { ...r, done: r.ok && state.step === part.steps.length - 1 }
  }
  const results = part.cells.map((c, i) => ({
    label: c.label,
    ok: String(state[i] ?? '').trim() === String(c.answer),
  }))
  if (results.some((r, i) => String(state[i] ?? '').trim() === ''))
    return { ok: false, msg: 'Answer every line first.', done: false }
  const wrong = results.filter((r) => !r.ok).length
  return finishPart({
    ok: !wrong,
    marks: results.map((r) => r.ok),
    msg: wrong
      ? `${plural(wrong, 'figure does', 'figures do')} not match the replay.`
      : part.done,
  })
}
const finishPart = (r) => ({ ...r, done: r.ok })
