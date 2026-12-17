import test from 'node:test'
import assert from 'node:assert/strict'
import { buildTasks, buildIds, initial, verify } from './buildTasks.js'

const flags = (o) =>
  Object.fromEntries(
    Object.entries(o).map(([k, v]) => [
      k,
      typeof v === 'string'
        ? Object.fromEntries(
            v
              .split(' ')
              .map((f) => f.split(':'))
              .map(([a, b]) => [a, b ?? true]),
          )
        : v,
    ]),
  )
const on = (...ids) => Object.fromEntries(ids.map((i) => [i, true]))
const design = (part, cols, rules = {}) => ({
  cols: { ...initial(part).cols, ...flags(cols) },
  rules,
})
const rows = (cols, ...list) =>
  list.map((r) => Object.fromEntries(cols.split(' ').map((c, i) => [c, r[i]])))
const marks = (...picks) => ({ step: picks.length - 1, picks })
const part = (id, n = 0) => buildTasks[id].parts[n]

// One reference solution per part. These live in the test, not in the bundle.
const solutions = {
  21: [
    {
      title: 'Titles',
      author: 'Titles',
      delivered_on: 'Deliveries',
      courier: 'Deliveries',
      shelf: 'Copies',
      condition: 'Copies',
    },
  ],
  22: [
    {
      Copies: rows('copy_id branch copy_no', [1, 'North', 1], [2, 'South', 1]),
    },
    (p) =>
      design(p, {
        'Copies.copy_id': 'pk',
        'Copies.branch': 'uq',
        'Copies.copy_no': 'uq',
      }),
  ],
  23: [
    (p) =>
      design(p, { 'Books.title': 'nn', 'Books.pages': 'nn' }, on('pos', 'len')),
  ],
  24: [
    (p) =>
      design(p, {
        'Staff.staff_id': 'pk',
        'Badges.badge_no': 'pk',
        'Badges.staff_id': 'uq nn ref:Staff',
      }),
  ],
  25: [
    (p) =>
      design(p, {
        'Attempts.student_id': 'pk ref:Students',
        'Attempts.class_id': 'pk ref:Classes',
        'Attempts.attempt_no': 'pk',
      }),
    { 0: '1550', 1: '2200', 2: '1' },
  ],
  26: [
    (p) =>
      design(p, {
        'Photos.product_id': 'ref:Products nn del:cascade',
        'Slots.product_id': 'ref:Products del:setnull',
      }),
  ],
  27: [
    {
      Staff: rows(
        'staff_id name manager',
        [1, 'Ada', 2],
        [2, 'Ben', 1],
        [3, 'Cal', null],
      ),
    },
    marks(['Categories:1', 'Categories:2', 'Categories:3', 'Categories:6']),
  ],
  28: [
    (p) =>
      design(
        p,
        {
          'Copies.title_id': 'ref:Titles nn',
          'Loans.copy_id': 'ref:Copies nn',
          'Loans.member_id': 'ref:Members nn',
          'Reservations.title_id': 'ref:Titles nn',
          'Reservations.member_id': 'ref:Members nn',
          'Reservations.copy_id': 'ref:Copies',
        },
        on('open'),
      ),
  ],
  29: [
    {
      Enrolments: rows(
        'enrol_id student course description',
        [1, 'Noor', 'C10', 'Lab-based'],
        [2, 'Sam', 'C10', 'Field trips'],
      ),
    },
    {
      student: 'Enrolments',
      course_title: 'Courses',
      description: 'Courses',
      grade: 'Enrolments',
    },
  ],
  30: [
    {
      Timetable: rows(
        'instructor slot room',
        ['Reyes', 'Mon 9', 'Lab 1'],
        ['Reyes', 'Tue 9', 'Lab 2'],
      ),
    },
    { cols: {}, rules: on('plantshelf', 'shelfwaterer', 'watererplant') },
  ],
  31: [
    {
      AddressZone: rows(
        'address zone',
        ['A1', 'N1'],
        ['A1', 'N10'],
        ['A2', 'N1'],
        ['A3', 'N10'],
        ['A3', 'S2'],
      ),
    },
  ],
  32: [
    {
      order_date: 'Orders',
      customer: 'Orders',
      product_name: 'Products',
      qty: 'OrderLines',
      agreed_cents: 'OrderLines',
    },
  ],
  33: [
    { name: 'Employees', dept_name: 'Departments', extension: 'Departments' },
    { name: 'Employees', dept_name: 'Departments', extension: 'Employees' },
  ],
  34: [
    { StudentMentor: rows('student mentor', ['Ava', 'Red'], ['Ava', 'Blue']) },
  ],
  35: [
    {
      Mentoring: rows(
        'student topic mentor',
        ['Ava', 'SQL', 'Red'],
        ['Ava', 'Art', 'Blue'],
      ),
    },
    { 0: '9', 1: '5', 2: '4' },
  ],
  36: [
    {
      'New bookings': rows(
        'room start end status',
        ['A', 11, 13, 'active'],
        ['A', 12, 14, 'active'],
      ),
    },
  ],
  37: [
    { cols: {}, rules: on('id') },
    { cols: {}, rules: on('select', 'price') },
  ],
  38: [['begin', 'guard', 'stopNone', 'addB', 'commit']],
  39: [['begin', 'guard', 'stopNone', 'order', 'commit']],
  40: [['member_id', 'loaned_on'], { 0: '4', 1: '30', 2: '11' }],
  41: [
    { 0: '5', 1: 'Index', 2: '206', 3: 'Full scan', 4: '17', 5: 'Hash Join' },
  ],
  42: [{ 0: '1', 1: '1', 2: '3', 3: '3', 4: '1', 5: '1', 6: '2', 7: '3' }],
  43: [['add', 'writers', 'retire', 'backfill', 'verify', 'enforce']],
  44: [
    {
      item_name: 'Items',
      daily_rate: 'Items',
      item_status: 'Items',
      customer_name: 'Customers',
      phone: 'Customers',
      starts: 'Reservations',
      ends: 'Reservations',
      agreed_rate: 'Reservations',
      res_status: 'Reservations',
    },
    (p) =>
      design(
        p,
        {
          'Reservations.item_id': 'ref:Items nn',
          'Reservations.customer_id': 'ref:Customers nn',
          'Reservations.agreed_rate': 'nn',
        },
        on('order', 'half', 'usable'),
      ),
    { 0: '7000', 1: '8000', 2: '2', 3: '0' },
  ],
  fix4: [
    {
      Stock: rows(
        'bay paint tins',
        [1, 'Slate', 0],
        [2, 'Moss', null],
        [3, 'Moss', 6],
        [4, 'Slate', 2],
      ),
    },
  ],
  fix9: [
    marks(
      ['Tools.kept_at', 'Loans.item', 'Loans.borrower'],
      ['Loans.borrower:0'],
      ['Members:0'],
    ),
    (p) => {
      const s = initial(p)
      s.Tools.find((t) => t.name === 'Saw').kept_at = 'GR'
      s.Loans.find((l) => l.slip === 2).borrower = 12
      return s
    },
  ],
  fix12: [
    (p) =>
      design(p, {
        'Watchlist.member_id': 'pk ref:Members',
        'Watchlist.film_id': 'pk ref:Films',
      }),
    {
      member_name: 'Members',
      title: 'Films',
      year: 'Films',
      saved_on: 'Watchlist',
    },
  ],
  fix28: [
    (p) =>
      design(p, {
        'InvoiceLines.invoice_id': 'pk ref:Invoices',
        'InvoiceLines.line_no': 'pk',
        'InvoiceLines.product_id': 'ref:Products',
        'InvoiceLines.unit_cents': 'nn',
      }),
    { 0: '1300', 1: '300' },
  ],
  fix36: [
    marks([
      'Bookings log:0',
      'Bookings log:1',
      'Bookings log:2',
      'Bookings log:5',
    ]),
    (p) => design(p, {}, on('order', 'halfLive')),
  ],
  fix44: [['begin', 'guard', 'stopNone', 'order', 'pay', 'commit', 'refresh']],
}
const solve = (id, n = 0) => {
  const s = solutions[id][n]
  return typeof s === 'function' ? s(part(id, n)) : s
}
// Marks are checked a step at a time, as the component does.
const run = (p, state) => {
  if (p.kind !== 'mark') return verify(p, state)
  let last
  for (let step = 0; step < p.steps.length; step++) {
    last = verify(p, { ...state, step })
    if (!last.ok) return last
  }
  return last
}

