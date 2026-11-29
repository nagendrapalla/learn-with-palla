// JavaScript course, Module 12, Lesson 46: try, catch, finally and re-throwing.
import { lesson, p, warn, code, ex } from "./_kit.js";

export default lesson({
  id: "m12-try-catch-finally",
  n: 46,
  module: 12,
  title: "try, catch, finally and re-throwing",
  subtitle: "Catching by type, finally guarantees, re-throwing and error propagation",
  intro:
    "`try / catch / finally` lets you recover from expected failures, clean up resources unconditionally in `finally`, and re-throw unexpected errors so bugs are never silently swallowed.",
  objectives: [
    "Handle expected errors in `catch` (including ES2019 optional catch binding `catch { ... }`)",
    "Re-throw errors you cannot handle (`if (!(err instanceof SyntaxError)) throw err;`)",
    "Explain why `return` inside `finally` overrides `try`/`catch` returns and thrown errors",
  ],
  parts: [
    {
      id: "try-catch-rethrow",
      short: "try / catch / re-throw",
      title: "Selective catching and re-throwing",
      minutes: 3,
      blocks: [
        p("JavaScript has a single `catch (err)` clause per `try` (unlike Java's multi-catch). To handle only one error type, check `err instanceof ...` and **re-throw** everything else:"),
        code('function parseOrThrow(raw) {\n  try {\n    return JSON.parse(raw);\n  } catch (err) {\n    if (err instanceof SyntaxError) return { error: "bad json" };\n    throw err;\n  }\n}\nconsole.log(JSON.stringify(parseOrThrow("{")));', '{"error":"bad json"}', { filename: "selective-catch.mjs" }),
      ],
    },
    {
      id: "finally-trap",
      short: "finally",
      title: "finally guarantees and the return-in-finally trap",
      minutes: 2,
      blocks: [
        p("`finally` **always** runs whether `try` succeeded, `try` returned, or `catch` threw. Never put a `return` inside `finally`—it silently overrides any `return` or `throw` from `try`/`catch`!"),
        code('function trap() {\n  try {\n    return "from try";\n  } finally {\n    // Avoid returning in finally!\n  }\n}\nconsole.log(trap());', "from try", { filename: "finally-ok.mjs" }),
        warn("Never return or throw in finally", "A `return` inside `finally` discards both the `try` return value AND any uncaught exception!"),
      ],
    },
  ],
  mistakes: [
    { title: "Writing an empty `catch (e) {}` block", text: "Silently swallowing all errors hides real `TypeError`s and `ReferenceError`s." },
    { title: "Returning inside `finally`", text: "Overrides `try`/`catch` return values and swallows thrown exceptions." },
  ],
  exercises: [
    ex(
      "predict-finally-order", "predict", "finally runs even after return",
      "Decide what this script prints before running it.",
      'function demo() {\n  try {\n    console.log("try");\n    return "done";\n  } finally {\n    console.log("finally");\n  }\n}\nconsole.log(demo());',
      "try\nfinally\ndone",
      ["`finally` executes right before `demo()` actually returns `\"done\"`."],
      'function demo() {\n  try {\n    console.log("try");\n    return "done";\n  } finally {\n    console.log("finally");\n  }\n}\nconsole.log(demo());',
      "`finally` always runs before the function hands `" + "done" + "` back to the caller.",
    ),
    ex(
      "predict-finally-trap", "predict", "return in finally trap",
      "What does `tricky()` return when `finally` has `return`?",
      'function tricky() {\n  try {\n    throw new Error("boom");\n  } finally {\n    return "swallowed";\n  }\n}\nconsole.log(tricky());',
      "swallowed",
      ["A `return` inside `finally` suppresses the thrown error!"],
      'function tricky() {\n  try {\n    throw new Error("boom");\n  } finally {\n    return "swallowed";\n  }\n}\nconsole.log(tricky());',
      "This is why linters forbid `return` inside `finally` (`no-unsafe-finally`).",
    ),
    ex(
      "fix-rethrow", "fix", "Don't swallow unexpected errors",
      "`runSafe` catches `ReferenceError` by mistake and returns `null`. Re-throw if `!(err instanceof SyntaxError)`.",
      'function parseOnlySyntax(fn) {\n  try {\n    return fn();\n  } catch (err) {\n    return null;\n  }\n}\ntry {\n  parseOnlySyntax(() => { throw new TypeError("bug"); });\n} catch (e) {\n  console.log("rethrown:", e.name);\n}',
      "rethrown: TypeError",
      ["Add `if (!(err instanceof SyntaxError)) throw err;` inside `catch`."],
      'function parseOnlySyntax(fn) {\n  try {\n    return fn();\n  } catch (err) {\n    if (!(err instanceof SyntaxError)) throw err;\n    return null;\n  }\n}\ntry {\n  parseOnlySyntax(() => { throw new TypeError("bug"); });\n} catch (e) {\n  console.log("rethrown:", e.name);\n}',
      "Re-throwing unexpected error types prevents masking real bugs.",
    ),
    ex(
      "complete-optional-catch", "complete", "Optional catch binding (ES2019)",
      "Replace `___` so `isJson(s)` uses `catch { return false; }` without binding an unused variable.",
      'function isJson(s) {\n  try {\n    JSON.parse(s);\n    return true;\n  } ___ {\n    return false;\n  }\n}\nconsole.log(isJson(\'{"a":1}\'), isJson("{bad"));',
      "true false",
      ["Write `catch` without parentheses."],
      'function isJson(s) {\n  try {\n    JSON.parse(s);\n    return true;\n  } catch {\n    return false;\n  }\n}\nconsole.log(isJson(\'{"a":1}\'), isJson("{bad"));',
      "ES2019 allows omitting `(err)` when the error object isn't needed.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-with-cleanup", "build", "Always run cleanup in finally",
      "Write `withLock(resource, fn)` that sets `resource.locked = true`, returns `fn()`, and always sets `resource.locked = false` in `finally` even if `fn()` throws.",
      'function withLock(resource, fn) {\n  return fn();\n}\n\nconst r = { locked: false };\ntry { withLock(r, () => { throw new Error("fail"); }); } catch {}\nconsole.log(r.locked);',
      "false",
      ["Set `resource.locked = true;` before `try { return fn(); } finally { resource.locked = false; }`."],
      'function withLock(resource, fn) {\n  resource.locked = true;\n  try {\n    return fn();\n  } finally {\n    resource.locked = false;\n  }\n}\n\nconst r = { locked: false };\ntry { withLock(r, () => { throw new Error("fail"); }); } catch {}\nconsole.log(r.locked);',
      "`finally` guarantees `resource.locked` resets to `false` whether `fn` returns or throws.",
      {
        starter: 'export function withLock(resource, fn) {\n  return fn();\n}',
        packCode: 'export function withLock(resource, fn) {\n  resource.locked = true;\n  try {\n    return fn();\n  } finally {\n    resource.locked = false;\n  }\n}',
        tests: 'const r = { locked: false };\nassert.equal(ex.withLock(r, () => 42), 42);\nassert.equal(r.locked, false);\nassert.throws(() => ex.withLock(r, () => { throw new Error("x"); }));\nassert.equal(r.locked, false);',
      },
    ),
    ex(
      "challenge-retry-sync", "challenge", "Retry a flaky function up to n times",
      "Write `retrySync(fn, attempts)` that calls `fn()` up to `attempts` times, returning on the first success and re-throwing the last error if all attempts fail.",
      'function retrySync(fn, attempts) {\n  return fn();\n}\n\nlet n = 0;\nconsole.log(retrySync(() => (++n < 3 ? (() => { throw new Error("nope"); })() : "ok"), 3));',
      "ok",
      ["Loop `i = 0 .. attempts - 1`: `try { return fn(); } catch (err) { if (i === attempts - 1) throw err; }`."],
      'function retrySync(fn, attempts) {\n  for (let i = 0; i < attempts; i++) {\n    try {\n      return fn();\n    } catch (err) {\n      if (i === attempts - 1) throw err;\n    }\n  }\n}\n\nlet n = 0;\nconsole.log(retrySync(() => (++n < 3 ? (() => { throw new Error("nope"); })() : "ok"), 3));',
      "Re-throwing on `i === attempts - 1` preserves the original error if all retries fail.",
      {
        starter: 'export function retrySync(fn, attempts) {\n  return fn();\n}',
        packCode: 'export function retrySync(fn, attempts) {\n  for (let i = 0; i < attempts; i++) {\n    try {\n      return fn();\n    } catch (err) {\n      if (i === attempts - 1) throw err;\n    }\n  }\n}',
        tests: 'let tries = 0;\nassert.equal(ex.retrySync(() => (++tries < 2 ? (() => { throw new Error("e"); })() : "ok"), 3), "ok");\nassert.throws(() => ex.retrySync(() => { throw new RangeError("fail"); }, 2), RangeError);',
      },
    ),
  ],
  takeaways: [
    "Check `err instanceof ...` inside `catch` and re-throw unexpected errors.",
    "Use `finally` for cleanup, and never `return` inside `finally`.",
  ],
  next: { id: "m12-custom-errors", connection: "Next, finish Module 12 with custom Error classes and Error.cause chaining." },
  references: [
    { title: "MDN: try...catch", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch", note: "catch binding and finally semantics." },
  ],
});
