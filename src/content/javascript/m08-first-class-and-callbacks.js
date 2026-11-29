// JavaScript course, Module 8, Lesson 29: First-class functions and callbacks.
import { lesson, p, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m08-first-class-and-callbacks",
  n: 29,
  module: 8,
  title: "First-class functions and callbacks",
  subtitle: "Functions as values, passing functions, higher-order functions and callback patterns",
  intro:
    "In JavaScript, functions are **first-class values**—they can be stored in variables, placed in arrays or objects, passed as arguments (**callbacks**), and returned from other functions (**higher-order functions**).",
  objectives: [
    "Pass a function reference (`fn`) without accidentally calling it (`fn()`)",
    "Write higher-order functions that accept a callback or return a configured function",
    "Use callbacks for custom filtering, transforming, and repeating behaviour",
  ],
  parts: [
    {
      id: "first-class",
      short: "First-class & callbacks",
      title: "Passing functions without calling them",
      minutes: 3,
      blocks: [
        p("When you pass `fn` as an argument to `applyTwice(fn, x)`, you omit `()` so `applyTwice` receives the function itself and decides when to invoke it:"),
        code('function applyTwice(fn, x) {\n  return fn(fn(x));\n}\nconst addTen = (n) => n + 10;\nconsole.log(applyTwice(addTen, 5));', "25", { filename: "callbacks.mjs" }),
      ],
    },
    {
      id: "returning-functions",
      short: "Higher-order functions",
      title: "Functions returning functions",
      minutes: 2,
      blocks: [
        p("A higher-order function can also **return** a newly created function configured with its arguments:"),
        code('function makeMultiplier(factor) {\n  return (n) => n * factor;\n}\nconst triple = makeMultiplier(3);\nconsole.log(triple(7));', "21", { filename: "hof-return.mjs" }),
        note("Preview of closures", "Notice how `triple` still remembers `factor = 3` after `makeMultiplier` has returned—that is a **closure**, which we explore deeply in Modules 14 and 16."),
      ],
    },
  ],
  mistakes: [
    { title: "Writing `doWork(myCallback())` instead of `doWork(myCallback)`", text: "Adding `()` invokes `myCallback` immediately and passes its return value (often `undefined`) instead of the function itself." },
  ],
  exercises: [
    ex(
      "predict-hof", "predict", "Higher-order function",
      "Decide what this script prints before running it.",
      'const makeAdder = (a) => (b) => a + b;\nconst add5 = makeAdder(5);\nconsole.log(add5(3), add5(10));',
      "8 15",
      ["`makeAdder(5)` returns `(b) => 5 + b`."],
      'const makeAdder = (a) => (b) => a + b;\nconst add5 = makeAdder(5);\nconsole.log(add5(3), add5(10));',
      "`add5` remembers `a = 5` and adds its argument `b`.",
    ),
    ex(
      "predict-array-of-fns", "predict", "Functions in an array",
      "What does calling each function in `ops` print?",
      'const ops = [(x) => x + 1, (x) => x * 2];\nlet v = 4;\nfor (const op of ops) v = op(v);\nconsole.log(v);',
      "10",
      ["First `4 + 1 = 5`, then `5 * 2 = 10`."],
      'const ops = [(x) => x + 1, (x) => x * 2];\nlet v = 4;\nfor (const op of ops) v = op(v);\nconsole.log(v);',
      "Functions can be stored in arrays and invoked in sequence as a pipeline.",
    ),
    ex(
      "fix-accidental-call", "fix", "Pass the function, not its result",
      "`runAction(sayHi())` calls `sayHi` immediately and passes `\"Hi\"` into `runAction`, throwing `TypeError: fn is not a function`. Remove `()` after `sayHi`.",
      'function runAction(fn) {\n  return fn() + "!";\n}\nconst sayHi = () => "Hi";\nconsole.log(runAction(sayHi()));',
      "Hi!",
      ["Pass `sayHi` without parentheses: `runAction(sayHi)`."],
      'function runAction(fn) {\n  return fn() + "!";\n}\nconst sayHi = () => "Hi";\nconsole.log(runAction(sayHi));',
      "Passing the function reference lets `runAction` call `fn()`.",
      { verify: false, reason: "Starter code throws TypeError on purpose." },
    ),
    ex(
      "complete-repeat-fn", "complete", "Repeat a callback n times",
      "Replace `___` so `repeat(3, fn)` invokes `fn(i)` for `i = 0, 1, 2`.",
      'function repeat(n, fn) {\n  for (let i = 0; i < n; i++) ___(i);\n}\nconst out = [];\nrepeat(3, (i) => out.push(i));\nconsole.log(out.join(","));',
      "0,1,2",
      ["Invoke `fn(i)`."],
      'function repeat(n, fn) {\n  for (let i = 0; i < n; i++) fn(i);\n}\nconst out = [];\nrepeat(3, (i) => out.push(i));\nconsole.log(out.join(","));',
      "Calling `fn(i)` passes each iteration index to the callback.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-filter-with", "build", "Custom filter using a predicate callback",
      "Write `keepWhere(items, predicate)` returning a new array of items where `predicate(item)` is truthy.",
      'function keepWhere(items, predicate) {\n  return [];\n}\n\nconsole.log(keepWhere([1, 2, 3, 4], (n) => n % 2 === 0).join(","));',
      "2,4",
      ["Loop with `for (const item of items)` and push if `predicate(item)` is truthy."],
      'function keepWhere(items, predicate) {\n  const out = [];\n  for (const item of items) {\n    if (predicate(item)) out.push(item);\n  }\n  return out;\n}\n\nconsole.log(keepWhere([1, 2, 3, 4], (n) => n % 2 === 0).join(","));',
      "That is exactly how `Array.prototype.filter` works under the hood.",
      {
        starter: 'export function keepWhere(items, predicate) {\n  return [];\n}',
        packCode: 'export function keepWhere(items, predicate) {\n  const out = [];\n  for (const item of items) {\n    if (predicate(item)) out.push(item);\n  }\n  return out;\n}',
        tests: 'assert.deepEqual(ex.keepWhere([1, 2, 3, 4], (n) => n % 2 === 0), [2, 4]);\nassert.deepEqual(ex.keepWhere(["a", "bb", "ccc"], (s) => s.length > 1), ["bb", "ccc"]);',
      },
    ),
    ex(
      "challenge-compose-two", "challenge", "Compose two functions",
      "Write `composeTwo(f, g)` that returns a new function `(x) => f(g(x))`.",
      'function composeTwo(f, g) {\n  return (x) => x;\n}\n\nconst doubleThenAdd1 = composeTwo((x) => x + 1, (x) => x * 2);\nconsole.log(doubleThenAdd1(5));',
      "11",
      ["Return `(x) => f(g(x))`."],
      'function composeTwo(f, g) {\n  return (x) => f(g(x));\n}\n\nconst doubleThenAdd1 = composeTwo((x) => x + 1, (x) => x * 2);\nconsole.log(doubleThenAdd1(5));',
      "`composeTwo` runs `g(5) = 10` first, then `f(10) = 11`.",
      {
        starter: 'export function composeTwo(f, g) {\n  return (x) => x;\n}',
        packCode: 'export function composeTwo(f, g) {\n  return (x) => f(g(x));\n}',
        tests: 'const fn = ex.composeTwo((x) => x + 1, (x) => x * 2);\nassert.equal(fn(5), 11);\nassert.equal(fn(0), 1);',
      },
    ),
  ],
  takeaways: [
    "Functions are first-class values: pass `fn` without `()` so the receiver decides when to invoke it.",
    "Higher-order functions accept callbacks or return new functions.",
  ],
  next: { id: "m08-scope-and-recursion", connection: "Next, look at function scope, pure functions vs side effects, and recursion." },
  references: [
    { title: "MDN: First-class Function", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Glossary/First-class_Function", note: "Functions as values." },
  ],
});
