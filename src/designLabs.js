import { lab, table as t } from './labModel.js'

export const design = {
  21: lab(
    [
      'Record shelf on|Species|Shipment|Pot',
      'Move pot 12|Shade|Sunny',
      'Pot 13 arrives|Same shipment|Later shipment',
    ],
    [
      [
        'Move pot 12 to Sunny. Store the shelf on the record that lets 11 and 13 stay in Shade.',
        [2, 1, 0],
        'The three pots share a species and a shipment. Which ID belongs to just one pot?',
      ],
      [
        'Make pot 13 a later arrival. Keep one species, two shipments and three independent pots.',
        [2, 1, 1],
        'Leave the shelf on the pot and change the shipment of 13.',
      ],
    ],
    ([level, move, later]) => [
      t(
        'Stock · one row per pot',
        'pot|species|shipment|shelf',
        [11, 12, 13].map((p) => [
          p,
          'Fern',
          p === 13 && later ? 'B' : 'A',
          move &&
          (p === 12 || level === 0 || (level === 1 && !(p === 13 && later)))
            ? 'Sunny'
            : 'Shade',
        ]),
      ),
    ],
  ),
  22: lab(
    [
      'Unique rule|code|supplier|supplier + code',
      'Sale points to|Changing code|pot_id',
      'Supplier edit|Keep A7|Rename to C3',
    ],
    [
      [
        'Allow A7 at both suppliers and allow two codes per supplier. Reject a duplicate within the same supplier.',
        [2, null, 0],
        'Both values together identify one catalog entry. Neither works alone.',
      ],
      [
        'Rename the first A7 to C3. Keep sale 50 linked to pot 11 by its permanent ID.',
        [2, 1, 1],
        'A sale recorded against the old code can lose its match.',
      ],
    ],
    ([key, id, edit]) => [
      t('Catalog · try inserts', 'pot_id|supplier|code|rule', [
        [11, 'Bay', edit ? 'C3' : 'A7', 'Existing'],
        [12, 'Elm', 'A7', !edit && !key ? 'Rejected' : 'Allowed'],
        [13, 'Bay', 'B2', key === 1 ? 'Rejected' : 'Allowed'],
        [14, 'Bay', edit ? 'C3' : 'A7', 'Rejected'],
      ]),
      t('Sale 50 · Bay', 'reference|linked pot', [
        [id ? 11 : 'A7', id || !edit ? 11 : null],
      ]),
    ],
  ),
  23: lab(
    [
      'Price|Any|CHECK ≥ 0|CHECK + NOT NULL',
      'Name|Optional|Required',
      'Supplier + code|Repeatable|UNIQUE',
    ],
    [
      [
        'Reject negative prices and missing prices. Watch what happens to NULL with CHECK alone.',
        [2, 0, 0],
        'CHECK rejects false. An unknown comparison also needs NOT NULL.',
      ],
      [
        'Reject missing names and repeated supplier/code pairs. Keep the valid free plant.',
        [2, 1, 1],
        'Use a required name and a unique pair. A zero price is a known value.',
      ],
    ],
    ([price, name, pair]) => [
      t(
        'Trial inserts',
        'case|price|result',
        [
          ['Negative', -1, price],
          ['Unknown', null, price === 2],
          ['Missing name', 7, name],
          ['Duplicate pair', 4, pair],
          ['Free plant', 0, false],
        ].map(([k, v, b]) => [k, v, b ? 'Rejected' : 'Allowed']),
      ),
    ],
  ),
  24: lab(
    [
      'CareCards.plant_id|Plain column|Foreign key',
      'Uniqueness|Allow repeats|Primary key',
    ],
    [
      [
        'Reject cards for missing pot 99. Observe whether two cards for pot 11 still fit.',
        [1, 0],
        'Point CareCards.plant_id to Plants.plant_id with a foreign key.',
      ],
      [
        'Allow at most one card per pot. Keep pot 12 legal without a card.',
        [1, 1],
        'Use the reference as the card’s primary key too.',
      ],
    ],
    ([fk, pk]) => [
      t('CareCards · insert in order', 'plant_id|result', [
        [11, 'Allowed'],
        [11, pk ? 'Duplicate' : 'Allowed'],
        [99, fk ? 'No parent' : 'Allowed'],
        [null, pk ? 'Missing key' : 'Allowed'],
      ]),
      t('Plants', 'plant_id|card count', [
        [11, pk ? 1 : 2],
        [12, 0],
      ]),
    ],
  ),
  25: lab(
    [
      'Catalog price|$6|$9',
      'Read price from|Catalog|Order line',
      'Line key|Order + product|Order + line no.',
    ],
    [
      [
        'Raise the current price to $9. Preserve yesterday’s receipt of two pots for $12.',
        [1, 1, 0],
        'A line needs the agreed unit price at purchase time.',
      ],
      [
        'Keep that receipt. Allow a second line for one of the same product at a discounted $4.',
        [1, 1, 1],
        'Give each line a number within its order.',
      ],
    ],
    ([raise, stored, key]) => {
      const p = raise ? 9 : 6
      return [
        t('Order 8 · reprint', 'line|product|qty|unit|total', [
          [1, 'Fern', 2, stored ? 6 : p, 2 * (stored ? 6 : p)],
          [
            2,
            'Fern',
            1,
            stored ? 4 : p,
            key ? (stored ? 4 : p) : 'Duplicate key',
          ],
        ]),
      ]
    },
  ),
  26: lab(
    [
      'On shelf deletion|RESTRICT|CASCADE|SET NULL',
      'Shelf required|Yes|No',
      'Before deletion|Stay on 8|Move to 5',
    ],
    [
      [
        'Try deleting shelf 8 with CASCADE. Both pots start on 8. Inspect how many survive.',
        [1, 0, 0],
        'Cascade deletes matching children along with the parent.',
      ],
      [
        'Keep both pots waiting without a shelf after deletion.',
        [2, 1, 0],
        'SET NULL needs a nullable foreign key.',
      ],
      [
        'Now require placement again. Move both pots first and use RESTRICT to protect occupied shelves.',
        [0, 0, 1],
        'A reference to 5 no longer blocks deleting 8.',
      ],
    ],
    ([rule, required, move]) => {
      const blocked = !move && (!rule || (rule === 2 && required))
      return [
        t('Delete shelf 8', 'result|shelves left', [
          [blocked ? 'Blocked' : 'Deleted', blocked ? '5, 8' : '5'],
        ]),
        t(
          'Surviving pots',
          'plant_id|shelf_id',
          rule === 1 && !move
            ? []
            : [12, 13].map((p) => [p, move ? 5 : blocked ? 8 : null]),
        ),
      ]
    },
  ),
  27: lab(
    [
      'Parent of Plants|None|Ferns|Missing ID 99',
      'Guard|Foreign key|FK + ancestry',
    ],
    [
      [
        'Move Plants underneath Ferns using only the foreign key. Find the repeated ID.',
        [1, 0],
        'Every ID exists, including the one that closes the loop.',
      ],
      [
        'Keep that move selected. Block it by checking ancestors too.',
        [1, 1],
        'Reject any move that reaches the starting node again.',
      ],
      [
        'Try a parent that does not exist. Confirm the FK blocks it.',
        [2, 1],
        'Try ID 99 and keep both checks.',
      ],
    ],
    ([parent, guard]) => [
      t('Categories', 'id|category|parent_id', [
        [1, 'Plants', parent === 1 && !guard ? 3 : null],
        [2, 'Indoor', 1],
        [3, 'Ferns', 2],
      ]),
      t('Proposed path', 'follow parent IDs|result', [
        [
          ['1 → NULL', '1 → 3 → 2 → 1', '1 → 99'][parent],
          parent === 2
            ? 'Missing parent'
            : !parent
              ? 'Root'
              : guard
                ? 'Cycle blocked'
                : 'Cycle allowed',
        ],
      ]),
    ],
  ),
  28: lab(
    [
      'Title FK on|Member|Copy',
      'Loan references|Title + Member|Copy + Member',
      'Unique copy_id|All loans|Never|Open loans only',
    ],
    [
      [
        'Each title can have many physical copies. Connect a copy to its title and each loan to a particular copy and member.',
        [1, 1, 0],
        'Record title_id on Copy. A reader borrows a physical copy.',
      ],
      [
        'Keep returned loans in history. Permit a new loan but reject a simultaneous second open loan.',
        [1, 1, 2],
        'Limit uniqueness to loans with no return date.',
      ],
    ],
    ([title, copy, unique]) => [
      t('Proposed links', 'foreign key|references', [
        [(title ? 'Copy' : 'Member') + '.title_id', 'Title.id'],
        ['Loan.member_id', 'Member.id'],
        [
          copy ? 'Loan.copy_id' : 'Loan.title_id',
          copy ? 'Copy.id' : 'Title.id',
        ],
      ]),
      t('Replay · copy 7', 'loan|state|result', [
        [1, 'Returned', 'Saved'],
        [2, 'Open', !copy ? 'Unknown copy' : unique ? 'Allowed' : 'Blocked'],
        [
          3,
          'Also open',
          !copy ? 'Unknown copy' : unique === 1 ? 'Allowed' : 'Blocked',
        ],
      ]),
    ],
  ),
  29: lab(
    [
      'Storage|One table|Separate shelves',
      'Operation|Rename Sunny|Add empty North|Delete Fern 11',
    ],
    [
      [
        'In the single table, delete the only pot on Shade. Find the lost shelf.',
        [0, 2],
        'The only record of Shade disappears along with Fern 11.',
      ],
      [
        'Keep the deletion and restore the shelf by giving shelves independent records.',
        [1, 2],
        'A shelf needs to exist without its last pot.',
      ],
      [
        'With separate shelves, add North before any pots arrive.',
        [1, 1],
        'Try inserting a shelf on its own.',
      ],
    ],
    ([split, op]) => {
      const pots = [
        [11, 5, 'Shade'],
        [12, 8, op ? 'Sunny' : 'Sun'],
        [13, 8, op || !split ? 'Sunny' : 'Sun'],
      ].slice(op === 2 ? 1 : 0)
      return split
        ? [
            t(
              'Plants',
              'id|shelf_id',
              pots.map((r) => r.slice(0, 2)),
            ),
            t('Shelves', 'shelf_id|label', [
              [5, 'Shade'],
              [8, op ? 'Sunny' : 'Sun'],
              ...(op === 1 ? [[10, 'North']] : []),
            ]),
          ]
        : [
            t(
              op === 1
                ? 'Insert failed · no plant ID'
                : 'Plants and shelf labels',
              'id|shelf_id|label',
              pots,
            ),
          ]
    },
  ),
  30: lab(
    [
      'Test dependency|name → shelf|shelf → label',
      'Move second Fern|Shade|Sunny',
      'Label on second row|Consistent|Conflicting',
    ],
    [
      [
        'Keep labels consistent. Move the second Fern to falsify name → shelf.',
        [0, 1, 0],
        'Both names stay Fern. Move only one to Sunny.',
      ],
      [
        'Test shelf → label. Put both pots on Shade and invent a conflicting label to expose a rule violation.',
        [1, 0, 1],
        'The same shelf ID must determine one current label.',
      ],
      [
        'Repair the conflict without moving either pot.',
        [1, 0, 0],
        'Make both labels agree. A sample can falsify a rule but cannot prove it.',
      ],
    ],
    ([dep, move, bad]) => [
      t('Candidate rows', 'name|shelf|label', [
        ['Fern', 5, 'Shade'],
        ['Fern', move ? 8 : 5, bad ? 'West' : move ? 'Sunny' : 'Shade'],
      ]),
      t('Check equal inputs', 'test|observation', [
        [
          dep ? 'shelf → label' : 'name → shelf',
          dep
            ? !move && bad
              ? 'Conflict'
              : 'No conflict here'
            : move
              ? 'Counterexample'
              : 'No conflict here',
        ],
      ]),
    ],
  ),
  31: lab(
    [
      'Storage|Comma list|One row per tag',
      'Match|Contains sun|Equals sun',
      'Pair key|Off|On',
    ],
    [
      [
        'Split the list into rows. Search for exactly sun without also returning sunset.',
        [1, 1, 0],
        'Use one value per row, then equality. Notice the repeated pair.',
      ],
      [
        'Reject the repeated sun link while keeping the other tags.',
        [1, 1, 1],
        'Enforce uniqueness on plant_id and tag together.',
      ],
    ],
    ([split, exact, key]) => {
      const tags = ['sun', 'sunset', 'dry', 'warm', ...(key ? [] : ['sun'])]
      return [
        t(
          'Plant tags · search',
          'plant_id|tag|matches',
          (split ? tags : ['sun,sunset,dry,warm,sun']).map((v) => [
            12,
            v,
            (exact ? v === 'sun' : v.includes('sun')) ? 'Yes' : 'No',
          ]),
        ),
      ]
    },
  ),
  32: lab(
    [
      'Label stored on|PlantTag|Tags',
      'Edit|Original|Rename tag 3',
      'View|Stored rows|Rejoin',
    ],
    [
      [
        'Rename tag 3 from Sun to Bright in one stored row. Inspect the disagreement.',
        [0, 1, 0],
        'Look at the other two links to tag 3.',
      ],
      [
        'Move the label so only tag_id determines it. Keep all three links.',
        [1, 1, 0],
        'A tag label depends on only part of the (plant_id, tag_id) key.',
      ],
      [
        'Rejoin the tables. Verify that one edit now updates all three displayed labels.',
        [1, 1, 1],
        'Join back on tag_id.',
      ],
    ],
    ([split, edit, join]) => {
      const ids = [11, 12, 13]
      return split && !join
        ? [
            t(
              'PlantTag',
              'plant_id|tag_id',
              ids.map((i) => [i, 3]),
            ),
            t('Tags', 'tag_id|label', [[3, edit ? 'Bright' : 'Sun']]),
          ]
        : [
            t(
              join ? 'Rejoined' : 'PlantTag',
              'plant_id|tag_id|label',
              ids.map((i) => [
                i,
                3,
                edit && (split || i === 11) ? 'Bright' : 'Sun',
              ]),
            ),
          ]
    },
  ),
  33: lab(
    [
      'Inspect|plant_id → shelf_id|shelf_id → label',
      'Store label on|Plants|Shelves',
      'Move pot 12|Stay|Move to 5',
    ],
    [
      [
        'A superkey identifies a row. A prime column belongs to a candidate key. Find the rule whose left side repeats and whose right side is not prime.',
        [1, 0, 0],
        'Shelf 8 occurs twice. label belongs to no candidate key here.',
      ],
      [
        'Give that determinant its own table, then move pot 12 to shelf 5. Check the new label.',
        [1, 1, 1],
        'Make shelf_id the key of Shelves and look up the label there.',
      ],
    ],
    ([dep, split, move]) => [
      t('Current display', 'pot|shelf|label', [
        [11, 5, 'Shade'],
        [12, move ? 5 : 8, move && split ? 'Shade' : 'Sunny'],
        [13, 8, 'Sunny'],
      ]),
      t('Dependency audit', 'table|left is superkey|right is prime', [
        [
          dep && split ? 'Shelves' : 'Plants',
          !dep || split ? 'Yes' : 'No',
          'No',
        ],
      ]),
    ],
  ),
  34: lab(
    ['Start with|M|ST|SM', 'Relations|STM|SM and MT'],
    [
      [
        'S = student, T = topic, M = mentor. ST determines M and M determines T. Start with ST and follow the arrows to all three attributes.',
        [1, 0],
        'ST gives M directly. M by itself cannot give S.',
      ],
      [
        'Find the other minimal key by starting with a student and a mentor.',
        [2, 0],
        'SM gives T because M determines T.',
      ],
      [
        'Start with M alone. Split so M is a key where M → T is stored.',
        [0, 1],
        'BCNF requires every nontrivial determinant to be a superkey in its own relation.',
      ],
    ],
    ([seed, split]) => [
      t('Closure · original rules', 'given|can reach|key', [
        [
          ['M', 'ST', 'SM'][seed],
          seed ? 'S, T, M' : 'M, T',
          seed ? 'Yes' : 'No',
        ],
      ]),
      t(
        'Relations',
        'attributes|keys|BCNF',
        split
          ? [
              ['S, M', 'SM', 'Yes'],
              ['M, T', 'M', 'Yes'],
            ]
          : [['S, T, M', 'ST or SM', 'No']],
      ),
    ],
  ),
  35: lab(
    [
      'Split and rejoin on|Student|Mentor',
      'New assignment|None|Second math mentor',
    ],
    [
      [
        'Compare the rejoined rows with the two original assignments. Change the common column to remove invented combinations.',
        [1, 0],
        'Mentor determines topic. Student alone can have several mentors and topics.',
      ],
      [
        'Keep the lossless split. Try assigning another math mentor to Jo. Find the global rule that a local key misses.',
        [1, 1],
        'The split agrees on mentor, yet the same student and topic now have two mentors.',
      ],
    ],
    ([onM, extra]) => {
      const data = [
        ['Jo', 'Math', 'Ali'],
        ['Jo', 'Art', 'Kim'],
        ...(extra ? [['Jo', 'Math', 'Rey']] : []),
      ]
      const rows = onM
        ? data
        : [...new Set(data.map((r) => r[1]))].flatMap((topic) =>
            data.map((r) => ['Jo', topic, r[2]]),
          )
      return [
        t(
          'Reconstruction',
          'student|topic|mentor|origin',
          rows.map(([s, t, m]) => [
            s,
            t,
            m,
            data.some((r) => r[1] === t && r[2] === m)
              ? m === 'Rey'
                ? 'New · conflict'
                : 'Original'
              : 'Invented',
          ]),
        ),
      ]
    },
  ),
  36: lab(
    [
      'Time rule|Unique start|Block overlap|Active overlap only',
      'Endpoint|Closed|End excluded',
      'Duration|Any|Positive',
    ],
    [
      [
        'Room A is booked 9–11. Block overlapping times even for cancellations and allow a new booking at 11. Leave duration unchecked for now.',
        [1, 1, 0],
        'Use half-open intervals. The end time belongs to the next booking.',
      ],
      [
        'Also allow cancellation history and reject reversed intervals. Keep room B available.',
        [2, 1, 1],
        'Check start < end independently and apply overlap only to active bookings.',
      ],
    ],
    ([rule, end, valid]) => [
      t(
        'Replay against A · 9–11',
        'room|hours|status|result',
        [
          ['A', 10, 12, 1],
          ['A', 11, 12, 1],
          ['B', 10, 12, 1],
          ['A', 10, 12, 0],
          ['A', 15, 14, 1],
        ].map(([room, a, b, active]) => [
          room,
          a + '–' + b,
          active ? 'Active' : 'Cancelled',
          (valid && a >= b) ||
          (room === 'A' &&
            rule &&
            (active || rule === 1) &&
            (end ? a < 11 : a <= 11) &&
            b > 9)
            ? 'Blocked'
            : 'Allowed',
        ]),
      ),
    ],
  ),
}
