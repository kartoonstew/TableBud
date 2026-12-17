# Tablebud · From a potted plant to a database design review

**44 playable lessons · 4 foundation workshops · 7 troubleshooting milestones**

[Read the advanced lesson specifications](ADVANCED.md) or open Advanced labs in Tablebud to browse Querying, Design and Engineering. Previewing a lesson leaves your progress alone.

The goal is to read a diagram, explain what the rows mean, and show whether a database can represent the facts a business needs. A good final answer includes a small data example that tests the design.

## Choose a starting point

If you’re new to databases, choose **Start here**. If you’ve seen some of this before, try **Find my starting point**. Up to four short decisions about a library help you locate a starting stage. You can change stages at any time.

| Stage | Start here if… | Try it in a library |
|---|---|---|
| Beginner · 1–4 | You want to build a table from real objects. | Find the cell for a missing page count and decide what to store. |
| Intermediate · 5–9 | You can read rows, columns and NULL. | Find the branch that holds one book copy and draw the rule for an empty branch. |
| Advanced · 10–12 | You can match keys and read both ends of a diagram. | Choose a key for reading-list entries and find a single home for each title. |

Each stage ends with optional practice. If you get stuck, the activity points back to the lesson that teaches the missing idea. “Advanced” here describes the design tasks in the introductory sequence. Later chapters go deeper into SQL, schema theory and database operations.

## The first experiment

1. Put a cactus on the counter. It becomes one row in Plants.
2. Add two ferns. Their names match. How can the shop sell exactly one of them? Give each pot a tag. That tag becomes the primary key.
3. Choose the foreign key column in Plants. Each pot has its own plant_id. Its shelf_id holds a reference to a shelf. Change just that value to move the pot.
4. Zoom out from individual matches. A single fork on the diagram now stands for all the plants a shelf could hold, including future arrivals.
5. Write the shelf label beside every plant, then rename a shelf. The moment two rows disagree, there's a reason to redesign the table.
6. Try the idea in a library. Would the database forget a branch if its last book left?

Each exercise is a small, resettable example. The plant names recur, and the shop can return to its original layout between exercises. Care values are sample data. The first release simulates table operations locally. The SQL chapters should use an actual database engine so the learner can inspect real results and errors.

## Why this order

