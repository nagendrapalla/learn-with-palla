// JavaScript course, Module 4 review.
import { review, q, qs } from "./_kit.js";

export default review({
  id: "m04-review",
  module: 4,
  title: "Module 4 review: operators and expression evaluator",
  intro:
    "Review arithmetic, `===` vs `==`, short-circuiting (`&&`, `||`, `??`), optional chaining (`?.`), logical assignment (`??=`), bitwise operators, ternary, and precedence.",
  objectives: [
    "Avoid `+` concatenation and `/` division surprises",
    "Use `===`, `??`, `?.`, and `??=` accurately",
    "Prevent operator precedence bugs with parentheses",
  ],
  ids: [
    "m04-arithmetic-assignment",
    "m04-comparison-logical",
    "m04-optional-chaining",
    "m04-bitwise-and-precedence",
  ],
  notes: [
    "Floating-point /, %, **, ++/-- and left-to-right + evaluation.",
    "=== vs ==, &&/|| return values, short-circuiting and ??.",
    "?. property/index/call forms and ??=/||=/&&=.",
    "32-bit bitwise ops, ternary expressions and precedence.",
  ],
  project: {
    short: "ExprEval config resolver",
    block: {
      title: "ExprEval Config Resolver",
      goal: "Write a `resolveConfig(input)` function that safely extracts nested user settings using `?.`, defaults missing numbers (preserving `0`) with `??`, and checks feature bitmask flags with `&`.",
      requirements: [
        "Read `input?.server?.port ?? 8080`",
        "Read `input?.server?.retries ?? 3`",
        "Check `hasLogging = ((input?.flags ?? 0) & 1) !== 0`",
      ],
      steps: [
        "Create `config-resolver.mjs`.",
        "Implement `resolveConfig(input)` returning `{ port, retries, hasLogging }`.",
      ],
      starter: 'function resolveConfig(input) {\n  return { port: 8080, retries: 3, hasLogging: false };\n}\nconsole.log(JSON.stringify(resolveConfig({ server: { port: 0 }, flags: 3 })));',
      stretch: [
        "Use `??=` to ensure `input` defaults inside a helper.",
      ],
      solution: {
        code: 'function resolveConfig(input) {\n  return {\n    port: input?.server?.port ?? 8080,\n    retries: input?.server?.retries ?? 3,\n    hasLogging: ((input?.flags ?? 0) & 1) !== 0,\n  };\n}\nconsole.log(JSON.stringify(resolveConfig({ server: { port: 0 }, flags: 3 })));',
        output: '{"port":0,"retries":3,"hasLogging":true}',
        explanation: "Combining `?.`, `??`, and `&` handles partial configs safely while preserving `0`.",
      },
    },
  },
  real: {
    lead: "Configuration merging and API payload parsing are where `?.`, `??`, and `??=` shine in everyday JavaScript.",
    helps: [
      "`port ?? 8080` never silently breaks `port: 0` (ephemeral OS-assigned port).",
      "`payload?.user?.email` avoids crashing on incomplete webhook payloads.",
    ],
    title: "Why `||` broke `retries: 0` in production configs",
    text: "Before `??` arrived in ES2020, libraries commonly wrote `retries = options.retries || 3`. When a caller explicitly passed `{ retries: 0 }` to disable retries, `0 || 3` silently turned it back into `3`—causing unexpected duplicate requests. Replacing `||` with `??` fixes this bug permanently.",
    takeaway: "Use `??` for defaults whenever `0`, `false`, or `\"\"` are valid inputs.",
    tryIt: [
      "Audit any `||` default in your own code and check whether `0` or `\"\"` could be a valid input.",
    ],
  },
  quiz: [
    q("basic", "What does `5 / 2` evaluate to in JavaScript?", ["2", "2.5", "2n", "3"], 1, "`/` always returns a floating-point `number` (`2.5`)."),
    q("basic", "What does `1 + 2 + \"3\"` evaluate to?", ["\"123\"", "\"33\"", "6", "NaN"], 1, "`1 + 2` runs first (`3`), then `3 + \"3\"` concatenates to `\"33\"`."),
    q("basic", "Which operator checks equality without type coercion?", ["==", "=", "===", "~="], 2, "`===` compares both type and value."),
    q("basic", "What does `0 ?? 42` evaluate to?", ["42", "0", "undefined", "false"], 1, "`0` is not nullish (`null` or `undefined`), so `??` returns `0`."),
    q("basic", "What does `\"\" || \"guest\"` evaluate to?", ["\"\"", "\"guest\"", "true", "undefined"], 1, "`\"\"` is falsy, so `||` falls back to `\"guest\"`."),
    q("intermediate", "What does `const x = null; x?.name` evaluate to?", ["Throws TypeError", "null", "undefined", "false"], 2, "Optional chaining always returns `undefined` when the left side is nullish."),
    q("intermediate", "What happens if you run `const a = {}; a.x ??= 5; a.x ??= 9;`?", ["a.x is 9", "a.x is 5", "a.x is undefined", "Throws SyntaxError"], 1, "After the first `??=`, `a.x` is `5` (non-nullish), so the second `??=` does nothing."),
    q("intermediate", "What does `\"hi\" && 123` return?", ["true", "\"hi\"", "123", "false"], 2, "Because `\"hi\"` is truthy, `&&` evaluates and returns the right operand `123`."),
    q("intermediate", "What does `let x = 2; console.log(x++);` print?", ["3", "2", "1", "undefined"], 1, "Postfix `x++` returns the original value `2` before incrementing `x` to `3`."),
    q("intermediate", "Which expression is a `SyntaxError`?", ["(a || b) ?? c", "a || (b ?? c)", "a || b ?? c", "a ?? (b && c)"], 2, "ES2020 forbids mixing `??` directly with `&&` or `||` without parentheses."),
    q("advanced", "What does `\"Score: \" + false ? \"A\" : \"B\"` evaluate to?", ["\"Score: B\"", "\"A\"", "\"B\"", "\"Score: A\""], 1, "`+` binds tighter than `? :`, so `\"Score: false\"` (truthy) selects `\"A\"`."),
    q("advanced", "How many bits do JavaScript's bitwise operators (`&`, `|`, `<<`) operate on?", ["64-bit float", "32-bit integer", "8-bit byte", "53-bit safe integer"], 1, "Operands are converted to 32-bit integers via ToInt32 (or ToUint32 for `>>>`)."),
    qs("You write `const fn = null; fn?.();`.", "What happens?", ["Throws TypeError: fn is not a function", "Returns undefined without throwing", "Returns null", "Throws ReferenceError"], 1, "Optional call `?.()` checks for `null`/`undefined` and short-circuits to `undefined`."),
    qs("You write `const p = { n: 0 }; p.n ||= 10;`.", "What is `p.n` afterward?", ["0", "10", "undefined", "true"], 1, "`0` is falsy, so `||=` assigns `10`. Use `??=` to keep `0`."),
    q("advanced", "What does `-1 >>> 0` return?", ["-1", "0", "4294967295", "2147483647"], 2, "Unsigned right shift by `0` converts `-1` to an unsigned 32-bit integer (`2^32 - 1`)."),
  ],
  takeaways: [
    "Prefer `===` and `??`; use `?.` for nullable chains; add parentheses when mixing `+` with `? :`.",
  ],
  next: { id: "m04-interview", connection: "Practise explaining these operator rules out loud in the Module 4 interview Q&A." },
});
