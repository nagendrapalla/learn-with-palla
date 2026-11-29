// JavaScript course, Module 14 interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m14-interview",
  module: 14,
  title: "Module 14 interview questions",
  about: "closures, currying, composition and higher-order functions",
  basic: [
    a("What is the difference between `pipe` and `compose`?", "basic", [
      "`pipe(f, g)(x)` executes left-to-right (`g(f(x))`), reading in the order data flows. `compose(f, g)(x)` executes right-to-left (`f(g(x))`), matching mathematical notation.",
    ]),
    a("What is memoization?", "basic", [
      "Caching the return value of a pure function keyed by its inputs (typically in a closure-held `Map` or `WeakMap`) so repeated calls with the same input return immediately without recomputing.",
    ]),
    a("What is a function decorator / wrapper?", "basic", [
      "A higher-order function that accepts a function `fn` and returns a new function that adds cross-cutting behaviour (like logging, timing, or caching) around `fn(...args)`.",
    ]),
    a("Why did JavaScript move from nested callbacks to Promises and `async/await`?", "basic", [
      "Deeply nested error-first callbacks created hard-to-read 'callback hell' pyramids, duplicated error handling at every level, and suffered from inversion of control.",
    ]),
  ],
  intermediate: [
    a("How does currying differ from partial application?", "intermediate", [
      "Currying converts an N-argument function `f(a, b, c)` into a chain of unary functions `f(a)(b)(c)`. Partial application fixes one or more arguments up front and returns a function accepting the remaining arguments at once.",
    ], code('const curried = (a) => (b) => a + b;\nconst partial = (fn, a) => (...rest) => fn(a, ...rest);\nconsole.log(curried(2)(3), partial((a, b) => a + b, 2)(3));', "5 5")),
    a("Why should a `memoize` helper use `cache.has(key)` instead of `if (cache.get(key))`?", "intermediate", [
      "If the cached result is `0`, `false`, `\"\"`, `null`, or `undefined`, `if (cache.get(key))` treats it as a cache miss and recomputes every time.",
    ]),
    a("What is referential transparency?", "intermediate", [
      "An expression is referentially transparent if replacing it with its result value changes nothing in the program. Pure functions are referentially transparent, which makes memoization and refactoring safe.",
    ]),
    a("How do fluent chaining APIs work without `class` syntax?", "intermediate", [
      "A factory creates an object of methods closing over shared state, and each mutating/config method ends with `return api;` so calls chain cleanly.",
    ]),
    a("What does `Function.prototype.length` report?", "intermediate", [
      "The number of formal parameters before the first default or rest parameter—used by generic `curry(fn)` helpers to know when enough arguments have arrived.",
    ]),
  ],
  advanced: [
    a("What are the memory risks of an unbounded `memoize(fn)` cache?", "advanced", [
      "A `Map` inside a closure retains strong references to every distinct input and result for the lifetime of the memoized function. For object keys, `WeakMap` allows GC; for primitives, use a bounded LRU cache.",
    ]),
    a("What is 'inversion of control' in callback-based async APIs?", "advanced", [
      "When you hand your continuation callback to an external function, you lose control over whether it is invoked once, multiple times, synchronously, or never. Promises fix this by standardizing single-settlement state.",
    ]),
    a("Why can't `pipe` easily handle functions that return multiple independent values?", "advanced", [
      "Each step in `pipe` receives the single return value of the previous step. You either pass a single structured object/tuple through the pipeline or use curried adapters.",
    ]),
    a("How does `once(fn)` behave if `fn` throws on its first call?", "advanced", [
      "If you set `ran = true` *before* calling `fn()`, a failure is cached permanently; if you set `ran = true` *after* `fn()` succeeds, callers can retry on error.",
    ]),
  ],
  takeaways: [
    "Know `pipe` vs `compose`, currying vs partial application, `cache.has()`, and unbounded cache GC risks.",
  ],
  next: { id: "m15-overview", connection: "Continue to Module 15 to master Lexical Scope, Hoisting, and the Temporal Dead Zone." },
});
