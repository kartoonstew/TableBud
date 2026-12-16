# Tablebud · Advanced curriculum

**32 interactive labs after the 12 foundation lessons.** [Querying](#querying) follows a fact into a report. [Design](#design) decides where the fact belongs and which rules protect it. [Engineering](#engineering) keeps those rules true as people change the data. Each specification includes an extended investigation and an independent challenge. The in-app labs guide a smaller experiment with live SQLite reports or an interactive model.

## One question across all three subjects

**Can the shop promise a customer the last cactus?**

| Moment | What the learner sees | Evidence to request |
| --- | --- | --- |
| Querying | One cactus has two tags. Joining its two tags into a stock report makes it appear twice. | Trace both displayed rows back to pot 12. Count physical pots and explain why two output rows can describe one pot. |
| Design | One person draws a product called Cactus and another draws the numbered pot. | Sell one of two identical pots. Show what identifies the product, what identifies the physical item and which fact the order line preserves. |
| Engineering | Two checkouts read the same available stock before either commits. | Pause both buyers, commit one and test the other. Show the order rows as well as the stock count. Repeat after a rollback. |

The concept of **one row** does most of the work here. Lesson 2 introduces it, 16 changes it from one object to one matching pair, 18 makes it one group, 21 turns it into a design decision, and 39 asks whether two transactions can safely change that row. A learner who can explain those transitions is ready for the rental capstone.

## Research decisions

- **Keep a visible correspondence.** The [IES practice guide](https://ies.ed.gov/ncee/WWC/PracticeGuide/1/Published) recommends connecting concrete and abstract representations, combining diagrams with explanations, spacing practice and alternating worked examples with problems. Keep the pot, its row and the SQL fragment visible together. Let a learner select any of the three to identify the other two. Then remove one aid at a time. A prediction before the reveal is a design choice to try with this learner.
- **Give feedback on meaning as well as syntax.** The [SEBD study of student SQL errors](https://lensql.dibris.unige.it/files/SEBD2025.pdf) distinguishes failures such as invalid references from problems with the meaning of a query. Its student groups worked under different conditions. It does not establish that this interface improves learning. For a missing name, point to the available columns. For a successful query with the wrong answer, isolate the first missing or extra row and ask the learner to explain it.
- **Read before redesigning.** Harvard’s CS50 SQL units on [relating](https://cs50.harvard.edu/sql/notes/1/) and [designing](https://cs50.harvard.edu/sql/notes/2/) provide a useful progression. Tablebud teaches keys early, then uses joins to give the learner a way to test a proposed split. [BCcampus](https://opentextbc.ca/dbdesign01/chapter/chapter-12-normalization/) supplies concrete anomalies. [RPI](https://www.cs.rpi.edu/academics/courses/fall24/csci4380/fall2024/course_notes/normalization.html) and [Berkeley](https://cs186berkeley.net/sp22/resources/static/notes/n16-DBDesign.pdf#page=7) supply formal tests that matter when intuitive rules break down.
- **Teach operations through observable failures.** The [CS2023 curriculum report, Data Management](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm) includes transaction processing, concurrency control and recovery. Use a concrete failure to motivate each topic. A negative stock check alone misses two stale writes of zero. Inspect the orders too. A backup file alone leaves recovery untested. Reopen a restored copy and reconcile it.

## Guided route and build order

The lesson numbers give a recommended route. They never lock a learner out. Preserve the existing Advanced lessons 10–12 as the bridge. Build and evaluate one batch before expanding the next.

| Batch | Prior knowledge | New ability and readiness check | If the learner hesitates |
| --- | --- | --- | --- |
| 13–16 · See a result | Follow a foreign key and explain NULL | Explain which rows match and which columns survive, then write one inner join from the picture. | Place two cards with different column names but matching values. Trace one value without a line. |
| 17–20 · Trust a report | Match pairs and predict a filter | Keep a zero, detect an inflated total and explain an absent match. | Use one empty shelf, then one with two pots. Add only one extra tag before trying two tags and three sales. |
| 21–24 · Encode rules | Lessons 5–10 suffice for a design-first route | Reject a duplicate, missing reference and illegal second card with different rules. | Build a table with a PK and an FK, then one column that plays both roles. |
| 25–28 · Model time and relationships | Candidate keys, optionality and constraints | Preserve a past price, return a book and lend the same copy again. | Draw two snapshots on different days and underline the facts that must survive. |
| 29–32 · Diagnose repetition | Lessons 16–19 and 21–28 | Produce a real anomaly and distinguish a partial dependency from a legitimate repeated reference. | Hold one part of a composite key fixed while changing the other. |
| 33–36 · Defend a split | Identify every candidate key and explain a dependency | Give separate evidence for lossless reconstruction and rule preservation. | Split 34 into two sessions. First derive keys using closure, then revisit the same mentor cards to evaluate the split. |
| 37–39 · Change data safely | Write a targeted filter, define the stock invariant | Replay failure, commit and rollback. Explain why a second sale must fail even when stock stays nonnegative. | Use a single buyer, then two transactions with a single pause. |
| 40–43 · Operate and evolve | Read a query result and a transaction timeline | Measure one read/write tradeoff, identify stale data and rehearse an interrupted change. | Separate reading an execution plan from improving it. Practice restoring an unchanged shop first. |
| 44 · Rental desk | All three areas | Handle a new requirement without losing history or admitting an overlap. | Revisit 19 for counts, 36 for intervals, 39 for competing bookings or 43 for recovery. |

## How an activity should feel

1. **Start with a worked example.** Animate just one match. Keep the original table visible. A number identifies the pot, a column label names its role and a line illustrates one matching pair. The learner can pause, step backward or tap the same controls without dragging.
2. **Make a prediction.** Ask for a row, count, legal change or winning transaction. Let “show me” reveal the first move. Keep guesses local and unscored.
3. **Change one thing.** Pin the input rows. On a phone use a switch between input and result, keeping the same selection. Pair every color with a label or outline. Respect reduced motion, keyboard order and screen-reader announcements for the result.
4. **Inspect the difference.** Compare the predicted and actual rows, including duplicates. Offer one counterexample and undo. A second miss suggests the specific prerequisite in the table above. Allow another route.
5. **Change worlds.** Carry the same idea to a school, library or rental desk. At the next visit ask for the explanation from memory before showing the diagram. Revisit a missed idea again several days later. The learner can skip practice.

### Three interaction storyboards

**18 · How can an empty shelf count as one?** Lay out North with no pots. Run the left join one shelf at a time. North still supplies its own row, with a dotted placeholder labeled NULL on the plant side. Count rows by dropping one token per joined row. Switch to counting plant IDs. The token under North disappears while North stays. Ask the learner to construct the same zero for a library branch. If they delete North to get zero, show the difference between a missing group and a displayed zero.

**35 · Which two rows came from nowhere?** Start with Ava/SQL/Red and Ava/Art/Blue. Let the learner cut two projected tables from these cards, hiding the original pairing. Clicking Ava on both sides creates four combinations. Mark the two new combinations by name. Undo and keep mentor on both sides. Ask why a mentor determines one topic. Then enter two mentors for SQL and show how the original uniqueness rule can still fail across the split. A correct rejoin of one sample is evidence for that sample. The dependency test is the general argument.

**39 · Who got the last cactus?** Use columns for buyer A, committed stock and buyer B. Both read one. First let both write a previously calculated zero and add an order. The stock display looks fine. Open the orders to see two claims. Rewind. Use a guarded decrement in each transaction. Pause B at the lock and offer A a commit or rollback. B must branch on the number of rows changed. Reveal the transaction boundaries alongside the timeline. Repeat with roles reversed.

## What to implement and verify later

- **Querying.** Start with selectable clause fragments, render valid SQL after each gesture and gradually expose editable SQL. Show a logical explanation of the result separately from the engine’s physical plan. Compare column shape and row multiplicity, ignoring order unless requested. Test an alternate fixture with shuffled IDs, a new empty shelf and repeated amounts. Equivalent queries should pass. Use [SQLite SELECT semantics](https://www.sqlite.org/lang_select.html) for the proposed local lab. Enable and verify [foreign keys](https://www.sqlite.org/foreignkeys.html) on each fresh connection before beginning a transaction. Use disposable data and a stop/reset control.
- **Design.** Keep three synchronized views of the same rule, a sentence, a crow’s foot diagram and executable constraints. Ask for both directions of every relationship. For example, a required FK makes each pot choose a shelf. It still permits an empty shelf. Test zero, one and two in each direction. Label rules that need additional logic. See [the notation guide](https://support.microsoft.com/en-us/visio/create-a-diagram-with-crow-s-foot-database-notation) and [constraint semantics](https://www.postgresql.org/docs/current/ddl-constraints.html).
- **Engineering.** Label engine and isolation level on every timeline. [SQLite serializes writes](https://sqlite.org/isolation.html). The two-buyer replay represents [PostgreSQL Read Committed](https://www.postgresql.org/docs/current/transaction-iso.html). Use recorded, reproducible traces offline. Reserve actual concurrent sessions, role changes, migrations and restores for disposable labs. For plans, grade the explanation and measured evidence. Different engines or data distributions can choose different plans.
- **Optional depth.** After 19, use a [CTE](https://www.postgresql.org/docs/current/queries-with.html) to name each intermediate result and a [window function](https://www.postgresql.org/docs/current/tutorial-window.html) to show a shelf count beside every pot. Compare with grouping. After 39, replay a [deadlock](https://www.postgresql.org/docs/current/explicit-locking.html). Before 43, give recovery its own session if the difference between [restoring a dump](https://www.postgresql.org/docs/current/backup-dump.html) and [replaying archived logs](https://www.postgresql.org/docs/current/continuous-archiving.html) is still unclear.
- **Pilot.** Build 13–16 first. With hints hidden, ask the learner to explain why the second fern remains in one result and disappears in another. Then give Teachers and Schools with differently named ID columns. Watch whether they choose the FK, predict the unassigned row and explain the output. If they can follow the animation but cannot predict the next example, insert a smaller exercise at that transition.

### Reproducible examples

[shop.sql](research/shop.sql) contains the query fixtures. [reports.js](research/reports.js) pairs 19 SQL statements with their expected rows. Run `npm test` for the SQLite checks and app logic. The optional [PostgreSQL check](scripts/verify-postgres.mjs) runs those reports and exercises both outcomes of the guarded stock update in separate sessions. See [setup](README.md). This check observes the waiting update and final stock. The in-app engineering models simulate outcomes. Running server migrations, restores and the full handover project remains independent work.

### Capstone acceptance cases

| Test | Required evidence |
| --- | --- |
| Two physical items of one model | Reserving item A leaves B available. The report identifies each item once, even with two tags. |
| Boundary and overlap | With A booked from 10 to 12, accept 12 to 13 and reject 11 to 13. Reject an empty or reversed interval. |
| Race and cancellation | Two competing reservations for A cannot both commit. Cancelling the winner releases the slot while preserving history. |
| Loss and price changes | Loss blocks future rentals. A price edit leaves a printed historical invoice unchanged. Explain the policy for existing future bookings on a lost item. |
| Operation | Reconcile invoices and reservations after restoring a copy. Explain one query plan and the cost of the chosen index. |

A defensible submission includes a diagram, the meaning of each row, a short schema, an availability query, evidence from two sessions and a restore check. Accept more than one design when it satisfies the stated rules. Invite the learner to present the smallest example that would break a rejected alternative.

## Querying

Start after lesson 12. Follow individual pots into a report and explain every missing or repeated row.

A new delivery arrives. Shelves 2, 5, 8 and 10 are Bright, Shade, Sunny and North. Fern 11 is on 5, Cactus 12 and Daisy 13 are on 8, Monstera 14 is on 2. Fern 15 is waiting with no shelf. Each pot costs 600 cents except Cactus (900) and Monstera (1500).

### Querying tables

#### 13 · Select and project

Build a SELECT list and predict which columns and duplicate values survive.

**Predict** There are five pots and two are ferns. How many rows will SELECT name return?

**Manipulate** Lift the name column out of Plants. Trace both Fern cells back to their pot IDs. Toggle DISTINCT, then bring plant_id back.

**Inspect** Five rows become four distinct names. With both ID and name selected, all five pairs are distinct.

**Transfer** For three books sharing a title, show one result per copy and another per title. Explain which identity the second report loses.

**Reading** [PostgreSQL · SELECT](https://www.postgresql.org/docs/current/sql-select.html) · [SQLite · SELECT](https://www.sqlite.org/lang_select.html)

#### 14 · Filter and sort

Combine WHERE, AND and OR. Add an ORDER BY tie-breaker for plants with equal prices.

**Predict** The shop wants either kind of pot, Fern or Daisy, only if it costs less than 600 cents. Will a fern priced at exactly 600 slip through?

**Manipulate** Group the OR cards before adding AND price_cents < 600. Remove the grouping. Then raise the limit to 700 and sort by price, then ID.

**Inspect** The ungrouped test admits both ferns because AND binds first. The grouped test admits none at 600. At 700 the ordered IDs are 11, 13, 15.

**Transfer** Ask for the first two cheapest pots. Supply a tie-breaker that always chooses the same two IDs.

**Reading** [PostgreSQL · Precedence](https://www.postgresql.org/docs/current/sql-syntax-lexical.html) · [PostgreSQL · SELECT](https://www.postgresql.org/docs/current/sql-select.html)

#### 15 · Unknown in a filter

Sort comparisons into true, false and unknown. Recover unassigned plants with IS NULL.

**Predict** Fern 15 has no shelf. Will shelf_id <> 8 find it?

**Manipulate** Send each comparison to true, false or unknown. Slide a WHERE gate over the lanes. Add OR shelf_id IS NULL.

**Inspect** Only 11 and 14 pass at first. Pots 12 and 13 fail, while 15 is unknown. Including unassigned pots adds 15.

**Transfer** Find every book outside branch 4, including unassigned copies. Explain why = NULL misses them.

**Reading** [PostgreSQL · Comparisons](https://www.postgresql.org/docs/current/functions-comparison.html) · [PostgreSQL · Table expressions](https://www.postgresql.org/docs/current/queries-table-expressions.html)

#### 16 · Inner joins

Trace matching IDs, then predict the rows in the joined display.

**Predict** If five pots meet four shelves, how many pot and label pairs are there?

**Manipulate** Trace Plants.shelf_id to Shelves.shelf_id. Build each matching pair, then try matching plant_id instead.

**Inspect** Four pairs survive. Shelf 8 contributes two, Fern 15 contributes none and the empty North shelf contributes none. Joining these two primary keys gives zero.

**Transfer** Join Teachers.school_id to Schools.school_id. Rename the first column campus_id and explain which comparison still works.

**Reading** [Harvard CS50 SQL · Relating](https://cs50.harvard.edu/sql/notes/1/) · [PostgreSQL · Table expressions](https://www.postgresql.org/docs/current/queries-table-expressions.html)

#### 17 · Left joins

Keep an empty shelf visible. Move a filter between ON and WHERE and explain the difference.

**Predict** We want every shelf, even those without a pot costing at least 900 cents. Where should the price test go?

**Manipulate** Place Shelves on the left. Move the price test between the matching step (ON) and the result filter (WHERE). Trace the blank cells.

**Inspect** With ON, all four shelves appear. Shade and North have NULL plant fields. With WHERE only Bright and Sunny remain. Without either price test there are five joined rows.

**Transfer** List every teacher with any active students. Include teachers whose students are all inactive. Identify the side to preserve.

**Reading** [PostgreSQL · Table expressions](https://www.postgresql.org/docs/current/queries-table-expressions.html)

#### 18 · Grouping and counts

Compare COUNT(*) with COUNT(plant_id) for an empty shelf. Filter groups with HAVING.

**Predict** North has no plants. Why might a report claim it has one?

**Manipulate** Stack the left join by shelf. Count whole rows, then non-NULL plant IDs. Place HAVING COUNT(plant_id) >= 2 after grouping.

**Inspect** For shelves 2, 5, 8, 10 the row counts are 1, 1, 2, 1. Counting plant IDs gives 1, 1, 2, 0. Only Sunny passes HAVING.

**Transfer** Find branches with no copies. Show the row that contributes zero and explain what was counted.

**Reading** [PostgreSQL · Aggregates](https://www.postgresql.org/docs/current/functions-aggregate.html) · [PostgreSQL · Table expressions](https://www.postgresql.org/docs/current/queries-table-expressions.html)

#### 19 · When joins multiply rows

Join plants to tags and sales. Diagnose an inflated total and aggregate before joining.

**Predict** One plant variety has two tags and three separate sales of 5, 5 and 10 dollars. What should its sales report show?

**Manipulate** Make a two-by-three grid of tag and sale pairs. Try SUM, then SUM(DISTINCT amount). Collapse each child table to one row per variety before joining.

**Inspect** Six pairs total $40. Distinct amounts total $15 because two real sales share a price. The repaired row has two tags, three sales and $20.

**Transfer** Give an author two books and four awards. Predict the eight joined pairs and return the correct two counts without discarding a book.

**Reading** [PostgreSQL · Table expressions](https://www.postgresql.org/docs/current/queries-table-expressions.html) · [PostgreSQL · Aggregates](https://www.postgresql.org/docs/current/functions-aggregate.html) · [PostgreSQL · WITH and cycles](https://www.postgresql.org/docs/current/queries-with.html)

#### 20 · Ask about absence

Find shelves with no plants using NOT EXISTS. Cross-check with a left join.

**Predict** Which shelf is empty? Does it matter that one pot has no shelf?

**Manipulate** For each shelf, stop at the first matching pot. Compare NOT EXISTS, a left join with a missing plant ID and NOT IN over all shelf references. Remove Fern 15 and try again.

**Inspect** The first two methods return North. NOT IN returns nothing while NULL is present. Removing the unassigned pot makes all three agree.

**Transfer** Find students with no enrollment even when a pending enrollment has no student ID. Explain the result to a registrar.

**Reading** [PostgreSQL · Subqueries](https://www.postgresql.org/docs/current/functions-subquery.html) · [PostgreSQL · Comparisons](https://www.postgresql.org/docs/current/functions-comparison.html)

## Design

Start with the shop rules. After lesson 28, use joins and counts from 16–19 to check each redesign.

The shop now receives shipments, takes orders and lends items. For each rule, try to build the smallest example that breaks it. State what one row means before picking a key.

### Modeling business rules

#### 21 · Define one row

Separate species, stock items and shipments. Describe the meaning of one row in each.

**Predict** A truck brings three pots of one species in one shipment. How many things need identities?

**Manipulate** Place a species card, shipment slip and three numbered pot tags on a bench. Move just one pot to Sunny.

**Inspect** One species row and one shipment row can serve three pot rows. The shelf belongs to the individual pot. A second arrival can reuse the species.

**Transfer** Model two copies of one book arriving on different days. Name the fact that changes when one copy is loaned.

**Reading** [Harvard CS50 SQL · Designing](https://cs50.harvard.edu/sql/notes/2/) · [PostgreSQL · Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html)

#### 22 · Candidate keys

Find all minimal identifiers from stated rules. Contrast a stable ID with a changeable stock code.

**Predict** A permanent pot ID is unique. A required stock code is unique within its supplier. Which smallest sets identify a pot?

**Manipulate** Cover columns in turn. Reuse code A7 at a different supplier and change a supplier’s code while a sale still references the pot.

**Inspect** Under these rules, pot_id and the pair (supplier_id, code) are candidate keys. Removing either part of the pair permits duplicates. Keep both uniqueness rules.

**Transfer** For branches with locally numbered copies, enforce local uniqueness even after adding a global ID.

**Reading** [PostgreSQL · Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html) · [RPI · Dependencies and normal forms](https://www.cs.rpi.edu/academics/courses/fall24/csci4380/fall2024/course_notes/normalization.html)

#### 23 · Constraints

Reject duplicate codes, missing names and negative prices with UNIQUE, NOT NULL and CHECK.

**Predict** Will CHECK (price_cents >= 0) reject a missing price?

**Manipulate** Drop a negative price, NULL price, NULL name and duplicate supplier/code pair through the proposed constraints. Add one rule at a time.

**Inspect** The price check alone accepts unknown. Required values need NOT NULL. A unique pair catches the duplicate even when the two pot IDs differ.

**Transfer** Design a required positive page count. Reject zero and an unknown count while accepting one.

**Reading** [PostgreSQL · Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html) · [SQLite · Foreign keys](https://www.sqlite.org/foreignkeys.html)

#### 24 · One to one

Use a unique foreign key for an optional care card. Test a second card for the same plant.

**Predict** Every card belongs to one pot. A pot can have zero or one card. Does a foreign key enforce that maximum?

**Manipulate** Attach two cards to one pot, then make CareCards.plant_id both its primary key and a foreign key. Try a missing pot and a pot without a card.

**Inspect** The FK checks existence. The PK makes the reference unique and required. The second card fails and the bare pot remains legal.

**Transfer** Model optional staff badges. Show one invalid badge and one valid employee without a badge. Read both ends aloud.

**Reading** [PostgreSQL · Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html) · [Microsoft · Crow’s foot notation](https://support.microsoft.com/en-us/visio/create-a-diagram-with-crow-s-foot-database-notation)

#### 25 · Relationships with facts

Model an order with line items. Preserve the sale price when the catalog price changes.

**Predict** A customer buys two units at $6. The catalog changes to $9. How much should yesterday’s receipt show?

**Manipulate** Create an order line with product, quantity and agreed unit price. Reprint after changing the catalog. Add another line for the same product at a discount.

**Inspect** The first line stays $12. A key of (order_id, line_no) permits two prices for the same product. The receipt needs the historical price.

**Transfer** Model enrollment with a grade and repeat attempts. Choose a key that lets the same student retake a class.

**Reading** [Harvard CS50 SQL · Designing](https://cs50.harvard.edu/sql/notes/2/) · [PostgreSQL · Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html)

#### 26 · Deletion rules

Try restrict, cascade and set null. Choose what should survive a shelf removal.

**Predict** Sunny closes with two pots on it. What must survive?

**Manipulate** Replay the deletion on three copies. Compare RESTRICT, CASCADE and SET NULL. Toggle whether unassigned pots are legal.

**Inspect** Restrict blocks the deletion. Cascade deletes both pots. Set null keeps them waiting if the column permits NULL. With mandatory placement, move them first.

**Transfer** Preserve receipts when a product is retired. Demonstrate why cascading through order lines would lose history.

**Reading** [PostgreSQL · Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html) · [SQLite · Foreign keys](https://www.sqlite.org/foreignkeys.html)

#### 27 · Self references

Draw a category tree using a parent ID. Test a root, a missing parent and a cycle.

**Predict** Can a category point to a real parent and still form an impossible family tree?

**Manipulate** Grow Plants → Indoor → Ferns. Drag Plants under Ferns. Follow parent IDs until a node repeats, then test a missing ID.

**Inspect** The FK rejects a missing parent but all three IDs in the loop exist. A NULL parent permits a root. Check ancestry before reparenting and coordinate concurrent edits.

**Transfer** Draw a two-person management cycle. Explain why a check against being your own manager misses it.

**Reading** [PostgreSQL · WITH and cycles](https://www.postgresql.org/docs/current/queries-with.html) · [PostgreSQL · Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html)

#### 28 · From brief to diagram

Sketch a lending library, read each end aloud and translate it to tables and constraints.

**Predict** A title can have many copies. A copy can have many loans over time. Can a unique copy_id in Loans capture that?

**Manipulate** Connect Title, Copy, Member and Loan. Read both ends, place the FKs, then play two consecutive loans and two simultaneous open loans.

**Inspect** A unique copy_id in all Loans blocks history. Allow repeated copies across loans and enforce at most one open loan per copy, for example with a unique partial index on unreturned loans in PostgreSQL.

**Transfer** Add reservations for a title before a specific copy is assigned. Defend the new link using a zero-copy title.

**Reading** [Microsoft · Crow’s foot notation](https://support.microsoft.com/en-us/visio/create-a-diagram-with-crow-s-foot-database-notation) · [PostgreSQL · Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html) · [PostgreSQL · Partial indexes](https://www.postgresql.org/docs/current/indexes-partial.html)

### Schema diagnosis

#### 29 · Three anomalies

Insert an empty shelf, rename a shelf and delete its last plant in a flat sheet. Record the lost facts.

**Predict** A single sheet uses plant_id as its key and repeats the shelf label. Can it remember an empty shelf?

**Manipulate** On separate copies, add North without a plant, rename Sunny in just one row, then remove the only plant on Shade.

**Inspect** An empty shelf lacks a plant ID, one edit creates conflicting labels, and deleting Fern 11 erases Shade. Each failure concerns a fact about a shelf.

**Transfer** Build an example where deleting a final enrollment loses a course description. Preserve that description in the repair.

**Reading** [BCcampus · Normalization](https://opentextbc.ca/dbdesign01/chapter/chapter-12-normalization/)

#### 30 · Functional dependencies

Draw arrows for facts that must determine other facts. Disprove a proposed dependency with two rows.

**Predict** If all plants named Fern are on Shade today, does their name determine their shelf?

**Manipulate** Draw X → Y when every allowed pair of rows agreeing on X must agree on Y. Move a second fern to Sunny, then try giving one shelf two current labels.

**Inspect** The second fern refutes name → shelf_id. The shop rule supports shelf_id → current_label. A sample can disprove a dependency. Agreement alone cannot establish it.

**Transfer** Test instructor → room across two class times. State the scheduling rule that would make an amended dependency hold.

**Reading** [RPI · Dependencies and normal forms](https://www.cs.rpi.edu/academics/courses/fall24/csci4380/fall2024/course_notes/normalization.html) · [BCcampus · Normalization](https://opentextbc.ca/dbdesign01/chapter/chapter-12-normalization/)

#### 31 · First normal form

Turn numbered tag columns and comma lists into one link per row for independent tag searches.

**Predict** One pot can have any number of searchable tags. How would a fourth tag fit in three numbered fields?

**Manipulate** Separate tag lists into individual PlantTag pairs. Add a fourth tag, repeat a pair and search for the exact tag sun alongside sunset.

**Inspect** One row per pair lets the key reject repetitions and equality distinguish the two tags. Atomicity depends on the intended domain. Numbered scalar fields can still be a poor model even if each is atomic.

**Transfer** Choose whether to split a display address when the new requirement is to search for each of several delivery zones.

**Reading** [BCcampus · Normalization](https://opentextbc.ca/dbdesign01/chapter/chapter-12-normalization/) · [PostgreSQL · Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html)

#### 32 · Second normal form

Remove attributes determined by only part of a composite candidate key.

**Predict** In PlantTag(plant_id, tag_id, tag_label), which part of the key determines the label?

**Manipulate** Cover plant_id, then tag_id. Rename one tag shared by three pots. Move the label into Tags and rejoin.

**Inspect** tag_id alone determines tag_label. This partial dependency violates 2NF. Check every candidate key for non-prime attributes depending on a proper subset. The repair needs one edit and retains three links.

**Transfer** In an order line keyed by order and line number, separate the order date and defend keeping the agreed line price.

**Reading** [RPI · Dependencies and normal forms](https://www.cs.rpi.edu/academics/courses/fall24/csci4380/fall2024/course_notes/normalization.html) · [BCcampus · Normalization](https://opentextbc.ca/dbdesign01/chapter/chapter-12-normalization/)

#### 33 · Third normal form

Trace dependencies through non-key attributes. Check every determinant and dependent against the formal rule.

**Predict** A plant ID determines a shelf ID, which determines its current label. Is a single-column primary key enough?

**Manipulate** Draw both dependencies. Mark every attribute belonging to any candidate key as prime. For each nontrivial X → A ask whether X is a superkey or A is prime.

**Inspect** shelf_id can repeat and current_label is outside all candidate keys. That dependency fails 3NF. Splitting off Shelves keeps the label in one place.

**Transfer** Trace employee → department → extension. Change the brief to one personal extension per employee and reconsider the split.

**Reading** [RPI · Dependencies and normal forms](https://www.cs.rpi.edu/academics/courses/fall24/csci4380/fall2024/course_notes/normalization.html) · [Berkeley CS 186 · Database design](https://cs186berkeley.net/sp22/resources/static/notes/n16-DBDesign.pdf)

#### 34 · Boyce–Codd normal form

Explore overlapping keys. Find a determinant that is not a superkey and decompose.

**Predict** In an assignment, each student has one mentor per topic. Each mentor teaches one topic. Can a 3NF design still repeat a fact?

**Manipulate** Use S for student, T for topic and M for mentor. Follow ST → M and M → T. Circle minimal keys and split on M → T.

**Inspect** ST and SM are keys. T is prime, so M → T passes 3NF. M alone cannot determine S, so it fails BCNF. Split into MentorTopic(M,T) and StudentMentor(S,M).

**Transfer** Assign two mentors for one topic to a single student across the split tables. Identify the original rule that now needs a cross-table check.

**Reading** [RPI · Dependencies and normal forms](https://www.cs.rpi.edu/academics/courses/fall24/csci4380/fall2024/course_notes/normalization.html) · [Berkeley CS 186 · Database design](https://cs186berkeley.net/sp22/resources/static/notes/n16-DBDesign.pdf)

#### 35 · Lossless decomposition

Rejoin two proposed splits and expose invented rows. Test whether each rule is still locally enforceable.

**Predict** Ava has Red for SQL and Blue for Art. If we keep only student–topic and student–mentor pairs, how many rows come back?

**Manipulate** Rejoin on student and mark invented pairs. Compare the mentor split from 34. Try a new mentor for an existing topic in the repaired tables.

**Inspect** Joining on student invents two of four rows. Joining on mentor reconstructs the original because the common column determines the mentor–topic side. Lossless reconstruction and local enforcement are separate tests.

**Transfer** For a binary split under functional dependencies, show whether shared columns determine one side. Then test each original rule independently.

**Reading** [Berkeley CS 186 · Database design](https://cs186berkeley.net/sp22/resources/static/notes/n16-DBDesign.pdf) · [RPI · Dependencies and normal forms](https://www.cs.rpi.edu/academics/courses/fall24/csci4380/fall2024/course_notes/normalization.html)

#### 36 · Schema review studio

Review a booking system against its brief. Reproduce a failure, redesign and retest the same cases.

**Predict** A booking from 10 to 12 already exists. Can a unique pair of room and start time prevent a booking from 11 to 13?

**Manipulate** Draw time blocks for two rooms. Try overlap, adjacent bookings, a cancelled booking and a reversed interval. Redesign, then replay every case.

**Inspect** Different starts can overlap. Require a room and valid endpoints with start before end. For active bookings use half-open intervals and prevent overlap per room. PostgreSQL can enforce this with a range exclusion constraint.

**Transfer** Defend a studio schedule using a diagram, the failed example, the repair and a legal adjacent booking. Name the rule that must hold under concurrency.

**Reading** [PostgreSQL · Ranges](https://www.postgresql.org/docs/current/rangetypes.html) · [PostgreSQL · Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html)

## Engineering

After the schema review, put a working design under pressure. Two people want the last pot.

Start each experiment from a fresh copy. The shop has one cactus left. Follow stock, orders and the view each buyer can see. PostgreSQL is the reference for concurrent writes, plans and migrations.

### Operating a database

#### 37 · Safe writes

Preview target rows, change stock in a transaction, roll back and verify the original state.

**Predict** Two ferns share a name. Which rows will an update by name change?

**Manipulate** Preview matching IDs in an isolated shop. Begin a transaction, change both prices by mistake and roll back. Retry by ID, inspect the changed rows, then commit.

**Inspect** Both 11 and 15 match by name. Rollback restores both prices. Targeting 11 changes one. A preview alone cannot guarantee the later target in a live system.

**Transfer** Give a clerk permission to update prices only. Show a permitted price edit and a rejected attempt to delete inventory.

**Reading** [PostgreSQL · Transactions](https://www.postgresql.org/docs/current/tutorial-transactions.html) · [PostgreSQL · Privileges](https://www.postgresql.org/docs/current/ddl-priv.html)

#### 38 · Atomic transactions

Interrupt a sale after the order but before stock changes. Commit both or neither.

**Predict** What happens if the checkout fails just after creating the order?

**Manipulate** Stop the timeline after each write. Compare separate commits with one transaction containing the order and a stock decrement. Roll back when the decrement affects zero rows.

**Inspect** With separate commits an order can survive without a corresponding stock change. In one transaction the shop sees either one order with zero remaining or no order with one remaining.

**Transfer** Transfer a pot between stores. Interrupt after removal and prove the total number of pots survives rollback and success.

**Reading** [PostgreSQL · Transactions](https://www.postgresql.org/docs/current/tutorial-transactions.html)

#### 39 · Concurrent changes

Interleave two buyers for the last plant. Compare a stale read with a guarded update.

**Predict** Two customers each read one cactus left. Can both sell it while the final stock still looks correct?

**Manipulate** Interleave two stale writes of zero. Replay with UPDATE stock SET qty = qty - 1 WHERE item_id = 12 AND qty > 0. Pause the second buyer, then commit the first.

**Inspect** At PostgreSQL Read Committed the waiting update rechecks the changed row and affects zero rows. Allow the order only on one successful update. Roll back the first buyer instead and the second can win.

**Transfer** Lock two items in opposite orders. Identify the wait cycle, retry the whole aborted transaction and prevent the cycle with consistent ordering.

**Reading** [PostgreSQL · Isolation](https://www.postgresql.org/docs/current/transaction-iso.html) · [PostgreSQL · Locks](https://www.postgresql.org/docs/current/explicit-locking.html) · [SQLite · Isolation](https://sqlite.org/isolation.html)

#### 40 · Indexes

Trace a full scan and an indexed lookup. Account for the cost of maintaining the index on writes.

**Predict** Can an index on (shelf_id, price_cents) help a search for cheap plants on shelf 8?

**Manipulate** Lay out sorted index cards beside the table. Follow equality on shelf and a price range. Now remove the shelf filter, then change a price.

**Inspect** The combined search has a narrow contiguous range. Price alone can span many ranges. A change to an indexed price also requires index maintenance. The planner may prefer a scan.

**Transfer** Choose a column order for one member’s recent loans. Describe a different report for which that order is less helpful.

**Reading** [PostgreSQL · Multicolumn indexes](https://www.postgresql.org/docs/current/indexes-multicolumn.html) · [PostgreSQL · Index maintenance](https://www.postgresql.org/docs/current/indexes-intro.html) · [PostgreSQL · EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html)

#### 41 · Query plans

Use EXPLAIN on different data sizes. Compare estimated rows with actual rows for a read query.

**Predict** Will a database use an available index to read nearly every pot?

**Manipulate** Compare EXPLAIN on a tiny table and a larger skewed one. Run EXPLAIN ANALYZE on a safe SELECT, then compare a rare shelf with a common one.

**Inspect** Plans depend on costs, distribution and statistics. Compare estimates and actual rows at the same node, accounting for loops. A sequential scan can be sensible. ANALYZE here executes the statement.

**Transfer** Identify the first large estimate error in a fresh plan. Propose a statistics or data-distribution check before adding an index.

**Reading** [PostgreSQL · EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html)

#### 42 · Derived data

Compare a view, a cached count and a live query. Specify how stale data is allowed to become.

**Predict** The display says one cactus remains. After a sale, which displays can still say one?

**Manipulate** Show a live count, a normal view and a materialized result. Commit the sale, open a fresh snapshot, then refresh the stored result.

**Inspect** The live count and normal view show zero. The materialized result can stay at one until refreshed. Use a guarded write against current stock at checkout.

**Transfer** Set a maximum age for a dashboard. Specify a visible timestamp and the fallback if a refresh fails.

**Reading** [PostgreSQL · Materialized views](https://www.postgresql.org/docs/current/rules-materializedviews.html) · [PostgreSQL · Isolation](https://www.postgresql.org/docs/current/transaction-iso.html)

#### 43 · Schema migration

Plan a nullable column, backfill, validation and constraint rollout while old records still exist.

**Predict** What happens to existing rows and older checkout clients if a new field becomes mandatory today?

**Manipulate** Rehearse a restore in a separate shop. Add a nullable location, deploy compatible writers, backfill in batches, check for stragglers and validate before enforcing the rule.

**Inspect** A late legacy write can reintroduce a gap. Retire old writers or provide a correct default, guard new rows, verify zero missing locations and only then require the field. Keep the old read path through rollout.

**Transfer** Interrupt a backfill, restart without overwriting newer edits and prove the restored copy still balances. Identify when point-in-time recovery would need archived logs.

**Reading** [PostgreSQL · ALTER TABLE](https://www.postgresql.org/docs/current/sql-altertable.html) · [PostgreSQL · Dumps and restores](https://www.postgresql.org/docs/current/backup-dump.html) · [PostgreSQL · Point-in-time recovery](https://www.postgresql.org/docs/current/continuous-archiving.html)

#### 44 · Capstone · a rental shop

Draw, implement and defend a rental schema. Test double bookings, lost inventory and historical pricing.

**Predict** Can two renters reserve the same physical item at once? What if it is lost or its price later changes?

**Manipulate** Build a rental desk from a blank diagram. Connect items, customers, reservations and agreed rates. Run competing bookings, mark an item lost and replay a past invoice.

**Inspect** Only one overlapping booking for the same item commits. Adjacent bookings and different items succeed. Lost items cannot be newly booked. Price edits leave prior invoices intact.

**Transfer** Hand over a diagram, DDL, availability report, two-session trace, plan and restore check. Change one rule to allow cancellations and retest without erasing history.

**Reading** [PostgreSQL · Ranges](https://www.postgresql.org/docs/current/rangetypes.html) · [PostgreSQL · Isolation](https://www.postgresql.org/docs/current/transaction-iso.html) · [PostgreSQL · EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html) · [PostgreSQL · Dumps and restores](https://www.postgresql.org/docs/current/backup-dump.html)
