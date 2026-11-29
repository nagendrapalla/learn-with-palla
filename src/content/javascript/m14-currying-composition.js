// JavaScript course, Module 14, Lesson 57: Currying, composition and pipe.
import { lesson, p, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m14-currying-composition",
  n: 57,
  module: 14,
  title: "Currying, composition and pipe",
  subtitle: "Transforming arities, compose/pipe utilities and referential transparency",
  intro:
    "Currying turns a multi-argument function `f(a, b, c)` into nested single-argument calls `f(a)(b)(c)`, making functions easy to specialize and plug into `pipe(...)` or `compose(...)` chains.",
  objectives: [
    "Contrast currying (`f(a)(b)`) with partial application (`partial(f, a)(b, c)`)",
    "Implement `pipe(...fns)` (left-to-right) and `compose(...fns)` (right-to-left)",
    "Explain referential transparency and why pure functions compose cleanly",
  ],
  parts: [
    {
      id: "currying",
      short: "Currying",
      title: "Currying vs partial application",
      minutes: 2,
      blocks: [
        p("A **curried** function takes one argument at a time: `const add = (a) => (b) => a + b`. It lets you create specialized functions like `const add10 = add(10)` without calling `.bind`."),
        code('const multiply = (a) => (b) => a * b;\nconst double = multiply(2);\nconsole.log([1, 2, 3].map(double).join(","));', "2,4,6", { filename: "currying.mjs" }),
      ],
    },
    {
      id: "pipe-compose",
      short: "pipe & compose",
      title: "pipe() and compose()",
      minutes: 3,
      blocks: [
        p("`pipe(...fns)` feeds an initial value through functions from **left to right** using `reduce`. `compose(...fns)` runs **right to left** using `reduceRight`:"),
        code('const pipe = (...fns) => (x) => fns.reduce((v, fn) => fn(v), x);\nconst cleanSlug = pipe(\n  (s) => s.trim(),\n  (s) => s.toLowerCase(),\n  (s) => s.replaceAll(" ", "-")\n);\nconsole.log(cleanSlug("  Hello World  "));', "hello-world", { filename: "pipe.mjs" }),
        note("Referential transparency", "A pure expression is *referentially transparent* if you can replace `f(x)` with its return value without changing the program's behaviour—making `pipe` chains safe to reorder or memoize."),
      ],
    },
  ],
  mistakes: [
    { title: "Swapping the order of `compose` and `pipe`", text: "`pipe(f, g)(x)` runs `g(f(x))` (top-to-bottom); `compose(f, g)(x)` runs `f(g(x))` (mathematical order)." },
  ],
  exercises: [
    ex(
      "predict-pipe-order", "predict", "Left-to-right pipe order",
      "Decide what this script prints before running it.",
      'const pipe = (...fns) => (x) => fns.reduce((v, fn) => fn(v), x);\nconst fn = pipe((x) => x + 1, (x) => x * 3);\nconsole.log(fn(4));',
      "15",
      ["First `4 + 1 = 5`, then `5 * 3 = 15`."],
      'const pipe = (...fns) => (x) => fns.reduce((v, fn) => fn(v), x);\nconst fn = pipe((x) => x + 1, (x) => x * 3);\nconsole.log(fn(4));',
      "`pipe` applies functions left-to-right.",
    ),
    ex(
      "predict-compose-order", "predict", "Right-to-left compose order",
      "What does `compose(add1, mul3)(4)` print?",
      'const compose = (...fns) => (x) => fns.reduceRight((v, fn) => fn(v), x);\nconst fn = compose((x) => x + 1, (x) => x * 3);\nconsole.log(fn(4));',
      "13",
      ["`compose` runs `reduceRight`: first `4 * 3 = 12`, then `12 + 1 = 13`."],
      'const compose = (...fns) => (x) => fns.reduceRight((v, fn) => fn(v), x);\nconst fn = compose((x) => x + 1, (x) => x * 3);\nconsole.log(fn(4));',
      "`compose(f, g)(x)` evaluates `f(g(x))`.",
    ),
    ex(
      "fix-pipe-reduce", "fix", "Fix pipe argument order",
      "`pipe` uses `reduceRight` by mistake, reversing the steps. Change `reduceRight` to `reduce`.",
      'const pipe = (...fns) => (x) => fns.reduceRight((v, fn) => fn(v), x);\nconst f = pipe((s) => s + "!", (s) => s.toUpperCase());\nconsole.log(f("hi"));',
      "HI!",
      ["Use `fns.reduce((v, fn) => fn(v), x)`."],
      'const pipe = (...fns) => (x) => fns.reduce((v, fn) => fn(v), x);\nconst f = pipe((s) => s + "!", (s) => s.toUpperCase());\nconsole.log(f("hi"));',
      "`reduce` runs left-to-right: `\"hi\" -> \"hi!\" -> \"HI!\"`.",
    ),
    ex(
      "complete-curry2", "complete", "Curry a 2-argument function",
      "Replace `___` so `curry2(fn)(a)(b)` calls `fn(a, b)`.",
      'const curry2 = (fn) => (a) => (b) => ___(a, b);\nconst sub = curry2((a, b) => a - b);\nconsole.log(sub(10)(3));',
      "7",
      ["Call `fn(a, b)`."],
      'const curry2 = (fn) => (a) => (b) => fn(a, b);\nconst sub = curry2((a, b) => a - b);\nconsole.log(sub(10)(3));',
      "Wait for `a`, then `b`, then invoke `fn(a, b)`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-pipe", "build", "Implement pipe(...fns)",
      "Write `pipe(...fns)` returning `(x) => fns.reduce((v, fn) => fn(v), x)`.",
      'function pipe(...fns) {\n  return (x) => x;\n}\n\nconsole.log(pipe((x) => x * 2, (x) => x + 5)(3));',
      "11",
      ["Return `(x) => fns.reduce((v, fn) => fn(v), x)`."],
      'function pipe(...fns) {\n  return (x) => fns.reduce((v, fn) => fn(v), x);\n}\n\nconsole.log(pipe((x) => x * 2, (x) => x + 5)(3));',
      "When `fns` is empty, `reduce` returns `x` unchanged (identity).",
      {
        starter: 'export function pipe(...fns) {\n  return (x) => x;\n}',
        packCode: 'export function pipe(...fns) {\n  return (x) => fns.reduce((v, fn) => fn(v), x);\n}',
        tests: 'assert.equal(ex.pipe((x) => x * 2, (x) => x + 5)(3), 11);\nassert.equal(ex.pipe()(42), 42);',
      },
    ),
    ex(
      "challenge-curry-auto", "challenge", "General auto-curry helper",
      "Write `curry(fn)` that collects arguments across calls until `args.length >= fn.length`, then calls `fn(...args)`.",
      'function curry(fn) {\n  return fn;\n}\n\nconst add3 = curry((a, b, c) => a + b + c);\nconsole.log(add3(1)(2)(3), add3(1, 2)(3));',
      "6 6",
      ["Define `function curried(...args) { return args.length >= fn.length ? fn(...args) : (...more) => curried(...args, ...more); }`."],
      'function curry(fn) {\n  return function curried(...args) {\n    if (args.length >= fn.length) return fn(...args);\n    return (...more) => curried(...args, ...more);\n  };\n}\n\nconst add3 = curry((a, b, c) => a + b + c);\nconsole.log(add3(1)(2)(3), add3(1, 2)(3));',
      "Checking `fn.length` (the declared arity) lets callers pass one or multiple arguments per call.",
      {
        starter: 'export function curry(fn) {\n  return fn;\n}',
        packCode: 'export function curry(fn) {\n  return function curried(...args) {\n    if (args.length >= fn.length) return fn(...args);\n    return (...more) => curried(...args, ...more);\n  };\n}',
        tests: 'const add3 = ex.curry((a, b, c) => a + b + c);\nassert.equal(add3(1)(2)(3), 6);\nassert.equal(add3(1, 2)(3), 6);\nassert.equal(add3(1, 2, 3), 6);',
      },
    ),
  ],
  takeaways: [
    "`pipe` runs left-to-right (`reduce`); `compose` runs right-to-left (`reduceRight`).",
    "Currying transforms `fn(a, b)` into `fn(a)(b)` for easy specialization and pipeline composition.",
  ],
  next: { id: "m14-callbacks-and-hof", connection: "Next, look at callback patterns, chaining APIs, and why callback hell led to Promises." },
  references: [
    { title: "MDN: Function.length", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/length", note: "Declared parameter count used by auto-curry." },
  ],
});
