// Each step pairs a manipulation with the reason it works. The same data
// drives navigation, the playground and the printable course outline.
export const lessons = [
  {
    title: 'What is a table?',
    intro:
      'A **table** organizes information into **rows** and **columns**. In our plant shop, each row represents one plant, and each column describes something about it.',
    hints: [
      'The fern already has a row. A plus sign means a plant still needs one.',
    ],
    steps: [
      [
        'Select each plant above the table, or drag it onto the table. Each one adds a row.',
        'Four plants, four rows. All four share the same three columns.',
      ],
    ],
  },
  {
    title: 'Rows and columns',
    intro:
      'Read across a **row** for everything about one plant. Read down a **column** to compare one property. Where they meet is a **cell** holding one value.',
    hints: [
      'A row runs across the table. Find the cactus picture and select it.',
      'Read the headings along the top. Which column contains intervals like 21 days?',
      'Find Cactus, then follow that row across to the number of days.',
    ],
    steps: [
      [
        'Select any cell in the Cactus row.',
        'This row keeps all the facts about one cactus together.',
      ],
      [
        'Select the column heading that tells you how often to water each plant.',
        'One column lets you compare the same property for every plant.',
      ],
      [
        'Select the cell where the Cactus row meets the Water every column.',
        'The cactus row meets the watering column at 21 days.',
      ],
    ],
  },
  {
    title: 'Data types',
    intro:
      'A column’s **data type** tells the database what kind of value it can hold. Store the number of days as a whole number and add “days” when you display it.',
    hints: [
      'Integers are whole numbers. A Boolean can only be true or false.',
      'A name is a sequence of letters. Which type stores those?',
    ],
    steps: [
      [
        'Choose a data type below the table so you can add 2 to water_days.',
        'An integer lets you do arithmetic. 21 + 2 gives 23 days.',
      ],
      [
        'Choose the data type that can store words like Fern in the name column.',
        'Text can store names of different lengths.',
      ],
    ],
  },
  {
    title: 'Missing values',
    intro:
      'The new fern has no watering instructions yet. **NULL** is a marker for missing information. Zero is a known number, and an empty string is a text value.',
    hints: [
      'Zero would mean a known interval of zero days. NULL means the interval is missing.',
    ],
    steps: [
      [
        'Choose a value below the table to replace the ? in Fern’s row. Its watering interval is unknown.',
        'NULL leaves the interval unknown. A NOT NULL rule would require a value before we could save this plant.',
      ],
    ],
  },
  {
    title: 'Primary keys',
    intro:
      'Two ferns can share a name. A **primary key** identifies one row using one or more columns. It must be unique and never NULL. Our shop gives each plant a permanent ID.',
    hints: [
      'Compare the two ferns. Which column has a different value for each of them?',
      'Cross out numbers already in plant_id. A primary key must also have a value.',
    ],
    steps: [
      [
        'Select the column heading that gives each pot a unique, permanent identity.',
        'Even the two ferns have different IDs. The database enforces this rule on future rows too.',
      ],
      [
        'Choose an unused ID below the table to replace the ? for the new fern.',
        'The new fern has its own identity even though its name repeats.',
      ],
    ],
  },
  {
    title: 'Foreign keys',
    intro:
      'A **foreign key (FK)** is a column, or a group of columns, that refers to a unique key. Plants has both keys. Its **primary key (PK)** identifies the pot. Its foreign key tells us which shelf holds it.',
    hints: [
      'plant_id identifies the pot. Which other column has numbers that also appear in Shelves?',
      'Find 8 in the first column of Shelves. The row position can differ between the tables.',
      'Bright has ID 2. You can also set Daisy’s shelf_id to 2 using the dropdown in Plants.',
    ],
    steps: [
      [
        'In Plants, select the heading of the column that stores a reference to a shelf.',
        'The whole shelf_id column is the FK in Plants. The highlighted 8 is one value in that column. In Shelves, shelf_id is the PK.',
      ],
      [
        'Cactus has shelf_id 8. Select the row in Shelves with the matching ID.',
        'Both values are 8. The line shows the match. The foreign key lives in the Plants table, even when the line is hidden.',
      ],
      [
        'Move Daisy to Bright. Select the Bright shelf label or drag Daisy onto that shelf.',
        'Daisy is still plant 13. Only its foreign key value changed, from shelf 8 to shelf 2.',
      ],
    ],
  },
  {
    title: 'One to many',
    intro:
      'Back in the original layout, one shelf can hold many plants. Each plant belongs to exactly one shelf at a time. These counts describe the **cardinality** of the relationship.',
    hints: [
      'Sunny has ID 8. Find every 8 in Plants.shelf_id. Select a row again to remove it.',
    ],
    steps: [
      [
        'Find Sunny’s ID in Shelves. Select every matching row in Plants, then press Check selection.',
        'Both plants share shelf_id 8. Foreign key values can repeat even though the referenced shelf ID is unique.',
      ],
    ],
  },
  {
    title: 'Crow’s foot notation',
    intro:
      'Read a relationship from one box toward the other. At the **far end**, the inner mark gives the minimum and the outer mark gives the maximum. A circle means zero, a bar means one, and a fork means many.',
    hints: [
      'Read toward Plants. A circle permits an empty shelf and a fork allows many pots.',
      'Read toward Shelves. One bar sets the minimum at one and the other caps it at one.',
    ],
    steps: [
      [
        'Look at the marks beside Plants. Choose how many plants one shelf can hold.',
        'The circle allows an empty shelf. The fork lets us put many plants on it.',
      ],
      [
        'Now read the marks beside Shelves. Choose how many shelves one plant can be on.',
        'Two bars mean a minimum of one and a maximum of one.',
      ],
    ],
  },
  {
    title: 'Optional relationships',
    intro:
      'Change two shop rules in the diagram. A circle allows zero, a bar means one and a fork means many. A relationship becomes **optional** when its minimum is zero.',
    hints: [
      'A circle allows zero. A single bar at the outer end limits the count to one.',
      'The minimum is one, so use a bar. The maximum is many, so look for a fork.',
    ],
    steps: [
      [
        'A plant may wait without a shelf or sit on one shelf. Choose the symbol pair that replaces ? beside Shelves.',
        'A circle and a bar mean zero or one. We can allow NULL in Plants.shelf_id to represent a waiting plant.',
      ],
      [
        'Each shelf must hold at least one plant and can hold many. Choose the pair for ? beside Plants.',
        'Bar and fork mean one or more. A foreign key alone cannot guarantee that every shelf has a plant.',
      ],
    ],
  },
  {
    title: 'Many to many',
    intro:
      'A plant can have several tags, and plants can share a tag. Build three links in **Plant_tags**, the **junction table**. Its two columns, **plant_id** and **tag_id**, are foreign keys. Together they form the primary key.',
    hints: [
      'Cactus is plant 12. Sun is tag 3. Select those rows in the two upper tables.',
      'Daisy is plant 13. Reuse Sun, tag 3. The new pair will be (13, 3).',
      'Choose plant 12 again. Pair it with tag 7 to store a second fact about Cactus.',
    ],
    steps: [
      [
        'Select Cactus in Plants, then Sun in Tags. The two IDs form a new row below.',
        'Plant_tags now links Cactus (12) to Sun (3).',
      ],
      [
        'Select Daisy in Plants, then Sun in Tags. This adds a second row to Plant_tags.',
        'Sun (3) now describes two plants. Each plant has its own link.',
      ],
      [
        'Select Cactus in Plants, then Bloom in Tags. Its Sun link stays in place.',
        'Cactus has two tags and Sun belongs to two plants. Either ID can repeat, but each pair appears only once.',
      ],
    ],
  },
  {
    title: 'Repeated facts',
    intro:
      'A **schema** defines tables, columns and rules. This design copies a shelf’s label onto every plant. Try renaming Sunny to South and see where the design can fail.',
    hints: [
      'Find Cactus in the name column. Follow that row to the label column.',
      'Find the second plant on shelf 8. Its label still says Sunny.',
    ],
    steps: [
      [
        'Select Sunny in the Cactus row. That cell will change to South.',
        'One shelf now has two labels. This is an update anomaly.',
      ],
      [
        'Shelf 8 now has two names. Select the other Sunny cell to finish renaming the shelf.',
        'The labels agree again. A shelf with 200 plants could require 200 edits.',
      ],
    ],
  },
  {
    title: 'Repair a schema',
    intro:
      'The shelf ID determines its label. Store that fact once in **Shelves**, and keep a reference in **Plants**. Splitting facts by what determines them is part of **normalization**.',
    hints: [
      'Keep the shelf number in Plants to preserve the link. Move the words Sunny, Shade and Bright.',
      'Find shelf 8 in Shelves. Select its label, Sunny.',
      'In Plants, find both 8s. Read across shelf 8 in Shelves, then use the button below the tables.',
      'Imagine deleting every book. Which option still has a row where a branch address can live?',
    ],
    steps: [
      [
        'Select the heading of the column that repeats the shelf’s name. We’ll move it to Shelves.',
        'Each shelf label now has a single home. Plants still points to Shelves.',
      ],
      [
        'In Shelves, select the Sunny cell to rename the shelf South for both plants.',
        'The shelf changed once. Both plants still point to shelf 8. Even if both plants leave, we keep the shelf.',
      ],
      [
        'Check that Cactus and Daisy both point to shelf 8, now called South. Then select Try a library example.',
        'Think about which records must survive on their own.',
      ],
      [
        'Select the design card that keeps a branch’s address even after its last book leaves.',
        'A branch has its own row, so you can add it before buying any books. Its address can change in one place.',
      ],
    ],
  },
]

