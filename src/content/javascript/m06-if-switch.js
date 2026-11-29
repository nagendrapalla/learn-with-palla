// JavaScript course, Module 6, Lesson 21: if, else if, else and switch.
import { lesson, p, ul, t, note, warn, pack, code, ex } from "./_kit.js";

export default lesson({
  id: "m06-if-switch",
  n: 21,
  module: 6,
  packTitle: "Module 6: Conditional Statements",
  title: "if, else if, else and switch",
  subtitle: "Conditional branching, switch with strict equality and fall-through traps",
  intro:
    "`if / else if / else` handles arbitrary boolean conditions, while `switch` dispatches on a single value using strict equality (`===`). Knowing `switch` fall-through and case block scoping prevents classic bugs.",
  objectives: [
    "Order `else if` branches from most specific to most general",
    "Use `switch` with `break` or `return`, and group intentional fall-through cases",
    "Use `{ ... }` blocks inside `switch` cases when declaring `const` or `let`",
  ],
  introExtra: [
    pack("m06", "Module 6 practice pack", "Starter functions and Node tests for Module 6."),
  ],
  parts: [
    {
      id: "if-else",
      short: "if / else if",
      title: "if, else if, else",
      minutes: 2,
      blocks: [
        p("JavaScript evaluates `if` conditions top to bottom and executes the **first** truthy branch. Always order overlapping numeric ranges from highest to lowest (or lowest to highest) so an earlier branch does not shadow a later one."),
        code('function classifyTemp(c) {\n  if (c >= 30) return "hot";\n  if (c >= 15) return "mild";\n  return "cold";\n}\nconsole.log(classifyTemp(32), classifyTemp(20), classifyTemp(5));', "hot mild cold", { filename: "if-else.mjs" }),
      ],
    },
    {
      id: "switch",
      short: "switch",
      title: "switch, strict equality and fall-through",
      minutes: 3,
      blocks: [
        p("`switch (expr)` compares `expr` against each `case` using **`===`** (no type coercion). Once a `case` matches, execution **falls through** into subsequent cases until it hits `break`, `return`, or the end of the `switch`."),
        code('function dayKind(day) {\n  switch (day) {\n    case "Sat":\n    case "Sun":\n      return "weekend";\n    default:\n      return "weekday";\n  }\n}\nconsole.log(dayKind("Sat"), dayKind("Mon"));', "weekend weekday", { filename: "switch-fallthrough.mjs" }),
        warn("Declaring let/const inside switch", "All `case` clauses share one `switch` block unless you wrap a case in `{ ... }`. Declaring `const msg = ...` in two `case` clauses without `{ ... }` throws `SyntaxError: Identifier 'msg' has already been declared`."),
      ],
    },
  ],
  mistakes: [
    t("Forgetting `break` in a `switch` that does not `return`", "Execution silently falls into the next `case` and runs its code too."),
    t("Expecting `switch (\"1\")` to match `case 1:`", "`switch` uses strict `===`, so `\"1\"` does not match `1`."),
  ],
  exercises: [
    ex(
      "predict-switch-fall", "predict", "Missing break fall-through",
      "Decide what this `switch` prints when `break` is omitted.",
      'let out = "";\nconst code = 2;\nswitch (code) {\n  case 1: out += "A";\n  case 2: out += "B";\n  case 3: out += "C"; break;\n  default: out += "D";\n}\nconsole.log(out);',
      "BC",
      ["`case 2` matches, appends `\"B\"`, has no `break`, so it falls through to `case 3`, appends `\"C\"`, and stops at `break`."],
      'let out = "";\nconst code = 2;\nswitch (code) {\n  case 1: out += "A";\n  case 2: out += "B";\n  case 3: out += "C"; break;\n  default: out += "D";\n}\nconsole.log(out);',
      "Without `break`, execution continues straight into `case 3`.",
    ),
    ex(
      "predict-switch-strict", "predict", "Strict equality in switch",
      "Does `switch (\"200\")` match `case 200:`?",
      'const status = "200";\nswitch (status) {\n  case 200: console.log("number"); break;\n  case "200": console.log("string"); break;\n  default: console.log("other");\n}',
      "string",
      ["`switch` compares with `===`, so `\"200\"` matches `case \"200\":`."],
      'const status = "200";\nswitch (status) {\n  case 200: console.log("number"); break;\n  case "200": console.log("string"); break;\n  default: console.log("other");\n}',
      "`switch` never performs loose `==` coercion.",
    ),
    ex(
      "fix-switch-break", "fix", "Add missing break statements",
      "`httpLabel(200)` prints `\"Bad Request\"` because `case 200` falls through into `case 400`. Add `break;` statements so it prints `\"OK\"`.",
      'function httpLabel(code) {\n  let label = "Unknown";\n  switch (code) {\n    case 200:\n      label = "OK";\n    case 400:\n      label = "Bad Request";\n  }\n  return label;\n}\nconsole.log(httpLabel(200));',
      "OK",
      ["Put `break;` after `label = \"OK\";` and after `label = \"Bad Request\";`."],
      'function httpLabel(code) {\n  let label = "Unknown";\n  switch (code) {\n    case 200:\n      label = "OK";\n      break;\n    case 400:\n      label = "Bad Request";\n      break;\n  }\n  return label;\n}\nconsole.log(httpLabel(200));',
      "Adding `break` stops fall-through after the matched `case`.",
    ),
    ex(
      "complete-range-order", "complete", "Order else-if branches",
      "Replace `___` so `95` gets `\"A\"`, `82` gets `\"B\"`, and `60` gets `\"C\"`.",
      'function grade(score) {\n  if (score >= 90) return "A";\n  if (score >= ___) return "B";\n  return "C";\n}\nconsole.log(grade(95), grade(82), grade(60));',
      "A B C",
      ["Put `80` in `score >= 80`."],
      'function grade(score) {\n  if (score >= 90) return "A";\n  if (score >= 80) return "B";\n  return "C";\n}\nconsole.log(grade(95), grade(82), grade(60));',
      "Checking `>= 90` first ensures `95` returns `\"A\"` before reaching `>= 80`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-quarter", "build", "Month to quarter",
      "Write `quarterOf(month)` (1..12) using `switch` fall-through (or `Math.ceil`) to return `\"Q1\"`, `\"Q2\"`, `\"Q3\"`, `\"Q4\"`, or `\"Invalid\"`.",
      'function quarterOf(month) {\n  return "Invalid";\n}\n\nconsole.log(quarterOf(2), quarterOf(7), quarterOf(13));',
      "Q1 Q3 Invalid",
      ["Group `case 1: case 2: case 3: return \"Q1\";`, etc., and `default: return \"Invalid\";`."],
      'function quarterOf(month) {\n  switch (month) {\n    case 1: case 2: case 3: return "Q1";\n    case 4: case 5: case 6: return "Q2";\n    case 7: case 8: case 9: return "Q3";\n    case 10: case 11: case 12: return "Q4";\n    default: return "Invalid";\n  }\n}\n\nconsole.log(quarterOf(2), quarterOf(7), quarterOf(13));',
      "Intentional empty-body `case` stacking is clean and self-documenting.",
      {
        starter: 'export function quarterOf(month) {\n  return "Invalid";\n}',
        packCode: 'export function quarterOf(month) {\n  switch (month) {\n    case 1: case 2: case 3: return "Q1";\n    case 4: case 5: case 6: return "Q2";\n    case 7: case 8: case 9: return "Q3";\n    case 10: case 11: case 12: return "Q4";\n    default: return "Invalid";\n  }\n}',
        tests: 'assert.equal(ex.quarterOf(1), "Q1");\nassert.equal(ex.quarterOf(5), "Q2");\nassert.equal(ex.quarterOf(9), "Q3");\nassert.equal(ex.quarterOf(12), "Q4");\nassert.equal(ex.quarterOf(0), "Invalid");',
      },
    ),
    ex(
      "challenge-fizzbuzz-one", "challenge", "Single-value FizzBuzz",
      "Write `fizzBuzzOne(n)` returning `\"FizzBuzz\"` if divisible by 15, `\"Fizz\"` if by 3, `\"Buzz\"` if by 5, or `String(n)` otherwise.",
      'function fizzBuzzOne(n) {\n  return "";\n}\n\nconsole.log(fizzBuzzOne(15), fizzBuzzOne(9), fizzBuzzOne(10), fizzBuzzOne(7));',
      "FizzBuzz Fizz Buzz 7",
      ["Check `n % 15 === 0` (most specific) before `n % 3 === 0` and `n % 5 === 0`."],
      'function fizzBuzzOne(n) {\n  if (n % 15 === 0) return "FizzBuzz";\n  if (n % 3 === 0) return "Fizz";\n  if (n % 5 === 0) return "Buzz";\n  return String(n);\n}\n\nconsole.log(fizzBuzzOne(15), fizzBuzzOne(9), fizzBuzzOne(10), fizzBuzzOne(7));',
      "Checking divisibility by 15 first prevents `15` from returning `\"Fizz\"`.",
      {
        starter: 'export function fizzBuzzOne(n) {\n  return "";\n}',
        packCode: 'export function fizzBuzzOne(n) {\n  if (n % 15 === 0) return "FizzBuzz";\n  if (n % 3 === 0) return "Fizz";\n  if (n % 5 === 0) return "Buzz";\n  return String(n);\n}',
        tests: 'assert.equal(ex.fizzBuzzOne(15), "FizzBuzz");\nassert.equal(ex.fizzBuzzOne(9), "Fizz");\nassert.equal(ex.fizzBuzzOne(10), "Buzz");\nassert.equal(ex.fizzBuzzOne(7), "7");',
      },
    ),
  ],
  takeaways: [
    "Order `else if` branches from most specific to most general.",
    "`switch` uses `===` and falls through unless stopped by `break` or `return`.",
  ],
  next: { id: "m06-ternary-and-short-circuit", connection: "Next, compare ternary expressions, short-circuiting, and nullish defaults." },
  references: [
    { title: "MDN: switch", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/switch", note: "Strict comparison, fall-through and lexical blocks." },
  ],
});
