# Writing a page of the SQL for Data Analysts course

Pages are plain data in `src/content/sql-for-data-analysts/<id>.js`, built with helpers from `_kit.js` (`lesson`, `overview`, `review`, `interview`, `project`, or `makeSqlPage`). A page needs a matching entry in `src/data/courses/sql-for-data-analysts.json` with `published: true` (the id is the file name and never changes after publishing, because progress is saved against it).

## Course shape

- Levels: Beginner, Intermediate, Advanced, Practice
- Lesson modules: overview + 4 lessons + review (overviews are authored for completeness but stripped from the live nav, same as Python)
- Practice: 15 projects (Modules 13–15) and interview Q&A pages (Module 16)
- Dialects: PostgreSQL, MySQL, and Oracle via `sqlTabs(...)` (remembered separately from OS tabs)

Module **content ids** (`m06`, `m12`, …) are stable; **display numbers** come from the outline (`m06` is Module 5). Put `module:` on each page as the display number.

## Blocks

| Block | Fields | Notes |
| --- | --- | --- |
| `p`, `lead`, `h3`, `ul`, `ol`, `note`, `warn`, `analogy`, `table`, `pair` | same idea as Python | Prefer `ul([...])` / `ol([...])` with array args in this kit |
| `sql` / `code` | `code`, `lang` (`sql`, `bash`, `text`), `output`, `outputLabel`, `note`, `verify` | Claimed `output` must match the seeded ShopNova datasets |
| `sqlTabs` | PostgreSQL, MySQL, Oracle block lists | Shared dialect choice across the course |
| `osTabs` | Windows, macOS, Linux | For install/setup only |
| `ex` | `id`, `kind` (`predict`, `fix`, `complete`, `build`, `challenge`), `title`, `prompt`, `code`, `expected`, `hints[]`, `solution`, `explanation` | Six exercises per lesson. Predict `expected` must be the table the shown `code` returns |
| `qa` | `items: [{ level, q, a, code }]` | Interview questions, each collapsed |
| `project` | `title`, `goal`, `requirements`, `steps`, `starter`, `stretch`, `solution` | Starter/solution may use `sqlTabs` |
| `pack` | `slug`, `title`, `text` | Setup page uses `pack("datasets", ...)` → `/practice/sql-for-data-analysts/datasets.zip` |

## Checking a page

- `npm run verify:sql` validates outline ↔ files, schema, next links, quizzes, interview counts, project minutes, and runs SQL against the seeded SQLite copy of the datasets—including claimed outputs.
- Dialect-only snippets that cannot translate cleanly set `verify: false` and a `reason`.
- `npm run packs` writes `public/practice/sql-for-data-analysts/datasets.zip` (build does this; the folder is not committed).
- `npm run build && npm run check` builds the site and confirms routes.

## Rules

- Keep outline `minutes` and content `minutes` in sync for projects.
- Do not promise datasets a project does not use (ShopNova, PeopleOps, LeadForge, AdPulse, TrustBank).
- Capstone titles stay empty until real capstone pages exist (`"capstone": []`).
- Write in your own words; cite official docs under `references`.
- Prefer half-open date ranges (`>= start AND < next_start`) and bare indexed columns in `WHERE`.