export const future = [
  [
    'Querying tables',
    [
      [
        'Select and project',
        'Build a SELECT list and predict which columns and duplicate values survive.',
      ],
      [
        'Filter and sort',
        'Combine WHERE, AND and OR. Add an ORDER BY tie-breaker for plants with equal prices.',
      ],
      [
        'Unknown in a filter',
        'Sort comparisons into true, false and unknown. Recover unassigned plants with IS NULL.',
      ],
      [
        'Inner joins',
        'Trace matching IDs, then predict the rows in the joined display.',
      ],
      [
        'Left joins',
        'Keep an empty shelf visible. Move a filter between ON and WHERE and explain the difference.',
      ],
      [
        'Grouping and counts',
        'Compare COUNT(*) with COUNT(plant_id) for an empty shelf. Filter groups with HAVING.',
      ],
      [
        'When joins multiply rows',
        'Join plants to tags and sales. Diagnose an inflated total and aggregate before joining.',
      ],
      [
        'Ask about absence',
        'Find shelves with no plants using NOT EXISTS. Cross-check with a left join.',
      ],
    ],
  ],
  [
    'Modeling business rules',
    [
      [
        'Define one row',
        'Separate species, stock items and shipments. Describe the meaning of one row in each.',
      ],
      [
        'Candidate keys',
        'Find all minimal identifiers from stated rules. Contrast a stable ID with a changeable stock code.',
      ],
      [
        'Constraints',
        'Reject duplicate codes, missing names and negative prices with UNIQUE, NOT NULL and CHECK.',
      ],
      [
        'One to one',
        'Use a unique foreign key for an optional care card. Test a second card for the same plant.',
      ],
      [
        'Relationships with facts',
        'Model an order with line items. Preserve the sale price when the catalog price changes.',
      ],
      [
        'Deletion rules',
        'Try restrict, cascade and set null. Choose what should survive a shelf removal.',
      ],
      [
        'Self references',
        'Draw a category tree using a parent ID. Test a root, a missing parent and a cycle.',
      ],
      [
        'From brief to diagram',
        'Sketch a lending library, read each end aloud and translate it to tables and constraints.',
      ],
    ],
  ],
  [
    'Schema diagnosis',
    [
      [
        'Three anomalies',
        'Insert an empty shelf, rename a shelf and delete its last plant in a flat sheet. Record the lost facts.',
      ],
      [
        'Functional dependencies',
        'Draw arrows for facts that must determine other facts. Disprove a proposed dependency with two rows.',
      ],
      [
        'First normal form',
        'Turn numbered tag columns and comma lists into one link per row for independent tag searches.',
      ],
      [
        'Second normal form',
        'Remove attributes determined by only part of a composite candidate key.',
      ],
      [
        'Third normal form',
        'Trace dependencies through non-key attributes. Check every determinant and dependent against the formal rule.',
      ],
      [
        'Boyce–Codd normal form',
        'Explore overlapping keys. Find a determinant that is not a superkey and decompose.',
      ],
      [
        'Lossless decomposition',
        'Rejoin two proposed splits and expose invented rows. Test whether each rule is still locally enforceable.',
      ],
      [
        'Schema review studio',
        'Review a booking system against its brief. Reproduce a failure, redesign and retest the same cases.',
      ],
    ],
  ],
  [
    'Operating a database',
    [
      [
        'Safe writes',
        'Preview target rows, change stock in a transaction, roll back and verify the original state.',
      ],
      [
        'Atomic transactions',
        'Interrupt a sale after the order but before stock changes. Commit both or neither.',
      ],
      [
        'Concurrent changes',
        'Interleave two buyers for the last plant. Compare a stale read with a guarded update.',
      ],
      [
        'Indexes',
        'Trace a full scan and an indexed lookup. Account for the cost of maintaining the index on writes.',
      ],
      [
        'Query plans',
        'Use EXPLAIN on different data sizes. Compare estimated rows with actual rows for a read query.',
      ],
      [
        'Derived data',
        'Compare a view, a cached count and a live query. Specify how stale data is allowed to become.',
      ],
      [
        'Schema migration',
        'Plan a nullable column, backfill, validation and constraint rollout while old records still exist.',
      ],
      [
        'Capstone · a rental shop',
        'Draw, implement and defend a rental schema. Test double bookings, lost inventory and historical pricing.',
      ],
    ],
  ],
]
export const glossary = {
  Cardinality:
    'How many rows can participate in a relationship. A shelf can hold zero or many plants.',
  Cell: 'One value at the intersection of a row and column.',
  Column: 'One named property with a type, such as water_days.',
  'Composite key':
    'A key made of more than one column, such as a plant ID paired with a tag ID.',
  Constraint: 'A rule the database enforces when data changes.',
  'Crow’s foot':
    'The three-pronged mark meaning “many” at one end of a relationship.',
  'Data type':
    'The kind of value a column accepts, such as text, an integer or a date.',
  Database:
    'An organized collection of data. In a relational database, tables can be related by matching values.',
  'Foreign key':
    'One or more columns whose non-missing values must match a referenced unique key. Our plant’s shelf_id points to a shelf.',
  Join: 'An operation that combines rows from tables according to a condition, such as equal shelf IDs.',
  'Junction table':
    'A table storing links between rows, often to express a many-to-many relationship.',
  Normalization:
    'Organizing facts according to their dependencies to limit redundancy and prevent inconsistent changes.',
  NULL: 'A marker for a value that is missing, unknown or inapplicable.',
  'Primary key':
    'The unique, non-null identifier chosen for each row of a table. It can span multiple columns.',
  Row: 'A single record, such as one individual plant.',
  Schema:
    'The structure of the database, including its tables, columns, relationships and constraints.',
  SQL: 'Structured Query Language, used to define, read and change data in a relational database.',
  Table: 'A set of records organized into rows and named columns.',
  'Update anomaly':
    'An inconsistent result caused by changing some copies of a fact while leaving others unchanged.',
}
