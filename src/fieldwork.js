// Preserve existing lesson and backup IDs. Bridges live between numbered lessons.
export const workshops = {
  grain: {
    after: 1,
    title: 'What counts as one row?',
    steps: 2,
    goal: 'Decide what each row represents before choosing columns.',
  },
  match: {
    after: 6,
    title: 'Find the reference',
    steps: 4,
    goal: 'Locate a foreign key without badges or connecting lines.',
  },
  rules: {
    after: 9,
    title: 'Build a table and test it',
    steps: 3,
    goal: 'Create a table, insert a row and test its safety rules.',
  },
  firstSql: {
    after: 12,
    title: 'Ask a table a question',
    steps: 3,
    goal: 'Use SELECT to choose columns, FROM to name the table and WHERE to keep matching rows.',
  },
}
export const workshopAfter = (n) =>
  Object.keys(workshops).find((k) => workshops[k].after === n)
export const freshWorkshop = () => ({ step: 0, values: [] })
export const sqlExercises = {
  firstSql: [
    'Write a query to return only the names of plants on shelf 8. Keep repeated names.',
    'SELECT ___ FROM ___ WHERE ___',
    'SELECT name FROM plants WHERE shelf_id = 8',
    'Start with name. Look in plants. A single equals sign compares shelf_id with 8.',
  ],
  13: [
    'Which different prices appear in stock? Return each price once, lowest first.',
    'SELECT ___ FROM plants ORDER BY price_cents',
    'SELECT DISTINCT price_cents FROM plants ORDER BY price_cents',
    'Apply DISTINCT to the price column alone.',
  ],
  14: [
    'Return the IDs of Ferns or Cacti costing less than 900 cents. Sort by price, then by ID. Use the exact names Fern and Cactus.',
    'SELECT plant_id FROM plants WHERE ___ ORDER BY ___',
    "SELECT plant_id FROM plants WHERE (name = 'Fern' OR name = 'Cactus') AND price_cents < 900 ORDER BY price_cents, plant_id",
    'Group the names together. Put literal names in single quotes and separate sorting columns with a comma.',
  ],
  15: [
    'List the IDs of plants outside shelf 5, including any waiting for a shelf. Sort by plant_id.',
    'SELECT plant_id FROM plants WHERE ___ ORDER BY plant_id',
    'SELECT plant_id FROM plants WHERE shelf_id <> 5 OR shelf_id IS NULL ORDER BY plant_id',
    'An unknown comparison cannot pass WHERE on its own.',
  ],
  16: [
    'Return each matched pot ID and its shelf label. Only include pots costing at least 900 cents. Order by pot ID.',
    'SELECT p.plant_id, s.label FROM plants p JOIN shelves s ON ___ WHERE ___ ORDER BY p.plant_id',
    'SELECT p.plant_id, s.label FROM plants p JOIN shelves s ON p.shelf_id = s.shelf_id WHERE p.price_cents >= 900 ORDER BY p.plant_id',
    'p and s are short names. Compare their shelf columns, then filter the plants.',
  ],
  17: [
    'Show every shelf label with the matching plant IDs for prices under 700 cents. Keep shelves with no matches. Sort by shelf ID then plant ID.',
    'SELECT s.label, p.plant_id FROM shelves s ___ plants p ON ___ ORDER BY s.shelf_id, p.plant_id',
    'SELECT s.label, p.plant_id FROM shelves s LEFT JOIN plants p ON s.shelf_id=p.shelf_id AND p.price_cents<700 ORDER BY s.shelf_id,p.plant_id',
    'Keep shelves on the left and apply the price test during matching.',
  ],
  18: [
    'List each shelf ID and its pot count for shelves with fewer than two pots, including empty shelves. Sort by shelf ID.',
    'SELECT s.shelf_id, ___ FROM shelves s LEFT JOIN plants p ON s.shelf_id=p.shelf_id GROUP BY s.shelf_id ___ ORDER BY s.shelf_id',
    'SELECT s.shelf_id, COUNT(p.plant_id) FROM shelves s LEFT JOIN plants p ON s.shelf_id=p.shelf_id GROUP BY s.shelf_id HAVING COUNT(p.plant_id)<2 ORDER BY s.shelf_id',
    'COUNT(column) skips missing values. Filter each group with HAVING.',
  ],
  19: [
    'This report repeats each sale once per tag. Return variety, tag count and total sales, one row per variety present in both tables. Keep different sales of the same amount. Sort by variety.',
    'SELECT variety, tag_count, total FROM (SELECT variety, ___ AS tag_count FROM tags GROUP BY variety) t JOIN (SELECT variety, ___ AS total FROM sales GROUP BY variety) s USING (variety) ORDER BY variety',
    'SELECT variety, tag_count, total FROM (SELECT variety, COUNT(*) AS tag_count FROM tags GROUP BY variety) t JOIN (SELECT variety, SUM(amount) AS total FROM sales GROUP BY variety) s USING (variety) ORDER BY variety',
    'Each parenthesized SELECT reduces one child table to one row per variety. Count tags and add sale amounts before joining.',
  ],
  20: [
    'Write a report of shelf labels with no matching plants, ordered by shelf ID. A waiting plant must never hide an empty shelf.',
    '',
    'SELECT s.label FROM shelves s WHERE NOT EXISTS (SELECT 1 FROM plants p WHERE p.shelf_id=s.shelf_id) ORDER BY s.shelf_id',
    'Choose a LEFT JOIN and test for a missing plant_id, or use a correlated NOT EXISTS.',
  ],
  fix20: [
    'The morning report loses empty shelves. Repair it so every shelf appears with its count of plants priced at least 700 cents. Return shelf label and count in shelf ID order.',
    'SELECT s.label, COUNT(*) FROM shelves s JOIN plants p ON p.shelf_id=s.shelf_id WHERE p.price_cents>=700 GROUP BY s.shelf_id ORDER BY s.shelf_id',
    'SELECT s.label, COUNT(p.plant_id) FROM shelves s LEFT JOIN plants p ON p.shelf_id=s.shelf_id AND p.price_cents>=700 GROUP BY s.shelf_id ORDER BY s.shelf_id',
    'Check the preserved side of the join, when the filter runs and what the count includes.',
  ],
}
const changed = `INSERT INTO shelves VALUES (14,'South'),(18,'Window');
INSERT INTO plants VALUES (16,'Fern',8,950),(17,'Cactus',14,450),(18,'Fern',NULL,300),(19,'Daisy',8,600),(20,'Fern',18,900);
INSERT INTO sales VALUES (104,1,10),(105,2,7);
INSERT INTO tags VALUES (2,'shade'),(2,'dry'),(2,'warm');`
// Only a small SELECT vocabulary on the lesson tables. No arbitrary functions,
// recursive queries, extra statements or unbounded joins on the UI thread.
export function readQuery(source) {
  const sql = source.trim().replace(/;$/, '')
  const words = sql.replace(/'(?:Fern|Cactus|Daisy|Monstera)'/gi, '0')
  const known =
    /^(select|distinct|from|where|as|on|using|join|inner|left|outer|and|or|not|exists|is|null|in|order|by|asc|desc|sum|count|group|having|plants|shelves|tags|sales|plant_id|shelf_id|name|label|price_cents|variety|tag|sale_id|amount|[a-z]|[a-z]+_count|total|stock|pots)$/i
  if (
    !/^select\s/i.test(sql) ||
    sql.length > 650 ||
    /[^a-z0-9_,.*()=<>\s!]/i.test(words) ||
    words.includes('___') ||
    (words.match(/\b(select|join)\b/gi) || []).length > 4 ||
    (words.match(/\b(plants|shelves|tags|sales)\b(?!\s*\.)/gi) || []).length >
      4 ||
    (words.match(/[a-z_][\w]*/gi) || []).some((w) => !known.test(w))
  )
    throw Error(
      'Use one SELECT, the listed tables and lesson operators. Replace every blank. Use single quotes for plant names and short aliases like p and s.',
    )
  return sql
}
export function result(db, sql, title) {
  const s = db.prepare(sql)
  try {
    const columns = s.getColumnNames(),
      rows = []
    while (s.step()) {
      if (rows.length >= 75)
        throw Error('Too many rows. Check how the tables match.')
      rows.push(s.get())
    }
    return { columns, rows, title }
  } finally {
    s.free()
  }
}
export function evaluateReport(db, id, source) {
  const sql = readQuery(source),
    expected = sqlExercises[id][2]
  const output = result(db, sql, 'Your report')
  const compare = (a, b) =>
    a.columns.length === b.columns.length &&
    JSON.stringify(id === 'firstSql' ? a.rows.slice().sort() : a.rows) ===
      JSON.stringify(id === 'firstSql' ? b.rows.slice().sort() : b.rows)
  const target = result(db, expected, 'Requested report')
  if (!compare(output, target))
    return {
      output,
      target,
      message:
        'Compare the columns, row count and order with the requested report.',
    }
  db.run('SAVEPOINT replay')
  try {
    db.run(changed)
    const retry = result(db, sql, 'Your report · New delivery')
    const goal = result(db, expected, 'Requested · New delivery')
    const ok = compare(retry, goal)
    return {
      ok,
      output,
      ...(ok ? {} : { retry, goal }),
      message: ok
        ? 'Your report also works after another delivery.'
        : 'It works here. On a second delivery with duplicate prices, waiting pots and new shelves, the result changes incorrectly. Check the general rule.',
    }
  } finally {
    db.run('ROLLBACK TO replay; RELEASE replay')
  }
}
export const rowTrials = [
  ['Duplicate ID', "(1, 'Bay', 4)", false],
  ['Missing destination', '(2, NULL, 3)', false],
  ['Negative quantity', "(3, 'Ridge', -1)", false],
  ['Missing quantity', "(5, 'Elm', NULL)", false],
  ['Empty box', "(4, 'Hill', 0)", true],
]
export function testSchema(db, fields) {
  const names = ['id INTEGER', 'town TEXT', 'qty INTEGER']
  const choices = [
    '',
    'PRIMARY KEY',
    'NOT NULL',
    'CHECK(qty >= 0)',
    'NOT NULL CHECK(qty >= 0)',
  ]
  const sql =
    'CREATE TEMP TABLE boxes (' +
    names.map((n, i) => n + ' ' + choices[fields[i]]).join(', ') +
    ')'
  db.run('SAVEPOINT createBoxes')
  try {
    db.run(sql)
    db.run("INSERT INTO boxes VALUES (1, 'Bay', 2)")
    const trials = rowTrials.map(([label, values, expected]) => {
      let accepted = true
      try {
        db.run('INSERT INTO boxes VALUES ' + values)
      } catch {
        accepted = false
      }
      return { label, accepted, expected }
    })
    return {
      sql,
      trials,
      ok:
        trials.every((t) => t.accepted === t.expected) &&
        fields[0] === 1 &&
        fields[1] === 2 &&
        fields[2] === 4,
    }
  } finally {
    db.run('ROLLBACK TO createBoxes; RELEASE createBoxes')
  }
}
