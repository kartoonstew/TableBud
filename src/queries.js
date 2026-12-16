import { query } from './labModel.js'
const plants = ['plants'],
  shop = ['plants', 'shelves']
const price = 'price_cents >= 900'
const pairs = 'sales JOIN tags USING (variety)'
const byVariety =
  '(SELECT variety, COUNT(*) AS tag_count FROM tags GROUP BY variety) t'
const grouped =
  '(SELECT variety, COUNT(*) AS sale_count, SUM(amount) AS total FROM sales GROUP BY variety) s'
export const queries = {
  13: query(
    ['Columns|name|plant_id, name', 'Duplicates|Keep all|DISTINCT'],
    [
      [
        'Show each plant name only once. Keep a single column and look for the second Fern.',
        [0, 1],
        'DISTINCT removes repeated combinations of all selected values.',
      ],
      [
        'Keep DISTINCT. Bring back each pot’s ID so the two Fern rows can be told apart.',
        [1, 1],
        'Select both columns. Find 11 and 15 in the result.',
      ],
    ],
    plants,
    ([id, d]) =>
      'SELECT ' +
      (d ? 'DISTINCT ' : '') +
      (id ? 'plant_id, ' : '') +
      'name FROM plants ORDER BY ' +
      (id || !d ? 'plant_id' : 'name'),
  ),
  14: query(
    [
      'Name test|Fern OR Daisy|(Fern OR Daisy)',
      'Price below|600|700',
      'Sort by|Price|Price, then ID',
    ],
    [
      [
        'Keep the 600 limit. Make the price test apply to both names. The result should be empty.',
        [1, 0, null],
        'AND binds before OR. Group both names with parentheses.',
      ],
      [
        'Raise the limit to include 600-cent pots. Break price ties using plant_id.',
        [1, 1, 1],
        'Use the higher cutoff and a second sort column.',
      ],
    ],
    plants,
    ([g, p, o]) =>
      'SELECT plant_id, name, price_cents FROM plants WHERE ' +
      (g ? "(name='Fern' OR name='Daisy')" : "name='Fern' OR name='Daisy'") +
      ' AND price_cents < ' +
      (p ? 700 : 600) +
      ' ORDER BY price_cents' +
      (o ? ', plant_id' : ''),
  ),
  15: query(
    [
      'Display|Test each row|Apply WHERE',
      'Condition|Outside shelf 8|Also include unassigned',
    ],
    [
      [
        'Look at pot 15. Its comparison is unknown. Apply WHERE to keep just the rows where shelf_id <> 8 is true.',
        [1, 0],
        'WHERE keeps true rows. Unknown and false rows both drop out.',
      ],
      [
        'Keep the filter and recover the unassigned Fern without adding any pots on shelf 8.',
        [1, 1],
        'OR shelf_id IS NULL explicitly includes pot 15.',
      ],
    ],
    plants,
    ([w, n]) => {
      const rule = 'shelf_id <> 8' + (n ? ' OR shelf_id IS NULL' : '')
      return w
        ? 'SELECT plant_id, shelf_id FROM plants WHERE ' +
            rule +
            ' ORDER BY plant_id'
        : 'SELECT plant_id, CASE WHEN ' +
            rule +
            " THEN 'true' WHEN shelf_id IS NULL THEN 'unknown' ELSE 'false' END AS test FROM plants ORDER BY plant_id"
    },
  ),
  16: query(
    ['Plants column|plant_id|shelf_id', 'Scope|All matches|Sunny only'],
    [
      [
        'Match the foreign key in Plants to the shelf primary key. Find four pot and shelf pairs.',
        [1, 0],
        'The joining column holds a shelf number. A pot’s own ID identifies something else.',
      ],
      [
        'Narrow the joined rows to Sunny. Check that two different pots lead to shelf 8.',
        [1, 1],
        'Keep the foreign key match and filter on the shelf label.',
      ],
    ],
    shop,
    ([fk, filter]) =>
      'SELECT p.plant_id, s.shelf_id, s.label FROM plants p JOIN shelves s ON p.' +
      (fk ? 'shelf_id' : 'plant_id') +
      ' = s.shelf_id' +
      (filter ? " WHERE s.label = 'Sunny'" : '') +
      ' ORDER BY p.plant_id',
  ),
  17: query(
    ['Price test|No test|WHERE|ON'],
    [
      [
        'Apply the 900-cent minimum after joining. Which two shelves disappear?',
        [1],
        'WHERE filters the joined result, including unmatched rows.',
      ],
      [
        'Now move the price test into the match. Keep all four shelves, with blanks where nothing qualifies.',
        [2],
        'ON controls which right-hand rows match before the left side is preserved.',
      ],
    ],
    shop,
    ([mode]) =>
      'SELECT s.label, p.plant_id FROM shelves s LEFT JOIN plants p ON p.shelf_id = s.shelf_id' +
      ['', ' WHERE ' + price, ' AND ' + price][mode] +
      ' ORDER BY s.shelf_id, p.plant_id',
  ),
  18: query(
    ['Count|All rows|Plant IDs', 'Groups|All shelves|At least two'],
    [
      [
        'North is empty. Change the count so North shows zero and every shelf stays visible.',
        [1, 0],
        'COUNT(*) includes the empty placeholder row. Count a column that is NULL there.',
      ],
      [
        'Keep counting plant IDs. Filter the groups to show shelves with two or more pots.',
        [1, 1],
        'HAVING filters after grouping. Sunny should be the only result.',
      ],
    ],
    shop,
    ([field, filter]) => {
      const count = 'COUNT(' + (field ? 'plant_id' : '*') + ')'
      return (
        'SELECT label, ' +
        count +
        ' AS pots FROM shelves LEFT JOIN plants USING (shelf_id) GROUP BY shelf_id, label' +
        (filter ? ' HAVING ' + count + ' >= 2' : '') +
        ' ORDER BY shelf_id'
      )
    },
  ),
  19: query(
    ['Report|All pairs|Sum rows|Sum distinct prices|Group children first'],
    [
      [
        'Two tags match each of three sales. Add all six amounts and inspect the inflated total.',
        [1],
        'Sum rows includes every tag and sale combination.',
      ],
      [
        'Try counting each price just once. Look for the two separate $5 sales this misses.',
        [2],
        'Sum distinct prices merges legitimate sales of the same amount.',
      ],
      [
        'Return one row per variety with two tags, three sales and $20. Keep both $5 sales.',
        [3],
        'Aggregate each child table separately before joining the totals.',
      ],
    ],
    ['tags', 'sales'],
    ([kind]) =>
      [
        'SELECT tag, sale_id, amount FROM ' + pairs + ' ORDER BY tag, sale_id',
        'SELECT SUM(amount) AS total FROM ' + pairs,
        'SELECT SUM(DISTINCT amount) AS total FROM ' + pairs,
        'SELECT tag_count, sale_count, total FROM ' +
          byVariety +
          ' JOIN ' +
          grouped +
          ' USING (variety)',
      ][kind],
  ),
  20: query(
    [
      'Absence test|NOT IN|NOT EXISTS|LEFT JOIN + IS NULL',
      'Pot 15|Waiting|Remove for test',
    ],
    [
      [
        'Keep NOT IN. Temporarily remove pot 15 from the subquery. Look for the empty North shelf.',
        [0, 1],
        'Pot 15 supplies a NULL to the list. Remove it to see why the original comparison failed.',
      ],
      [
        'Restore the waiting pot. Find North by checking that no matching plant exists.',
        [1, 0],
        'NOT EXISTS looks for an actual match on each shelf.',
      ],
      [
        'Leave pot 15 in place. Verify North a second way using a left join.',
        [2, 0],
        'Keep every shelf, then test for a missing plant ID.',
      ],
    ],
    shop,
    ([test, remove]) => {
      const source = remove
        ? '(SELECT * FROM plants WHERE plant_id <> 15)'
        : 'plants'
      return (
        'SELECT s.label FROM shelves s ' +
        [
          'WHERE s.shelf_id NOT IN (SELECT shelf_id FROM ' + source + ')',
          'WHERE NOT EXISTS (SELECT 1 FROM ' +
            source +
            ' p WHERE p.shelf_id = s.shelf_id)',
          'LEFT JOIN ' +
            source +
            ' p USING (shelf_id) WHERE p.plant_id IS NULL',
        ][test] +
        ' ORDER BY s.shelf_id'
      )
    },
  ),
  fix20: {
    ...query(
      [
        'Join|Inner|Left',
        'Minimum price|WHERE|ON',
        'Count|Rows|Plant IDs',
        'Minimum|900|600',
      ],
      [
        [
          'The report lost two shelves. Keep all four with a 900-cent test applied during matching.',
          [1, 1, null, 0],
          'A LEFT JOIN preserves shelves only if the later filter does not remove them.',
        ],
        [
          'North and Shade show phantom stock when counting rows. Make both counts zero.',
          [1, 1, 1, 0],
          'Count matched IDs, because the outer join supplies a placeholder row.',
        ],
        [
          'Regression test · Lower the minimum to 600. Verify Sunny rises to 2 while North stays at 0.',
          [1, 1, 1, 1],
          'Keep both repairs and change just the minimum.',
        ],
      ],
      shop,
      ([left, on, id, low]) =>
        'SELECT label, COUNT(' +
        (id ? 'plant_id' : '*') +
        ') AS stock FROM shelves s ' +
        (left ? 'LEFT ' : '') +
        'JOIN plants p ON p.shelf_id = s.shelf_id ' +
        (on ? 'AND' : 'WHERE') +
        ' price_cents >= ' +
        (low ? 600 : 900) +
        ' GROUP BY s.shelf_id, label ORDER BY s.shelf_id',
    ),
    title: 'The missing shelves',
    goal: 'A price report should list every shelf, even when no pots qualify.',
    result:
      'Keeping the filter in ON and counting matched IDs preserves both empty shelves and accurate totals.',
  },
}

// Follow the displayed result back to contributing rows of this fixed shop fixture.
export function traceResult(id, settings, result, index, sources) {
  const row = result.rows[index]
  const subset = (name, predicate) => {
    const source = sources.find((s) => s.title === name)
    return { ...source, rows: source.rows.filter(predicate) }
  }
  if (id === '19') {
    if (settings[0]) return sources
    return [
      subset('tags', (r) => r[1] === row[0]),
      subset('sales', (r) => r[0] === row[1]),
    ]
  }
  if (id === '13' && !settings[0]) {
    return [
      subset('plants', (r, i) => (settings[1] ? r[1] === row[0] : i === index)),
    ]
  }
  if (+id <= 16) {
    const plants = subset('plants', (r) => r[0] === row[0])
    return id === '16'
      ? [plants, subset('shelves', (r) => r[0] === row[1])]
      : [plants]
  }
  const shelves = subset('shelves', (r) => r[1] === row[0])
  const plants = subset(
    'plants',
    (r) =>
      r[2] === shelves.rows[0][0] &&
      (id !== '17' || r[0] === row[1]) &&
      (id !== 'fix20' || r[3] >= (settings[3] ? 600 : 900)),
  )
  return [shelves, plants]
}
