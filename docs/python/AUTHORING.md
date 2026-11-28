# Writing a page of the Python course

Pages are plain data in `src/content/python/<id>.js`, built with `makePythonPage` from `_kit.js`. The
setup page (`setup.js`) uses every kind of block and is the example to copy. A page needs an entry in
`src/data/courses/python.json` with `published: true` (the id is the file name and never changes after
publishing, because progress is saved against it).

## Blocks

| Block | Fields | Notes |
| --- | --- | --- |
| `p`, `h3`, `list`, `aside`, `table`, `quote` | as in the Software Architecture lessons | `aside` also takes `tone: "warn"` |
| `code` | `code`, `lang` (`python`, `bash`, `repl`, `text`), `filename`, `output`, `outputLabel`, `note`, `since` | Copy sends only what you type: prompts and REPL output are dropped. `since: "3.10"` shows a version badge. |
| `exercise` | `id`, `kind` (`predict`, `fix`, `complete`, `build`, `challenge`), `title`, `prompt`, `code`, `expected`, `hints[]`, `solution { code, output, explanation }` | Numbered automatically ("Exercise 2 of 6"). "I solved it" is saved in the browser. |
| `exercise` + `tests` | `tests` (unittest methods using `ex.`), `starter` | Goes into the practice pack of the page's `packSlug`. |
| `os` | `tabs: [{ os: "windows" \| "macos" \| "linux", blocks }]` | The choice is remembered and shared by every `os` block. |
| `internals` | `title`, `blocks` | A collapsed "Under the hood". |
| `qa` | `items: [{ q, a, level, code }]` | Interview questions, each collapsed. |
| `project` | `title`, `goal`, `requirements`, `steps`, `starter`, `stretch`, `solution` | Project template. |
| `pack` | `slug`, `title`, `text` | Download link to `/practice/<slug>.zip`. |
| `trace` | `code`, `steps`, `caption` | Generate `steps` with `node scripts/py-trace.mjs file.py`. |

`npm run dev` and open `/__blocks` to see every block on one page (development only).

## Links

Write an external link inside any text as `[label](https://address)`. It becomes a link that opens in a new
tab (`target="_blank"`, `rel="noopener noreferrer"`, with a small arrow and a hidden "opens in a new tab"
note for screen readers). Only `http` and `https` addresses are turned into links. References take an
optional `url`, which links the title under "Further reading". Crawler summaries drop the link markup.

## Checking a page

- `npm run verify:python` runs every snippet, solution, REPL transcript, trace and pack test on each Python
  found on the machine (`--python python3.12` to pick one). A block that cannot be run (it installs
  software, or needs a keyboard) must say `verify: false` and a `reason`.
- `npm run packs` writes `public/practice/*.zip` (the build does this itself; the folder is not committed).
- `npm run build && npm run check` builds the site and confirms the Software Architecture addresses still work.

## Rules

- A course with `status: "soon"` in `src/lib/curriculum.js` keeps all its pages `noindex` and out of the sitemap.
  Set it to `"live"` only when the first release is ready to be public.
- Write in your own words, from the official documentation or other sources you list under `references`.
- Platform-specific steps go in an `os` block. Features that need a newer Python carry `since`.

## Short builders (Modules 2 onwards)

`src/content/python/_kit.js` also has builders that keep a page to its teaching content:

- `lesson({...})`: an introduction, `parts`, common `mistakes` and six `exercises`. The first sentence of `intro` becomes the page header, and the rest opens the first section.
- `overview`, `review` (recap, mini project, real-world case, 15-question quiz), `interview` (basic, intermediate, advanced) and `project` (plan, build, extend), for the other page types.
- Small helpers: `p`, `lead`, `h3`, `ul`, `ol`, `t`, `note`, `warn`, `analogy`, `code`, `repl`, `sh`, `table`, `pair`, `under`, `part`, `ex`, `q`, `qs`, `a`, `qa`, `osTabs`.
- `ex(id, kind, title, prompt, code, expected, hints, solution, explanation, more)`: `more` takes `filename`, `stdin`, `args`, `files`, `starter`, `tests`, `verify: false` and `reason`.
- `q()` moves the right answer to a position that depends on the question, so it is not always in the same place.

## What `npm run verify:python` checks, beyond running the code

- every page is listed in `src/data/courses/python.json` with the same title and kind, and every published entry has a page
- tables have as many cells in each row as columns, and quizzes have 10 or more questions, no repeated options and an explanation each
- an exercise's tests pass against its solution and fail against its starter code
- a code block cannot be named like a standard module (`json.py` would shadow it)

## Real-world cases

Each module review has an "In real projects" case. State only what a source you could read says, cite it under "Further reading", and leave out anything you could not check (a number, a date, a cost). If no readable source exists, pick another case.