- **Keep a visual anchor.** The [IES practice guide on organizing instruction](https://ies.ed.gov/ncee/WWC/PracticeGuide/1/Published) recommends combining images with words, explicitly connecting concrete and abstract representations, and alternating examples with problem solving. Tablebud opens with one completed fern row and invites the learner to construct the others. A deliberately repeated picture gives the eye a way back to the row.
- **Teach the relationship before the syntax.** [Harvard CS50 SQL’s relating unit](https://cs50.harvard.edu/sql/weeks/1/) groups keys, diagrams, joins and grouping. Here those topics span several chapters. A learner can first predict which rows match, then use SQL to test that prediction. This sequence is a design choice tailored to the requested visual approach.
- **Let rules explain the diagram.** [Microsoft’s notation guide](https://support.microsoft.com/en-us/visio/create-a-diagram-with-crow-s-foot-database-notation) documents the four pairs of minimum and maximum symbols. [PostgreSQL’s constraint guide](https://www.postgresql.org/docs/current/ddl-constraints.html) explains how primary, unique, foreign key and nullability rules work. Compare any proposed diagram with the restrictions the database actually enforces.
- **Introduce the problem early and the formal test later.** [BCcampus on normalization](https://opentextbc.ca/dbdesign01/chapter/chapter-12-normalization/) connects dependencies with anomalies. [Berkeley’s database design notes](https://cs186berkeley.net/sp22/resources/static/notes/n16-DBDesign.pdf#page=7) show how joining a poor split can manufacture rows. Start with one inconsistent label in lesson 11. Return to that example with joins, candidate keys and formal dependencies in lessons 29–36.
- **Save operational tradeoffs for a working model.** The last chapter uses PostgreSQL as a reference for [transaction isolation](https://www.postgresql.org/docs/18/transaction-iso.html) and [query plans](https://www.postgresql.org/docs/current/using-explain.html). Concurrency and indexing are easier to investigate when the learner already knows which outcomes must be correct.

## How to use the plan

Start with lessons 1–4 in one sitting if they feel easy. Pause when you can follow the animation but can't yet predict it. Before the next session, try one earlier check from memory, then open the playground to verify. Revisit a tricky example again several days later. This adapts the spacing and retrieval recommendations in the [IES guide](https://ies.ed.gov/ncee/WWC/PracticeGuide/1/Published). The pacing and exercises below are proposals to try, with no timed requirements.

In each row, the final question is an optional check away from the screen. You can use the same question to decide where to add practice. Each topic has a guided in-app exercise. Some extended experiments in this plan are optional discussion or independent work.

## Beginner · Build your first table

| Lesson | Activity | Can you explain it? |
|---|---|---|
| **01. What is a table?** | Add three illustrated plants below a completed fern row. | Would adding another cactus require a row or a column? Why? |
| **02. Rows and columns** | Select a cactus row, the watering column, then their intersection. | Where would you read one value for one plant? |
| **03. Data types** | Choose types for an interval and a name. | Why would storing “21 days” as text complicate arithmetic? |
| **04. Missing values** | Record an unknown interval without inventing a number. | What would zero claim that NULL leaves open? |

## Intermediate · Connect your tables

| Lesson | Activity | Can you explain it? |
|---|---|---|
| **05. Primary keys** | Identify two ferns and issue a new tag. | Could two future rows share this value? Who prevents it? |
| **06. Foreign keys** | Choose the FK column, trace one value to a shelf, then move a pot. | Which column identifies a pot, which refers to a shelf, and what does the line show? |
| **07. One to many** | Find every plant on the same shelf. | Why is repeating 8 legal in Plants but illegal as a key in Shelves? |
| **08. Crow’s foot notation** | Read the same relationship in both directions. | Can you draw a valid empty shelf? What about a plant on two shelves? |
| **09. Optional relationships** | Change the minimum at each end separately. | Can the foreign key alone prevent an empty shelf? |

## Advanced · Design a better schema

| Lesson | Activity | Can you explain it? |
|---|---|---|
| **10. Many to many** | Build three plant–tag pairs in a junction table. | Which exact repetition would make the link invalid? |
| **11. Repeated facts** | Rename one copy of a shelf label and locate the contradiction. | When does a repeated value represent a duplicated fact? |
| **12. Repair a schema** | Move the label, rename once and apply the idea to library branches. | What survives if all books leave a branch? |

## Querying tables

| Lesson | Activity | Can you explain it? |
|---|---|---|
| **13. Select and project** | Build a SELECT list and predict which columns and duplicate values survive. | How many rows would DISTINCT remove from a list of plant names? |
| **14. Filter and sort** | Combine WHERE, AND and OR. Add an ORDER BY tie-breaker for plants with equal prices. | Which row comes first when two prices tie? |
| **15. Unknown in a filter** | Sort comparisons into true, false and unknown. Recover unassigned plants with IS NULL. | Why does a comparison with NULL fail to find a missing shelf? |
| **16. Inner joins** | Trace matching IDs, then predict the rows in the joined display. | Which records have disappeared, and why? |
| **17. Left joins** | Keep an empty shelf visible. Move a filter between ON and WHERE and explain the difference. | Which table has to be on the left to retain empty shelves? |
| **18. Grouping and counts** | Compare COUNT(*) with COUNT(plant_id) for an empty shelf. Filter groups with HAVING. | Why might a count say one when the shelf is empty? |
| **19. When joins multiply rows** | Join plants to tags and sales. Diagnose an inflated total and aggregate before joining. | How many rows do two matching tags and three matching sales produce? |
| **20. Ask about absence** | Find shelves with no plants using NOT EXISTS. Cross-check with a left join. | Can one NULL in a subquery change the result of NOT IN? |

## Modeling business rules

| Lesson | Activity | Can you explain it? |
|---|---|---|
| **21. Define one row** | Separate species, stock items and shipments. Describe the meaning of one row in each. | Can one species arrive in two shipments without changing identity? |
| **22. Candidate keys** | Find all minimal identifiers from stated rules. Contrast a stable ID with a changeable stock code. | Which column can you remove before a candidate key stops working? |
| **23. Constraints** | Reject duplicate codes, missing names and negative prices with UNIQUE, NOT NULL and CHECK. | Which rule stops each proposed invalid row? What about a missing price? |
| **24. One to one** | Use a unique foreign key for an optional care card. Test a second card for the same plant. | Which side can exist without its partner? |
| **25. Relationships with facts** | Model an order with line items. Preserve the sale price when the catalog price changes. | Can a price change rewrite yesterday’s receipt? |
| **26. Deletion rules** | Try restrict, cascade and set null. Choose what should survive a shelf removal. | What is lost if deleting a customer cascades to invoices? |
| **27. Self references** | Draw a category tree using a parent ID. Test a root, a missing parent and a cycle. | Why can a valid parent ID still create a loop? |
| **28. From brief to diagram** | Sketch a lending library, read each end aloud and translate it to tables and constraints. | Which sentence in the brief justifies each mark in the diagram? |

## Schema diagnosis

| Lesson | Activity | Can you explain it? |
|---|---|---|
| **29. Three anomalies** | Insert an empty shelf, rename a shelf and delete its last plant in a flat sheet. Record the lost facts. | Can a fact disappear when an unrelated record is deleted? |
| **30. Functional dependencies** | Draw arrows for facts that must determine other facts. Disprove a proposed dependency with two rows. | Does a sample with no duplicates prove the rule for future data? |
| **31. First normal form** | Turn numbered tag columns and comma lists into one link per row for independent tag searches. | How would you query all plants carrying a single tag? |
| **32. Second normal form** | Remove attributes determined by only part of a composite candidate key. | Does the fact depend on the whole candidate key? |
| **33. Third normal form** | Trace dependencies through non-key attributes. Check every determinant and dependent against the formal rule. | For every nontrivial X → A, is X a superkey or A part of some candidate key? |
| **34. Boyce–Codd normal form** | Explore overlapping keys. Find a determinant that is not a superkey and decompose. | Which dependency satisfies 3NF but violates BCNF? |
| **35. Lossless decomposition** | Rejoin two proposed splits and expose invented rows. Test whether each rule is still locally enforceable. | Can a join invent a pair? Can a rule require checking both tables? |
| **36. Schema review studio** | Review a booking system against its brief. Reproduce a failure, redesign and retest the same cases. | Can you exhibit the smallest failing dataset for the old design? |

## Operating a database

| Lesson | Activity | Can you explain it? |
|---|---|---|
| **37. Safe writes** | Preview target rows, change stock in a transaction, roll back and verify the original state. | How would you prove only intended rows were touched? |
| **38. Atomic transactions** | Interrupt a sale after the order but before stock changes. Commit both or neither. | What state should another customer see after a failure? |
| **39. Concurrent changes** | Interleave two buyers for the last plant. Compare a stale read with a guarded update. | How does the losing buyer learn that no stock remained? |
| **40. Indexes** | Trace a full scan and an indexed lookup. Account for the cost of maintaining the index on writes. | Which queries benefit and which writes become more expensive? |
| **41. Query plans** | Use EXPLAIN on different data sizes. Compare estimated rows with actual rows for a read query. | Why might a sequential scan make sense for a small table? |
| **42. Derived data** | Compare a view, a cached count and a live query. Specify how stale data is allowed to become. | What must refresh the result when its source changes? |
| **43. Schema migration** | Plan a nullable column, backfill, validation and constraint rollout while old records still exist. | Which old rows or old clients could make this deployment fail? |
| **44. Capstone · a rental shop** | Draw, implement and defend a rental schema. Test double bookings, lost inventory and historical pricing. | Can two overlapping bookings of the same item both succeed? Prove the answer. |

## Where to slow down

| If this happens | Insert this short practice | Move on when… |
|---|---|---|
| Row and column keep getting swapped | Cover the headers, point to one pot, and reveal all its facts. Then cover the names and compare just the light values. | You can locate one cell in a new table without the picture. |
| A unique-looking name seems like a key | Add a second fern, then rename the first. Shuffle the rows. | The same tag still identifies the same plant. |
| The key on the “many” side feels backward | Put three pots on shelf 8, then move one to shelf 2. Draw the matching lines by hand. | You can explain why only one value changes. |
| Crow’s feet feel like memorization | Hide one end at a time. Try zero, one and two matching rows. Flip the diagram horizontally and repeat. | The two business sentences survive the flip. |
| A join looks like a lookup that always returns one row | Make a two-by-three grid of sale and tag combinations. Mark one square per joined row. | You predict the count before running the join. |
| Every repeated value looks wrong | Compare a repeated shelf reference, a copied current shelf label, and the price actually paid on two separate orders. | You can tell which facts must change together and which must stay historical. |
| Normal forms feel like a checklist | Write only three facts. Draw arrows showing which facts determine the others. Split once and rejoin. | You can point to the rule the split protects and check for invented rows. |

## A reusable schema review

1. **State the grain.** Finish “one row represents…” for each table. Distinguish a plant variety from an individual pot and a sale.
2. **Test identity.** Try a duplicate name, a rename and a missing ID. Find every candidate key and identify the one used for references.
3. **Translate each line twice.** For a single row at one end, say the minimum and maximum at the far end. Reverse. Test zero, one and two.
4. **Try to break the rules.** Insert an impossible reference, create an empty parent, rename a label, delete a last child. Compare observed behavior with the brief. Identify any rule that still needs application or transaction logic.
5. **Separate dependencies from coincidence.** A repeated reference can correctly describe different pots. A copied current shelf label can drift. A past sale price is a separate historical fact.
6. **Reconstruct and measure.** Rejoin the proposed design and compare the actual rows and totals, including duplicates. Defend any deliberate duplication with a workload, measurement and refresh rule.

### Worked review

Suppose we store two rows, (12, Cactus, 8, Sunny) and (13, Daisy, 8, Sunny). One row describes one pot. The business says a shelf has exactly one current label. Changing just the first label to South gives shelf 8 two names. Keeping only the last plant also means deleting that plant could erase the entire shelf.

Split into **Plants(plant_id, name, shelf_id)** and **Shelves(shelf_id, label)**. Give each table its own primary key, and reference Shelves from Plants. If pots cannot wait off-shelf, require a value for the reference. If pots can wait, allow NULL. A new empty shelf is now representable. A single edit to shelf 8 changes the current label returned for both plants. A report that must show the old label at sale time needs an additional historical fact.

### Independent work

The [curriculum revision](CURRICULUM.md) covers the new challenges. After lessons 1, 6, 9 and 12, use the workshops to distinguish pots from varieties, trace a foreign key, enforce table rules and write a first query. Labs 13–20 and the report repair compare SQL on two deliveries. The remaining labs and repairs use independent model challenges. Lessons 34–35 and 40–43 are optional deeper dives. They still count toward all 44.
