// JavaScript course, Module 6, Lesson 23: Guard clauses and optional chaining.
import { lesson, p, pair, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m06-guard-clauses",
  n: 23,
  module: 6,
  title: "Guard clauses and optional chaining",
  subtitle: "Early return, fail-fast pattern, ?. for safe property access and readable conditions",
  intro:
    "Deeply nested `if { if { if { ... } } }` pyramids make the main logic hard to spot. Guard clauses handle invalid or edge cases up front and return early, leaving the happy path flat at indentation level 1.",
  objectives: [
    "Refactor nested `if/else` pyramids into flat guard clauses with early `return`",
    "Combine `?.` and `??` inside guard conditions cleanly",
    "Apply fail-fast checks before running main business logic",
  ],
  parts: [
    {
      id: "guard-pattern",
      short: "Guard clauses",
      title: "Flattening pyramids with early returns",
      minutes: 3,
      blocks: [
        p("Compare the nested arrow-shaped code with the guard-clause version—both compute the exact same result, yet the second reads like a checklist:"),
        code('function processOrder(order) {\n  if (!order) return "missing order";\n  if (!order.paid) return "unpaid";\n  if ((order.items?.length ?? 0) === 0) return "empty";\n  return `shipped ${order.items.length}`;\n}\nconsole.log(processOrder(null), "|", processOrder({ paid: true, items: ["book"] }));', "missing order | shipped 1", { filename: "guard-clauses.mjs" }),
        pair(
          "Nested pyramid",
          ["Indents deeper with every check", "Separates the `else` message far from its `if`"],
          "Guard clauses",
          ["Rejects invalid cases at the top", "Keeps the happy path unindented at the bottom"],
        ),
      ],
    },
  ],
  mistakes: [
    { title: "Using `if (!x)` when `0` is valid", text: "Always guard `if (x == null)` or `if (typeof x !== \"number\")` when `0` or `\"\"` is allowed." },
  ],
  exercises: [
    ex(
      "predict-guard-order", "predict", "Which guard fires first?",
      "Decide what `validate(user)` returns for `{ active: false }`.",
      'function validate(user) {\n  if (!user) return "no user";\n  if (!user.active) return "inactive";\n  if (!user.email) return "no email";\n  return "ok";\n}\nconsole.log(validate({ active: false }));',
      "inactive",
      ["The second guard `!user.active` triggers and returns immediately before `!user.email` is checked."],
      'function validate(user) {\n  if (!user) return "no user";\n  if (!user.active) return "inactive";\n  if (!user.email) return "no email";\n  return "ok";\n}\nconsole.log(validate({ active: false }));',
      "Guard clauses exit on the first failing condition.",
    ),
    ex(
      "predict-opt-guard", "predict", "Optional chaining in a guard",
      "What does `canEdit(null)` print?",
      'function canEdit(user) {\n  if (user?.role !== "admin") return false;\n  return true;\n}\nconsole.log(canEdit(null), canEdit({ role: "admin" }));',
      "false true",
      ["`null?.role` is `undefined`, and `undefined !== \"admin\"` is `true`."],
      'function canEdit(user) {\n  if (user?.role !== "admin") return false;\n  return true;\n}\nconsole.log(canEdit(null), canEdit({ role: "admin" }));',
      "`user?.role !== \"admin\"` safely rejects `null` and non-admins in one guard.",
    ),
    ex(
      "fix-zero-guard", "fix", "Allow score 0 in guard clause",
      "`formatScore(0)` returns `\"missing\"` because `!score` treats `0` as falsy. Fix the guard using `score == null`.",
      'function formatScore(score) {\n  if (!score) return "missing";\n  return `Score: ${score}`;\n}\nconsole.log(formatScore(0), formatScore(null));',
      "Score: 0 missing",
      ["Replace `!score` with `score == null` (or `score === null || score === undefined`)."],
      'function formatScore(score) {\n  if (score == null) return "missing";\n  return `Score: ${score}`;\n}\nconsole.log(formatScore(0), formatScore(null));',
      "Checking `score == null` guards `null` and `undefined` while allowing `0`.",
    ),
    ex(
      "complete-guard", "complete", "Early return guard",
      "Replace `___` so `safeDivide(a, b)` returns `null` when `b === 0`.",
      'function safeDivide(a, b) {\n  if (b === 0) ___;\n  return a / b;\n}\nconsole.log(safeDivide(10, 0), safeDivide(10, 2));',
      "null 5",
      ["Write `return null`."],
      'function safeDivide(a, b) {\n  if (b === 0) return null;\n  return a / b;\n}\nconsole.log(safeDivide(10, 0), safeDivide(10, 2));',
      "An early `return null` prevents division by zero (`Infinity` / `NaN`).",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-can-checkout", "build", "Flat checkout validator",
      "Write `canCheckout(cart)` using guard clauses: return `\"no cart\"` if `!cart`, `\"empty\"` if `(cart.items?.length ?? 0) === 0`, `\"unverified\"` if `!cart.verified`, and `\"ready\"` otherwise.",
      'function canCheckout(cart) {\n  return "";\n}\n\nconsole.log(canCheckout(null), "|", canCheckout({ items: [1], verified: true }));',
      "no cart | ready",
      ["Write three `if (...) return ...;` guards in order, then `return \"ready\";`."],
      'function canCheckout(cart) {\n  if (!cart) return "no cart";\n  if ((cart.items?.length ?? 0) === 0) return "empty";\n  if (!cart.verified) return "unverified";\n  return "ready";\n}\n\nconsole.log(canCheckout(null), "|", canCheckout({ items: [1], verified: true }));',
      "Each guard eliminates one invalid state cleanly before reaching `\"ready\"`.",
      {
        starter: 'export function canCheckout(cart) {\n  return "";\n}',
        packCode: 'export function canCheckout(cart) {\n  if (!cart) return "no cart";\n  if ((cart.items?.length ?? 0) === 0) return "empty";\n  if (!cart.verified) return "unverified";\n  return "ready";\n}',
        tests: 'assert.equal(ex.canCheckout(null), "no cart");\nassert.equal(ex.canCheckout({ items: [], verified: true }), "empty");\nassert.equal(ex.canCheckout({ items: [1], verified: false }), "unverified");\nassert.equal(ex.canCheckout({ items: [1], verified: true }), "ready");',
      },
    ),
    ex(
      "challenge-extract-email", "challenge", "Guard and normalize email",
      "Write `normalizeEmail(user)` that returns `null` if `typeof user?.email !== \"string\"` or `user.email.trim() === \"\"`, otherwise returns `user.email.trim().toLowerCase()`.",
      'function normalizeEmail(user) {\n  return null;\n}\n\nconsole.log(normalizeEmail({ email: " Asha@Example.COM " }), normalizeEmail({}));',
      "asha@example.com null",
      ["Guard `if (typeof user?.email !== \"string\") return null;`, trim, guard `if (!trimmed) return null;`, then return `trimmed.toLowerCase()`."],
      'function normalizeEmail(user) {\n  if (typeof user?.email !== "string") return null;\n  const trimmed = user.email.trim();\n  if (trimmed === "") return null;\n  return trimmed.toLowerCase();\n}\n\nconsole.log(normalizeEmail({ email: " Asha@Example.COM " }), normalizeEmail({}));',
      "Guarding type and emptiness up front keeps the normalization step trivial.",
      {
        starter: 'export function normalizeEmail(user) {\n  return null;\n}',
        packCode: 'export function normalizeEmail(user) {\n  if (typeof user?.email !== "string") return null;\n  const trimmed = user.email.trim();\n  if (trimmed === "") return null;\n  return trimmed.toLowerCase();\n}',
        tests: 'assert.equal(ex.normalizeEmail({ email: " Asha@Example.COM " }), "asha@example.com");\nassert.equal(ex.normalizeEmail({ email: "   " }), null);\nassert.equal(ex.normalizeEmail(null), null);',
      },
    ),
  ],
  takeaways: [
    "Guard clauses validate preconditions at the top of a function and return early, keeping the happy path flat.",
    "Check `x == null` instead of `!x` when `0`, `false`, or `\"\"` are valid values.",
  ],
  next: { id: "m06-review", connection: "Review Module 6 with the GradeCalculator mini project and 15-question quiz." },
  references: [
    { title: "MDN: return", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/return", note: "Early return flow." },
  ],
});
