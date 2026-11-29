// JavaScript course, Module 12, Lesson 47: Custom errors and error patterns.
import { lesson, p, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m12-custom-errors",
  n: 47,
  module: 12,
  title: "Custom errors and error patterns",
  subtitle: "Extending Error, error hierarchies, fail-fast vs fail-safe and best practices",
  intro:
    "Domain-specific error classes (`class ValidationError extends Error`) let callers distinguish validation failures from unexpected bugs with `instanceof`, while ES2022 `{ cause }` preserves the original lower-level error.",
  objectives: [
    "Define custom error classes extending `Error` with `this.name = this.constructor.name`",
    "Chain underlying errors with `new Error(msg, { cause: err })` (ES2022)",
    "Choose between fail-fast (validate and throw early) and fail-safe (fallback at boundaries)",
  ],
  parts: [
    {
      id: "custom-error-class",
      short: "Custom errors",
      title: "Extending Error and Error.cause",
      minutes: 3,
      blocks: [
        p("When extending `Error`, call `super(message, options)` and set `this.name = \"ValidationError\"` (or `this.constructor.name`) so logs show your class name instead of generic `Error`:"),
        code('class ValidationError extends Error {\n  constructor(message, field, options) {\n    super(message, options);\n    this.name = "ValidationError";\n    this.field = field;\n  }\n}\nconst err = new ValidationError("Required", "email");\nconsole.log(err.name, err.field, err instanceof Error);', "ValidationError email true", { since: "2022", filename: "custom-error.mjs" }),
        note("Chaining with { cause }", "ES2022 added `new Error(\"Config load failed\", { cause: originalErr })` so you can add high-level context while preserving `err.cause` for debugging."),
      ],
    },
  ],
  mistakes: [
    { title: "Forgetting `this.name = \"MyError\"` in a custom Error subclass", text: "Without setting `this.name`, `err.name` defaults to `\"Error\"` instead of your class name." },
  ],
  exercises: [
    ex(
      "predict-instanceof-err", "predict", "Custom error instanceof checks",
      "Decide what `err instanceof AppError` and `err instanceof Error` print.",
      'class AppError extends Error {\n  constructor(msg) { super(msg); this.name = "AppError"; }\n}\nconst err = new AppError("denied");\nconsole.log(err instanceof AppError, err instanceof Error, err.name);',
      "true true AppError",
      ["Subclasses of `Error` satisfy both `instanceof AppError` and `instanceof Error`."],
      'class AppError extends Error {\n  constructor(msg) { super(msg); this.name = "AppError"; }\n}\nconst err = new AppError("denied");\nconsole.log(err instanceof AppError, err instanceof Error, err.name);',
      "`extends Error` preserves the full prototype chain.",
    ),
    ex(
      "predict-cause", "predict", "Error.cause chaining",
      "What does `wrapped.cause.message` print?",
      'const root = new SyntaxError("bad token");\nconst wrapped = new Error("parse failed", { cause: root });\nconsole.log(wrapped.message, "|", wrapped.cause.message);',
      "parse failed | bad token",
      ["`wrapped.cause` holds `root`."],
      'const root = new SyntaxError("bad token");\nconst wrapped = new Error("parse failed", { cause: root });\nconsole.log(wrapped.message, "|", wrapped.cause.message);',
      "ES2022 `{ cause }` attaches the underlying error cleanly.",
    ),
    ex(
      "fix-custom-name", "fix", "Set custom error name",
      "`new NotFoundError(\"user\").name` prints `\"Error\"`. Set `this.name = \"NotFoundError\"` in the constructor.",
      'class NotFoundError extends Error {\n  constructor(msg) {\n    super(msg);\n  }\n}\nconsole.log(new NotFoundError("user").name);',
      "NotFoundError",
      ["Add `this.name = \"NotFoundError\";` after `super(msg);`."],
      'class NotFoundError extends Error {\n  constructor(msg) {\n    super(msg);\n    this.name = "NotFoundError";\n  }\n}\nconsole.log(new NotFoundError("user").name);',
      "Setting `this.name` ensures stack traces and logs display `NotFoundError`.",
    ),
    ex(
      "complete-cause", "complete", "Preserve original error cause",
      "Replace `___` so `loadUser` wraps `err` using `{ cause: err }`.",
      'function loadUser() {\n  try {\n    JSON.parse("{");\n  } catch (err) {\n    throw new Error("User load failed", { ___: err });\n  }\n}\ntry { loadUser(); } catch (e) { console.log(e.cause instanceof SyntaxError); }',
      "true",
      ["Use key `cause`."],
      'function loadUser() {\n  try {\n    JSON.parse("{");\n  } catch (err) {\n    throw new Error("User load failed", { cause: err });\n  }\n}\ntry { loadUser(); } catch (e) { console.log(e.cause instanceof SyntaxError); }',
      "`{ cause: err }` links the low-level `SyntaxError` to the high-level error.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-http-error", "build", "Build an HttpError class",
      "Write `class HttpError extends Error` whose `constructor(status, message)` sets `super(message)`, `this.name = \"HttpError\"`, and `this.status = status`.",
      'class HttpError extends Error {\n  constructor(status, message) {\n    super(message);\n  }\n}\n\nconst e = new HttpError(404, "Missing");\nconsole.log(e.name, e.status, e.message);',
      "HttpError 404 Missing",
      ["Set `this.name = \"HttpError\";` and `this.status = status;`."],
      'class HttpError extends Error {\n  constructor(status, message) {\n    super(message);\n    this.name = "HttpError";\n    this.status = status;\n  }\n}\n\nconst e = new HttpError(404, "Missing");\nconsole.log(e.name, e.status, e.message);',
      "Attaching structured fields like `.status` lets callers handle HTTP errors cleanly.",
      {
        starter: 'export class HttpError extends Error {\n  constructor(status, message) {\n    super(message);\n  }\n}',
        packCode: 'export class HttpError extends Error {\n  constructor(status, message) {\n    super(message);\n    this.name = "HttpError";\n    this.status = status;\n  }\n}',
        tests: 'const e = new ex.HttpError(404, "Missing");\nassert.equal(e instanceof Error, true);\nassert.equal(e.name, "HttpError");\nassert.equal(e.status, 404);',
      },
    ),
    ex(
      "challenge-wrap-parse", "challenge", "Wrap JSON parse failure with cause",
      "Write `parseConfigStrict(text)` that parses `text` and on failure throws `new Error(\"Invalid config JSON\", { cause: err })`.",
      'function parseConfigStrict(text) {\n  return JSON.parse(text);\n}\n\ntry { parseConfigStrict("{bad"); } catch (e) { console.log(e.message, "|", e.cause instanceof SyntaxError); }',
      "Invalid config JSON | true",
      ["Wrap `JSON.parse(text)` in `try` and in `catch (err)` throw `new Error(\"Invalid config JSON\", { cause: err })`."],
      'function parseConfigStrict(text) {\n  try {\n    return JSON.parse(text);\n  } catch (err) {\n    throw new Error("Invalid config JSON", { cause: err });\n  }\n}\n\ntry { parseConfigStrict("{bad"); } catch (e) { console.log(e.message, "|", e.cause instanceof SyntaxError); }',
      "Wrapping with `{ cause: err }` keeps both the friendly domain message and the underlying parser error.",
      {
        starter: 'export function parseConfigStrict(text) {\n  return JSON.parse(text);\n}',
        packCode: 'export function parseConfigStrict(text) {\n  try {\n    return JSON.parse(text);\n  } catch (err) {\n    throw new Error("Invalid config JSON", { cause: err });\n  }\n}',
        tests: 'assert.deepEqual(ex.parseConfigStrict(\'{"ok":true}\'), { ok: true });\nassert.throws(() => ex.parseConfigStrict("{bad"), (e) => e.message === "Invalid config JSON" && e.cause instanceof SyntaxError);',
      },
    ),
  ],
  takeaways: [
    "Extend `Error`, call `super(message, options)`, and set `this.name`.",
    "Use ES2022 `{ cause: err }` when re-throwing with higher-level context.",
  ],
  next: { id: "m12-review", connection: "Review Module 12 with the SafeParser mini project and 15-question quiz." },
  references: [
    { title: "MDN: Error.prototype.cause", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/cause", note: "ES2022 error chaining." },
  ],
});
