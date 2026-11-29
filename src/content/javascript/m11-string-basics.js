// JavaScript course, Module 11, Lesson 41: String indexing, search and comparison.
import { lesson, p, note, pack, code, ex } from "./_kit.js";

export default lesson({
  id: "m11-string-basics",
  n: 41,
  module: 11,
  packTitle: "Module 11: Strings and Numbers",
  title: "String indexing, search and comparison",
  subtitle: "charAt, at(), includes, startsWith, endsWith, indexOf, search, match, matchAll",
  intro:
    "JavaScript strings are immutable sequences of UTF-16 code units. Knowing how `at(-1)`, `includes`, `startsWith`, `endsWith`, and `matchAll` work makes text inspection concise and bug-free.",
  objectives: [
    "Read characters from either end with `str.at(-1)` and understand `str.length` in UTF-16",
    "Check substrings with `includes`, `startsWith`, `endsWith`, and `indexOf`",
    "Extract regex matches cleanly with `match` and `matchAll`",
  ],
  introExtra: [
    pack("m11", "Module 11 practice pack", "Starter functions and Node tests for Module 11."),
  ],
  parts: [
    {
      id: "index-search",
      short: "Indexing & search",
      title: "Indexing, startsWith, endsWith and includes",
      minutes: 3,
      blocks: [
        p("Prefer `includes`, `startsWith`, and `endsWith` over `indexOf(...) !== -1` whenever you only need a boolean. Use `str.at(-1)` (ES2022) to read from the end:"),
        code('const file = "report-2026.csv";\nconsole.log(file.startsWith("report"), file.endsWith(".csv"), file.includes("2026"));\nconsole.log(file.at(0), file.at(-1));', "true true true\nr v", { since: "2022", filename: "string-search.mjs" }),
      ],
    },
    {
      id: "match-matchall",
      short: "match & matchAll",
      title: "Regex matching with match and matchAll",
      minutes: 2,
      blocks: [
        p("`str.match(/\\d+/g)` returns an array of matches or `null` when nothing matches. ES2020 `str.matchAll(/\\d+/g)` returns an iterator of full match objects (including capture groups and indices) and never returns `null`:"),
        code('const text = "Order #12 and #45";\nconst nums = [...text.matchAll(/#(\\d+)/g)].map((m) => m[1]);\nconsole.log(nums.join(","));', "12,45", { since: "2020", filename: "match-all.mjs" }),
        note("Strings are immutable", "`str[0] = \"X\"` fails silently in sloppy mode and throws `TypeError` in strict mode—always build a new string."),
      ],
    },
  ],
  mistakes: [
    { title: "Using `str.match(re).length` without checking for `null`", text: "`match` returns `null` when nothing matches, so `.length` throws `TypeError`. Use `(str.match(re) ?? []).length` or `[...str.matchAll(re)]`." },
  ],
  exercises: [
    ex(
      "predict-match-null", "predict", "match() returns null on no match",
      "Decide what this script prints before running it.",
      'const m = "hello".match(/\\d+/g);\nconsole.log(m, (m ?? []).length);',
      "null 0",
      ["`\"hello\"` has no digits, so `.match` returns `null`."],
      'const m = "hello".match(/\\d+/g);\nconsole.log(m, (m ?? []).length);',
      "Using `?? []` safely turns `null` into an empty array before reading `.length`.",
    ),
    ex(
      "predict-startswith-pos", "predict", "startsWith with start position",
      "What does `\"abcdef\".startsWith(\"cd\", 2)` print?",
      'console.log("abcdef".startsWith("cd", 2), "abcdef".endsWith("de", 5));',
      "true true",
      ["At index 2, `\"abcdef\"` starts with `\"cd\"`; taking the first 5 chars `\"abcde\"` ends with `\"de\"`."],
      'console.log("abcdef".startsWith("cd", 2), "abcdef".endsWith("de", 5));',
      "`startsWith(search, pos)` and `endsWith(search, endPos)` avoid creating intermediate substrings with `slice`.",
    ),
    ex(
      "fix-match-crash", "fix", "Prevent TypeError when match returns null",
      "`countDigits(\"abc\")` crashes with `TypeError` because `match` returns `null`. Use `?? []` so it returns `0`.",
      'function countDigits(s) {\n  return s.match(/\\d/g).length;\n}\nconsole.log(countDigits("abc"), countDigits("a1b2"));',
      "0 2",
      ["Write `(s.match(/\\d/g) ?? []).length`."],
      'function countDigits(s) {\n  return (s.match(/\\d/g) ?? []).length;\n}\nconsole.log(countDigits("abc"), countDigits("a1b2"));',
      "Coalescing `null` to `[]` makes `.length` safe.",
      { verify: false, reason: "Starter code throws TypeError on purpose." },
    ),
    ex(
      "complete-at-char", "complete", "Read the last character",
      "Replace `___` using `.at(-1)` so `lastChar(\"JavaScript\")` returns `\"t\"`.",
      'function lastChar(s) {\n  return s.___;\n}\nconsole.log(lastChar("JavaScript"));',
      "t",
      ["Use `at(-1)`."],
      'function lastChar(s) {\n  return s.at(-1);\n}\nconsole.log(lastChar("JavaScript"));',
      "`str.at(-1)` returns the last character or `undefined` if empty.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-has-extension", "build", "Case-insensitive file extension check",
      "Write `hasExtension(filename, ext)` returning `true` if `filename.toLowerCase().endsWith(ext.toLowerCase())`.",
      'function hasExtension(filename, ext) {\n  return false;\n}\n\nconsole.log(hasExtension("Photo.JPG", ".jpg"), hasExtension("doc.txt", ".jpg"));',
      "true false",
      ["Compare `filename.toLowerCase().endsWith(ext.toLowerCase())`."],
      'function hasExtension(filename, ext) {\n  return filename.toLowerCase().endsWith(ext.toLowerCase());\n}\n\nconsole.log(hasExtension("Photo.JPG", ".jpg"), hasExtension("doc.txt", ".jpg"));',
      "Normalizing both strings to lowercase handles `.JPG` and `.jpg` uniformly.",
      {
        starter: 'export function hasExtension(filename, ext) {\n  return false;\n}',
        packCode: 'export function hasExtension(filename, ext) {\n  return filename.toLowerCase().endsWith(ext.toLowerCase());\n}',
        tests: 'assert.equal(ex.hasExtension("Photo.JPG", ".jpg"), true);\nassert.equal(ex.hasExtension("doc.txt", ".jpg"), false);',
      },
    ),
    ex(
      "challenge-extract-tags", "challenge", "Extract hashtags with matchAll",
      "Write `extractHashtags(text)` using `matchAll(/#([a-zA-Z0-9_]+)/g)` to return an array of tag names (without `#`).",
      'function extractHashtags(text) {\n  return [];\n}\n\nconsole.log(extractHashtags("Learning #JavaScript and #ES2025!").join(","));',
      "JavaScript,ES2025",
      ["Return `[...text.matchAll(/#([a-zA-Z0-9_]+)/g)].map((m) => m[1])`."],
      'function extractHashtags(text) {\n  return [...text.matchAll(/#([a-zA-Z0-9_]+)/g)].map((m) => m[1]);\n}\n\nconsole.log(extractHashtags("Learning #JavaScript and #ES2025!").join(","));',
      "`matchAll` captures group `m[1]` for every match cleanly without mutating regex `lastIndex`.",
      {
        starter: 'export function extractHashtags(text) {\n  return [];\n}',
        packCode: 'export function extractHashtags(text) {\n  return [...text.matchAll(/#([a-zA-Z0-9_]+)/g)].map((m) => m[1]);\n}',
        tests: 'assert.deepEqual(ex.extractHashtags("Learning #JavaScript and #ES2025!"), ["JavaScript", "ES2025"]);\nassert.deepEqual(ex.extractHashtags("none"), []);',
      },
    ),
  ],
  takeaways: [
    "Use `includes`, `startsWith`, `endsWith`, and `at(-1)` for readable string checks.",
    "Use `matchAll` (or `match(...) ?? []`) to avoid `null` crashes.",
  ],
  next: { id: "m11-string-manipulation", connection: "Next, master slice, split, trim, padStart, replaceAll, and tagged templates." },
  references: [
    { title: "MDN: String.prototype.matchAll()", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/matchAll", note: "Iterating all regex matches with capture groups." },
  ],
});
