// JavaScript course, Module 11 interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m11-interview",
  module: 11,
  title: "Module 11 interview questions",
  about: "strings, numbers, Math, BigInt and Intl.NumberFormat",
  basic: [
    a("Why does `\"abc\"[0] = \"X\"` not change the string?", "basic", [
      "Strings in JavaScript are immutable primitives. Modifying characters requires creating a new string (e.g. `\"X\" + str.slice(1)`).",
    ]),
    a("What is the difference between `replace` and `replaceAll`?", "basic", [
      "When passed a plain string search argument, `replace` replaces only the first match, while `replaceAll` (ES2021) replaces every occurrence.",
    ]),
    a("What type does `(3.14159).toFixed(2)` return?", "basic", [
      "A `string` (`\"3.14\"`), not a `number`. Wrap in `Number(...)` or use `Math.round(n * 100) / 100` if you need a numeric result.",
    ]),
    a("How do you generate a random integer between `min` and `max` inclusive?", "basic", [
      "`Math.floor(Math.random() * (max - min + 1)) + min`.",
    ]),
  ],
  intermediate: [
    a("How do `Number.isNaN` and `Number.isFinite` differ from global `isNaN` and `isFinite`?", "intermediate", [
      "Global `isNaN(\"hello\")` and `isFinite(\"42\")` coerce strings to numbers first. `Number.isNaN` and `Number.isFinite` do NO coercion and return `false` for all non-numbers.",
    ], code('console.log(isFinite("42"), Number.isFinite("42"));', "true false")),
    a("What is the difference between `Math.floor` and `Math.trunc`?", "intermediate", [
      "`Math.floor` rounds down toward negative infinity (`Math.floor(-3.2) === -4`). `Math.trunc` strips the fractional part toward zero (`Math.trunc(-3.2) === -3`).",
    ]),
    a("What does `str.match(re)` return when no match is found, and how does `matchAll` improve on it?", "intermediate", [
      "`match` returns `null` (which crashes `.length` if unchecked). `matchAll` (with `/g`) always returns an iterator (empty if no match) and includes capture groups for every match.",
    ]),
    a("Why does `\"\".split(\" \")` return `[\"\"]` instead of `[]`?", "intermediate", [
      "Splitting an empty string by a non-empty separator produces a 1-element array containing `\"\"`. Trim and check `str === \"\"` before splitting when counting words.",
    ]),
    a("How do you convert between decimal and hexadecimal in JavaScript?", "intermediate", [
      "`num.toString(16)` converts a number to a hex string, and `parseInt(hexStr, 16)` parses a hex string back to a number.",
    ]),
  ],
  advanced: [
    a("Why can `\"🚀\".length` be `2` in JavaScript?", "advanced", [
      "JavaScript strings are UTF-16 encoded, so characters outside the Basic Multilingual Plane (like `\"🚀\"`) use a surrogate pair of two 16-bit code units (`.length === 2`). Iterating with `for...of` or `[...str].length` counts full Unicode code points (`1`).",
    ]),
    a("How do tagged template literals work?", "advanced", [
      "Calling `` tag`a ${x} b ${y}` `` invokes `tag([\"a \", \" b \", \"\"], x, y)`, passing the array of static string parts (with `.raw` strings attached) followed by the evaluated expressions.",
    ]),
    a("What does `BigInt` division (`7n / 2n`) do compared to `number` division (`7 / 2`)?", "advanced", [
      "`BigInt` division truncates toward zero (`3n`), whereas `number` division returns a floating-point result (`3.5`).",
    ]),
    a("Why is `Intl.NumberFormat` preferred over `.toFixed(2)` for user-facing prices?", "advanced", [
      "`Intl.NumberFormat` handles currency symbols, locale-specific decimal/thousands separators, and rounding rules accurately across languages and currencies.",
    ]),
  ],
  takeaways: [
    "Know UTF-16 `.length` vs code points, `Number.*` vs global coercion, `Math.floor` vs `trunc`, and `matchAll`.",
  ],
  next: { id: "m12-overview", connection: "Continue to Module 12 to master JavaScript error types, try/catch/finally, and custom Error classes." },
});
