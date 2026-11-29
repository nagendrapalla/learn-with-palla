// JavaScript course, Module 8, Lesson 28: Arrow functions and function parameters.
import { lesson, p, ul, t, warn, code, ex } from "./_kit.js";

export default lesson({
  id: "m08-arrow-and-parameters",
  n: 28,
  module: 8,
  title: "Arrow functions and function parameters",
  subtitle: "Arrow syntax, concise body, default params, rest params and arguments object",
  intro:
    "ES2015 arrow functions (`=>`), default parameters (`= value`), and rest parameters (`...args`) make JavaScript functions shorter and safer than the legacy `arguments` object.",
  objectives: [
    "Write arrow functions with concise expression bodies and parenthesized object returns `=> ({ ... })`",
    "Use default parameters (`b = 1`) and know they trigger only for `undefined`, not `null`",
    "Use rest parameters (`...nums`) instead of the legacy `arguments` object",
  ],
  parts: [
    {
      id: "arrow-syntax",
      short: "Arrow functions",
      title: "Arrow functions and the object-return trap",
      minutes: 3,
      blocks: [
        p("An arrow function `(a, b) => a + b` omits `function` and `return` for single-expression bodies. Watch out when returning an object literal directly: `x => { id: x }` parses `{ ... }` as a function **block**, not an object! Wrap the object in parentheses: `x => ({ id: x })`."),
        code('const double = (n) => n * 2;\nconst makeUser = (name) => ({ name, active: true });\nconsole.log(double(6), JSON.stringify(makeUser("Asha")));', '12 {"name":"Asha","active":true}', { filename: "arrows.mjs" }),
      ],
    },
    {
      id: "defaults-and-rest",
      short: "Defaults & rest",
      title: "Default parameters and rest (...args)",
      minutes: 3,
      blocks: [
        p("Default parameters activate **only** when an argument is omitted or `undefined` (`null` is NOT replaced by a default). Rest parameters (`...args`) collect all remaining arguments into a real `Array`—unlike the legacy `arguments` object, which is array-like and does not exist in arrow functions."),
        code('function greet(name = "Guest") {\n  return `Hi, ${name}`;\n}\nconst sumAll = (...nums) => nums.reduce((a, b) => a + b, 0);\nconsole.log(greet(), greet(undefined), greet(null));\nconsole.log(sumAll(1, 2, 3, 4));', "Hi, Guest Hi, Guest Hi, null\n10", { filename: "defaults-rest.mjs" }),
        warn("Arrow functions have no `arguments` or own `this`", "Never use `arguments` inside an arrow function; use `(...args)` instead."),
      ],
    },
  ],
  mistakes: [
    t("Writing `x => { key: x }` to return an object", "JavaScript parses `{ key: x }` as a labeled statement inside a block and returns `undefined`. Write `x => ({ key: x })`."),
    t("Putting a parameter after `...rest`", "A rest parameter must always be the last parameter (`SyntaxError` otherwise)."),
  ],
  exercises: [
    ex(
      "predict-default-null", "predict", "Default parameter with null vs undefined",
      "Decide what this script prints before running it.",
      'const tag = (label = "none") => `[${label}]`;\nconsole.log(tag(), tag(undefined), tag(null));',
      "[none] [none] [null]",
      ["Default parameters only trigger on `undefined`, not `null`."],
      'const tag = (label = "none") => `[${label}]`;\nconsole.log(tag(), tag(undefined), tag(null));',
      "`null` is passed straight through as `\"null\"`, while `undefined` triggers `\"none\"`.",
    ),
    ex(
      "predict-rest-args", "predict", "Rest parameter array",
      "What does `countExtra(first, ...rest)` print?",
      'const countExtra = (first, ...rest) => `${first}:${rest.length}`;\nconsole.log(countExtra("a", "b", "c"), countExtra("only"));',
      "a:2 only:0",
      ["When no extra arguments are passed, `...rest` is an empty array `[]`."],
      'const countExtra = (first, ...rest) => `${first}:${rest.length}`;\nconsole.log(countExtra("a", "b", "c"), countExtra("only"));',
      "`...rest` is always a real `Array`, empty `[]` if no extra arguments were supplied.",
    ),
    ex(
      "fix-arrow-object", "fix", "Fix concise arrow returning an object",
      "`makePair(1, 2)` returns `undefined` because `{ a, b }` is parsed as a block. Wrap the returned object in parentheses.",
      'const makePair = (a, b) => { a, b };\nconsole.log(JSON.stringify(makePair(1, 2)));',
      '{"a":1,"b":2}',
      ["Write `({ a, b })` around the object literal."],
      'const makePair = (a, b) => ({ a, b });\nconsole.log(JSON.stringify(makePair(1, 2)));',
      "Parentheses tell the parser `{ a, b }` is an object literal expression.",
      { verify: false, reason: "Starter code has a SyntaxError with comma inside labeled block." },
    ),
    ex(
      "complete-rest", "complete", "Collect all arguments with rest",
      "Replace `___` so `maxOf(...nums)` returns the largest number (or `-Infinity` if empty).",
      'const maxOf = (___nums) => Math.max(...nums);\nconsole.log(maxOf(4, 19, 2));',
      "19",
      ["Use `...` before `nums`."],
      'const maxOf = (...nums) => Math.max(...nums);\nconsole.log(maxOf(4, 19, 2));',
      "Rest `...nums` gathers arguments into an array, and spread `...nums` passes them to `Math.max`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-join-words", "build", "Variadic join helper",
      "Write `joinWith(sep, ...words)` returning `words.join(sep)`.",
      'function joinWith(sep, ...words) {\n  return "";\n}\n\nconsole.log(joinWith("-", "a", "b", "c"));',
      "a-b-c",
      ["Return `words.join(sep)`."],
      'function joinWith(sep, ...words) {\n  return words.join(sep);\n}\n\nconsole.log(joinWith("-", "a", "b", "c"));',
      "Combining a leading parameter with `...words` cleanly separates the delimiter from the items.",
      {
        starter: 'export function joinWith(sep, ...words) {\n  return "";\n}',
        packCode: 'export function joinWith(sep, ...words) {\n  return words.join(sep);\n}',
        tests: 'assert.equal(ex.joinWith("-", "a", "b", "c"), "a-b-c");\nassert.equal(ex.joinWith(",", "only"), "only");\nassert.equal(ex.joinWith(","), "");',
      },
    ),
    ex(
      "challenge-power-default", "challenge", "Power with default exponent",
      "Write `power(base, exp = 2)` returning `base ** exp`.",
      'const power = (base, exp = 2) => 0;\n\nconsole.log(power(5), power(2, 3));',
      "25 8",
      ["Return `base ** exp`."],
      'const power = (base, exp = 2) => base ** exp;\n\nconsole.log(power(5), power(2, 3));',
      "Default parameter `exp = 2` makes squaring the default while allowing any exponent.",
      {
        starter: 'export const power = (base, exp = 2) => 0;',
        packCode: 'export const power = (base, exp = 2) => base ** exp;',
        tests: 'assert.equal(ex.power(5), 25);\nassert.equal(ex.power(2, 3), 8);\nassert.equal(ex.power(5, 0), 1);',
      },
    ),
  ],
  takeaways: [
    "Wrap object literals returned from concise arrows in parentheses: `x => ({ a: x })`.",
    "Default parameters trigger only on `undefined`; rest parameters (`...args`) collect remaining arguments into a real `Array`.",
  ],
  next: { id: "m08-first-class-and-callbacks", connection: "Next, pass functions as values with callbacks and higher-order functions." },
  references: [
    { title: "MDN: Arrow function expressions", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions", note: "Syntax and differences from function declarations." },
  ],
});
