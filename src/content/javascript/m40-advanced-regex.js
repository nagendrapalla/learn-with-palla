import {
  lesson,
  p,
  note,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m40-advanced-regex",
  n: 155,
  module: 40,
  title: "Advanced regex: named captures, lookbehind and Unicode",
  subtitle: "Named groups, lookbehind assertions, /s, /u, /v flags, indices /d and String.matchAll.",
  intro:
    "Modern JavaScript RegExp supports features that used to require third-party libraries: named capture groups (`(?<name>...)`), lookbehind (`(?<=...)`), dotAll (`/s`), match indices (`/d`), Unicode set notation (`/v`), and `String.prototype.matchAll()`.",
  objectives: [
    "Extract structured fields cleanly with named capture groups and `matchAll()`",
    "Use positive/negative lookbehind `(?<=...)` / `(?<!...)`",
    "Use `/s` (dotAll), `/d` (match indices), and `/v` (ES2024 Unicode set notation)",
  ],
  parts: [
    part(
      "01",
      "Named groups, lookbehind, and matchAll()",
      3,
      p(
        "`(?<year>\\d{4})` puts matches on `match.groups.year`. `str.matchAll(regex)` (requiring `/g`) returns an iterator of full match objects—including capture groups and `.groups`—without mutating `lastIndex` in a `while (re.exec())` loop."
      ),
      code(
        `const log = "2026-11-29 INFO, 2026-11-30 ERR";
const re = /(?<year>\\d{4})-(?<month>\\d{2})-(?<day>\\d{2}) (?<level>\\w+)/gd;

const entries = [...log.matchAll(re)].map((m) => ({
  ...m.groups,
  span: m.indices.groups.level,
}));
console.log(entries);`,
        `[
  {
    year: '2026',
    month: '11',
    day: '29',
    level: 'INFO',
    span: [ 11, 15 ]
  },
  {
    year: '2026',
    month: '11',
    day: '30',
    level: 'ERR',
    span: [ 28, 31 ]
  }
]`
      )
    ),
    part(
      "02",
      "Lookbehind, /s dotAll, and /v Unicode sets (ES2024)",
      2,
      p(
        "- **Lookbehind**: `(?<=\\$)\\d+` matches digits preceded by `$` without including `$` in the match.\n- **`/s` (dotAll)**: makes `.` match newlines (`\\n`, `\\r`).\n- **`/v` (ES2024)**: upgrades `/u` with set subtraction (`[\\p{Decimal_Number}--[0-9]]`) and multi-code-point string literals (`\\q{👍🏼}`)."
      ),
      note(
        "Avoid catastrophic backtracking (ReDoS)",
        "Nested quantifiers like `(a+)+$` take exponential time on non-matching input. Keep quantifiers unambiguous and avoid overlapping alternations inside `+`/`*`."
      )
    ),
  ],
  mistakes: [
    {
      title: "Calling `str.matchAll(re)` without the `/g` flag",
      body: "String.prototype.matchAll throws TypeError if the RegExp does not have the global `/g` flag.",
    },
    {
      title: "Reusing a `/g` or `/y` RegExp with `.test()` across calls",
      body: "Stateful `/g` regexes advance `re.lastIndex` on `.test()`, causing every second call to skip or fail. Omit `/g` on `.test()` or reset `lastIndex = 0`.",
    },
  ],
  exercises: [
    ex(
      "m40-e3",
      "code",
      "Extract key=value pairs with matchAll",
      "Write `parsePairs(text)` using a global RegExp with named groups `key` and `val` and `text.matchAll(...)` to return an array of `{ key, val }` objects from strings like `'host=localhost port=8080'`.",
      `function parsePairs(text) {
  // use named groups (?<key>...)=(?<val>...) and matchAll
}`,
      `[ { key: 'host', val: 'localhost' }, { key: 'port', val: '8080' } ]`,
      [
        "Use `/\\b(?<key>[\\w-]+)=(?<val>\\S+)/g`.",
        "Return `[...text.matchAll(re)].map((m) => ({ ...m.groups }))`.",
      ],
      `export function parsePairs(text) {
  const re = /(?<key>[\\w-]+)=(?<val>\\S+)/g;
  return [...text.matchAll(re)].map((m) => ({ ...m.groups }));
}

console.log(parsePairs("host=localhost port=8080"));`,
      "Named capture groups paired with matchAll() extract structured records cleanly in two lines.",
      {
        starter: `export function parsePairs(text) {
  // TODO
}`,
        packCode: `export function parsePairs(text) {
  const re = /(?<key>[\\w-]+)=(?<val>\\S+)/g;
  return [...text.matchAll(re)].map((m) => ({ ...m.groups }));
}`,
        tests: `assert.deepEqual(ex.parsePairs("a=1 b=two"), [
  { key: "a", val: "1" },
  { key: "b", val: "two" },
]);`,
      }
    ),
  ],
  takeaways: [
    "Named groups `(?<name>...)` + `matchAll()` replace manual `exec()` loops.",
    "`/d` adds `.indices` start/end offsets for matches and groups.",
    "`/v` (ES2024) adds Unicode set operations and string literals inside character classes.",
  ],
  next: {
    id: "m40-spec-reading",
    title: "Reading the ECMAScript specification",
    why: "Next, learn how to read ECMA-262 abstract operations, internal slots, and algorithm steps.",
  },
});
