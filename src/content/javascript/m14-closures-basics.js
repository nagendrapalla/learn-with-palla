// JavaScript course, Module 14, Lesson 56: Closures: counters, partial application and the module pattern.
import { lesson, p, note, pack, code, ex } from "./_kit.js";

export default lesson({
  id: "m14-closures-basics",
  n: 56,
  module: 14,
  packTitle: "Module 14: Advanced Functions",
  title: "Closures: counters, partial application and the module pattern",
  subtitle: "Closure lifecycle, private state, partial application and revealing module",
  intro:
    "A closure is formed whenever a function retains access to variables from its enclosing lexical scope after that outer function has returned. This lets you build private counters, memoization caches, and pre-configured helpers.",
  objectives: [
    "Create independent stateful counters and private variables with closures",
    "Write a `memoize(fn)` wrapper using a closure-captured `Map`",
    "Use `bind` or wrapper closures for partial application",
  ],
  introExtra: [
    pack("m14", "Module 14 practice pack", "Starter functions and Node tests for Module 14."),
  ],
  parts: [
    {
      id: "private-state",
      short: "Private state",
      title: "Private state and independent instances",
      minutes: 3,
      blocks: [
        p("Each call to `makeCounter()` creates a fresh `count` variable that only the returned functions can read or update:"),
        code('function makeCounter(start = 0) {\n  let count = start;\n  return {\n    inc: () => ++count,\n    value: () => count,\n  };\n}\nconst a = makeCounter(10);\nconst b = makeCounter(0);\na.inc();\nconsole.log(a.value(), b.value());', "11 0", { filename: "counter-closure.mjs" }),
      ],
    },
    {
      id: "memoize",
      short: "Memoization",
      title: "Caching results with memoize(fn)",
      minutes: 2,
      blocks: [
        p("A closure can hold a private `Map` cache so expensive pure functions only compute each input once:"),
        code('function memoize(fn) {\n  const cache = new Map();\n  return (arg) => {\n    if (cache.has(arg)) return cache.get(arg);\n    const res = fn(arg);\n    cache.set(arg, res);\n    return res;\n  };\n}\nlet calls = 0;\nconst fastSq = memoize((n) => { calls++; return n * n; });\nconsole.log(fastSq(5), fastSq(5), calls);', "25 25 1", { filename: "memoize.mjs" }),
        note("Cache key caution", "Simple `Map` memoization works best for single primitive arguments; for objects or multi-argument functions you need a `WeakMap` or composite key."),
      ],
    },
  ],
  mistakes: [
    { title: "Sharing one outer variable across instances", text: "Declaring `let count = 0` outside `makeCounter` makes all counters share the same state instead of each having its own." },
  ],
  exercises: [
    ex(
      "predict-independent-closures", "predict", "Independent closure environments",
      "Decide what this script prints before running it.",
      'function makeStep(step) {\n  let total = 0;\n  return () => (total += step);\n}\nconst by2 = makeStep(2);\nconst by5 = makeStep(5);\nconsole.log(by2(), by2(), by5());',
      "2 4 5",
      ["Each `makeStep` call creates its own `total` and `step`."],
      'function makeStep(step) {\n  let total = 0;\n  return () => (total += step);\n}\nconst by2 = makeStep(2);\nconst by5 = makeStep(5);\nconsole.log(by2(), by2(), by5());',
      "`by2` and `by5` each close over their own separate lexical environment.",
    ),
    ex(
      "predict-once", "predict", "Once wrapper with closure",
      "What does `init()` print on the second call?",
      'function once(fn) {\n  let ran = false;\n  let val;\n  return (...args) => {\n    if (!ran) { ran = true; val = fn(...args); }\n    return val;\n  };\n}\nlet n = 0;\nconst init = once(() => ++n);\nconsole.log(init(), init(), n);',
      "1 1 1",
      ["`ran` flips to `true` on the first call, so the second call returns cached `val` without calling `fn`."],
      'function once(fn) {\n  let ran = false;\n  let val;\n  return (...args) => {\n    if (!ran) { ran = true; val = fn(...args); }\n    return val;\n  };\n}\nlet n = 0;\nconst init = once(() => ++n);\nconsole.log(init(), init(), n);',
      "`once` is a classic closure pattern for one-time initialization.",
    ),
    ex(
      "fix-shared-state", "fix", "Isolate closure state per instance",
      "`c1` and `c2` share the same `count` because `let count = 0` is outside `createCounter`. Move `let count = 0;` inside `createCounter`.",
      'let count = 0;\nfunction createCounter() {\n  return () => ++count;\n}\nconst c1 = createCounter();\nconst c2 = createCounter();\nconsole.log(c1(), c2());',
      "1 1",
      ["Declare `let count = 0;` inside `createCounter`."],
      'function createCounter() {\n  let count = 0;\n  return () => ++count;\n}\nconst c1 = createCounter();\nconst c2 = createCounter();\nconsole.log(c1(), c2());',
      "Placing `let count = 0` inside `createCounter` gives each counter its own private variable.",
    ),
    ex(
      "complete-partial", "complete", "Partial application with closure",
      "Replace `___` so `partial(add, 10)(5)` prints `15`.",
      'function partial(fn, firstArg) {\n  return (secondArg) => fn(___, secondArg);\n}\nconst add10 = partial((a, b) => a + b, 10);\nconsole.log(add10(5));',
      "15",
      ["Pass `firstArg` as the first argument to `fn`."],
      'function partial(fn, firstArg) {\n  return (secondArg) => fn(firstArg, secondArg);\n}\nconst add10 = partial((a, b) => a + b, 10);\nconsole.log(add10(5));',
      "`partial` fixes leading arguments inside a closure and waits for the remaining ones.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-make-accumulator", "build", "Build a stateful accumulator",
      "Write `makeAccumulator(initial = 0)` returning a function `(delta = 0) => ...` that adds `delta` to the running total and returns the new total.",
      'function makeAccumulator(initial = 0) {\n  return () => initial;\n}\n\nconst acc = makeAccumulator(10);\nconsole.log(acc(5), acc(-3), acc());',
      "15 12 12",
      ["Store `let total = initial;` and return `(delta = 0) => (total += delta);`."],
      'function makeAccumulator(initial = 0) {\n  let total = initial;\n  return (delta = 0) => (total += delta);\n}\n\nconst acc = makeAccumulator(10);\nconsole.log(acc(5), acc(-3), acc());',
      "Each accumulator keeps `total` private in its closure.",
      {
        starter: 'export function makeAccumulator(initial = 0) {\n  return () => initial;\n}',
        packCode: 'export function makeAccumulator(initial = 0) {\n  let total = initial;\n  return (delta = 0) => (total += delta);\n}',
        tests: 'const acc = ex.makeAccumulator(10);\nassert.equal(acc(5), 15);\nassert.equal(acc(-3), 12);\nassert.equal(acc(), 12);',
      },
    ),
    ex(
      "challenge-memoize", "challenge", "Build memoize(fn)",
      "Write `memoize(fn)` for a 1-argument function using a `Map` cache (preserving `undefined` results via `cache.has(arg)`).",
      'function memoize(fn) {\n  return fn;\n}\n\nlet hits = 0;\nconst m = memoize((x) => { hits++; return x * 2; });\nconsole.log(m(4), m(4), hits);',
      "8 8 1",
      ["Check `if (cache.has(x)) return cache.get(x);`, compute `const v = fn(x); cache.set(x, v); return v;`."],
      'function memoize(fn) {\n  const cache = new Map();\n  return (x) => {\n    if (cache.has(x)) return cache.get(x);\n    const v = fn(x);\n    cache.set(x, v);\n    return v;\n  };\n}\n\nlet hits = 0;\nconst m = memoize((x) => { hits++; return x * 2; });\nconsole.log(m(4), m(4), hits);',
      "Using `cache.has(x)` instead of `cache.get(x) !== undefined` ensures cached `undefined` or `0` values still hit the cache.",
      {
        starter: 'export function memoize(fn) {\n  return fn;\n}',
        packCode: 'export function memoize(fn) {\n  const cache = new Map();\n  return (x) => {\n    if (cache.has(x)) return cache.get(x);\n    const v = fn(x);\n    cache.set(x, v);\n    return v;\n  };\n}',
        tests: 'let calls = 0;\nconst f = ex.memoize((x) => { calls++; return x * 3; });\nassert.equal(f(5), 15);\nassert.equal(f(5), 15);\nassert.equal(calls, 1);',
      },
    ),
  ],
  takeaways: [
    "Each invocation of a factory function creates a fresh private closure environment.",
    "Use `cache.has(key)` in `memoize` so falsy or `undefined` return values are still cached.",
  ],
  next: { id: "m14-currying-composition", connection: "Next, master currying, compose, pipe, and referential transparency." },
  references: [
    { title: "MDN: Closures", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures", note: "Lexical environments and practical patterns." },
  ],
});
