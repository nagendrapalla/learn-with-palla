import { review, q, qs, code } from "./_kit.js";

export default review({
  id: "m40-review",
  module: 40,
  title: "Module 40 review: template engine",
  intro:
    "In Module 40 you explored nested/computed destructuring, tagged templates & String.raw, modern regex features (named captures, lookbehind, `/d`, `/v`, `matchAll`), and ECMA-262 specification notation.",
  objectives: [
    "Use computed-key destructuring and null-safe patterns cleanly",
    "Build XSS-safe or parameterized DSLs with tagged templates",
    "Parse structured text with named regex groups and read ECMA-262 equality/internal-slot specs",
  ],
  ids: [
    "m40-destructuring",
    "m40-tagged-templates",
    "m40-advanced-regex",
    "m40-spec-reading",
  ],
  notes: {
    "m40-destructuring": "Nested, computed `[key]`, aliases, defaults (undefined-only), void & comma.",
    "m40-tagged-templates": "(strings, ...values), strings.raw, String.raw, escaping DSLs.",
    "m40-advanced-regex": "Named groups, lookbehind, /s, /d indices, /v Unicode sets, matchAll.",
    "m40-spec-reading": "[[InternalSlots]], ?/! shorthands, SameValue vs SameValueZero vs ===.",
  },
  project: {
    short:
      "Build a TemplateEngine combining a tagged HTML-escaping helper and a named-regex placeholder interpolator.",
    block: {
      title: "TemplateEngine",
      description:
        "Safely escape HTML values in a tagged template and extract named `{{key}}` placeholders using matchAll.",
      ...code(
        `const escapeHtml = (s) =>
  String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

function html(strings, ...values) {
  return strings.reduce(
    (acc, str, i) => acc + str + (i < values.length ? escapeHtml(values[i]) : ""),
    ""
  );
}

function renderTemplate(tpl, data) {
  return tpl.replace(/\\{\\{(?<key>\\w+)\\}\\}/g, (_, k) => escapeHtml(data[k] ?? ""));
}

console.log(html\`<b>\${"<hi>"}</b>\`);
console.log(renderTemplate("Hello {{name}}!", { name: "<Ada>" }));`,
        `<b>&lt;hi&gt;</b>
Hello &lt;Ada&gt;!`
      ),
    },
  },
  real: {
    lead: "Tagged templates and modern regexes power database query builders, UI templating, and log parsers with zero external dependencies.",
    helps: [
      "Prevent SQL/HTML injection structurally via tagged template literals",
      "Parse structured logs cleanly with `(?<name>...)` and `matchAll()`",
      "Verify subtle JS equality/coercion edge cases directly against ECMA-262",
    ],
    title: "Parameterized query tags",
    text: "Database drivers like `postgres` and `sqlite` accept ``sql`SELECT * FROM users WHERE id = ${id}` ``, turning static strings and parameters into prepared statements automatically.",
    takeaway: "Use tagged templates for safe DSLs, `/g` + `matchAll()` for multi-matches, and ECMA-262 for edge-case truth.",
    tryIt: [
      "Look up `SameValueZero` or `Array.prototype.includes` in the ECMA-262 specification online and read its 7-step algorithm.",
    ],
  },
  quiz: [
    q(
      "understand",
      "Given `const { a = 10 } = { a: null }`, what is `a`?",
      ["10", "null", "undefined", "Throws TypeError"],
      1,
      "Destructuring defaults only trigger when the value is strictly `undefined`, not `null`."
    ),
    q(
      "apply",
      "Which syntax destructures a dynamic property `key` into a local variable `val`?",
      [
        "const { key: val } = obj",
        "const { [key]: val } = obj",
        "const { $key: val } = obj",
        "const [key: val] = obj",
      ],
      1,
      "Square brackets `[key]: val` evaluate `key` as a computed property name."
    ),
    q(
      "recall",
      "What does `void 0` evaluate to?",
      ["0", "null", "undefined", "false"],
      2,
      "`void expr` evaluates `expr` and always returns `undefined`."
    ),
    q(
      "recall",
      "In a tagged template ``tag`a${1}b${2}c` ``, what is `strings.length`?",
      ["2", "3", "4", "5"],
      1,
      "`strings` is `['a', 'b', 'c']` (`values.length + 1`)."
    ),
    q(
      "understand",
      "What is the difference between `strings[0]` and `strings.raw[0]` in a tagged template?",
      [
        "`strings.raw` preserves backslash escape sequences verbatim (`\\n` stays two characters `\\` and `n`)",
        "`strings.raw` is mutable",
        "`strings` is UTF-8",
        "They are always identical",
      ],
      0,
      "`strings` contains cooked (interpreted) escapes; `strings.raw` contains raw source characters."
    ),
    q(
      "recall",
      "Which RegExp flag enables `.` to match newline characters (`\\n`, `\\r`)?",
      ["/m", "/s", "/u", "/d"],
      1,
      "`/s` (dotAll) makes `.` match line terminators."
    ),
    q(
      "recall",
      "Which RegExp flag adds `.indices` start/end offsets on match results?",
      ["/i", "/g", "/d", "/v"],
      2,
      "`/d` (hasIndices) populates `match.indices` and `match.indices.groups`."
    ),
    q(
      "understand",
      "What happens if you call `'a1 b2'.matchAll(/\\w\\d/)` WITHOUT the `/g` flag?",
      [
        "Returns the first match",
        "Throws TypeError",
        "Returns an empty array",
        "Loops infinitely",
      ],
      1,
      "`String.prototype.matchAll` requires a RegExp with the `/g` flag."
    ),
    q(
      "recall",
      "Which ES2024 RegExp flag supports set subtraction `--` and intersection `&&` inside character classes?",
      ["/u", "/v", "/s", "/y"],
      1,
      "The `/v` (unicodeSets) flag upgrades `/u` with character-class set operations."
    ),
    q(
      "understand",
      "In ECMA-262 algorithm steps, what does `? AbstractOp()` mean?",
      [
        "Optional call",
        "If AbstractOp() returns an abrupt completion (throws), immediately return/propagate that error",
        "Assert AbstractOp never throws",
        "Run asynchronously",
      ],
      1,
      "`?` is shorthand for ReturnIfAbrupt (propagate exceptions); `!` asserts non-abrupt completion."
    ),
    q(
      "recall",
      "Which spec equality algorithm does `Array.prototype.includes`, `Set`, and `Map` use?",
      ["IsLooselyEqual (==)", "IsStrictlyEqual (===)", "SameValueZero", "SameValue"],
      2,
      "SameValueZero treats `NaN` as equal to `NaN` and `+0` as equal to `-0`."
    ),
    q(
      "understand",
      "How does `Object.is(+0, -0)` (`SameValue`) differ from `[+0].includes(-0)` (`SameValueZero`)?",
      [
        "`Object.is(+0, -0)` is `false`, while `[+0].includes(-0)` is `true`",
        "Both return `false`",
        "Both return `true`",
        "`Object.is(NaN, NaN)` is `false`",
      ],
      0,
      "SameValue distinguishes `+0` from `-0`; SameValueZero treats `+0` and `-0` as equal."
    ),
    q(
      "apply",
      "Why do you wrap `{ a } = obj` in parentheses `({ a } = obj)` when assigning to an existing `let a`?",
      [
        "To create a closure",
        "Because a statement starting with `{` is parsed as a block, not an assignment target",
        "To freeze `obj`",
        "For strict mode",
      ],
      1,
      "Parentheses force expression parsing so `{ a }` is treated as a destructuring pattern."
    ),
    qs(
      "You write `const re = /(?<=€)\\d+/g;` and run `'Price: €45 and $30'.match(re)`.",
      "What does it match?",
      ["['€45']", "['45']", "['45', '30']", "null"],
      1,
      "Positive lookbehind `(?<=€)` asserts `€` precedes the digits without consuming `€` in the match."
    ),
    q(
      "recall",
      "What do double square brackets like `[[Prototype]]` or `[[PromiseState]]` denote in ECMA-262?",
      [
        "2D arrays",
        "Engine-internal slots not directly accessible as normal JS properties",
        "Symbol keys",
        "Private #fields",
      ],
      1,
      "Double brackets indicate internal specification slots."
    ),
  ],
  takeaways: [
    "Destructuring supports nested/computed keys and defaults (undefined-only).",
    "Tagged templates separate static template strings from values for safe DSLs.",
    "Use named regex groups + `matchAll()` and check ECMA-262 for exact equality/slot semantics.",
  ],
  next: {
    id: "m40-interview",
    title: "Module 40 interview questions",
    why: "Practise answering destructuring, tagged templates, regex flags, and ECMA-262 questions.",
  },
});
