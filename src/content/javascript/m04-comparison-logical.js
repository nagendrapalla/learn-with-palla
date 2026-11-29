// JavaScript course, Module 4, Lesson 15: Comparison and logical operators.
import { lesson, p, ul, t, note, warn, code, ex } from "./_kit.js";

export default lesson({
  id: "m04-comparison-logical",
  n: 15,
  module: 4,
  title: "Comparison and logical operators",
  subtitle: "== vs ===, &&, ||, !, nullish coalescing ?? and short-circuit evaluation",
  intro:
    "JavaScript has two equality operators (`==` and `===`), and its logical operators (`&&`, `||`, `??`) do not just return `true` or `false`—they return one of their actual operands and short-circuit when the result is already known.",
  objectives: [
    "Explain why strict equality (`===`, `!==`) is safer than loose equality (`==`, `!=`)",
    "Predict what `a && b`, `a || b`, and `a ?? b` return for any operands",
    "Choose `??` over `||` when `0`, `false`, or `\"\"` are valid values",
  ],
  parts: [
    {
      id: "equality",
      short: "== vs ===",
      title: "Strict equality (===) vs loose equality (==)",
      minutes: 2,
      blocks: [
        p("`===` (strict equality) checks both value and type with no coercion. `==` (loose equality) converts operands of different types before comparing, leading to famous surprises (`0 == \"\"` is `true`, `\"0\" == false` is `true`). Always use `===` and `!==`."),
        code('console.log(0 == "", 0 === "");\nconsole.log(null == undefined, null === undefined);', "true false\ntrue false", { filename: "equality.mjs" }),
      ],
    },
    {
      id: "logical-and-nullish",
      short: "&&, ||, ??",
      title: "Short-circuiting and nullish coalescing (??)",
      minutes: 3,
      blocks: [
        p("`&&` and `||` return the **last evaluated operand**, stopping early (**short-circuiting**) if the left side already decides the result:"),
        ul(
          t("`a && b`", "Returns `a` if `a` is falsy; otherwise evaluates and returns `b`."),
          t("`a || b`", "Returns `a` if `a` is truthy; otherwise evaluates and returns `b`."),
          t("`a ?? b` (ES2020)", "Returns `a` unless `a` is `null` or `undefined` (nullish), in which case it returns `b`."),
        ),
        code('const port = 0;\nconsole.log(port || 3000);\nconsole.log(port ?? 3000);\nconsole.log("hi" && 42);', "3000\n0\n42", { since: "2020", filename: "nullish.mjs" }),
        warn("When || breaks on 0 or \"\"", "Using `count || 10` turns a valid `0` into `10`. Use `count ?? 10` so only `null` and `undefined` fall back to `10`."),
      ],
    },
  ],
  mistakes: [
    t("Using `||` for numeric or boolean defaults", "`false || true` returns `true`, and `0 || 5` returns `5`. Use `??` instead."),
    t("Mixing `??` with `&&` or `||` without parentheses", "`a || b ?? c` is a `SyntaxError`; wrap `(a || b) ?? c` explicitly."),
  ],
  exercises: [
    ex(
      "predict-logical-return", "predict", "What && and || actually return",
      "Decide what this script prints before running it.",
      'console.log("A" && "B");\nconsole.log(0 && "B");\nconsole.log("" || "fallback");\nconsole.log("" ?? "fallback");',
      "B\n0\nfallback\n",
      ["`\"\"` is falsy for `||`, but NOT nullish for `??`."],
      'console.log("A" && "B");\nconsole.log(0 && "B");\nconsole.log("" || "fallback");\nconsole.log("" ?? "fallback");',
      "`\"\" ?? \"fallback\"` evaluates to `\"\"` (an empty line) because `\"\"` is neither `null` nor `undefined`.",
    ),
    ex(
      "predict-short-circuit", "predict", "Short-circuit skips the right side",
      "Does `hit()` run in `false && hit()`?",
      'let calls = 0;\nfunction hit() { calls++; return true; }\nfalse && hit();\ntrue || hit();\nconsole.log(calls);',
      "0",
      ["Both `false && ...` and `true || ...` short-circuit without calling `hit()`."],
      'let calls = 0;\nfunction hit() { calls++; return true; }\nfalse && hit();\ntrue || hit();\nconsole.log(calls);',
      "Short-circuiting prevents the right-hand expression from evaluating at all.",
    ),
    ex(
      "fix-zero-default", "fix", "Preserve 0 as a valid timeout",
      "`getTimeout({ timeout: 0 })` currently returns `5000` because `0` is falsy for `||`. Replace `||` with `??` so `0` is preserved.",
      'function getTimeout(opts) {\n  return opts.timeout || 5000;\n}\nconsole.log(getTimeout({ timeout: 0 }), getTimeout({}));',
      "0 5000",
      ["Use `opts.timeout ?? 5000`."],
      'function getTimeout(opts) {\n  return opts.timeout ?? 5000;\n}\nconsole.log(getTimeout({ timeout: 0 }), getTimeout({}));',
      "`??` only falls back when `opts.timeout` is `null` or `undefined`.",
    ),
    ex(
      "complete-strict-neq", "complete", "Strict inequality",
      "Replace `___` with `!==` so `isNotZero(\"0\")` returns `true`.",
      'function isNotZero(x) {\n  return x ___ 0;\n}\nconsole.log(isNotZero("0"), isNotZero(0));',
      "true false",
      ["Use strict inequality `!==`."],
      'function isNotZero(x) {\n  return x !== 0;\n}\nconsole.log(isNotZero("0"), isNotZero(0));',
      "`\"0\" !== 0` is `true` because their types differ.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-default-port", "build", "Nullish default port",
      "Write `resolvePort(port)` that returns `port` unless it is `null` or `undefined`, in which case it returns `8080`.",
      'function resolvePort(port) {\n  return 8080;\n}\n\nconsole.log(resolvePort(0), resolvePort(null), resolvePort(undefined));',
      "0 8080 8080",
      ["Return `port ?? 8080`."],
      'function resolvePort(port) {\n  return port ?? 8080;\n}\n\nconsole.log(resolvePort(0), resolvePort(null), resolvePort(undefined));',
      "`port ?? 8080` handles `0` correctly while defaulting `null` and `undefined`.",
      {
        starter: 'export function resolvePort(port) {\n  return 8080;\n}',
        packCode: 'export function resolvePort(port) {\n  return port ?? 8080;\n}',
        tests: 'assert.equal(ex.resolvePort(0), 0);\nassert.equal(ex.resolvePort(null), 8080);\nassert.equal(ex.resolvePort(undefined), 8080);\nassert.equal(ex.resolvePort(3000), 3000);',
      },
    ),
    ex(
      "challenge-in-range", "challenge", "Inclusive range check",
      "Write `inRange(n, min, max)` returning `true` if `typeof n === \"number\" && !Number.isNaN(n) && n >= min && n <= max`.",
      'function inRange(n, min, max) {\n  return false;\n}\n\nconsole.log(inRange(5, 1, 10), inRange("5", 1, 10), inRange(NaN, 1, 10));',
      "true false false",
      ["Chain the `typeof`, `Number.isNaN`, and `>=` / `<=` checks with `&&`."],
      'function inRange(n, min, max) {\n  return typeof n === "number" && !Number.isNaN(n) && n >= min && n <= max;\n}\n\nconsole.log(inRange(5, 1, 10), inRange("5", 1, 10), inRange(NaN, 1, 10));',
      "Combining type guards with `&&` short-circuits safely before numeric comparisons.",
      {
        starter: 'export function inRange(n, min, max) {\n  return false;\n}',
        packCode: 'export function inRange(n, min, max) {\n  return typeof n === "number" && !Number.isNaN(n) && n >= min && n <= max;\n}',
        tests: 'assert.equal(ex.inRange(5, 1, 10), true);\nassert.equal(ex.inRange(1, 1, 10), true);\nassert.equal(ex.inRange("5", 1, 10), false);\nassert.equal(ex.inRange(NaN, 1, 10), false);',
      },
    ),
  ],
  takeaways: [
    "Always prefer `===` and `!==` over `==` and `!=`.",
    "`&&` and `||` return their deciding operand and short-circuit; `??` only falls back on `null` or `undefined`.",
  ],
  next: { id: "m04-optional-chaining", connection: "Next, learn optional chaining (?.) and logical assignment operators (??=, &&=, ||=)." },
  references: [
    { title: "MDN: Nullish coalescing operator (??)", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing", note: "Differences from logical OR (||)." },
  ],
});
