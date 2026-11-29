// JavaScript course, Module 11 review.
import { review, q, qs } from "./_kit.js";

export default review({
  id: "m11-review",
  module: 11,
  title: "Module 11 review: text analyzer",
  intro:
    "Review string searching and manipulation, `matchAll`, `replaceAll`, `padStart`, `Number` predicates, `toFixed`, `Math` rounding, `BigInt`, and `Intl.NumberFormat`.",
  objectives: [
    "Search and transform strings cleanly without `null` crashes",
    "Use strict `Number.*` predicates instead of coercing globals",
    "Round, generate random integers, and format currencies with `Intl.NumberFormat`",
  ],
  ids: [
    "m11-string-basics",
    "m11-string-manipulation",
    "m11-numbers",
    "m11-math-and-bigint",
  ],
  notes: [
    "at(-1), includes, startsWith, endsWith, match and matchAll.",
    "slice, split, trim, padStart, replaceAll and tagged templates.",
    "Number.isNaN, isFinite, isInteger, isSafeInteger, toFixed and toString(radix).",
    "Math.floor/trunc/ceil/random, BigInt division and Intl.NumberFormat.",
  ],
  project: {
    short: "TextAnalyzer summary",
    block: {
      title: "TextAnalyzer Summary",
      goal: "Write `analyzeText(text)` returning `{ chars, words, digits, longestWord }` using `trim`, `split(/\\s+/)`, `matchAll(/\\d/g)`, and `reduce`.",
      requirements: [
        "Handle blank/empty strings (`words: 0, longestWord: \"\"`)",
        "Count digits with `[...text.matchAll(/\\d/g)].length`",
      ],
      steps: [
        "Trim `text`; split into words when non-empty.",
        "Return `{ chars: text.length, words: list.length, digits, longestWord }`.",
      ],
      starter: 'function analyzeText(text) {\n  return { chars: 0, words: 0, digits: 0, longestWord: "" };\n}\nconsole.log(JSON.stringify(analyzeText("JS 2025 rocks")));',
      stretch: [
        "Strip punctuation before finding `longestWord`.",
      ],
      solution: {
        code: 'function analyzeText(text) {\n  const trimmed = text.trim();\n  const list = trimmed === "" ? [] : trimmed.split(/\\s+/);\n  const digits = [...text.matchAll(/\\d/g)].length;\n  const longestWord = list.reduce((best, w) => (w.length > best.length ? w : best), "");\n  return { chars: text.length, words: list.length, digits, longestWord };\n}\nconsole.log(JSON.stringify(analyzeText("JS 2025 rocks")));',
        output: '{"chars":13,"words":3,"digits":4,"longestWord":"rocks"}',
        explanation: "Using `matchAll` avoids `null` checks and `trimmed === \"\"` avoids `\"\".split(/\\s+/)` returning `[\"\"]`.",
      },
    },
  },
  real: {
    lead: "Injecting `rng = Math.random` and reusing `Intl.NumberFormat` instances are two hallmark habits of production JS libraries.",
    helps: [
      "`Intl.NumberFormat` eliminates hand-rolled currency comma regexes that break in European or Indian locales.",
      "Passing `rng = Math.random` lets tests verify random dice/sampling logic deterministically.",
    ],
    title: "Why `\"\".split(\" \")` returns `[\"\"]` (length 1)",
    text: "Calling `input.trim().split(/\\s+/)` on an empty string returns `[\"\"]`—an array of length `1`, not `0`! Checking `if (trimmed === \"\") return []` before `.split()` prevents off-by-one word-count bugs.",
    takeaway: "Guard empty strings before `.split()`, reuse `Intl.NumberFormat`, and prefer `Number.*` checks.",
    tryIt: [
      "Test `\"\".split(\" \").length` in Node REPL to see why the empty-string guard matters.",
    ],
  },
  quiz: [
    q("basic", "What does `\"a-b-c\".replace(\"-\", \":\")` return?", ["\"a:b:c\"", "\"a:b-c\"", "\"a-b:c\"", "Throws TypeError"], 1, "`replace` with a string argument replaces only the first match; use `replaceAll` for all matches."),
    q("basic", "What type does `(12.5).toFixed(2)` return?", ["number", "string", "bigint", "boolean"], 1, "`toFixed()` always returns a string (`\"12.50\"`)."),
    q("basic", "What does `\"abc\".match(/\\d/g)` return when there are no matches?", ["[]", "undefined", "null", "0"], 2, "`String.prototype.match` returns `null` when there is no match."),
    q("basic", "Which method reads the last character of a string cleanly?", ["str[-1]", "str.at(-1)", "str.last()", "str.charAt(-1)"], 1, "`str.at(-1)` supports negative indexing; `str[-1]` is `undefined`."),
    q("basic", "What does `\"7\".padStart(3, \"0\")` return?", ["\"700\"", "\"007\"", "\"07\"", "\"7\""], 1, "`padStart` prepends `\"0\"` until length 3."),
    q("intermediate", "How do `Number.isFinite(\"42\")` and global `isFinite(\"42\")` differ?", ["Both return true", "`Number.isFinite(\"42\")` returns `false`; global `isFinite(\"42\")` returns `true`", "Both return false", "Number.isFinite throws"], 1, "`Number.isFinite` does not coerce non-numbers."),
    q("intermediate", "What does `Math.floor(-3.2)` vs `Math.trunc(-3.2)` return?", ["-3 and -3", "-4 and -3", "-3 and -4", "-4 and -4"], 1, "`Math.floor` rounds toward $-\\infty$ (`-4`), whereas `Math.trunc` drops the fraction (`-3`)."),
    q("intermediate", "What does `\"\".split(\" \")` return?", ["[]", "[\"\"]", "null", "undefined"], 1, "Splitting an empty string by a non-empty separator returns `[\"\"]` (length 1)."),
    q("intermediate", "What range of values does `Math.random()` return?", ["[0, 1]", "[0, 1)", "(0, 1)", "[1, 100]"], 1, "`Math.random()` returns a floating-point number `>= 0` and `< 1`."),
    q("intermediate", "What does `7n / 2n` evaluate to?", ["3.5", "3.5n", "3n", "Throws TypeError"], 2, "`BigInt` division truncates toward zero (`3n`)."),
    q("advanced", "Why does `String.raw` exist?", ["To compress strings", "To return template strings without processing backslash escape sequences like `\\n`", "To escape HTML", "To convert to UTF-8 bytes"], 1, "`String.raw` preserves raw backslashes, ideal for Windows paths and regexes."),
    q("advanced", "What advantage does `str.matchAll(re)` have over `str.match(re)`?", ["It mutates str", "It returns an iterator of full match objects (with capture groups) and never returns `null`", "It works without the `g` flag", "It is faster for 1 char"], 1, "`matchAll` yields full match arrays including capture groups and never returns `null`."),
    qs("You write `const n = (255).toString(16);`.", "What is `n`?", ["\"255\"", "\"ff\"", "\"FF\"", "\"0xff\""], 1, "`toString(16)` outputs lowercase hexadecimal (`\"ff\"`)."),
    qs("You run `\"12345\".padStart(3, \"0\")`.", "What does it return?", ["\"123\"", "\"345\"", "\"12345\"", "\"000\""], 2, "`padStart` never truncates strings that are already `>= targetLength`."),
    q("advanced", "Why is `new Intl.NumberFormat(\"en-US\", { style: \"currency\", currency: \"USD\" })` stored in a module constant when formatting many rows?", ["Intl.NumberFormat can only be called once", "Reusing one formatter instance avoids reconstructing locale data on every row", "It mutates the numbers", "It is required by strict mode"], 1, "Constructing `Intl.NumberFormat` once and calling `.format(...)` repeatedly is much faster."),
  ],
  takeaways: [
    "Guard `\"\"` before `.split()`, check `match` for `null` (or use `matchAll`), and prefer `Number.*` predicates.",
  ],
  next: { id: "m11-interview", connection: "Practise explaining String, Number, and Math details out loud in the Module 11 interview Q&A." },
});
