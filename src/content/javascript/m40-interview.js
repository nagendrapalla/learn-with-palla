import { interview, a } from "./_kit.js";

export default interview({
  id: "m40-interview",
  module: 40,
  title: "Module 40 interview questions",
  about: "advanced destructuring, regex flags, tagged templates and spec notation",
  basic: [
    a(
      "What arguments does a tagged template function receive?",
      "basic",
      "It receives `(strings, ...values)` where `strings` is a frozen array of static literal pieces (with `strings.raw` holding unescaped raw text) and `values` are the evaluated `${...}` expressions (`strings.length === values.length + 1`)."
    ),
    a(
      "When do destructuring default values trigger?",
      "basic",
      "Only when the extracted value is strictly `undefined`—not `null`, `0`, `false`, or `''`."
    ),
  ],
  intermediate: [
    a(
      "How do `===`, `Object.is`, and `Array.prototype.includes` differ on `NaN` and `-0`?",
      "intermediate",
      "`===` (IsStrictlyEqual) says `NaN !== NaN` and `+0 === -0`. `Array.includes` / `Set` / `Map` (SameValueZero) say `NaN` equals `NaN` and `+0 === -0`. `Object.is` (SameValue) says `NaN` equals `NaN` and `+0 !== -0`."
    ),
    a(
      "What are `/d`, `/s`, and `/v` flags on a JavaScript RegExp?",
      "intermediate",
      "`/s` (dotAll) lets `.` match newlines; `/d` (hasIndices) attaches `.indices` start/end positions for matches and named groups; `/v` (ES2024 unicodeSets) adds Unicode character-class set subtraction/intersection (`--`, `&&`)."
    ),
  ],
  advanced: [
    a(
      "Why do UI libraries like lit-html use tagged templates for performance as well as XSS safety?",
      "advanced",
      "The `strings` array passed to a tag function is identical (same object reference) on every call at that template literal call site, allowing the tag function to cache parsed DOM/AST fragments in a `WeakMap` keyed by `strings`."
    ),
  ],
  takeaways: [
    "Know `(strings, ...values)` and `strings.raw`.",
    "Contrast `===`, `SameValueZero`, and `SameValue` cleanly.",
    "Know `/s`, `/d`, `/v`, lookbehind, and `matchAll()`.",
  ],
  next: {
    id: "m41-overview",
    title: "Module 41: Metaprogramming — Proxy, Reflect and Symbols",
    why: "Next, intercept object operations with Proxy, Reflect, and well-known Symbols.",
  },
});
