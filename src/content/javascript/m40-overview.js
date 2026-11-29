import { overview } from "./_kit.js";

export default overview({
  id: "m40-overview",
  module: 40,
  title: "Module 40: Advanced Language Features",
  subtitle: "Advanced destructuring, tagged templates, advanced regex, and reading ECMA-262.",
  intro:
    "JavaScript packs expressive power in features that often go underused: deep computed-key destructuring, tagged template literals for safe DSLs, modern regex features (lookbehind, named groups, `/v`, `/d`, `matchAll`), and reading the ECMAScript specification's abstract operations.",
  fits:
    "Bridges core syntax with Module 41 (Metaprogramming — Proxy, Reflect, Symbols) and Level 4 (ECMAScript Evolution & Spec).",
  objectives: [
    "Use nested, computed-key, default-value, and rest destructuring cleanly",
    "Write tagged template functions using `strings.raw` and cooked strings",
    "Apply named capture groups, lookbehind, `/v` Unicode sets, `/d` indices, and `matchAll`",
    "Read ECMA-262 abstract operations (`ToPrimitive`, `SameValueZero`) and `[[InternalSlots]]`",
  ],
  ids: [
    "m40-destructuring",
    "m40-tagged-templates",
    "m40-advanced-regex",
    "m40-spec-reading",
    "m40-review",
    "m40-interview",
  ],
  notes: {
    "m40-destructuring": "Nested, computed keys, defaults, rest, comma operator, void and delete.",
    "m40-tagged-templates": "Tag function signature, cooked vs strings.raw and safe escaping DSLs.",
    "m40-advanced-regex": "Named groups, lookbehind, /s, /u, /v flags, /d indices and matchAll.",
    "m40-spec-reading": "ECMA-262 abstract operations, [[internal slots]] and completion records.",
    "m40-review": "TemplateEngine mini project, real-world SQL/HTML tag case and 15-question quiz.",
    "m40-interview": "Interview Q&A on destructuring, tagged templates, regex flags and spec notation.",
  },
  aside: [
    "Tagged templates power safe DSLs",
    "Libraries like `lit-html`, GraphQL `gql`, and parameterized SQL `sql` rely on tagged templates separating static template strings from interpolated values.",
  ],
  takeaways: [
    "Destructuring defaults only trigger on `undefined` (not `null`).",
    "Tagged templates pass `(strings, ...values)` where `strings.raw` preserves backslashes.",
    "Modern JS regexes support lookbehind, named captures, `/d` indices, and `/v` set notation.",
  ],
  next: {
    id: "m40-destructuring",
    title: "Advanced destructuring and spread",
    why: "Start with nested, computed-key, and parameter destructuring plus less-common operators.",
  },
});
