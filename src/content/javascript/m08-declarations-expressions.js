// JavaScript course, Module 8, Lesson 27: Function declarations, expressions and hoisting.
import { lesson, p, ul, t, warn, pack, code, ex } from "./_kit.js";

export default lesson({
  id: "m08-declarations-expressions",
  n: 27,
  module: 8,
  packTitle: "Module 8: Functions Fundamentals",
  title: "Function declarations, expressions and hoisting",
  subtitle: "How declarations vs expressions hoist, named function expressions and IIFE",
  intro:
    "JavaScript lets you define functions in two classic ways—declarations and expressions—and they behave differently before the line where they appear.",
  objectives: [
    "Explain why a function declaration can be called before its line in the file",
    "Explain why a `const fn = function() {}` expression cannot be called before initialization",
    "Recognize named function expressions and Immediately Invoked Function Expressions (IIFEs)",
  ],
  introExtra: [
    pack("m08", "Module 8 practice pack", "Starter functions and Node tests for Module 8."),
  ],
  parts: [
    {
      id: "decl-vs-expr",
      short: "Declarations vs expressions",
      title: "Declarations hoist; const expressions do not",
      minutes: 3,
      blocks: [
        p("A **function declaration** (`function greet() {}`) is hoisted completely—both its name and its body are available anywhere in its enclosing scope. A **function expression** assigned to `const` (`const greet = function () {}`) stays in the Temporal Dead Zone until its `const` line runs."),
        code('console.log(square(4));\nfunction square(n) {\n  return n * n;\n}\n\nconst cube = function (n) {\n  return n * n * n;\n};\nconsole.log(cube(3));', "16\n27", { filename: "decl-vs-expr.mjs" }),
        warn("Implicit return value", "Every function without a `return` statement (or with bare `return;`) returns `undefined`."),
      ],
    },
    {
      id: "iife",
      short: "Named & IIFE",
      title: "Named function expressions and IIFEs",
      minutes: 2,
      blocks: [
        p("Giving a function expression an internal name (`const f = function fact(n) { ... }`) lets it appear clearly in stack traces and call itself recursively without relying on the outer `f` binding. Wrapping a function expression in parentheses and calling it immediately is an **IIFE** (`(() => { ... })()`), useful for one-off initialization."),
        code('const result = (function (x) {\n  return x * 10;\n})(5);\nconsole.log(result);', "50", { filename: "iife.mjs" }),
      ],
    },
  ],
  mistakes: [
    t("Calling a `const fn = function() {}` before its declaration", "Throws `ReferenceError: Cannot access 'fn' before initialization`."),
    t("Forgetting `return` in a function body", "Without `return`, the function silently returns `undefined`."),
  ],
  exercises: [
    ex(
      "predict-hoist-decl", "predict", "Calling a hoisted declaration",
      "Decide what this script prints before running it.",
      'console.log(greet("Asha"));\nfunction greet(name) {\n  return `Hello, ${name}`;\n}',
      "Hello, Asha",
      ["Function declarations are hoisted with their body."],
      'console.log(greet("Asha"));\nfunction greet(name) {\n  return `Hello, ${name}`;\n}',
      "Because `greet` is a function declaration, calling it above its definition works.",
    ),
    ex(
      "predict-no-return", "predict", "Missing return statement",
      "What does `add(2, 3)` return without `return`?",
      'function add(a, b) {\n  a + b;\n}\nconsole.log(add(2, 3));',
      "undefined",
      ["Evaluating `a + b;` without `return` discards the sum and returns `undefined`."],
      'function add(a, b) {\n  a + b;\n}\nconsole.log(add(2, 3));',
      "Functions without `return` always return `undefined`.",
    ),
    ex(
      "fix-tdz-call", "fix", "Fix calling a function expression too early",
      "Calling `triple(4)` before `const triple = ...` throws `ReferenceError`. Move the call after `const triple` (or convert `triple` to a function declaration) so it prints `12`.",
      'console.log(triple(4));\nconst triple = function (n) {\n  return n * 3;\n};',
      "12",
      ["Move `console.log(triple(4));` below the `const triple = ...` statement."],
      'const triple = function (n) {\n  return n * 3;\n};\nconsole.log(triple(4));',
      "A `const` function expression is only usable after its initialization line executes.",
      { verify: false, reason: "Starter code throws ReferenceError on purpose." },
    ),
    ex(
      "complete-iife", "complete", "Complete the IIFE",
      "Replace `___` so the IIFE runs immediately with `7` and prints `49`.",
      'const sq = ((n) => n * n)(___);\nconsole.log(sq);',
      "49",
      ["Pass `7` as the argument."],
      'const sq = ((n) => n * n)(7);\nconsole.log(sq);',
      "Passing `(7)` invokes the parenthesized arrow function immediately.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-is-even", "build", "Build isEven",
      "Write `isEven(n)` returning `true` if `n % 2 === 0` and `false` otherwise.",
      'function isEven(n) {\n  return false;\n}\n\nconsole.log(isEven(4), isEven(7));',
      "true false",
      ["Return `n % 2 === 0`."],
      'function isEven(n) {\n  return n % 2 === 0;\n}\n\nconsole.log(isEven(4), isEven(7));',
      "Returning the boolean comparison directly is cleaner than `if (...) return true; else return false;`.",
      {
        starter: 'export function isEven(n) {\n  return false;\n}',
        packCode: 'export function isEven(n) {\n  return n % 2 === 0;\n}',
        tests: 'assert.equal(ex.isEven(4), true);\nassert.equal(ex.isEven(7), false);\nassert.equal(ex.isEven(0), true);',
      },
    ),
    ex(
      "challenge-named-fact", "challenge", "Named function expression",
      "Write `factorial(n)` (for `n >= 0`) returning `1` for `0` or `1`, and `n * factorial(n - 1)` otherwise.",
      'const factorial = function fact(n) {\n  return 1;\n};\n\nconsole.log(factorial(5), factorial(0));',
      "120 1",
      ["If `n <= 1` return `1`; otherwise return `n * fact(n - 1)`."],
      'const factorial = function fact(n) {\n  if (n <= 1) return 1;\n  return n * fact(n - 1);\n};\n\nconsole.log(factorial(5), factorial(0));',
      "The internal name `fact` lets the function recurse reliably even if `factorial` were reassigned.",
      {
        starter: 'export const factorial = function fact(n) {\n  return 1;\n};',
        packCode: 'export const factorial = function fact(n) {\n  if (n <= 1) return 1;\n  return n * fact(n - 1);\n};',
        tests: 'assert.equal(ex.factorial(5), 120);\nassert.equal(ex.factorial(0), 1);\nassert.equal(ex.factorial(1), 1);',
      },
    ),
  ],
  takeaways: [
    "Function declarations hoist with their body; `const`/`let` function expressions do not.",
    "Functions without an explicit `return` return `undefined`.",
  ],
  next: { id: "m08-arrow-and-parameters", connection: "Next, master arrow functions, default parameters, and rest parameters (...args)." },
  references: [
    { title: "MDN: Functions", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions", note: "Declarations, expressions and hoisting." },
  ],
});
