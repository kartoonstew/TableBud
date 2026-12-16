import { future } from './course.js'

export const sources = {
  partial: {
    title: 'PostgreSQL · Partial indexes',
    url: 'https://www.postgresql.org/docs/current/indexes-partial.html',
  },
  logic: {
    title: 'PostgreSQL · Precedence',
    url: 'https://www.postgresql.org/docs/current/sql-syntax-lexical.html',
  },
  cost: {
    title: 'PostgreSQL · Index maintenance',
    url: 'https://www.postgresql.org/docs/current/indexes-intro.html',
  },
  learn: {
    title: 'IES · Organizing instruction',
    url: 'https://ies.ed.gov/ncee/WWC/PracticeGuide/1/Published',
  },
  acm: {
    title: 'ACM, IEEE-CS & AAAI · CS2023',
    url: 'https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm',
  },
  err: {
    title: 'Research on student SQL errors',
    url: 'https://lensql.dibris.unige.it/files/SEBD2025.pdf',
  },
  cs50: {
    title: 'Harvard CS50 SQL · Relating',
    url: 'https://cs50.harvard.edu/sql/notes/1/',
  },
  design: {
    title: 'Harvard CS50 SQL · Designing',
    url: 'https://cs50.harvard.edu/sql/notes/2/',
  },
  norm: {
    title: 'BCcampus · Normalization',
    url: 'https://opentextbc.ca/dbdesign01/chapter/chapter-12-normalization/',
  },
  rpi: {
    title: 'RPI · Dependencies and normal forms',
    url: 'https://www.cs.rpi.edu/academics/courses/fall24/csci4380/fall2024/course_notes/normalization.html',
  },
  bcnf: {
    title: 'Berkeley CS 186 · Database design',
    url: 'https://cs186berkeley.net/sp22/resources/static/notes/n16-DBDesign.pdf',
  },
  erd: {
    title: 'Microsoft · Crow’s foot notation',
    url: 'https://support.microsoft.com/en-us/visio/create-a-diagram-with-crow-s-foot-database-notation',
  },
  fk: {
    title: 'SQLite · Foreign keys',
    url: 'https://www.sqlite.org/foreignkeys.html',
  },
  sqlite: {
    title: 'SQLite · Isolation',
    url: 'https://sqlite.org/isolation.html',
  },
  sqlitelang: {
    title: 'SQLite · SELECT',
    url: 'https://www.sqlite.org/lang_select.html',
  },
  select: {
    title: 'PostgreSQL · SELECT',
    url: 'https://www.postgresql.org/docs/current/sql-select.html',
  },
  joins: {
    title: 'PostgreSQL · Table expressions',
    url: 'https://www.postgresql.org/docs/current/queries-table-expressions.html',
  },
  counts: {
    title: 'PostgreSQL · Aggregates',
    url: 'https://www.postgresql.org/docs/current/functions-aggregate.html',
  },
  exists: {
    title: 'PostgreSQL · Subqueries',
    url: 'https://www.postgresql.org/docs/current/functions-subquery.html',
  },
  null: {
    title: 'PostgreSQL · Comparisons',
    url: 'https://www.postgresql.org/docs/current/functions-comparison.html',
  },
  window: {
    title: 'PostgreSQL · Window functions',
    url: 'https://www.postgresql.org/docs/current/tutorial-window.html',
  },
  keys: {
    title: 'PostgreSQL · Constraints',
    url: 'https://www.postgresql.org/docs/current/ddl-constraints.html',
  },
  cte: {
    title: 'PostgreSQL · WITH and cycles',
    url: 'https://www.postgresql.org/docs/current/queries-with.html',
  },
  ranges: {
    title: 'PostgreSQL · Ranges',
    url: 'https://www.postgresql.org/docs/current/rangetypes.html',
  },
  tx: {
    title: 'PostgreSQL · Transactions',
    url: 'https://www.postgresql.org/docs/current/tutorial-transactions.html',
  },
  isolation: {
    title: 'PostgreSQL · Isolation',
    url: 'https://www.postgresql.org/docs/current/transaction-iso.html',
  },
  locks: {
    title: 'PostgreSQL · Locks',
    url: 'https://www.postgresql.org/docs/current/explicit-locking.html',
  },
  indexes: {
    title: 'PostgreSQL · Multicolumn indexes',
    url: 'https://www.postgresql.org/docs/current/indexes-multicolumn.html',
  },
  explain: {
    title: 'PostgreSQL · EXPLAIN',
    url: 'https://www.postgresql.org/docs/current/using-explain.html',
  },
  views: {
    title: 'PostgreSQL · Materialized views',
    url: 'https://www.postgresql.org/docs/current/rules-materializedviews.html',
  },
  migration: {
    title: 'PostgreSQL · ALTER TABLE',
    url: 'https://www.postgresql.org/docs/current/sql-altertable.html',
  },
  restore: {
    title: 'PostgreSQL · Dumps and restores',
    url: 'https://www.postgresql.org/docs/current/backup-dump.html',
  },
  pitr: {
    title: 'PostgreSQL · Point-in-time recovery',
    url: 'https://www.postgresql.org/docs/current/continuous-archiving.html',
  },
  roles: {
    title: 'PostgreSQL · Privileges',
    url: 'https://www.postgresql.org/docs/current/ddl-priv.html',
  },
}

