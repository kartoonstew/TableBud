# Tablebud

[Open Tablebud on GitHub Pages](https://kartoonstew.github.io/TableBud/). Pushes to `main` run the tests, build the app and publish the contents of `dist` through GitHub Actions.

Open [Tablebud.html](Tablebud.html) in a browser for an offline lesson. Use the same file and browser each time to resume where browser storage is available. Moving the file or switching between the file and a server can create separate progress histories.

[Read the research and 44-lesson course plan](ROADMAP.md). All 44 lessons are playable. Open **Advanced labs** for Querying, Design and Engineering. Lessons 13–20 run guided queries on bundled SQLite. Select a result row to trace its inputs. Lessons 21–44 are interactive models with example data, including illustrative PostgreSQL plans and transaction replays. They do not connect to a server. Seven troubleshooting activities follow lessons 4, 9, 12, 20, 28, 36 and 44. Each uses a separate progress marker. The [specifications for lessons 13–44](ADVANCED.md) include learning goals, concrete experiments, expected results, transfer tasks and sources.

Read the [curriculum revision](CURRICULUM.md). Four foundation workshops follow lessons 1, 6, 9 and 12. The first SQL workshop connects visible rows to a query. Advanced labs and repairs include a guided example and an independent challenge. You may start with either. The challenge earns completion. Existing completions remain valid and show **New challenge** until you pass it. Lessons 34–35 and 40–43 are optional for the suggested route.

The SQL practice editor accepts a restricted SELECT vocabulary. It compares results on two small datasets in SQLite. A passing query demonstrates these cases and may still fail on other data. The other challenges use models. The browser stores the step you reached and the result of each challenge. Draft answers inside an independent challenge reset when you leave.

## Keep your progress

Tablebud saves completed lessons, in-progress exercises, the current lesson and finished practice activities in this browser’s local storage. The playground resets separately. Private browsing, clearing site data and switching browsers can leave you with a fresh start.

Open **Manage progress** under the sidebar progress bar to see your stage totals. Use **Download backup** to save a JSON file. On another device, open the same panel and choose **Import backup**, review the totals and select **Merge progress**. This combines completions and keeps the furthest step in each lesson. Each browser keeps its own save. Backups stay on your device unless you transfer them yourself.

Moving from an older offline copy? Replace Tablebud.html with the updated version at the same path, reopen it in the original browser and check the counts before downloading a backup. For a local dev server, open the original URL after updating the source. The hosted site cannot read another site’s progress.

## Guided learning

Open the app or use `#path` for the illustrated Learning path. The optional placement activity recommends a starting stage and never marks lessons complete. Each stage offers a two-part library exercise. Completed practice is tracked separately from lesson progress.

The guide resumes the active lesson or suggests the next unfinished lesson. It fills gaps within the selected stage and proceeds forward. Earlier stages are optional when you start partway through. The sidebar and roadmap always let you choose a specific lesson.

## Development

With Node 24 and npm, run `npm ci` followed by `npm run dev`. Run `npm test` to check the lesson logic. Run `npm run build` to regenerate the standalone file and its identical copy at `dist/index.html`.

- Edit lesson copy, glossary and chapter titles in `src/course.js`. Advanced references live in `src/advanced.js`. Edit lab models in `src/queries.js`, `src/designLabs.js`, `src/engineering.js` and `src/repairs.js`. Edit the research rationale in `research/approach.md`. Run `npm run plans` to refresh the standalone specification. The build also runs this step.
- The example database lives in `research/shop.sql`. The standard tests run the reports in memory using Node 24 SQLite. Optionally run `npm run test:postgres` with PostgreSQL server binaries (including initdb, pg_ctl and psql) on PATH. It creates and removes an isolated, socket-only test cluster, validates the same reports and runs the two-buyer experiment. On Apple Silicon with Homebrew PostgreSQL 18 use `PATH="/opt/homebrew/opt/postgresql@18/bin:$PATH" npm run test:postgres`.
- Update the visual activity in `src/Exercises.jsx` and the answer logic in `src/model.js`. Add a completion path and an invalid case to `src/model.test.js`.
- Stage membership, lesson goals, transitions and next-lesson logic live in `src/guidance.js`. Edit the stage practice in `src/Path.jsx`. Lesson order is used for saved progress. Migrate existing progress or change the storage version in `src/main.jsx` before reordering lessons.
- The plant art lives in `src/art.jsx`. The build embeds the artwork, Geist font and Phosphor icons.

## Playground

Open the Playground in the sidebar or append `#playground` to the app URL. The sandbox starts from the original shop each time and leaves lesson progress intact.

- Drag a pot, tap a pot followed by a shelf label, or change the corresponding shelf ID in the table. Tap a shelf row with no plant picked up to trace every reference to that shelf.
- Try shelf 9 to see a broken reference blocked. Click the diagram ends to change the minimums. Allow zero shelves per plant to put a plant on the bench. Require a plant on every shelf and try to remove the last one.
- The diagram enforces these business rules in the simulation. A real foreign key alone cannot enforce a minimum number of referencing rows.

The shared shelf model lives in `src/shopModel.js`. The linked views are in `src/Shop.jsx`.
