import { lab, table as t } from './labModel.js'
function repair(title, goal, result, ...args) {
  return { title, goal, result, ...lab(...args) }
}
export const repairs = {
  fix4: repair(
    'The empty stockroom',
    'The stock report shows one empty box of stamps. Staff found two boxes. Only box A has been counted. Repair the report.',
    'An unknown count and a confirmed zero answer different questions. One physical box per row preserves both.',
    ['Row per|Product|Box', 'Uncounted|0|NULL', 'Count box B|Pending|Found 3'],
    [
      [
        'Separate the two boxes of stamps. Keep A at zero and show B as unknown until someone counts it.',
        [1, 1, 0],
        'Use one row per box and NULL for the missing count.',
      ],
      [
        'A recount finds three stamps in B. Record it without changing A.',
        [1, 1, 1],
        'Update box B with the new observation.',
      ],
    ],
    ([boxes, unknown, found]) => [
      t(
        'Inventory',
        'box|product|quantity',
        boxes
          ? [
              ['A', 'Stamps', 0],
              ['B', 'Stamps', found ? 3 : unknown ? null : 0],
            ]
          : [['A + B', 'Stamps', found ? 3 : 0]],
      ),
    ],
  ),
  fix9: repair(
    'The missing teacher',
    'The class list shows a blank teacher for student 41 and Kai for student 42. Both students enrolled with Jo.',
    'Students.teacher_id is the foreign key column. Different student rows can store the same teacher ID.',
    [
      'Student 41 · teacher_id|41|7|8',
      'Student 42 · teacher_id|8|7',
      'Teacher 7|Jo|Jo Lee',
    ],
    [
      [
        'Change the foreign key value for student 41. Keep both student IDs and match Jo.',
        [1, 0, 0],
        'Copy the ID from Jo’s row into Students.teacher_id.',
      ],
      [
        'Assign student 42 to Jo too. Rename Jo to Jo Lee and check both matches.',
        [1, 1, 1],
        'Reuse teacher ID 7. The name changes once in Teachers.',
      ],
    ],
    ([a, b, rename]) => {
      const rows = [
        [7, rename ? 'Jo Lee' : 'Jo'],
        [8, 'Kai'],
      ]
      return [
        t('Teachers', 'id · PK|name', rows),
        t(
          'Students → Teachers',
          'id · PK|teacher_id · FK|matched name',
          [
            [41, [41, 7, 8][a]],
            [42, b ? 7 : 8],
          ].map(([id, fk]) => [
            id,
            fk,
            rows.find((r) => r[0] === fk)?.[1] || 'No match',
          ]),
        ),
      ]
    },
  ),
  fix12: repair(
    'The repeated reading list',
    'Two readers saved the same book. One link is duplicated and the displayed titles disagree.',
    'A unique reader/book pair prevents duplicate links. The title lives once in Books.',
    [
      'Link key|None|Book only|Reader + book',
      'Title stored in|Each link|Books',
      'Book 3|Drift|Drift II',
    ],
    [
      [
        'Remove the duplicate without losing the second reader. Keep both links to book 3.',
        [2, 0, 0],
        'Uniqueness on book alone would remove a legitimate reader.',
      ],
      [
        'Store the title once, rename book 3 to Drift II and verify both readers see the change.',
        [2, 1, 1],
        'Look up the title using book_id on each link.',
      ],
    ],
    ([key, book, edit]) => [
      t(
        'Reading list · joined view',
        'reader|book_id|title',
        [['Jo', 'Jo', 'Kai'], ['Jo'], ['Jo', 'Kai']][key].map((r, i) => [
          r,
          3,
          book || !i ? (edit ? 'Drift II' : 'Drift') : 'Drif',
        ]),
      ),
    ],
  ),
  fix28: repair(
    'The vanished invoice',
    'Deleting a catalog entry wiped the customer’s receipt. A repeat order also overwrote the original price.',
    'A retained product ID and an agreed price protect history. A line number distinguishes purchases of the same item.',
    [
      'Delete product|Cascade|Restrict',
      'Unit price|Live|Agreed',
      'Key|Order + product|Order + line',
      'Replay|Delete product|Change price + repeat',
    ],
    [
      [
        'Prevent deletion from erasing the original line. Keep the link to its product.',
        [1, 0, 0, 0],
        'Restrict the deletion while the invoice references this product.',
      ],
      [
        'Replay a price change from $5 to $8 plus a repeat purchase. Preserve both the $5 and $8 lines.',
        [1, 1, 1, 1],
        'Give lines their own numbers and preserve each agreed price.',
      ],
    ],
    ([restrict, fixed, key, replay]) => [
      t(
        'Invoice 18',
        'line|product|price',
        !replay && !restrict
          ? []
          : [
              [1, 'Daisy', replay && !fixed ? 8 : 5],
              ...(replay ? [[2, 'Daisy', key ? 8 : 'Duplicate key']] : []),
            ],
      ),
    ],
  ),
  fix36: repair(
    'The double-booked studio',
    'Room A has an active session from 10 to 12. Staff need adjacent sessions, independent rooms and a cancellation history.',
    'The rule uses room identity, active status and half-open intervals together.',
    [
      'Compare|Same start|Overlapping times',
      'Scope|All rooms|Same room',
      'Coverage|All rows|Active only',
      'Boundary|Include end|Exclude end',
    ],
    [
      [
        'Block an 11–13 session in A while allowing it in B. Keep the original end and status rules for now.',
        [1, 1, 0, 0],
        'Compare the entire interval, scoped to the room.',
      ],
      [
        'Keep those outcomes. Permit an A session at noon and allow cancelled history.',
        [1, 1, 1, 1],
        'Treat 12 as available and exclude cancelled sessions from the rule.',
      ],
    ],
    ([range, room, active, end]) => [
      t(
        'Independent booking attempts',
        'room|time|state|result',
        [
          ['A', 11, 1],
          ['B', 11, 1],
          ['A', 12, 1],
          ['A', 11, 0],
        ].map(([r, s, on]) => [
          r,
          s + '–' + (s + 2),
          on ? 'Active' : 'Cancelled',
          range && (!room || r === 'A') && (!active || on) && (!end || s < 12)
            ? 'Blocked'
            : 'Allowed',
        ]),
      ),
    ],
  ),
  fix44: repair(
    'Two buyers, one pot',
    'A stale dashboard shows one pot. Two checkouts claim it. Then the first payment fails. Repair the checkout and replay both outcomes.',
    'A guarded stock update decides the winner. One transaction per buyer rolls back both writes on failure, and refreshing the display catches it up.',
    [
      'Sale decision|Dashboard|Guarded update',
      'Order + stock|Separate commits|Atomic',
      'Buyer A|Pays|Payment fails',
      'Display|Cached|Refresh',
    ],
    [
      [
        'Prevent two paid orders when A pays. Leave the dashboard cached for now.',
        [1, 0, 0, 0],
        'Make the order depend on one successful conditional decrement.',
      ],
      [
        'Simulate a payment failure for A. Ensure A keeps no order and B can buy the released pot.',
        [1, 1, 1, 0],
        'Keep order and stock together so failure can roll back both.',
      ],
      [
        'Refresh the display, then replay a successful payment from A. Verify one order and zero stock.',
        [1, 1, 0, 1],
        'Keep both protections, select Pays and refresh the display.',
      ],
    ],
    ([guard, atomic, fail, refresh]) => {
      const released = fail && atomic
      return [
        t('Checkout · replay', 'buyer|order|payment', [
          ['A', released ? 'Undone' : 'Saved', fail ? 'Failed' : 'Paid'],
          [
            'B',
            guard && !released ? 'Blocked' : 'Saved',
            guard && !released ? '—' : 'Paid',
          ],
        ]),
        t('Stock', 'current|display', [[0, refresh ? 0 : 1]]),
      ]
    },
  ),
}
