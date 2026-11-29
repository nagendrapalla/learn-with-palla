// JavaScript course, Module 12, Lesson 45: Error types and the Error object.
import { lesson, p, table, warn, pack, code, ex } from "./_kit.js";

export default lesson({
  id: "m12-error-types",
  n: 45,
  module: 12,
  packTitle: "Module 12: JavaScript Error Handling",
  title: "Error types and the Error object",
  subtitle: "SyntaxError, TypeError, ReferenceError, RangeError; message, name, stack",
  intro:
    "When something goes wrong at runtime, JavaScript constructs an `Error` object with `.name`, `.message`, and `.stack`. Recognizing the built-in error subclasses tells you immediately what kind of bug occurred.",
  objectives: [
    "Identify `SyntaxError`, `ReferenceError`, `TypeError`, `RangeError`, and `URIError`",
    "Inspect `err.name`, `err.message`, and `err.stack`",
    "Throw descriptive `Error` (or `TypeError`/`RangeError`) objects with `throw new ...`",
  ],
  introExtra: [
    pack("m12", "Module 12 practice pack", "Starter functions and Node tests for Module 12."),
  ],
  parts: [
    {
      id: "error-types",
      short: "Built-in Error types",
      title: "The built-in Error subclasses",
      minutes: 3,
      blocks: [
        table(
          ["Error Type", "When it occurs"],
          ["`SyntaxError`", "Invalid JavaScript grammar or malformed `JSON.parse` input"],
          ["`ReferenceError`", "Reading an undeclared variable or accessing `let`/`const` in TDZ"],
          ["`TypeError`", "Wrong value type (calling a non-function, reading property of `null`/`undefined`)"],
          ["`RangeError`", "Number out of valid range (`new Array(-1)`, `(1).toFixed(200)`, stack overflow)"],
          ["`URIError`", "Malformed URI passed to `decodeURIComponent(\"%\")`"],
        ),
        code('try {\n  null.foo;\n} catch (err) {\n  console.log(err.name, "|", err.message.length > 0, "|", err instanceof TypeError);\n}', "TypeError | true | true", { filename: "error-types.mjs" }),
        warn("Always throw Error objects, not strings", "Throwing `throw \"bad input\"` loses the stack trace! Always write `throw new Error(\"bad input\")` (or `TypeError` / `RangeError`)."),
      ],
    },
  ],
  mistakes: [
    { title: "Throwing a plain string (`throw \"oops\"`)", text: "Plain strings have no `.stack` and fail `err instanceof Error` checks." },
  ],
  exercises: [
    ex(
      "predict-range-error", "predict", "RangeError on negative array length",
      "Decide what error type `new Array(-1)` throws.",
      'try {\n  new Array(-1);\n} catch (err) {\n  console.log(err.name);\n}',
      "RangeError",
      ["Negative array length is out of numeric bounds -> `RangeError`."],
      'try {\n  new Array(-1);\n} catch (err) {\n  console.log(err.name);\n}',
      "`new Array(-1)` throws `RangeError: Invalid array length`.",
    ),
    ex(
      "predict-uri-error", "predict", "URIError on malformed %",
      "What error does `decodeURIComponent(\"%\")` throw?",
      'try {\n  decodeURIComponent("%");\n} catch (err) {\n  console.log(err.name);\n}',
      "URIError",
      ["A lone `%` is invalid percent-encoding -> `URIError`."],
      'try {\n  decodeURIComponent("%");\n} catch (err) {\n  console.log(err.name);\n}',
      "`decodeURIComponent` throws `URIError` on malformed `%` sequences.",
    ),
    ex(
      "fix-throw-string", "fix", "Throw an Error object instead of a string",
      "`requirePositive(-1)` throws a plain string, so `err instanceof Error` is `false`. Change it to `throw new RangeError(\"must be > 0\")`.",
      'function requirePositive(n) {\n  if (n <= 0) throw "must be > 0";\n  return n;\n}\ntry { requirePositive(-1); } catch (e) { console.log(e instanceof Error, e.name); }',
      "true RangeError",
      ["Use `throw new RangeError(\"must be > 0\")`."],
      'function requirePositive(n) {\n  if (n <= 0) throw new RangeError("must be > 0");\n  return n;\n}\ntry { requirePositive(-1); } catch (e) { console.log(e instanceof Error, e.name); }',
      "Throwing `RangeError` preserves `.stack`, `.name`, and `instanceof Error`.",
    ),
    ex(
      "complete-error-props", "complete", "Read Error name and message",
      "Replace `___` so it prints `TypeError: boom`.",
      'const err = new TypeError("boom");\nconsole.log(`${err.___}: ${err.message}`);',
      "TypeError: boom",
      ["Read `err.name`."],
      'const err = new TypeError("boom");\nconsole.log(`${err.name}: ${err.message}`);',
      "Every `Error` instance exposes `.name` and `.message`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-assert-type", "build", "Validate argument type",
      "Write `requireString(val)` that throws `new TypeError(\"Expected string\")` if `typeof val !== \"string\"`, otherwise returns `val`.",
      'function requireString(val) {\n  return val;\n}\n\nconsole.log(requireString("ok"));',
      "ok",
      ["Check `if (typeof val !== \"string\") throw new TypeError(\"Expected string\");`."],
      'function requireString(val) {\n  if (typeof val !== "string") throw new TypeError("Expected string");\n  return val;\n}\n\nconsole.log(requireString("ok"));',
      "Validating types at function entry produces clear `TypeError`s instead of cryptic failures later.",
      {
        starter: 'export function requireString(val) {\n  return val;\n}',
        packCode: 'export function requireString(val) {\n  if (typeof val !== "string") throw new TypeError("Expected string");\n  return val;\n}',
        tests: 'assert.equal(ex.requireString("ok"), "ok");\nassert.throws(() => ex.requireString(123), TypeError);',
      },
    ),
    ex(
      "challenge-check-port", "challenge", "Validate port range",
      "Write `validatePort(port)` that throws `TypeError` if `!Number.isInteger(port)`, throws `RangeError` if `port < 1 || port > 65535`, and otherwise returns `port`.",
      'function validatePort(port) {\n  return port;\n}\n\nconsole.log(validatePort(8080));',
      "8080",
      ["Check `Number.isInteger(port)` first for `TypeError`, then `port < 1 || port > 65535` for `RangeError`."],
      'function validatePort(port) {\n  if (!Number.isInteger(port)) throw new TypeError("Port must be an integer");\n  if (port < 1 || port > 65535) throw new RangeError("Port out of range");\n  return port;\n}\n\nconsole.log(validatePort(8080));',
      "Separating `TypeError` (wrong type) from `RangeError` (out of bounds) follows ECMAScript's own conventions.",
      {
        starter: 'export function validatePort(port) {\n  return port;\n}',
        packCode: 'export function validatePort(port) {\n  if (!Number.isInteger(port)) throw new TypeError("Port must be an integer");\n  if (port < 1 || port > 65535) throw new RangeError("Port out of range");\n  return port;\n}',
        tests: 'assert.equal(ex.validatePort(8080), 8080);\nassert.throws(() => ex.validatePort("8080"), TypeError);\nassert.throws(() => ex.validatePort(70000), RangeError);',
      },
    ),
  ],
  takeaways: [
    "Use `TypeError` for wrong types, `RangeError` for out-of-range numbers, and always `throw new ...Error(...)`.",
  ],
  next: { id: "m12-try-catch-finally", connection: "Next, master try, catch, finally, return-in-finally traps, and re-throwing." },
  references: [
    { title: "MDN: Error", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error", note: "Built-in Error types and properties." },
  ],
});