test('every lesson 21–44 and non-SQL repair has a challenge', () => {
  const want = [
    ...Array.from({ length: 24 }, (_, i) => String(21 + i)),
    'fix4',
    'fix9',
    'fix12',
    'fix28',
    'fix36',
    'fix44',
  ]
  assert.deepEqual([...buildIds].sort(), [...want].sort())
  for (const id of want)
    for (const p of buildTasks[id].parts) {
      const steps = p.kind === 'mark' ? p.steps : [p]
      for (const s of steps)
        assert.ok(s.prompt && s.hint, id + ' needs a prompt and hint')
    }
})

test('the untouched start of every part fails', () => {
  for (const id of buildIds)
    buildTasks[id].parts.forEach((p, n) => {
      const r = verify(p, initial(p))
      assert.equal(r.ok, false, `${id} part ${n + 1} passes untouched`)
      assert.ok(r.msg, `${id} part ${n + 1} gives no message`)
    })
})

test('a reference solution passes every part', () => {
  for (const id of buildIds)
    buildTasks[id].parts.forEach((p, n) => {
      const r = run(p, solve(id, n))
      assert.equal(
        r.ok,
        true,
        `${id} part ${n + 1}: ${r.msg} ${JSON.stringify(r.results?.filter((x) => !x.ok) || '')}`,
      )
      assert.equal(r.done, true)
    })
})

