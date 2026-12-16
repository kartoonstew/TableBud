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
