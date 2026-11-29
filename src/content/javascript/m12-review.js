// JavaScript course, Module 12 review.
import { review, q, qs } from "./_kit.js";

export default review({
  id: "m12-review",
  module: 12,
  title: "Module 12 review: safe parser",
  intro:
    "Review JavaScript's built-in Error types, `try`/`catch`/`finally`, selective re-throwing, `Error.cause`, and custom `Error` subclasses.",
  objectives: [
    "Choose the right Error class (`TypeError`, `RangeError`, or custom subclass)",
    "Write `try`/`catch`/`finally` without swallowing unexpected errors or returning in `finally`",
    "Chain errors with `{ cause }`",
  ],
  ids: [
    "m12-error-types",
    "m12-try-catch-finally",
    "m12-custom-errors",
  ],
  notes: [
    "SyntaxError, TypeError, ReferenceError, RangeError, URIError.",
    "try/catch/finally, selective re-throw and return-in-finally trap.",
    "Extending Error, this.name and ES2022 { cause } chaining.",
  ],
  project: {
    short: "SafeParser with custom ConfigError",
    block: {
      title: "SafeParser with ConfigError",
      goal: "Write `class ConfigError extends Error` and `loadPortConfig(jsonText)` that parses JSON, wraps `SyntaxError` in `ConfigError(..., { cause: err })`, validates `port` is an integer in `1..65535`, and returns `{ port }`.",
      requirements: [
        "Extend `Error` with `this.name = \"ConfigError\"` and `{ cause }` support",
        "Validate integer `port` in `1..65535`",
      ],
      steps: [
        "Define `ConfigError extends Error`.",
        "Parse JSON in `try/catch` and validate `data?.port`.",
      ],
      starter: 'class ConfigError extends Error {}\nfunction loadPortConfig(jsonText) {\n  return { port: 0 };\n}\nconsole.log(JSON.stringify(loadPortConfig(\'{"port":8080}\')));',
      stretch: [
        "Default missing `port` to `3000` while rejecting invalid non-integer values.",
      ],
      solution: {
        code: 'class ConfigError extends Error {\n  constructor(message, options) {\n    super(message, options);\n    this.name = "ConfigError";\n  }\n}\nfunction loadPortConfig(jsonText) {\n  let data;\n  try {\n    data = JSON.parse(jsonText);\n  } catch (err) {\n    throw new ConfigError("Malformed JSON", { cause: err });\n  }\n  const port = data?.port;\n  if (!Number.isInteger(port) || port < 1 || port > 65535) {\n    throw new ConfigError("Invalid port");\n  }\n  return { port };\n}\nconsole.log(JSON.stringify(loadPortConfig(\'{"port":8080}\')));',
        output: '{"port":8080}',
        explanation: "Fail-fast validation wraps parser errors with `{ cause }` and throws domain-clear `ConfigError`s.",
      },
    },
  },
  real: {
    lead: "Clear error boundaries and `{ cause }` chaining turn production debugging from guesswork into a 30-second fix.",
    helps: [
      "`Error.cause` lets API layers throw a clean `ServiceError` while retaining the original `SyntaxError` or network error for logs.",
      "Re-throwing unexpected error types prevents silent corruption.",
    ],
    title: "Why `return` inside `finally` caused silent data loss",
    text: "A helper that opened a transaction, ran `try { return save(); } finally { return cached; }` silently discarded exceptions thrown by `save()`! Removing `return` from `finally` ensures errors propagate normally.",
    takeaway: "Use `finally` only for cleanup; never `return` or swallow unknown errors.",
    tryIt: [
      "Inspect `err.cause` in Node.js after wrapping a `JSON.parse` `SyntaxError`.",
    ],
  },
  quiz: [
    q("basic", "Which error is thrown when accessing a property on `null` (e.g. `null.x`)?", ["ReferenceError", "SyntaxError", "TypeError", "RangeError"], 2, "Dereferencing `null` or `undefined` throws `TypeError`."),
    q("basic", "Which error is thrown by `new Array(-5)`?", ["TypeError", "RangeError", "ReferenceError", "SyntaxError"], 1, "Invalid numeric bounds throw `RangeError`."),
    q("basic", "Why should you write `throw new Error(\"msg\")` instead of `throw \"msg\"`?", ["Strings cannot be thrown", "Error objects carry `.stack`, `.name`, and satisfy `instanceof Error`", "throw \"msg\" is a SyntaxError", "Strings exit Node.js"], 1, "Always throw `Error` instances."),
    q("basic", "When does a `finally` block run?", ["Only when an error is thrown", "Only when no error is thrown", "Always—whether `try` succeeds, returns, or throws", "Never in strict mode"], 2, "`finally` runs unconditionally after `try` and any `catch`."),
    q("basic", "What does `catch { ... }` without `(err)` do (ES2019+)?", ["SyntaxError", "Catches any error without binding an unused variable", "Only catches SyntaxError", "Re-throws automatically"], 1, "Optional catch binding omits the unused parameter."),
    q("intermediate", "What happens if a `finally` block executes `return \"x\"` after `try` threw an `Error`?", ["The Error is thrown", "The `return \"x\"` in `finally` silently suppresses the thrown Error", "Both happen", "Throws SyntaxError"], 1, "Never put `return` inside `finally`."),
    q("intermediate", "How do you catch ONLY `SyntaxError` in JavaScript and let other errors propagate?", ["catch (SyntaxError err)", "In `catch (err)`, check `if (!(err instanceof SyntaxError)) throw err;`", "try { ... } catch SyntaxError", "Not possible"], 1, "JavaScript has one `catch` per `try`; filter with `instanceof` and re-throw others."),
    q("intermediate", "In a custom `class MyError extends Error`, what happens if you forget `this.name = \"MyError\"`?", ["Throws TypeError", "`err.name` defaults to `\"Error\"`", "err.message is empty", "instanceof fails"], 1, "`Error.prototype.name` is `\"Error\"` unless overridden."),
    q("intermediate", "How do you attach an underlying error when throwing a higher-level Error (ES2022)?", ["new Error(msg, oldErr)", "new Error(msg, { cause: oldErr })", "new Error(msg).wrap(oldErr)", "Error.chain(msg, oldErr)"], 1, "ES2022 standardized `{ cause }` as the options argument to `Error`."),
    q("intermediate", "Which error is thrown when reading a `let` variable in the Temporal Dead Zone?", ["TypeError", "SyntaxError", "ReferenceError", "RangeError"], 2, "Accessing an uninitialized `let`/`const` throws `ReferenceError`."),
    q("advanced", "Which error is thrown by `decodeURIComponent(\"%E0%A4%A\")`?", ["SyntaxError", "URIError", "TypeError", "RangeError"], 1, "Malformed URI encoding throws `URIError`."),
    q("advanced", "Can `try { ... } finally { ... }` exist without a `catch` block?", ["No, SyntaxError", "Yes — useful when you only want cleanup and want errors to propagate", "Only in async functions", "Only in browsers"], 1, "`try / finally` without `catch` runs cleanup and lets any thrown error propagate."),
    qs("You write `try { return 1; } finally { return 2; }`.", "What does the function return?", ["1", "2", "undefined", "Throws Error"], 1, "The `return` in `finally` overrides the `return` in `try`."),
    qs("A `catch (err) {}` block is completely empty.", "Why do code reviewers flag this?", ["SyntaxError", "It silently swallows bugs like `TypeError` and `ReferenceError`, making failures invisible", "It leaks memory", "It disables strict mode"], 1, "Never swallow unexpected errors silently."),
    q("advanced", "When passing `options` to `super(message, options)` in a custom `Error` subclass, what does that enable automatically?", ["Auto-logging", "Support for `{ cause }` on your custom error class", "Freezing the stack", "Async catching"], 1, "Forwarding `options` to `super(message, options)` lets callers pass `{ cause }` to your custom error."),
  ],
  takeaways: [
    "Throw `Error` subclasses with `this.name`, chain with `{ cause }`, re-throw unknown errors, and never `return` in `finally`.",
  ],
  next: { id: "m12-interview", connection: "Practise explaining error handling out loud in the Module 12 interview Q&A." },
});
