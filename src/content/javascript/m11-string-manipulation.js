// JavaScript course, Module 11, Lesson 42: String manipulation and template literals.
import { lesson, p, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m11-string-manipulation",
  n: 42,
  module: 11,
  title: "String manipulation and template literals",
  subtitle: "slice, split, trim, padStart, repeat, replace, replaceAll and tagged templates",
  intro:
    "Because strings are immutable, every manipulation method returns a new string. ES2021 `replaceAll` finally replaces all string occurrences without needing regex escaping, while `padStart` and tagged templates handle formatting cleanly.",
  objectives: [
    "Extract and split strings with `slice`, `split`, `trim`, `trimStart`, and `trimEnd`",
    "Pad strings with `padStart`/`padEnd` and replace all occurrences with `replaceAll`",
    "Use `String.raw` and understand how tagged template functions receive `(strings, ...values)`",
  ],
  parts: [
    {
      id: "manipulate",
      short: "slice, pad, replaceAll",
      title: "Slicing, padding and replacing",
      minutes: 3,
      blocks: [
        p("Prefer `slice` over `substring` (because `slice` supports negative indices cleanly). Use `padStart(len, char)` to align numbers or timestamps, and `replaceAll(search, replacement)` (ES2021) instead of `replace` when you want all occurrences replaced:"),
        code('console.log("7".padStart(3, "0"));\nconsole.log("a-b-c".replace("-", ":"));\nconsole.log("a-b-c".replaceAll("-", ":"));\nconsole.log("  hi  ".trimStart().length);', "007\na:b-c\na:b:c\n4", { since: "2021", filename: "string-manip.mjs" }),
      ],
    },
    {
      id: "tagged-templates",
      short: "Tagged templates",
      title: "Tagged template literals and String.raw",
      minutes: 2,
      blocks: [
        p("Putting a function name before a template literal—like `` tag`Hello ${name}!` ``—calls `tag(strings, ...values)` with the static string segments and interpolated values separately. Built-in `String.raw` keeps backslashes literal:"),
        code('function upperValues(strings, ...values) {\n  return strings.reduce((acc, s, i) => acc + s + (values[i] !== undefined ? String(values[i]).toUpperCase() : ""), "");\n}\nconsole.log(upperValues`Hello ${"asha"}!`);\nconsole.log(String.raw`C:\\new\\file`);', "Hello ASHA!\nC:\\new\\file", { filename: "tagged-templates.mjs" }),
      ],
    },
  ],
  mistakes: [
    { title: "Expecting `\"a-b-c\".replace(\"-\", \":\")` to replace all hyphens", text: "`replace` with a string argument only replaces the **first** match; use `replaceAll`." },
  ],
  exercises: [
    ex(
      "predict-replace-vs-all", "predict", "replace() vs replaceAll()",
      "Decide what this script prints before running it.",
      'const s = "1+2+3";\nconsole.log(s.replace("+", "-"));\nconsole.log(s.replaceAll("+", "-"));',
      "1-2+3\n1-2-3",
      ["`replace` with a string only changes the first `+`."],
      'const s = "1+2+3";\nconsole.log(s.replace("+", "-"));\nconsole.log(s.replaceAll("+", "-"));',
      "`replaceAll` replaces every occurrence without needing a `/\\+/g` regex.",
    ),
    ex(
      "predict-padstart", "predict", "Padding already-long strings",
      "What does `\"1234\".padStart(3, \"0\")` print?",
      'console.log("1234".padStart(3, "0"), "4".padStart(3, "0"));',
      "1234 004",
      ["`padStart` never truncates strings that are already longer than the target length."],
      'console.log("1234".padStart(3, "0"), "4".padStart(3, "0"));',
      "If the string's length is already `>= targetLength`, `padStart` returns it unchanged.",
    ),
    ex(
      "fix-replace-all", "fix", "Replace every space",
      "`slugify(\"a b c\")` prints `\"a-b c\"` because `.replace(\" \", \"-\")` only replaced the first space. Switch to `.replaceAll`.",
      'function slugify(s) {\n  return s.trim().toLowerCase().replace(" ", "-");\n}\nconsole.log(slugify("a b c"));',
      "a-b-c",
      ["Replace `.replace(\" \", \"-\")` with `.replaceAll(\" \", \"-\")`."],
      'function slugify(s) {\n  return s.trim().toLowerCase().replaceAll(" ", "-");\n}\nconsole.log(slugify("a b c"));',
      "`replaceAll` replaces all matching substrings.",
    ),
    ex(
      "complete-string-raw", "complete", "Preserve backslashes with String.raw",
      "Replace `___` so the Windows path keeps literal backslashes without double-escaping.",
      'const winPath = ___.raw`C:\\Users\\asha`;\nconsole.log(winPath);',
      "C:\\Users\\asha",
      ["Use `String`."],
      'const winPath = String.raw`C:\\Users\\asha`;\nconsole.log(winPath);',
      "`String.raw` prevents `\\U` and `\\a` from being interpreted as escape sequences.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-format-time", "build", "Pad hours and minutes",
      "Write `formatHHMM(hours, mins)` returning `\"09:05\"` using `String(n).padStart(2, \"0\")`.",
      'function formatHHMM(hours, mins) {\n  return "";\n}\n\nconsole.log(formatHHMM(9, 5), formatHHMM(14, 30));',
      "09:05 14:30",
      ["Convert each number with `String(...)` and call `.padStart(2, \"0\")`."],
      'function formatHHMM(hours, mins) {\n  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;\n}\n\nconsole.log(formatHHMM(9, 5), formatHHMM(14, 30));',
      "`padStart(2, \"0\")` ensures single-digit hours and minutes always display two digits.",
      {
        starter: 'export function formatHHMM(hours, mins) {\n  return "";\n}',
        packCode: 'export function formatHHMM(hours, mins) {\n  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;\n}',
        tests: 'assert.equal(ex.formatHHMM(9, 5), "09:05");\nassert.equal(ex.formatHHMM(14, 30), "14:30");',
      },
    ),
    ex(
      "challenge-mask-card", "challenge", "Mask all but last 4 characters",
      "Write `maskSecret(str)` that masks all characters except the last 4 with `\"*\"` (e.g. `\"12345678\"` -> `\"****5678\"`; if length <= 4, return `str` unchanged).",
      'function maskSecret(str) {\n  return "";\n}\n\nconsole.log(maskSecret("12345678"), maskSecret("123"));',
      "****5678 123",
      ["Use `str.slice(-4).padStart(str.length, \"*\")` (if `str.length <= 4` return `str`)."],
      'function maskSecret(str) {\n  if (str.length <= 4) return str;\n  return str.slice(-4).padStart(str.length, "*");\n}\n\nconsole.log(maskSecret("12345678"), maskSecret("123"));',
      "Combining `slice(-4)` and `padStart(str.length, \"*\")` masks any secret in two lines.",
      {
        starter: 'export function maskSecret(str) {\n  return "";\n}',
        packCode: 'export function maskSecret(str) {\n  if (str.length <= 4) return str;\n  return str.slice(-4).padStart(str.length, "*");\n}',
        tests: 'assert.equal(ex.maskSecret("12345678"), "****5678");\nassert.equal(ex.maskSecret("1234"), "1234");\nassert.equal(ex.maskSecret("12"), "12");',
      },
    ),
  ],
  takeaways: [
    "Use `replaceAll` (not `replace`) when replacing all occurrences of a plain string.",
    "`padStart` / `padEnd` align fixed-width text without truncating longer strings.",
  ],
  next: { id: "m11-numbers", connection: "Next, review Number representation, toFixed, Number.isFinite, isInteger, and radix conversion." },
  references: [
    { title: "MDN: String.prototype.replaceAll()", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/replaceAll", note: "ES2021 string replacement." },
  ],
});
