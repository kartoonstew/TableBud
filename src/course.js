// Each step pairs a manipulation with the reason it works. The same data
// drives navigation, the playground and the printable course outline.
export const lessons = [
  {
    title: 'What is a table?',
    intro:
      'A **table** organizes information into **rows** and **columns**. In our plant shop, each row represents one plant, and each column describes something about it.',
    hint: 'The fern is your example. Add the other plants one at a time. Notice what changes and what stays the same.',
    steps: [
      [
        'Drag or click each plant to add it to the table.',
        'Four plants, four rows. All four share the same three columns.',
      ],
    ],
  },
  {
    title: 'Rows and columns',
    intro:
      'Read across a **row** for everything about one plant. Read down a **column** to compare one property. Where they meet is a **cell** holding one value.',
    hint: 'Find Cactus on the left. For its watering interval, follow that row across to Water every.',
    steps: [
      [
        'Select the row that describes the cactus.',
        'This row keeps all the facts about one cactus together.',
      ],
      [
        'Select the column that compares watering intervals.',
        'One column lets you compare the same property for every plant.',
      ],
      [
        'Select the cell that tells you how often to water the cactus.',
        'The cactus row meets the watering column at 21 days.',
      ],
    ],
  },
  {
    title: 'Data types',
    intro:
      'A column’s **data type** tells the database what kind of value it can hold. Store the number of days as a whole number and add “days” when you display it.',
    hint: 'An integer is a whole number. Text can hold words. A boolean holds true or false.',
    steps: [
      [
        'Choose a type for water_days so you can add 2 to it.',
        'An integer lets you do arithmetic. 21 + 2 gives 23 days.',
      ],
      [
        'Choose a type for the plant name.',
        'Text can store names of different lengths.',
      ],
    ],
  },
  {
    title: 'Missing values',
    intro:
      'The new fern has no watering instructions yet. **NULL** is a marker for missing information. Zero is a known number, and an empty string is a text value.',
    hint: 'This column accepts a whole number or a missing value. The number of days is unknown.',
    steps: [
      [
        'Fill the unknown water_days value without guessing.',
        'NULL leaves the interval unknown. A NOT NULL rule would require a value before we could save this plant.',
      ],
    ],
  },
  {
    title: 'Primary keys',
    intro:
      'Two ferns can share a name. A **primary key** identifies one row using one or more columns. It must be unique and never NULL. Our shop gives each plant a permanent ID.',
    hint: 'Look for the number printed on each plant’s tag. A display name can repeat, and care instructions can change.',
    steps: [
      [
        'Choose a column to identify each individual plant.',
        'Even the two ferns have different IDs. The database enforces this rule on future rows too.',
      ],
      [
        'A new fern arrives. Assign it an unused primary key.',
        'The new fern has its own identity even though its name repeats.',
      ],
    ],
  },
  {
    title: 'Foreign keys',
    intro:
      'A **foreign key (FK)** is a column, or a group of columns, that refers to a unique key. Plants has both keys. Its **primary key (PK)** identifies the pot. Its foreign key tells us which shelf holds it.',
    hint: 'Look for the column that stores a shelf number. Two plants can share a shelf. Each number must match a real shelf in this shop.',
    steps: [
      [
        'In Plants, select the foreign key column that points to Shelves.',
        'The whole shelf_id column is the FK in Plants. The highlighted 8 is one value in that column. In Shelves, shelf_id is the PK.',
      ],
      [
        'Follow the cactus’s 8. Select the matching row in Shelves.',
        'Both values are 8. The line shows the match. The foreign key lives in the Plants table, even when the line is hidden.',
      ],
      [
        'Drag Daisy to Bright, tap Bright, or edit Daisy’s shelf_id.',
        'Daisy is still plant 13. Only its foreign key value changed, from shelf 8 to shelf 2.',
      ],
    ],
  },
  {
    title: 'One to many',
    intro:
      'Back in the original layout, one shelf can hold many plants. Each plant belongs to exactly one shelf at a time. These counts describe the **cardinality** of the relationship.',
    hint: 'Look up Sunny in Shelves. Find every matching shelf_id in Plants, including repeats.',
    steps: [
      [
        'Select all plants on Sunny, then check your selection.',
        'Both plants share shelf_id 8. Foreign key values can repeat even though the referenced shelf ID is unique.',
      ],
    ],
  },
  {
    title: 'Crow’s foot notation',
    intro:
      'Read a relationship from one box toward the other. At the **far end**, the inner mark gives the minimum and the outer mark gives the maximum. A circle means zero, a bar means one, and a fork means many.',
    hint: 'Start at Shelves and look next to Plants. Read the circle first, then the fork. Reverse direction to read the two bars.',
    steps: [
      [
        'For one shelf, how many plants are allowed?',
        'The circle allows an empty shelf. The fork lets us put many plants on it.',
      ],
      [
        'For one plant, how many shelves are required?',
        'Two bars mean a minimum of one and a maximum of one.',
      ],
    ],
  },
  {
    title: 'Optional relationships',
    intro:
      'The shop now lets plants wait for a shelf. A plant can still sit on at most one shelf. Change the **minimum** to zero to make the relationship optional.',
    hint: 'Edit the end next to Shelves to show shelves per plant. A circle plus a bar reads zero or one.',
    steps: [
      [
        'Choose the pair of marks for shelves per plant.',
        'A circle and a bar mean zero or one. We can allow NULL in Plants.shelf_id to represent a waiting plant.',
      ],
      [
        'A new rule requires at least one plant on each shelf. Choose the plant end.',
        'Bar and fork mean one or more. A foreign key alone cannot guarantee that every shelf has a plant.',
      ],
    ],
  },
  {
    title: 'Many to many',
    intro:
      'One plant can have many tags, and one tag can describe many plants. A **junction table** stores one link per row, using a foreign key to each table. Together they form its primary key.',
    hint: 'Pick the plant ID and the tag ID. Reuse an ID as often as you need, but keep each pair unique.',
    steps: [
      [
        'Link Cactus to Sun by picking one row in each table.',
        'The pair (12, 3) records one fact about the cactus.',
      ],
      [
        'Give Daisy the same Sun tag.',
        'The tag ID repeats, but its partner has changed.',
      ],
      [
        'Add the Bloom tag to Cactus.',
        'Now both IDs can repeat individually. The pair still uniquely identifies each link.',
      ],
    ],
  },
  {
    title: 'Repeated facts',
    intro:
      'A **schema** defines tables, columns and rules. This design copies a shelf’s label onto every plant. Try renaming Sunny to South and see where the design can fail.',
    hint: 'Look for plants with the same shelf ID as Cactus. They must agree on the shelf’s label.',
    steps: [
      [
        'Select the Sunny cell on the cactus row to rename it South.',
        'One shelf now has two labels. This is an update anomaly.',
      ],
      [
        'Select the other label that must change to keep the data consistent.',
        'The labels agree again. A shelf with 200 plants could require 200 edits.',
      ],
    ],
  },
  {
    title: 'Repair a schema',
    intro:
      'The shelf ID determines its label. Store that fact once in **Shelves**, and keep a reference in **Plants**. Splitting facts by what determines them is part of **normalization**.',
    hint: 'Keep the ID on both sides of the link. Move the label to the table where one row means one shelf. For the library, try adding a branch before it has any books.',
    steps: [
      [
        'Choose the column to move out of Plants and into Shelves.',
        'Each shelf label now has a single home. Plants still points to Shelves.',
      ],
      [
        'Rename Sunny to South with one edit. Select the value in Shelves.',
        'The shelf changed once. Both plants still point to shelf 8. Even if both plants leave, we keep the shelf.',
      ],
      [
        'Follow the lines to confirm that both plants now share the South label.',
        'Think about which records must survive on their own.',
      ],
      [
        'A library needs to keep branches even when they have no books. Which design works?',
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
