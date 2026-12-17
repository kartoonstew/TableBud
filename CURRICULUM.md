# Tablebud · Curriculum revision

## What changes for the learner

Every numbered lesson keeps its original ID. Lessons 1–12 build a model of the plant shop through direct manipulation. Four short workshops check whether that model holds when the data, names or rules change. Later lessons pair a guided example with an independent challenge. You can go straight to the challenge.

### Foundation workshops

| After | Task | What counts as success |
| --- | --- | --- |
| 1 | Switch the unit of a row from pot to variety. | Show why a shipment of three pots can have only two varieties. |
| 6 | Read two tables with no key badges. | Select an FK column, a value there and the row it identifies. Send the parcel elsewhere without changing the parcel ID. |
| 9 | Create a table and submit rows in SQLite. | Keep duplicate IDs, missing towns and impossible quantities out. Accept zero. Observe how an unknown quantity differs from zero. |
| 12 | Translate a selection into SQL. | Pick the heading, filter rows, inspect the resulting names and write the query again after a delivery. |

The lesson 6 workshop deliberately uses `Parcels.via` and `Routes.number`. Repeating the value 7 in two parcels sends both to Harbor. Each parcel still has its own primary key. The tool-shed repair revisits the same idea with several references and overlapping numbers.

### From the first SELECT to the report repair

The query editor asks for a predicted row count before execution. Learners can correct an inaccurate prediction. Grading compares the entire output on the visible database and again after additional rows arrive. When the second check fails, compare the returned and requested reports for that delivery. Practice statements use a restricted SQL vocabulary in the browser.

| Lesson | Independent task | Error the new case can expose |
| --- | --- | --- |
| 13 | Return distinct prices in order. | Counting pots instead of different prices. |
| 14 | Filter two names by price and sort with a tie breaker. | Applying the price condition to only one name. |
| 15 | Include unassigned pots when excluding shelf 5. | Treating an unknown shelf as an ordinary number. |
| 16 | Match pot IDs to labels above a price cutoff. | Matching by the pot's identity instead of its reference. |
| 17 | Show every shelf even when no cheap plants match. | Filtering out a shelf after the join. |
| 18 | Count pots per shelf and select small groups. | Counting a placeholder as a pot. |
| 19 | Calculate two summaries at the variety level. | Repeating a sale for every tag or losing equal sales. Here tags describe varieties. Lesson 10 tags individual pots. |
| 20 | Start from an empty editor and find unused shelves. | A NULL in the list of shelf IDs hiding an empty shelf. |
| Repair | Repair an incomplete stock report. | Omitting a shelf or counting the wrong pots. |

### Navigation and saved work

- Guided examples offer hints on request. A correct guided run opens the challenge. Completing the challenge earns the lesson or repair mark. Practice and troubleshooting totals are visible in Manage progress.
- Existing completed lessons keep their marks. **New challenge** identifies work that was added after a completed guided lab. Backups preserve the workshop step and independent completion. A draft within a challenge resets on leaving it.
- Lessons 34–35 and 40–43 are optional. The suggested path can go from 33 to 36 and from 39 to 44. All optional lessons remain available and count toward the full 44.
- Files for the workshops and independent reports are `src/fieldwork.js`, `src/Workshop.jsx` and `src/fieldwork.test.js`. `src/Lab.jsx` coordinates the guided and independent work. The extended investigations in [ADVANCED.md](ADVANCED.md) include ideas for further work.

## Model challenges and repairs

The guided labs for 21–44 compare control positions to a fixed target. A learner
can finish them by recognising the pitfall on one fixture. Each lesson now ends
with a challenge on **different data** where the learner produces something and
the app **runs it**: against hidden rows, probe writes, or every interleaving of
two sessions. Nothing is checked by position.

## Contract

- `src/Build.jsx` exports `Build({ id, onPass })`. `id` is a string such as
  `'21'` or `'fix9'`.
- State is local. A restart from the host remounts the component (keyed by id).
- `onPass()` is called once, when the learner presses **Finish** after the last
  part has been verified. The host persists completion and gates Continue.
- `src/buildTasks.js` holds the tasks and pure checkers (`initial`, `verify`).
  `src/build.css` holds styles, using the existing theme tokens so dark mode and
  narrow screens follow the rest of the app.
- No new dependencies.

## Six interactions

| Kind      | Learner does                                                    | Checked by                                                                                                                                      |
| --------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `place`   | Moves each fact from a flat sheet into a table                  | The sheet's rows: the table's key must determine the fact, and no smaller home may exist                                                        |
| `design`  | Marks keys, required columns, references, delete actions, rules | A small constraint engine replays seed rows and probe writes; each probe must be accepted or refused as the shop needs                          |
| `rows`    | Enters rows: a counterexample, a repaired table                 | A predicate computed from the rows entered (dependency test, join, report)                                                                      |
| `mark`    | Marks columns, cells or rows in unlabelled tables               | Computed from the data and from the learner's earlier marks                                                                                     |
| `predict` | Types numbers (and a few named choices)                         | The same simulator or join that produces the tables on screen                                                                                   |
| `script`  | Orders statement cards into a procedure                         | A simulator runs it alone, with a crash after every step, and across every interleaving of two sessions; a failing schedule is shown as a trace |

