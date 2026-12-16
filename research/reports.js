// Each expected row uses the same column order as the query.
// Multirow results include ORDER BY so the two engines can be compared directly.
export const reports = [
  [
    13,
    'SELECT name FROM plants ORDER BY plant_id',
    [['Fern'], ['Cactus'], ['Daisy'], ['Monstera'], ['Fern']],
  ],
  [13, 'SELECT COUNT(DISTINCT name), COUNT(*) FROM plants', [[4, 5]]],
  [
    14,
    "SELECT plant_id FROM plants WHERE name='Fern' OR name='Daisy' AND price_cents<600 ORDER BY plant_id",
    [[11], [15]],
  ],
  [
    14,
    "SELECT plant_id FROM plants WHERE (name='Fern' OR name='Daisy') AND price_cents<600",
    [],
  ],
  [
    14,
    "SELECT plant_id FROM plants WHERE (name='Fern' OR name='Daisy') AND price_cents<700 ORDER BY price_cents,plant_id",
    [[11], [13], [15]],
  ],
  [
    15,
    'SELECT plant_id FROM plants WHERE shelf_id<>8 ORDER BY plant_id',
    [[11], [14]],
  ],
  [
    15,
    'SELECT plant_id FROM plants WHERE shelf_id<>8 OR shelf_id IS NULL ORDER BY plant_id',
    [[11], [14], [15]],
  ],
  [
    16,
    'SELECT plant_id,label FROM plants JOIN shelves USING (shelf_id) ORDER BY plant_id',
    [
      [11, 'Shade'],
      [12, 'Sunny'],
      [13, 'Sunny'],
      [14, 'Bright'],
    ],
  ],
  [
    16,
    'SELECT plant_id FROM plants JOIN shelves ON plant_id=shelves.shelf_id',
    [],
  ],
  [
    17,
    'SELECT s.shelf_id,plant_id FROM shelves s LEFT JOIN plants p ON p.shelf_id=s.shelf_id AND price_cents>=900 ORDER BY s.shelf_id',
    [
      [2, 14],
      [5, null],
      [8, 12],
      [10, null],
    ],
  ],
  [
    17,
    'SELECT s.shelf_id,plant_id FROM shelves s LEFT JOIN plants p ON p.shelf_id=s.shelf_id WHERE price_cents>=900 ORDER BY s.shelf_id',
    [
      [2, 14],
      [8, 12],
    ],
  ],
  [
    18,
    'SELECT shelf_id,COUNT(*),COUNT(plant_id) FROM shelves LEFT JOIN plants USING (shelf_id) GROUP BY shelf_id ORDER BY shelf_id',
    [
      [2, 1, 1],
      [5, 1, 1],
      [8, 2, 2],
      [10, 1, 0],
    ],
  ],
  [
    18,
    'SELECT shelf_id FROM shelves LEFT JOIN plants USING (shelf_id) GROUP BY shelf_id HAVING COUNT(plant_id)>=2',
    [[8]],
  ],
  [
    19,
    'SELECT COUNT(*),SUM(amount),SUM(DISTINCT amount) FROM sales JOIN tags USING (variety)',
    [[6, 40, 15]],
  ],
  [
    19,
    `WITH t AS (SELECT variety, COUNT(*) AS tag_count FROM tags GROUP BY variety),
    s AS (SELECT variety, COUNT(*) AS sale_count, SUM(amount) AS total FROM sales GROUP BY variety)
    SELECT tag_count,sale_count,total FROM t JOIN s USING (variety)`,
    [[2, 3, 20]],
  ],
  [
    20,
    'SELECT shelf_id FROM shelves WHERE NOT EXISTS (SELECT 1 FROM plants WHERE plants.shelf_id=shelves.shelf_id)',
    [[10]],
  ],
  [
    20,
    'SELECT shelf_id FROM shelves LEFT JOIN plants USING (shelf_id) WHERE plant_id IS NULL',
    [[10]],
  ],
  [
    20,
    'SELECT shelf_id FROM shelves WHERE shelf_id NOT IN (SELECT shelf_id FROM plants)',
    [],
  ],
  [
    20,
    'SELECT shelf_id FROM shelves WHERE shelf_id NOT IN (SELECT shelf_id FROM plants WHERE plant_id<>15)',
    [[10]],
  ],
]
