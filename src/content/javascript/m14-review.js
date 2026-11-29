// JavaScript course, Module 14 review.
import { review, q, qs } from "./_kit.js";

export default review({
  id: "m14-review",
  module: 14,
  title: "Module 14 review: function toolkit",
  intro:
    "Review closure-backed state and memoization, currying, `pipe` and `compose`, referential transparency, function decorators, and callback nesting.",
  objectives: [
    "Build stateful closures (`once`, `memoize`, counters)",
    "Implement `pipe`, `compose`, and curried helpers",
    "Wrap functions cleanly without losing arguments or return values",
  ],
  ids: [
    "m14-closures-basics",
    "m14-currying-composition",
    "m14-callbacks-and-hof",
  ],
  notes: [
    "Private counters, once(), memoize(fn) with Map.has, and partial application.",
    "Currying vs partial application, pipe (reduce) vs compose (reduceRight).",
    "Function wrappers/spies, fluent chaining and callback hell.",
  ],
  project: {
    short: "FunctionToolkit utilities",
    block: {
      title: "FunctionToolkit Utilities",
      goal: "Build a mini functional toolkit with `pipe(...fns)`, `once(fn)`, and `memoize(fn)` and chain them together.",
      requirements: [
        "`pipe(...fns)` executes left-to-right",
        "`once(fn)` executes `fn` at most once and caches the result",
        "`memoize(fn)` caches results per argument in a `Map`",
      ],
      steps: [
        "Implement `pipe`, `once`, and `memoize`.",
        "Test a pipeline wrapped in `memoize`.",
      ],
      starter: 'const pipe = (...fns) => (x) => fns.reduce((v, f) => f(v), x);\nconsole.log(pipe((x) => x + 1, (x) => x * 10)(2));',
      stretch: [
        "Add `tap(label)` that logs and returns the value unchanged inside a `pipe`.",
      ],
      solution: {
        code: 'const pipe = (...fns) => (x) => fns.reduce((v, f) => f(v), x);\nconst memoize = (fn) => {\n  const cache = new Map();\n  return (x) => (cache.has(x) ? cache.get(x) : cache.set(x, fn(x)).get(x));\n};\nlet runs = 0;\nconst process = memoize(pipe((x) => { runs++; return x + 1; }, (x) => x * 10));\nconsole.log(process(2), process(2), runs);',
        output: "30 30 1",
        explanation: "Composing `memoize` around `pipe` caches the entire transformation pipeline.",
      },
    },
  },
  real: {
    lead: "Middleware chains, data-normalization pipelines, and memoized selectors all rely on `pipe`, `once`, and `memoize`.",
    helps: [
      "`pipe` replaces deeply nested `f(g(h(x)))` calls with top-to-bottom steps.",
      "`once` prevents duplicate initialization of event listeners or database connections.",
    ],
    title: "Why `cache.get(key) !== undefined` breaks memoization",
    text: "If a memoized function legitimately returns `undefined` or `0` and the cache checks `if (cache[key])`, every call recomputes! Checking `cache.has(key)` on a `Map` handles falsy and `undefined` return values accurately.",
    takeaway: "Always use `Map.prototype.has(key)` when checking memoization caches.",
    tryIt: [
      "Write a `tap(fn)` helper that runs a side effect on a value and returns the value unchanged inside `pipe`.",
    ],
  },
  quiz: [
    q("basic", "In what order does `pipe(f, g)(x)` execute `f` and `g`?", ["g(f(x))", "f(g(x))", "Simultaneously", "Randomly"], 0, "`pipe` applies functions left-to-right: `f` first, then `g` (`g(f(x))`)."),
    q("basic", "In what order does `compose(f, g)(x)` execute `f` and `g`?", ["g(f(x))", "f(g(x))", "Simultaneously", "Only f"], 1, "`compose` applies functions right-to-left: `g` first, then `f` (`f(g(x))`)."),
    q("basic", "What is a closure?", ["A syntax error", "A function bundled with references to its enclosing lexical scope", "A private class field", "An IIFE"], 1, "Closures retain access to outer variables after the outer function returns."),
    q("basic", "What does `once(fn)` guarantee?", ["fn runs on every call", "fn executes at most once, returning the first result on subsequent calls", "fn runs asynchronously", "fn takes zero arguments"], 1, "`once` caches the first execution result."),
    q("basic", "Why do functions in JavaScript support attaching properties like `fn.calls = []`?", ["Special compiler flag", "Functions are first-class objects in JavaScript", "Only arrow functions allow it", "Only in Node.js"], 1, "Every function in JS is a callable object."),
    q("intermediate", "How does currying differ from partial application?", ["They are identical", "Currying turns `f(a, b, c)` into `f(a)(b)(c)`; partial application fixes some arguments and returns a function taking the rest", "Partial application requires classes", "Currying only works on 1 arg"], 1, "Currying transforms arity to unary chain; partial application pre-fills any subset of arguments."),
    q("intermediate", "Why should `memoize` check `cache.has(arg)` rather than `if (cache.get(arg))`?", ["cache.get throws on miss", "If `fn(arg)` returns `0`, `false`, `\"\"`, or `undefined`, `if (cache.get(arg))` would treat it as a cache miss", "Map has no get method", "has() is async"], 1, "`cache.has(arg)` distinguishes a missing key from a cached falsy value."),
    q("intermediate", "What does `fn.length` return?", ["The character length of fn's source", "The number of formal parameters before the first default or rest parameter", "The number of calls", "The return type"], 1, "`fn.length` reports expected arity (stopping at any default/rest param)."),
    q("intermediate", "What is 'referential transparency'?", ["Using `globalThis` everywhere", "An expression can be replaced with its evaluated value without changing program behaviour", "Passing by reference", "Using `Reflect`"], 1, "Pure functions are referentially transparent."),
    q("intermediate", "What problem is 'callback hell' (pyramid of doom)?", ["SyntaxError in arrow functions", "Deeply nested async callbacks with repeated error checks and inverted control flow", "Stack overflow in recursion", "Missing semicolons"], 1, "Deep callback nesting motivated Promises and `async/await`."),
    q("advanced", "In `const add = a => b => a + b;`, when is `a` garbage-collected?", ["When `add(5)` returns", "Only after all returned inner functions holding a reference to `a` are unreachable", "Never", "Immediately on call"], 1, "The closure keeps `a`'s lexical environment alive as long as the inner function is reachable."),
    q("advanced", "If you pass `args` to `curry(fn)` where `fn` is `(a, b = 1) => a + b`, what is `fn.length`?", ["2", "1 (default parameters stop `Function.length` counting)", "0", "3"], 1, "`Function.length` only counts parameters before the first parameter with a default value."),
    qs("A decorator writes `const wrap = (fn) => (...args) => { log(args); fn(...args); };`.", "What bug does `wrap` have?", ["SyntaxError", "It forgets `return fn(...args)`, so wrapped calls always return `undefined`", "It mutates args", "It fails in strict mode"], 1, "Always `return fn(...args)` in wrappers."),
    qs("You write `const p = pipe();` (zero functions) and call `p(99)`.", "What does `fns.reduce((v, fn) => fn(v), x)` return?", ["undefined", "99", "null", "Throws TypeError"], 1, "With an initial value `x` (`99`) and an empty array, `reduce` returns `x` (`99`)."),
    q("advanced", "Why can `memoize(fn)` with an unbounded `Map` leak memory in a long-running server?", ["Map is global", "The `Map` holds strong references to every argument/result forever unless evicted (e.g. LRU or WeakMap)", "Closures disable GC", "Map keys are strings"], 1, "Unbounded caches grow without limit; production memoizers use LRU bounds or `WeakMap` for object keys."),
  ],
  takeaways: [
    "Master `pipe`, `compose`, `curry`, `once`, and `memoize`—and remember `Map.has()` and `return fn(...args)`.",
  ],
  next: { id: "m14-interview", connection: "Practise explaining currying, composition, and closures out loud in the Module 14 interview Q&A." },
});