test('each fact has exactly one home', () => {
  for (const id of buildIds)
    buildTasks[id].parts.forEach((p, n) => {
      if (p.kind !== 'place') return
      const good = solve(id, n)
      for (const c of p.pool) {
        const homes = p.tables
          .filter((t) => verify(p, { ...good, [c]: t.name }).ok)
          .map((t) => t.name)
        assert.deepEqual(homes, [good[c]], `${id} part ${n + 1}: ${c}`)
      }
    })
})

test('designs are judged by outcomes, not positions', () => {
  const badge = part(24)
  const other = design(badge, {
    'Staff.staff_id': 'pk',
    'Badges.staff_id': 'pk ref:Staff',
    'Badges.badge_no': 'uq',
  })
  assert.equal(verify(badge, other).ok, true)
  const retake = part(25)
  const pair = verify(
    retake,
    design(retake, {
      'Attempts.student_id': 'pk ref:Students',
      'Attempts.class_id': 'pk ref:Classes',
    }),
  )
  assert.equal(pair.results[0].ok, false)
  const pages = part(23)
  const zero = verify(
    pages,
    design(
      pages,
      { 'Books.title': 'nn', 'Books.pages': 'nn' },
      on('nonneg', 'len'),
    ),
  )
  assert.deepEqual(
    zero.results.filter((r) => !r.ok).map((r) => r.label),
    ['A page count of zero'],
  )
  const retire = part(26)
  const cascade = verify(
    retire,
    design(retire, {
      'Lines.product_id': 'ref:Products nn del:cascade',
      'Photos.product_id': 'ref:Products nn del:cascade',
      'Slots.product_id': 'ref:Products del:setnull',
    }),
  )
  assert.equal(cascade.results[0].ok, false)
  const desk = part(44, 1)
  const closed = verify(desk, {
    ...solve(44, 1),
    rules: on('order', 'closed', 'usable'),
  })
  assert.deepEqual(
    closed.results.filter((r) => !r.ok).map((r) => r.label),
    ['Jules takes the canoe from day 3, as Mara returns it'],
  )
  const all = verify(desk, {
    ...solve(44, 1),
    rules: on('order', 'all', 'usable'),
  })
  assert.equal(all.ok, false)
  const hire = part('fix36', 1)
  assert.equal(
    verify(hire, design(hire, {}, on('u', 'order', 'halfLive'))).ok,
    false,
  )
  assert.equal(
    verify(hire, design(hire, {}, on('order', 'closedLive'))).ok,
    false,
  )
  assert.equal(verify(hire, design(hire, {}, on('order', 'halfAll'))).ok, false)
  assert.equal(verify(hire, design(hire, {}, on('order', 'any'))).ok, false)
})

