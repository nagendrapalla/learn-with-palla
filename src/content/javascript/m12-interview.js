// JavaScript course, Module 12 interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m12-interview",
  module: 12,
  title: "Module 12 interview questions",
  about: "built-in error types, try/catch/finally and custom Error classes",
  basic: [
    a("What is the difference between `TypeError`, `ReferenceError`, and `RangeError`?", "basic", [
      "`ReferenceError` occurs when referencing an undeclared or TDZ variable. `TypeError` occurs when a value is the wrong type (e.g., `null.x` or calling a non-function). `RangeError` occurs when a numeric value is outside allowed bounds (e.g., `new Array(-1)` or stack overflow).",
    ]),
    a("Why should you throw `new Error(\"...\")` instead of throwing a string?", "basic", [
      "An `Error` instance captures `.stack` (the call stack trace) and `.name`, and works with `err instanceof Error` checks. A thrown string has no stack trace.",
    ]),
    a("Does `finally` run if `try` executes a `return` statement?", "basic", [
      "Yes. `finally` always runs before the function returns to its caller.",
    ]),
    a("Can you use `try` and `finally` without `catch`?", "basic", [
      "Yes. `try { ... } finally { cleanup(); }` runs cleanup unconditionally while letting any thrown error propagate to the caller.",
    ]),
  ],
  intermediate: [
    a("How do you catch only one specific error type in JavaScript?", "intermediate", [
      "JavaScript has a single `catch (err)` per `try`. Check `if (!(err instanceof SyntaxError)) throw err;` to re-throw unexpected errors.",
    ]),
    a("Why is returning inside a `finally` block considered a bug?", "intermediate", [
      "A `return` inside `finally` silently overrides any `return` value from `try`/`catch` AND swallows any exception thrown in `try` or `catch`.",
    ], code('function f() {\n  try { throw new Error("boom"); } finally { return "oops"; }\n}\nconsole.log(f());', "oops")),
    a("How do you create a custom error class in modern JavaScript?", "intermediate", [
      "Extend `Error`, call `super(message, options)` in the constructor, and set `this.name = \"MyError\"` (plus any custom fields like `this.status`).",
    ]),
    a("What is `Error.cause` (ES2022) and why is it useful?", "intermediate", [
      "Passing `{ cause: originalError }` as the second argument to `new Error(msg, { cause })` lets you wrap a low-level error with high-level context while preserving the original error for debugging.",
    ]),
    a("What does `catch { ... }` without parentheses do?", "intermediate", [
      "ES2019 optional catch binding lets you omit `(err)` when you don't need to inspect the error object.",
    ]),
  ],
  advanced: [
    a("What happens if an error is thrown inside a `setTimeout` callback wrapped in an outer `try/catch`?", "advanced", [
      "The outer `try/catch` will NOT catch it! By the time the timer fires, the synchronous `try` block has already exited the call stack. Async errors must be caught inside the callback or via Promise `.catch()` / `try/catch` around `await`.",
    ]),
    a("What is the difference between fail-fast and fail-safe error handling?", "advanced", [
      "Fail-fast validates inputs immediately and throws early so bugs surface close to their source. Fail-safe catches expected failures at system boundaries (like parsing optional user preferences) and returns a safe fallback.",
    ]),
    a("Why does `AggregateError` exist (ES2021)?", "advanced", [
      "`AggregateError` wraps multiple errors in `.errors`—used by `Promise.any()` when all input Promises reject.",
    ]),
    a("How can you serialize an `Error` object cleanly for logging?", "advanced", [
      "`JSON.stringify(new Error(\"x\"))` returns `\"{}\"` because `message` and `stack` are non-enumerable! Explicitly extract `{ name: err.name, message: err.message, stack: err.stack, cause: err.cause }`.",
    ]),
  ],
  takeaways: [
    "Know built-in Error subclasses, `finally` return traps, `Error.cause`, and why `JSON.stringify(err)` is `\"{}\"`.",
  ],
  next: { id: "m13-overview", connection: "Continue to Module 13 to build eight standalone Level 1 JavaScript projects." },
});
