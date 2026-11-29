# Writing a page of the JavaScript course

Pages are plain data in `src/content/javascript/<id>.js`, built with `makeJavaScriptPage` (or `lesson`, `overview`, `review`, `interview`, `project`) from `_kit.js`. A page needs a matching entry in `src/data/courses/javascript.json` with `published: true` (the id is the file name and never changes after publishing, because progress is saved against it).

## Blocks

| Block | Fields | Notes |
| --- | --- | --- |
| `p`, `lead`, `h3`, `ul`, `ol`, `note`, `warn`, `analogy`, `table`, `pair` | as in the Python and Java courses | `aside` (`note`/`warn`) also takes `tone: "warn"` |
| `code` | `code`, `lang` (`javascript`, `bash`, `html`, `text`), `filename`, `output`, `outputLabel`, `note`, `since` | `since: "2024"` shows a version badge (`ES 2024+`). |
| `ex` | `id`, `kind` (`predict`, `fix`, `complete`, `build`, `challenge`), `title`, `prompt`, `code`, `expected`, `hints[]`, `solution { code, output, explanation }` | Numbered automatically ("Exercise 2 of 6"). "I solved it" is saved in the browser. |
| `ex` + `tests` | `tests` (Node `assert` assertions calling `exercise1()`, ...), `starter` | Goes into the practice pack of the page's `packSlug`. Zero external dependencies (`node:test` + `node:assert/strict`). |
| `osTabs` | `windows`, `macos`, `linux` | The choice is remembered and shared by every `os` block. |
| `under` | `title`, `...blocks` | A collapsed "Under the hood". |
| `qa` | `items: [{ q, a, level, code }]` | Interview questions, each collapsed. |
| `project` | `title`, `goal`, `requirements`, `steps`, `starter`, `stretch`, `solution` | Project template. |
| `pack` | `slug`, `title`, `text` | Download link to `/practice/javascript/<slug>.zip`. |

## Checking a page

- `npm run verify:js` runs every snippet, solution, predict exercise and pack test on Node.js (`node --input-type=module` and `node --test`).
- Browser-only blocks (DOM, `window`, `document`, `fetch`, `localStorage`, `SubtleCrypto`, Workers) that cannot run in Node.js MUST set `verify: false` and a `reason`.
- `npm run packs` writes `public/practice/javascript/*.zip` (the build does this itself; the folder is not committed).
- `npm run build && npm run check` builds the site and confirms published routes and sitemap rules hold.

## Rules

- A course with `status: "soon"` in `src/lib/curriculum.js` keeps all its pages `noindex` and out of the sitemap. Set it to `"live"` only when the first release is ready to be public.
- Stick strictly to Pure JavaScript / ECMAScript (ES2024/ES2025 baseline, browser Web/DOM APIs and V8 engine internals). Do not add TypeScript, React, Vue, Angular, Webpack/Vite, or Node.js backend frameworks.
- Write in your own words, citing MDN Web Docs, ECMAScript (ECMA-262), V8 blog or TC39 proposals under `references`.
- Platform-specific setup steps go in `osTabs`. Features from recent ECMAScript editions carry `since` (e.g. `since: "2024"`).

## Practice pack layout (zero external dependencies)

Every JavaScript practice pack zip contains:
1. `README.txt` — run command (`node --test test.mjs`)
2. `exercises.mjs` — starter functions (`export function exercise1() { ... }`) to complete
3. `test.mjs` — plain-Node test suite using `node:test` and `node:assert/strict`
