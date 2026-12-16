import { lab, table as t } from './labModel.js'
export const engineering = {
  37: lab(
    [
      'Target|name = Fern|plant_id = 11',
      'Transaction|Preview|Update|Roll back|Commit',
    ],
    [
      [
        'Raise the price to 800 cents using the name. Inspect both pending changes before committing.',
        [0, 1],
        'Select Update to see the uncommitted version.',
      ],
      [
        'Undo the accidental second change. Keep the name filter until both prices are restored.',
        [0, 2],
        'Roll back this transaction. Both plants should return to 600.',
      ],
      [
        'Replay by ID and commit the new price for pot 11 alone.',
        [1, 3],
        'Use a unique ID. Verify that the durable price of 15 stays at 600.',
      ],
    ],
    ([id, stage]) => [
      t(
        'Prices · transaction replay',
        'pot|matches|your session|committed',
        [11, 15].map((p) => {
          const match = !id || p === 11
          return [
            p,
            match ? 'Yes' : 'No',
            match && stage % 2 ? 800 : 600,
            match && stage === 3 ? 800 : 600,
          ]
        }),
      ),
    ],
  ),
  38: lab(
    [
      'Write policy|Commit separately|One transaction',
      'Timeline|Order inserted|Failure → rollback|Stock updated → commit',
    ],
    [
      [
        'Simulate a failure after the first write under separate commits. Find the stranded order.',
        [0, 1],
        'A rollback cannot undo an earlier commit.',
      ],
      [
        'Replay the same failure. Protect both writes so no order survives and stock stays at one.',
        [1, 1],
        'Commit the order and stock change together.',
      ],
      [
        'Now replay a successful sale with both writes protected.',
        [1, 2],
        'Move to the final commit and check stock and orders together.',
      ],
    ],
    ([atomic, stage]) => [
      t('Visible to other customers', 'orders|stock|order state', [
        [
          Number(!atomic || stage === 2),
          Number(stage !== 2),
          atomic && stage !== 2 ? (stage ? 'Undone' : 'Pending') : 'Committed',
        ],
      ]),
    ],
  ),
  39: lab(
    [
      'Stock write|Set stale value|Decrement if qty > 0',
      'Buyer A|Commit|Pause|Roll back',
    ],
    [
      [
        'Both readers saw one pot. Pause A after its guarded update and find the waiting buyer.',
        [1, 1],
        'A conditional decrement holds the row while the transaction is open.',
      ],
      [
        'Let A commit. Inspect B’s result after the condition is rechecked.',
        [1, 0],
        'At Read Committed the second update now finds zero eligible rows.',
      ],
      [
        'Replay with A rolling back. Keep the condition and verify B wins instead.',
        [1, 2],
        'Releasing the row without the sale leaves one available for B.',
      ],
    ],
    ([guard, a]) => [
      t('PostgreSQL · Read Committed', 'buyer|initial read|write|orders', [
        ['A', 1, ['Committed', 'Pending', 'Undone'][a], a ? 0 : 1],
        [
          'B',
          1,
          a === 1 ? 'Waiting' : guard && !a ? '0 rows' : 'Committed',
          a === 1 || (guard && !a) ? 0 : 1,
        ],
      ]),
      t('After replay', 'committed stock|orders', [
        [Number(a === 1), a === 1 ? 0 : guard || a === 2 ? 1 : 2],
      ]),
    ],
  ),
  40: lab(
    ['Filter|Price ≤ 700|Shelf 8 + price ≤ 700', 'Price of pot 12|900|550'],
    [
      [
        'Narrow the search to cheap pots on shelf 8. Locate the single matching index entry.',
        [1, 0],
        'The index sorts first by shelf and then by price.',
      ],
      [
        'Drop the price of pot 12. Find its new position inside the shelf 8 range.',
        [1, 1],
        'Price is indexed, so changing the value changes the sorted entry.',
      ],
      [
        'Remove the shelf filter. See how matches can occupy separate parts of the index.',
        [0, 1],
        'Without a leading shelf condition the search can span several shelf groups.',
      ],
    ],
    ([s, edit]) => [
      t(
        'Index · ordered by shelf, price',
        'shelf|price|pot|match',
        [
          [2, 500, 14],
          [2, 950, 18],
          [5, 600, 11],
          [5, 800, 16],
          [8, edit ? 550 : 900, 12],
          [8, 600, 13],
        ]
          .sort((a, b) => a[0] - b[0] || a[1] - b[1])
          .map((r) => [...r, (!s || r[0] === 8) && r[1] <= 700 ? 'Yes' : '—']),
      ),
    ],
  ),
  41: lab(
    [
      'Sample|Tiny|Large · rare|Large · common',
      'Plan|EXPLAIN|EXPLAIN ANALYZE',
      'Statistics|Old|Fresh',
    ],
    [
      [
        'Run the safe SELECT on the large rare sample with old statistics. Find the gap between estimated and actual rows.',
        [1, 1, 0],
        'ANALYZE executes this SELECT and shows observed counts.',
      ],
      [
        'Keep the rare sample and refresh the statistics. Compare the same plan node.',
        [1, 1, 1],
        'Fresh statistics can improve the estimate. These are illustrative plans.',
      ],
      [
        'Switch to the common sample. Inspect why a sequential scan can make sense.',
        [2, 1, 1],
        'A common value returns most rows, so reading the whole table can be cheaper.',
      ],
    ],
    ([data, run, fresh]) => [
      t('Illustrative plan · one loop', 'node|estimate|actual|table size', [
        [
          data === 1 ? 'Index scan' : 'Seq scan',
          (fresh ? [2, 12, 8980] : [2, 800, 7200])[data],
          run ? [2, 10, 9000][data] : '—',
          [5, 10000, 10000][data],
        ],
      ]),
    ],
  ),
  42: lab(
    [
      'Sale|Before|Commit',
      'Stored report|Original|Refresh after sale',
      'Checkout reads|Stored count|Guarded stock',
    ],
    [
      [
        'Commit the last sale. Keep the original report. Compare all three counts in a fresh snapshot.',
        [1, 0, 0],
        'The stored result can still show 1 after the live row reaches 0.',
      ],
      [
        'Protect checkout even while the report is stale.',
        [1, 0, 1],
        'Use current stock in a conditional update.',
      ],
      [
        'Refresh the report too. All counts should agree.',
        [1, 1, 1],
        'A refresh recomputes the stored result.',
      ],
    ],
    ([sale, refresh, guard]) => {
      const live = 1 - sale,
        stored = refresh ? live : 1
      return [
        t('Current inventory', 'live|view|materialized|another sale?', [
          [live, live, stored, (guard ? live : stored) ? 'Allowed' : 'Blocked'],
        ]),
      ]
    },
  ),
  43: lab(
    [
      'Recovery|Untested|Restore verified',
      'Writers|Legacy still active|All compatible',
      'Backfill|None|Existing gaps only',
      'Rule|Nullable|Require location',
    ],
    [
      [
        'Rehearse a restore. Keep the field nullable and backfill missing locations. Find the gap left by a late legacy insert.',
        [1, 0, 1, 0],
        'Restore a separate copy before rehearsal. The backfill runs before the late writer.',
      ],
      [
        'Replay with compatible writers from the start. Keep the existing location for pot 12.',
        [1, 1, 1, 0],
        'New writes must supply locations throughout the backfill. Verify zero gaps.',
      ],
      [
        'After validation, enforce the required location.',
        [1, 1, 1, 1],
        'Require the field only after every writer and row is ready.',
      ],
    ],
    ([restore, writer, fill, required]) => [
      t('Rehearsal · location', 'pot|source|location', [
        [11, 'Existing', fill ? 'Bay A' : null],
        [12, 'Recent edit', 'Bay C'],
        [13, 'Late insert', writer ? 'Bay B' : null],
      ]),
      t('Validation', 'restore|missing|rule', [
        [
          restore ? 'Verified' : 'Untested',
          2 - writer - fill,
          required ? (writer && fill ? 'Enforced' : 'Blocked') : 'Nullable',
        ],
      ]),
    ],
  ),
  44: lab(
    [
      'Reservation links|Product type only|Item + customer',
      'Conflict check|None|Per item at commit',
      'Lost items|Allow|Block',
      'Invoice price|Current|Agreed',
    ],
    [
      [
        'Connect reservations to individual items and customers. Reject simultaneous overlap on the same item but allow adjacent bookings and another item.',
        [1, 1, 0, 0],
        'Use the physical item ID. Check the entire time interval as part of the commit.',
      ],
      [
        'Protect the next rental when an item is marked lost. Do not cancel unrelated bookings.',
        [1, 1, 1, 0],
        'Check the status of the specific item being booked.',
      ],
      [
        'The daily rate rose from $8 to $12. Preserve the original two-day invoice of $16.',
        [1, 1, 1, 1],
        'Store the agreed rate with each reservation.',
      ],
    ],
    ([item, guard, loss, rate]) => [
      t('Replay · item A reserved 9–11', 'item|request|outcome', [
        ['A', '10–12', guard ? 'Blocked' : 'Allowed'],
        ['A', '11–13', 'Allowed'],
        ['B', '10–12', guard && !item ? 'Blocked' : 'Allowed'],
        ['C', 'Lost', loss ? 'Blocked' : 'Allowed'],
      ]),
      t('Previous rental', 'customer|item|daily|invoice', [
        [
          item ? 'Jo' : 'Unknown',
          item ? 'A' : 'Bike',
          rate ? 8 : 12,
          rate ? 16 : 24,
        ],
      ]),
    ],
  ),
}
