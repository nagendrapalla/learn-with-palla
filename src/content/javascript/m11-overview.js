// JavaScript course, Module 11 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m11-overview",
  module: 11,
  title: "Module 11: Strings and Numbers",
  subtitle: "What you will learn, in what order, and how to practise",
  intro:
    "Module 11 covers JavaScript's built-in `String`, `Number`, `Math`, `BigInt`, and `Intl.NumberFormat` utilities—including searching, slicing, padding, tagged templates, safe integers, rounding, and locale formatting.",
  fits:
    "Every text parser, formatter, and numeric calculation relies on knowing these standard methods so you don't reinvent string splitting or formatting by hand.",
  objectives: [
    "Index and search strings with `at()`, `includes`, `startsWith`, `endsWith`, `indexOf`, and `matchAll`",
    "Transform strings immutably with `slice`, `split`, `trim`, `padStart`, `replaceAll`, and tagged templates",
    "Use `Number.isFinite`, `Number.isInteger`, `Number.isSafeInteger`, `toFixed`, and `toString(radix)`",
    "Apply `Math` utilities, `BigInt`, numeric separators (`1_000_000`), and `Intl.NumberFormat`",
  ],
  ids: [
    "m11-string-basics",
    "m11-string-manipulation",
    "m11-numbers",
    "m11-math-and-bigint",
    "m11-review",
    "m11-interview",
  ],
  notes: [
    "charAt, at(), includes, startsWith, endsWith, indexOf, search, match, matchAll.",
    "slice, split, trim, padStart/End, repeat, replace, replaceAll and tagged templates.",
    "MAX_SAFE_INTEGER, toFixed, Number.isNaN, isFinite, isInteger and parseInt radix.",
    "Math.floor/ceil/round/trunc/random, BigInt, numeric separators and Intl.NumberFormat.",
    "A recap, a TextAnalyzer mini project, a real-world case and a 15-question quiz.",
    "Interview questions on string methods, Number edge cases and Math utilities.",
  ],
  takeaways: [
    "Module 11 has four lessons, a review with a mini project and 15-question quiz, and an interview-questions page.",
    "Strings are immutable; `replace` only replaces the first match on a string—use `replaceAll` (ES2021) for all matches.",
  ],
  next: { id: "m11-string-basics", connection: "Start with Lesson 41 to master string indexing, searching, and matching." },
});