test('schedules expose stale reads, missing transactions and unsafe rollouts', () => {
  const seat = part(39)
  const stale = verify(seat, [
    'begin',
    'read',
    'stopSeen',
    'writeSeen',
    'order',
    'commit',
  ])
  assert.equal(stale.results[2].ok, false)
  assert.ok(stale.results[2].trace.length > 4)
  const bare = verify(seat, ['guard', 'stopNone', 'order'])
  assert.equal(bare.results[1].ok, false)
  assert.equal(bare.results[2].ok, true)
  assert.equal(verify(seat, ['begin', 'guard', 'stopNone', 'order']).ok, false)
  const move = part(38)
  assert.equal(verify(move, ['guard', 'stopNone', 'addB']).ok, false)
  assert.equal(verify(move, ['begin', 'dec', 'addB', 'commit']).ok, false)
  assert.equal(
    verify(move, ['begin', 'read', 'stopSeen', 'dec', 'addB', 'commit']).ok,
    false,
  )
  const fix = part('fix44')
  assert.equal(
    verify(fix, ['begin', 'guard', 'stopNone', 'order', 'pay', 'commit']).ok,
    false,
  )
  assert.equal(
    verify(fix, ['guard', 'stopNone', 'order', 'pay', 'refresh']).ok,
    false,
  )
  const roll = part(43)
  assert.equal(
    verify(roll, ['add', 'writers', 'backfill', 'verify', 'enforce', 'retire'])
      .ok,
    false,
  )
  assert.equal(
    verify(roll, ['add', 'writers', 'retire', 'backfill', 'enforce']).ok,
    false,
  )
  assert.equal(verify(roll, ['add', 'enforce']).ok, false)
  const index = part(40)
  assert.equal(verify(index, ['loaned_on', 'member_id']).ok, false)
  assert.equal(verify(index, ['member_id']).ok, false)
  assert.equal(verify(index, ['member_id', 'loaned_on', 'branch']).ok, false)
})

test('counterexamples must be legal and must actually refute', () => {
  const t = part(30)
  const fail = (p, state) => assert.equal(verify(p, state).ok, false)
  fail(t, {
    Timetable: rows(
      'instructor slot room',
      ['Reyes', 'Mon 9', 'Lab 1'],
      ['Reyes', 'Mon 9', 'Lab 2'],
    ),
  })
  fail(t, {
    Timetable: rows(
      'instructor slot room',
      ['Reyes', 'Mon 9', 'Lab 1'],
      ['Kim', 'Tue 9', 'Lab 2'],
    ),
  })
  fail(part(22), {
    Copies: rows('copy_id branch copy_no', [1, 'North', 1], [2, 'North', 1]),
  })
  fail(part(27), {
    Staff: rows(
      'staff_id name manager',
      [1, 'Ada', 1],
      [2, 'Ben', 1],
      [3, 'Cal', null],
    ),
  })
  fail(part(27), {
    Staff: rows(
      'staff_id name manager',
      [1, 'Ada', 7],
      [2, 'Ben', 1],
      [3, 'Cal', null],
    ),
  })
  fail(part(27), {
    Staff: rows(
      'staff_id name manager',
      [1, 'Ada', null],
      [2, 'Ben', 1],
      [3, 'Cal', 2],
    ),
  })
  fail(part(35), {
    Mentoring: rows(
      'student topic mentor',
      ['Ava', 'SQL', 'Red'],
      ['Ben', 'Art', 'Blue'],
    ),
  })
  fail(part(35), {
    Mentoring: rows(
      'student topic mentor',
      ['Ava', 'SQL', 'Red'],
      ['Ava', 'Art', 'Red'],
    ),
  })
  fail(part(31), {
    AddressZone: rows(
      'address zone',
      ['A1', 'N1, N10'],
      ['A1', 'N10'],
      ['A2', 'N1'],
      ['A3', 'N10'],
      ['A3', 'S2'],
    ),
  })
  fail(part('fix4'), {
    Stock: rows(
      'bay paint tins',
      [1, 'Slate', 0],
      [2, 'Moss', 0],
      [3, 'Moss', 6],
      [4, 'Slate', 2],
    ),
  })
  fail(part('fix4'), {
    Stock: rows(
      'bay paint tins',
      [1, 'Slate', 2],
      [2, 'Moss', null],
      [3, 'Moss', 6],
      [1, 'Slate', 0],
    ),
  })
  fail(part(37), { cols: {}, rules: on('name', 'shelf') })
  fail(part(37, 1), { cols: {}, rules: on('select', 'update') })
  const shed = part('fix9')
  assert.equal(
    verify(shed, { step: 2, picks: [[], ['Loans.borrower:0'], ['Tools:1']] })
      .ok,
    false,
  )
  assert.equal(
    verify(shed, {
      step: 0,
      picks: [
        ['Tools.tag', 'Tools.kept_at', 'Loans.item', 'Loans.borrower'],
        [],
        [],
      ],
    }).ok,
    false,
  )
})