export const tracks = [
  {
    name: 'Querying',
    chapters: [0],
    entry:
      'Start after lesson 12. Follow individual pots into a report and explain every missing or repeated row.',
    scenario:
      'A new delivery arrives. Shelves 2, 5, 8 and 10 are Bright, Shade, Sunny and North. Fern 11 is on 5, Cactus 12 and Daisy 13 are on 8, Monstera 14 is on 2. Fern 15 is waiting with no shelf. Each pot costs 600 cents except Cactus (900) and Monstera (1500).',
  },
  {
    name: 'Design',
    chapters: [1, 2],
    entry:
      'Start with the shop rules. After lesson 28, use joins and counts from 16–19 to check each redesign.',
    scenario:
      'The shop now receives shipments, takes orders and lends items. For each rule, try to build the smallest example that breaks it. State what one row means before picking a key.',
  },
  {
    name: 'Engineering',
    chapters: [3],
    entry:
      'After the schema review, put a working design under pressure. Two people want the last pot.',
    scenario:
      'Start each experiment from a fresh copy. The shop has one cactus left. Follow stock, orders and the view each buyer can see. PostgreSQL is the reference for concurrent writes, plans and migrations.',
  },
]

// Prediction, visual action, observable result, independent check and references.
// The existing chapter titles and learning objectives live in course.js.
const specs = {
  13: [
    'There are five pots and two are ferns. How many rows will SELECT name return?',
    'Lift the name column out of Plants. Trace both Fern cells back to their pot IDs. Toggle DISTINCT, then bring plant_id back.',
    'Five rows become four distinct names. With both ID and name selected, all five pairs are distinct.',
    'For three books sharing a title, show one result per copy and another per title. Explain which identity the second report loses.',
    'select sqlitelang',
  ],
  14: [
    'The shop wants either kind of pot, Fern or Daisy, only if it costs less than 600 cents. Will a fern priced at exactly 600 slip through?',
    'Group the OR cards before adding AND price_cents < 600. Remove the grouping. Then raise the limit to 700 and sort by price, then ID.',
    'The ungrouped test admits both ferns because AND binds first. The grouped test admits none at 600. At 700 the ordered IDs are 11, 13, 15.',
    'Ask for the first two cheapest pots. Supply a tie-breaker that always chooses the same two IDs.',
    'logic select',
  ],
  15: [
    'Fern 15 has no shelf. Will shelf_id <> 8 find it?',
    'Send each comparison to true, false or unknown. Slide a WHERE gate over the lanes. Add OR shelf_id IS NULL.',
    'Only 11 and 14 pass at first. Pots 12 and 13 fail, while 15 is unknown. Including unassigned pots adds 15.',
    'Find every book outside branch 4, including unassigned copies. Explain why = NULL misses them.',
    'null joins',
  ],
  16: [
    'If five pots meet four shelves, how many pot and label pairs are there?',
    'Trace Plants.shelf_id to Shelves.shelf_id. Build each matching pair, then try matching plant_id instead.',
    'Four pairs survive. Shelf 8 contributes two, Fern 15 contributes none and the empty North shelf contributes none. Joining these two primary keys gives zero.',
    'Join Teachers.school_id to Schools.school_id. Rename the first column campus_id and explain which comparison still works.',
    'cs50 joins',
  ],
  17: [
    'We want every shelf, even those without a pot costing at least 900 cents. Where should the price test go?',
    'Place Shelves on the left. Move the price test between the matching step (ON) and the result filter (WHERE). Trace the blank cells.',
    'With ON, all four shelves appear. Shade and North have NULL plant fields. With WHERE only Bright and Sunny remain. Without either price test there are five joined rows.',
    'List every teacher with any active students. Include teachers whose students are all inactive. Identify the side to preserve.',
    'joins',
  ],
  18: [
    'North has no plants. Why might a report claim it has one?',
    'Stack the left join by shelf. Count whole rows, then non-NULL plant IDs. Place HAVING COUNT(plant_id) >= 2 after grouping.',
    'For shelves 2, 5, 8, 10 the row counts are 1, 1, 2, 1. Counting plant IDs gives 1, 1, 2, 0. Only Sunny passes HAVING.',
    'Find branches with no copies. Show the row that contributes zero and explain what was counted.',
    'counts joins',
  ],
  19: [
    'One plant variety has two tags and three separate sales of 5, 5 and 10 dollars. What should its sales report show?',
    'Make a two-by-three grid of tag and sale pairs. Try SUM, then SUM(DISTINCT amount). Collapse each child table to one row per variety before joining.',
    'Six pairs total $40. Distinct amounts total $15 because two real sales share a price. The repaired row has two tags, three sales and $20.',
    'Give an author two books and four awards. Predict the eight joined pairs and return the correct two counts without discarding a book.',
    'joins counts cte',
  ],
  20: [
    'Which shelf is empty? Does it matter that one pot has no shelf?',
    'For each shelf, stop at the first matching pot. Compare NOT EXISTS, a left join with a missing plant ID and NOT IN over all shelf references. Remove Fern 15 and try again.',
    'The first two methods return North. NOT IN returns nothing while NULL is present. Removing the unassigned pot makes all three agree.',
    'Find students with no enrollment even when a pending enrollment has no student ID. Explain the result to a registrar.',
    'exists null',
  ],
  21: [
    'A truck brings three pots of one species in one shipment. How many things need identities?',
    'Place a species card, shipment slip and three numbered pot tags on a bench. Move just one pot to Sunny.',
    'One species row and one shipment row can serve three pot rows. The shelf belongs to the individual pot. A second arrival can reuse the species.',
    'Model two copies of one book arriving on different days. Name the fact that changes when one copy is loaned.',
    'design keys',
  ],
  22: [
    'A permanent pot ID is unique. A required stock code is unique within its supplier. Which smallest sets identify a pot?',
    'Cover columns in turn. Reuse code A7 at a different supplier and change a supplier’s code while a sale still references the pot.',
    'Under these rules, pot_id and the pair (supplier_id, code) are candidate keys. Removing either part of the pair permits duplicates. Keep both uniqueness rules.',
    'For branches with locally numbered copies, enforce local uniqueness even after adding a global ID.',
    'keys rpi',
  ],
  23: [
    'Will CHECK (price_cents >= 0) reject a missing price?',
    'Drop a negative price, NULL price, NULL name and duplicate supplier/code pair through the proposed constraints. Add one rule at a time.',
    'The price check alone accepts unknown. Required values need NOT NULL. A unique pair catches the duplicate even when the two pot IDs differ.',
    'Design a required positive page count. Reject zero and an unknown count while accepting one.',
    'keys fk',
  ],
  24: [
    'Every card belongs to one pot. A pot can have zero or one card. Does a foreign key enforce that maximum?',
    'Attach two cards to one pot, then make CareCards.plant_id both its primary key and a foreign key. Try a missing pot and a pot without a card.',
    'The FK checks existence. The PK makes the reference unique and required. The second card fails and the bare pot remains legal.',
    'Model optional staff badges. Show one invalid badge and one valid employee without a badge. Read both ends aloud.',
    'keys erd',
  ],
  25: [
    'A customer buys two units at $6. The catalog changes to $9. How much should yesterday’s receipt show?',
    'Create an order line with product, quantity and agreed unit price. Reprint after changing the catalog. Add another line for the same product at a discount.',
    'The first line stays $12. A key of (order_id, line_no) permits two prices for the same product. The receipt needs the historical price.',
    'Model enrollment with a grade and repeat attempts. Choose a key that lets the same student retake a class.',
    'design keys',
  ],
  26: [
    'Sunny closes with two pots on it. What must survive?',
    'Replay the deletion on three copies. Compare RESTRICT, CASCADE and SET NULL. Toggle whether unassigned pots are legal.',
    'Restrict blocks the deletion. Cascade deletes both pots. Set null keeps them waiting if the column permits NULL. With mandatory placement, move them first.',
    'Preserve receipts when a product is retired. Demonstrate why cascading through order lines would lose history.',
    'keys fk',
  ],
  27: [
    'Can a category point to a real parent and still form an impossible family tree?',
    'Grow Plants → Indoor → Ferns. Drag Plants under Ferns. Follow parent IDs until a node repeats, then test a missing ID.',
    'The FK rejects a missing parent but all three IDs in the loop exist. A NULL parent permits a root. Check ancestry before reparenting and coordinate concurrent edits.',
    'Draw a two-person management cycle. Explain why a check against being your own manager misses it.',
    'cte keys',
  ],
  28: [
    'A title can have many copies. A copy can have many loans over time. Can a unique copy_id in Loans capture that?',
    'Connect Title, Copy, Member and Loan. Read both ends, place the FKs, then play two consecutive loans and two simultaneous open loans.',
    'A unique copy_id in all Loans blocks history. Allow repeated copies across loans and enforce at most one open loan per copy, for example with a unique partial index on unreturned loans in PostgreSQL.',
    'Add reservations for a title before a specific copy is assigned. Defend the new link using a zero-copy title.',
    'erd keys partial',
  ],
  29: [
    'A single sheet uses plant_id as its key and repeats the shelf label. Can it remember an empty shelf?',
    'On separate copies, add North without a plant, rename Sunny in just one row, then remove the only plant on Shade.',
    'An empty shelf lacks a plant ID, one edit creates conflicting labels, and deleting Fern 11 erases Shade. Each failure concerns a fact about a shelf.',
    'Build an example where deleting a final enrollment loses a course description. Preserve that description in the repair.',
    'norm',
  ],
  30: [
    'If all plants named Fern are on Shade today, does their name determine their shelf?',
    'Draw X → Y when every allowed pair of rows agreeing on X must agree on Y. Move a second fern to Sunny, then try giving one shelf two current labels.',
    'The second fern refutes name → shelf_id. The shop rule supports shelf_id → current_label. A sample can disprove a dependency. Agreement alone cannot establish it.',
    'Test instructor → room across two class times. State the scheduling rule that would make an amended dependency hold.',
    'rpi norm',
  ],
  31: [
    'One pot can have any number of searchable tags. How would a fourth tag fit in three numbered fields?',
    'Separate tag lists into individual PlantTag pairs. Add a fourth tag, repeat a pair and search for the exact tag sun alongside sunset.',
    'One row per pair lets the key reject repetitions and equality distinguish the two tags. Atomicity depends on the intended domain. Numbered scalar fields can still be a poor model even if each is atomic.',
    'Choose whether to split a display address when the new requirement is to search for each of several delivery zones.',
    'norm keys',
  ],
  32: [
    'In PlantTag(plant_id, tag_id, tag_label), which part of the key determines the label?',
    'Cover plant_id, then tag_id. Rename one tag shared by three pots. Move the label into Tags and rejoin.',
    'tag_id alone determines tag_label. This partial dependency violates 2NF. Check every candidate key for non-prime attributes depending on a proper subset. The repair needs one edit and retains three links.',
    'In an order line keyed by order and line number, separate the order date and defend keeping the agreed line price.',
    'rpi norm',
  ],
  33: [
    'A plant ID determines a shelf ID, which determines its current label. Is a single-column primary key enough?',
    'Draw both dependencies. Mark every attribute belonging to any candidate key as prime. For each nontrivial X → A ask whether X is a superkey or A is prime.',
    'shelf_id can repeat and current_label is outside all candidate keys. That dependency fails 3NF. Splitting off Shelves keeps the label in one place.',
    'Trace employee → department → extension. Change the brief to one personal extension per employee and reconsider the split.',
    'rpi bcnf',
  ],
  34: [
    'In an assignment, each student has one mentor per topic. Each mentor teaches one topic. Can a 3NF design still repeat a fact?',
    'Use S for student, T for topic and M for mentor. Follow ST → M and M → T. Circle minimal keys and split on M → T.',
    'ST and SM are keys. T is prime, so M → T passes 3NF. M alone cannot determine S, so it fails BCNF. Split into MentorTopic(M,T) and StudentMentor(S,M).',
    'Assign two mentors for one topic to a single student across the split tables. Identify the original rule that now needs a cross-table check.',
    'rpi bcnf',
  ],
  35: [
    'Ava has Red for SQL and Blue for Art. If we keep only student–topic and student–mentor pairs, how many rows come back?',
    'Rejoin on student and mark invented pairs. Compare the mentor split from 34. Try a new mentor for an existing topic in the repaired tables.',
    'Joining on student invents two of four rows. Joining on mentor reconstructs the original because the common column determines the mentor–topic side. Lossless reconstruction and local enforcement are separate tests.',
    'For a binary split under functional dependencies, show whether shared columns determine one side. Then test each original rule independently.',
    'bcnf rpi',
  ],
  36: [
    'A booking from 10 to 12 already exists. Can a unique pair of room and start time prevent a booking from 11 to 13?',
    'Draw time blocks for two rooms. Try overlap, adjacent bookings, a cancelled booking and a reversed interval. Redesign, then replay every case.',
    'Different starts can overlap. Require a room and valid endpoints with start before end. For active bookings use half-open intervals and prevent overlap per room. PostgreSQL can enforce this with a range exclusion constraint.',
    'Defend a studio schedule using a diagram, the failed example, the repair and a legal adjacent booking. Name the rule that must hold under concurrency.',
    'ranges keys',
  ],
  37: [
    'Two ferns share a name. Which rows will an update by name change?',
    'Preview matching IDs in an isolated shop. Begin a transaction, change both prices by mistake and roll back. Retry by ID, inspect the changed rows, then commit.',
    'Both 11 and 15 match by name. Rollback restores both prices. Targeting 11 changes one. A preview alone cannot guarantee the later target in a live system.',
    'Give a clerk permission to update prices only. Show a permitted price edit and a rejected attempt to delete inventory.',
    'tx roles',
  ],
  38: [
    'What happens if the checkout fails just after creating the order?',
    'Stop the timeline after each write. Compare separate commits with one transaction containing the order and a stock decrement. Roll back when the decrement affects zero rows.',
    'With separate commits an order can survive without a corresponding stock change. In one transaction the shop sees either one order with zero remaining or no order with one remaining.',
    'Transfer a pot between stores. Interrupt after removal and prove the total number of pots survives rollback and success.',
    'tx',
  ],
  39: [
    'Two customers each read one cactus left. Can both sell it while the final stock still looks correct?',
    'Interleave two stale writes of zero. Replay with UPDATE stock SET qty = qty - 1 WHERE item_id = 12 AND qty > 0. Pause the second buyer, then commit the first.',
    'At PostgreSQL Read Committed the waiting update rechecks the changed row and affects zero rows. Allow the order only on one successful update. Roll back the first buyer instead and the second can win.',
    'Lock two items in opposite orders. Identify the wait cycle, retry the whole aborted transaction and prevent the cycle with consistent ordering.',
    'isolation locks sqlite',
  ],
  40: [
    'Can an index on (shelf_id, price_cents) help a search for cheap plants on shelf 8?',
    'Lay out sorted index cards beside the table. Follow equality on shelf and a price range. Now remove the shelf filter, then change a price.',
    'The combined search has a narrow contiguous range. Price alone can span many ranges. A change to an indexed price also requires index maintenance. The planner may prefer a scan.',
    'Choose a column order for one member’s recent loans. Describe a different report for which that order is less helpful.',
    'indexes cost explain',
  ],
  41: [
    'Will a database use an available index to read nearly every pot?',
    'Compare EXPLAIN on a tiny table and a larger skewed one. Run EXPLAIN ANALYZE on a safe SELECT, then compare a rare shelf with a common one.',
    'Plans depend on costs, distribution and statistics. Compare estimates and actual rows at the same node, accounting for loops. A sequential scan can be sensible. ANALYZE here executes the statement.',
    'Identify the first large estimate error in a fresh plan. Propose a statistics or data-distribution check before adding an index.',
    'explain',
  ],
  42: [
    'The display says one cactus remains. After a sale, which displays can still say one?',
    'Show a live count, a normal view and a materialized result. Commit the sale, open a fresh snapshot, then refresh the stored result.',
    'The live count and normal view show zero. The materialized result can stay at one until refreshed. Use a guarded write against current stock at checkout.',
    'Set a maximum age for a dashboard. Specify a visible timestamp and the fallback if a refresh fails.',
    'views isolation',
  ],
  43: [
    'What happens to existing rows and older checkout clients if a new field becomes mandatory today?',
    'Rehearse a restore in a separate shop. Add a nullable location, deploy compatible writers, backfill in batches, check for stragglers and validate before enforcing the rule.',
    'A late legacy write can reintroduce a gap. Retire old writers or provide a correct default, guard new rows, verify zero missing locations and only then require the field. Keep the old read path through rollout.',
    'Interrupt a backfill, restart without overwriting newer edits and prove the restored copy still balances. Identify when point-in-time recovery would need archived logs.',
    'migration restore pitr',
  ],
  44: [
    'Can two renters reserve the same physical item at once? What if it is lost or its price later changes?',
    'Build a rental desk from a blank diagram. Connect items, customers, reservations and agreed rates. Run competing bookings, mark an item lost and replay a past invoice.',
    'Only one overlapping booking for the same item commits. Adjacent bookings and different items succeed. Lost items cannot be newly booked. Price edits leave prior invoices intact.',
    'Hand over a diagram, DDL, availability report, two-session trace, plan and restore check. Change one rule to allow cancellations and retest without erasing history.',
    'ranges isolation explain restore',
  ],
}

let nextId = 13
export const chapters = future.map(([name, items]) => ({
  name,
  lessons: items.map(([title, goal]) => {
    const id = nextId++
    const [predict, activity, result, transfer, refs] = specs[id]
    return {
      id,
      title,
      goal,
      predict,
      activity,
      result,
      transfer,
      refs: refs.split(' ').map((k) => sources[k]),
    }
  }),
}))
