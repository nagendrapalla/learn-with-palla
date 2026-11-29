// JavaScript course, Module 14, Lesson 58: Higher-order functions and callback hell.
import { lesson, p, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m14-callbacks-and-hof",
  n: 58,
  module: 14,
  title: "Higher-order functions and callback hell",
  subtitle: "Functions returning functions, callback nesting problems and why async exists",
  intro:
    "Higher-order functions power decorators, retry wrappers, and chaining APIs. Yet when asynchronous steps are chained with raw nested callbacks, code quickly turns into a deeply indented “pyramid of doom”—the exact problem Promises and `async/await` solve.",
  objectives: [
    "Wrap functions with higher-order decorators (timing, logging, argument validation)",
    "Build fluent chaining APIs that `return this` (or a new wrapper)",
    "Recognize callback hell (pyramid of doom) and inversion of control",
  ],
  parts: [
    {
      id: "decorators-chaining",
      short: "Decorators & chaining",
      title: "Wrapping functions and fluent chaining",
      minutes: 3,
      blocks: [
        p("A **function decorator** takes a function `fn` and returns a new function with extra behaviour before or after calling `fn(...args)`:"),
        code('function withAudit(log, fn) {\n  return (...args) => {\n    log.push(args);\n    return fn(...args);\n  };\n}\nconst calls = [];\nconst add = withAudit(calls, (a, b) => a + b);\nconsole.log(add(2, 3), calls.length);', "5 1", { filename: "decorator.mjs" }),
      ],
    },
    {
      id: "callback-hell",
      short: "Callback hell",
      title: "Why nested callbacks hurt (and why Promises exist)",
      minutes: 2,
      blocks: [
        p("In Node.js's early error-first callback style `fs.readFile(path, (err, data) => ...)`, running three sequential async steps forced three nested callbacks—each repeating `if (err) return cb(err);`. That pyramid of doom also suffered from **inversion of control** (trusting a third-party callback not to fire twice or never fire). Promises (Module 25) flatten this into linear `.then()` or `await`."),
        note("Error-first convention", "Classic Node callbacks use `(err, result)` where `err` is `null` on success."),
      ],
    },
  ],
  mistakes: [
    { title: "Forgetting to `return fn(...args)` inside a wrapper", text: "If your decorator calls `fn(...args)` without `return`, the caller receives `undefined`!" },
  ],
  exercises: [
    ex(
      "predict-wrapper-return", "predict", "Wrapper forwarding return value",
      "Decide what this script prints before running it.",
      'const negate = (pred) => (...args) => !pred(...args);\nconst isOdd = negate((n) => n % 2 === 0);\nconsole.log(isOdd(3), isOdd(4));',
      "true false",
      ["`negate` calls `pred(...args)` and flips its boolean result with `!`."],
      'const negate = (pred) => (...args) => !pred(...args);\nconst isOdd = negate((n) => n % 2 === 0);\nconsole.log(isOdd(3), isOdd(4));',
      "Higher-order predicate combinators like `negate` reuse existing predicates cleanly.",
    ),
    ex(
      "predict-chain", "predict", "Fluent builder chaining",
      "What does `builder` print?",
      'function createQuery() {\n  const parts = [];\n  const api = {\n    select(f) { parts.push(`SELECT ${f}`); return api; },\n    from(t) { parts.push(`FROM ${t}`); return api; },\n    build() { return parts.join(" "); },\n  };\n  return api;\n}\nconsole.log(createQuery().select("*").from("users").build());',
      "SELECT * FROM users",
      ["Each chainable method returns `api`."],
      'function createQuery() {\n  const parts = [];\n  const api = {\n    select(f) { parts.push(`SELECT ${f}`); return api; },\n    from(t) { parts.push(`FROM ${t}`); return api; },\n    build() { return parts.join(" "); },\n  };\n  return api;\n}\nconsole.log(createQuery().select("*").from("users").build());',
      "Returning `api` enables fluent method chaining without classes or `this`.",
    ),
    ex(
      "fix-missing-return", "fix", "Forward the wrapped return value",
      "`tap` calls `fn(...args)` without returning its result, so `double(5)` prints `undefined`. Return `fn(...args)`.",
      'function logCalls(fn) {\n  return (...args) => {\n    fn(...args);\n  };\n}\nconst double = logCalls((n) => n * 2);\nconsole.log(double(5));',
      "10",
      ["Write `return fn(...args);`."],
      'function logCalls(fn) {\n  return (...args) => {\n    return fn(...args);\n  };\n}\nconst double = logCalls((n) => n * 2);\nconsole.log(double(5));',
      "Always forward the wrapped function's return value.",
    ),
    ex(
      "complete-error-first", "complete", "Handle error-first callback",
      "Replace `___` so `runStep(false, cb)` passes `(null, \"ok\")` and `runStep(true, cb)` passes `(new Error(\"fail\"))`.",
      'function runStep(shouldFail, cb) {\n  if (shouldFail) return cb(new Error("fail"));\n  cb(___, "ok");\n}\nrunStep(false, (err, res) => console.log(err, res));',
      "null ok",
      ["Pass `null` as the first (`err`) argument on success."],
      'function runStep(shouldFail, cb) {\n  if (shouldFail) return cb(new Error("fail"));\n  cb(null, "ok");\n}\nrunStep(false, (err, res) => console.log(err, res));',
      "Error-first callbacks pass `null` for `err` when the operation succeeds.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-negate", "build", "Build predicate negator",
      "Write `negate(predicate)` returning `(...args) => !predicate(...args)`.",
      'function negate(predicate) {\n  return () => false;\n}\n\nconst isNonEmpty = negate((s) => s.length === 0);\nconsole.log(isNonEmpty("hi"), isNonEmpty(""));',
      "true false",
      ["Return `(...args) => !predicate(...args)`."],
      'function negate(predicate) {\n  return (...args) => !predicate(...args);\n}\n\nconst isNonEmpty = negate((s) => s.length === 0);\nconsole.log(isNonEmpty("hi"), isNonEmpty(""));',
      "`negate` forwards all arguments via `...args` and inverts the boolean.",
      {
        starter: 'export function negate(predicate) {\n  return () => false;\n}',
        packCode: 'export function negate(predicate) {\n  return (...args) => !predicate(...args);\n}',
        tests: 'const nonZero = ex.negate((n) => n === 0);\nassert.equal(nonZero(5), true);\nassert.equal(nonZero(0), false);',
      },
    ),
    ex(
      "challenge-before-after", "challenge", "Build a call-counting wrapper",
      "Write `spy(fn)` that returns a wrapper function `wrapped` with `wrapped.calls` (an array of argument lists) that records each call's `args` and returns `fn(...args)`.",
      'function spy(fn) {\n  return fn;\n}\n\nconst s = spy((a, b) => a + b);\nconsole.log(s(2, 3), s(4, 5), s.calls.length);',
      "5 9 2",
      ["Create `function wrapped(...args) { wrapped.calls.push(args); return fn(...args); } wrapped.calls = []; return wrapped;`."],
      'function spy(fn) {\n  function wrapped(...args) {\n    wrapped.calls.push(args);\n    return fn(...args);\n  }\n  wrapped.calls = [];\n  return wrapped;\n}\n\nconst s = spy((a, b) => a + b);\nconsole.log(s(2, 3), s(4, 5), s.calls.length);',
      "Functions are objects in JavaScript, so attaching `.calls = []` lets tests inspect call history directly.",
      {
        starter: 'export function spy(fn) {\n  return fn;\n}',
        packCode: 'export function spy(fn) {\n  function wrapped(...args) {\n    wrapped.calls.push(args);\n    return fn(...args);\n  }\n  wrapped.calls = [];\n  return wrapped;\n}',
        tests: 'const s = ex.spy((a, b) => a + b);\nassert.equal(s(2, 3), 5);\nassert.deepEqual(s.calls, [[2, 3]]);',
      },
    ),
  ],
  takeaways: [
    "Function wrappers/decorators must `return fn(...args)` to preserve return values.",
    "Callback hell (nested error-first callbacks) is why Promises and `async/await` were introduced.",
  ],
  next: { id: "m14-review", connection: "Review Module 14 with the FunctionToolkit mini project and 15-question quiz." },
  references: [
    { title: "MDN: Using Promises", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises", note: "How Promises solve callback nesting." },
  ],
});