Feedback names the outcome that came out wrong ("A second badge for Ines was
accepted"), never the control to change. Hints point at a question to ask, not
at the answer.

## Revised sequence, 21–44

Each row is: guided demo (unchanged) → independent build (new). Fixtures are
deliberately not the plant shop.

| #   | Build fixture                 | Parts and interaction                                                                                                                         |
| --- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| 21  | Library deliveries            | `place` six facts into Titles, Deliveries, Copies                                                                                             |
| 22  | Branch copy numbers           | `rows` two legal rows refuting "copy_no identifies a copy" → `design` both uniqueness rules                                                   |
| 23  | Book page counts              | `design` required columns and CHECKs against zero, negative, NULL and blank probes                                                            |
| 24  | Staff badges                  | `design` an optional one-to-one from scratch                                                                                                  |
| 25  | Class retakes                 | `design` a key that permits a retake → `predict` a receipt before and after a price change                                                    |
| 26  | Retiring a product            | `design` three delete actions; checked on the rows left behind                                                                                |
| 27  | Reporting lines               | `rows` a cycle both rules accept → `mark` every illegal new parent in a tree                                                                  |
| 28  | Loans and reservations        | `design` six references, required columns and the open-loan rule on a five-table diagram                                                      |
| 29  | Enrolment sheet               | `rows` the smallest two-row contradiction → `place` the repair                                                                                |
| 30  | Timetable                     | `rows` refute instructor → room without breaking the real rules → `design` pick the dependencies a sample disproves                           |
| 31  | Delivery zones                | `rows` rebuild a list cell as pairs; checked by exact search                                                                                  |
| 32  | Order lines                   | `place` facts across Orders, OrderLines, Products (agreed price stays on the line)                                                            |
| 33  | Department extensions         | `place` twice: shared extension, then personal extension on new rows                                                                          |
| 34  | Mentors (optional)            | `rows` break ST → M across the split tables                                                                                                   |
| 35  | Rejoining (optional)          | `rows` a legal table whose split invents rows → `predict` both rejoin sizes                                                                   |
| 36  | Studio bookings               | `rows` one accepted collision, one wrongly refused booking                                                                                    |
| 37  | Price change by tag           | `design` a WHERE that survives a late arrival → `design` least-privilege grants                                                               |
| 38  | Moving a pot between stores   | `script` atomic transfer; crash after every step, empty source, two clerks                                                                    |
| 39  | Last workshop seat            | `script` checkout; every interleaving of two buyers                                                                                           |
| 40  | Member loans index (optional) | `script` column order within a two-column budget → `predict` entries read                                                                     |
| 41  | Reading a plan (optional)     | `predict` rows, page reads, cheaper path, first bad estimate                                                                                  |
| 42  | Three displays (optional)     | `predict` live, view, stored and snapshot readings along a timeline                                                                           |
| 43  | Mandatory location (optional) | `script` rollout order; an old client writes at every gap, and the backfill is interrupted                                                    |
| 44  | **Rental desk capstone**      | `place` nine facts on a blank diagram → `design` references, rules and delete action against ten probes → `predict` invoices and availability |

## Repairs

Each repair starts from evidence, not a stated diagnosis.

| Id    | Fixture             | Parts                                                                                                                                                                                                                                                                                           |
| ----- | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| fix4  | Paint store         | `rows` enter the stock table from four paper slips; three reports (reorder, to count, tins on hand) must come out right                                                                                                                                                                         |
| fix9  | **Tool shed**       | `mark` every reference column, then the value that says who has the rake, then the row it resolves to (tags and member numbers overlap; no badges, no matching names) → `rows` two undisclosed bad references; reports are recomputed from the learner's edits and compared with the stock-take |
| fix12 | Film club watchlist | `design` the junction key → `place` where the title lives                                                                                                                                                                                                                                       |
| fix28 | Bakery invoice      | `design` line key, required price, delete action → `predict` the reprint                                                                                                                                                                                                                        |
| fix36 | Kayak hire          | `mark` the colliding bookings in the log → `design` replace the live rule; eight regression probes                                                                                                                                                                                              |
| fix44 | Oversold seat       | `script` starting from the faulty checkout; crash, race, failed payment and display checks                                                                                                                                                                                                      |

## Acceptance tests

Automated (`node --test`, `src/buildTasks.test.js`):

1. A task exists for every id 21–44 and for the six repairs; every part has a
   prompt and a hint.
2. The untouched starting state of every part fails.
3. A reference solution for every part passes.
4. `place`: for every fact exactly one table passes (brute force over tables).
5. `design`: named wrong designs fail for the intended probe (pair-only key
   refuses the retake; `>= 0` accepts zero; cascade erases the receipt line;
   closed intervals refuse the adjacent booking).
6. `script`: the read-then-write checkout fails the race; the guarded update
   without a transaction fails the crash; the faulty fix44 script fails; a
   rollout that enforces before retiring old clients fails.
7. `rows`: a non-counterexample and an illegal counterexample both fail.
8. Outcome, not position: two different designs that give the same outcomes
   (badge keyed by `staff_id`, or by `badge_no` with a unique `staff_id`) both pass.

Browser checks to repeat when changing an interaction

1. Each id renders after its guided lab; Finish calls `onPass` once.
2. Light, dark and 360 px width: no horizontal page scroll; wide tables scroll
   inside their card.
3. Keyboard: every control is a button, select or input and is reachable by Tab.
4. No hint or message states which control to set.

## Limits

- Guided examples in 21–44 use selectable controls. The challenge that follows each example checks independent work.
- 40–43 use small cost and schedule models, labelled as models; they are not
  PostgreSQL.
