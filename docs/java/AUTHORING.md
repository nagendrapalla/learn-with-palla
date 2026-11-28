# Writing a page of the Java course

Pages are plain data in `src/content/java/<id>.js`, built with `makeJavaPage` from `_kit.js`. The setup
page (`setup.js`) uses every kind of block and is the example to copy. A page needs an entry in
`src/data/courses/java.json` with `published: true` (the id is the file name and never changes after
publishing, because progress is saved against it).

## Blocks

| Block | Fields | Notes |
| --- | --- | --- |
| `p`, `h3`, `list`, `aside`, `table`, `quote` | as in the Software Architecture lessons | `aside` also takes `tone: "warn"` |
| `code` | `code`, `lang` (`java`, `bash`, `jshell`, `text`), `filename`, `output`, `outputLabel`, `note`, `since` | Copy sends only what you type: prompts and JShell output are dropped. `since: "25"` shows a version badge (`Java 25+`). |
| `exercise` | `id`, `kind` (`predict`, `fix`, `complete`, `build`, `challenge`), `title`, `prompt`, `code`, `expected`, `hints[]`, `solution { code, output, explanation }` | Numbered automatically ("Exercise 2 of 6"). "I solved it" is saved in the browser. |
| `exercise` + `tests` | `tests` (plain-Java check methods calling `ex.*`), `starter` | Goes into the practice pack of the page's `packSlug`. No Maven, Gradle or external test JARs. |
| `os` | `tabs: [{ os: "windows" \| "macos" \| "linux", blocks }]` | The choice is remembered and shared by every `os` block. |
| `internals` | `title`, `blocks` | A collapsed "Under the hood". |
| `qa` | `items: [{ q, a, level, code }]` | Interview questions, each collapsed. |
| `project` | `title`, `goal`, `requirements`, `steps`, `starter`, `stretch`, `solution` | Project template. |
| `pack` | `slug`, `title`, `text` | Download link to `/practice/java/<slug>.zip`. |
| `trace` | `code`, `steps`, `caption` | Step-by-step execution view when enabled. |

`npm run dev` and open `/__blocks` to see every block on one page (development only).

## Links

Write an external link inside any text as `[label](https://address)`. It becomes a link that opens in a new
tab (`target="_blank"`, `rel="noopener noreferrer"`, with a small arrow and a hidden "opens in a new tab"
note for screen readers). Only `http` and `https` addresses are turned into links. References take an
optional `url`, which links the title under "Further reading". Crawler summaries drop the link markup.

## Checking a page

- `npm run verify:java` compiles and runs every snippet, solution, JShell transcript and pack test on each
  JDK found on the machine (`--java /path/to/bin/java` to pick one). A block that cannot be run (it installs
  software, or needs a keyboard) must say `verify: false` and a `reason`.
- `npm run packs` writes `public/practice/java/*.zip` (the build does this itself; the folder is not committed).
- `npm run build && npm run check` builds the site and confirms published routes and sitemap rules hold.

## Rules

- A course with `status: "soon"` in `src/lib/curriculum.js` keeps all its pages `noindex` and out of the sitemap.
  Set it to `"live"` only when the first release is ready to be public.
- Stick strictly to Pure Core Java (JDK 21 LTS baseline, with `since` badges for Java 22-27 features). Do not
  add Maven, Gradle, Spring, Hibernate/JPA, Design Patterns or SOLID as Java course modules. Core JDBC is included.
- Never present preview or incubator features as finalized. Always state the exact JEP lifecycle (introduced,
  preview/incubator releases, finalized, deprecated, removed) per official OpenJDK JEP documentation.
- Write in your own words, from the official OpenJDK / Oracle Java documentation or other sources you list under `references`.
- Platform-specific steps go in an `os` block. Features that need a newer JDK than Java 21 carry `since`.

## Short builders

`src/content/java/_kit.js` mirrors `src/content/python/_kit.js` with Java-tailored builders:

- `lesson({...})`: an introduction, `parts`, common `mistakes` and six `exercises`. The first sentence of `intro` becomes the page header, and the rest opens the first section.
- `overview`, `review` (recap, mini project, real-world case, 15-question quiz), `interview` (basic, intermediate, advanced) and `project` (plan, build, extend), for the other page types.
- Small helpers: `p`, `lead`, `h3`, `ul`, `ol`, `t`, `note`, `warn`, `analogy`, `code`, `jshell`, `sh`, `table`, `pair`, `under`, `part`, `ex`, `q`, `qs`, `a`, `qa`, `osTabs`.
- `ex(id, kind, title, prompt, code, expected, hints, solution, explanation, more)`: `more` takes `filename`, `stdin`, `args`, `files`, `starter`, `tests`, `verify: false` and `reason`.
- `q()` moves the right answer to a position that depends on the question, so it is not always in the same place.

## What `npm run verify:java` checks, beyond compiling and running the code

- every page is listed in `src/data/courses/java.json` with the same title and kind, and every published entry has a page
- tables have as many cells in each row as columns, and quizzes have 10 or more questions, no repeated options and an explanation each
- an exercise's plain-Java tests pass against its solution and fail against its starter code
- class filenames match `public class <Name>` rules so snippets compile cleanly with `javac`

## Practice pack layout (zero external dependencies)

Every Java practice pack zip contains:
1. `README.txt` — compile and run commands (`javac Exercises.java TestExercises.java && java -ea TestExercises`)
2. `Exercises.java` — starter methods/classes to complete
3. `TestExercises.java` — plain-Java test suite using `assert` / lightweight helper checks (no JUnit JAR, Maven, or Gradle needed)

## Real-world cases

Each module review has an "In real projects" case. State only what a source you could read says, cite it under "Further reading", and leave out anything you could not check (a number, a date, a cost). If no readable source exists, pick another case.

