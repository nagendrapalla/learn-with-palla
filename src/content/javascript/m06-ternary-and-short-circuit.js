// JavaScript course, Module 6, Lesson 22: Ternary, short-circuit and nullish defaults.
import { lesson, p, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m06-ternary-and-short-circuit",
  n: 22,
  module: 6,
  title: "Ternary, short-circuit and nullish defaults",
  subtitle: "Conditional expressions, &&/|| for defaults, ?? for null/undefined guards",
  intro:
    "When you need to choose between two values inline—such as in a `const` initializer or a template literal—ternary (`? :`) and nullish coalescing (`??`) replace multi-line `let` + `if/else` blocks.",
  objectives: [
    "Replace mutable `let` + `if/else` assignments with `const` + ternary",
    "Use `??` for nullish defaults and `&&` for conditional execution/rendering",
    "Know when an object/Map lookup is cleaner than a long `if/else` or `switch`",
  ],
  parts: [
    {
      id: "ternary-vs-let",
      short: "Ternary with const",
      title: "Prefer const + ternary over mutable let",
      minutes: 2,
      blocks: [
        p("Instead of declaring `let label;` and reassigning it inside an `if/else`, a ternary lets you use `const` directly:"),
        code('const age = 20;\nconst ticket = age >= 18 ? "adult" : "child";\nconsole.log(ticket);', "adult", { filename: "ternary-const.mjs" }),
      ],
    },
    {
      id: "lookup-tables",
      short: "Lookup tables",
      title: "Object / Map lookups instead of long chains",
      minutes: 3,
      blocks: [
        p("When mapping fixed keys to values (like HTTP status codes or role labels), a plain object lookup with `??` is shorter and easier to extend than a 10-branch `switch`:"),
        code('const ROLES = { admin: "Administrator", editor: "Editor" };\nfunction roleLabel(role) {\n  return ROLES[role] ?? "Viewer";\n}\nconsole.log(roleLabel("admin"), roleLabel("guest"));', "Administrator Viewer", { filename: "lookup-table.mjs" }),
        note("Watch inherited keys", "If keys come from untrusted user input, `ROLES[\"toString\"]` exists on `Object.prototype`! Use `Object.hasOwn(ROLES, role)` or `new Map(...)` when keys are arbitrary strings."),
      ],
    },
  ],
  mistakes: [
    { title: "Using `obj[userKey]` without `Object.hasOwn` or `Map`", text: "`({ })[\"constructor\"]` is truthy (`Object`), not `undefined`! Use a `Map` or `Object.create(null)` for user-supplied keys." },
  ],
  exercises: [
    ex(
      "predict-proto-lookup", "predict", "The prototype key surprise",
      "Decide what `({})[\"toString\"]` returns vs `new Map().get(\"toString\")`.",
      'const obj = { ok: "yes" };\nconst map = new Map([["ok", "yes"]]);\nconsole.log(typeof obj["toString"], map.get("toString"));',
      "function undefined",
      ["Plain objects inherit `toString` from `Object.prototype`; `Map` does not."],
      'const obj = { ok: "yes" };\nconst map = new Map([["ok", "yes"]]);\nconsole.log(typeof obj["toString"], map.get("toString"));',
      "Using `Map` (or `Object.hasOwn`) prevents inherited `Object.prototype` methods from matching.",
    ),
    ex(
      "predict-ternary-const", "predict", "Inline ternary value",
      "What does `fee` evaluate to when `total` is `50`?",
      'const total = 50;\nconst fee = total >= 50 ? 0 : 5;\nconsole.log(fee);',
      "0",
      ["`50 >= 50` is `true`, so the ternary evaluates to `0`."],
      'const total = 50;\nconst fee = total >= 50 ? 0 : 5;\nconsole.log(fee);',
      "Boundary `>= 50` gives free shipping (`0`).",
    ),
    ex(
      "fix-proto-lookup", "fix", "Prevent prototype key collision",
      "`getStatus(\"constructor\")` currently returns `[Function: Object]` instead of `\"unknown\"`. Fix it using `Object.hasOwn(STATUS, key)`.",
      'const STATUS = { ok: "200", missing: "404" };\nfunction getStatus(key) {\n  return STATUS[key] ?? "unknown";\n}\nconsole.log(getStatus("constructor"));',
      "unknown",
      ["Check `Object.hasOwn(STATUS, key) ? STATUS[key] : \"unknown\"`."],
      'const STATUS = { ok: "200", missing: "404" };\nfunction getStatus(key) {\n  return Object.hasOwn(STATUS, key) ? STATUS[key] : "unknown";\n}\nconsole.log(getStatus("constructor"));',
      "`Object.hasOwn` ignores inherited `Object.prototype` properties.",
    ),
    ex(
      "complete-map-lookup", "complete", "Map-based dispatch",
      "Replace `___` so `currencySymbol(code)` uses `SYMBOLS.get(code) ?? \"?\"`.",
      'const SYMBOLS = new Map([["USD", "$"], ["EUR", "€"]]);\nfunction currencySymbol(code) {\n  return SYMBOLS.___(code) ?? "?";\n}\nconsole.log(currencySymbol("USD"), currencySymbol("JPY"));',
      "$ ?",
      ["Call `SYMBOLS.get(code)`."],
      'const SYMBOLS = new Map([["USD", "$"], ["EUR", "€"]]);\nfunction currencySymbol(code) {\n  return SYMBOLS.get(code) ?? "?";\n}\nconsole.log(currencySymbol("USD"), currencySymbol("JPY"));',
      "`Map.prototype.get` returns `undefined` for missing keys and never collides with `Object.prototype`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-clamp", "build", "Clamp a number to bounds",
      "Write `clamp(n, min, max)` returning `min` if `n < min`, `max` if `n > max`, otherwise `n`.",
      'function clamp(n, min, max) {\n  return n;\n}\n\nconsole.log(clamp(-5, 0, 10), clamp(15, 0, 10), clamp(4, 0, 10));',
      "0 10 4",
      ["Use `if (n < min) return min; if (n > max) return max; return n;` (or `Math.min(max, Math.max(min, n))`)."],
      'function clamp(n, min, max) {\n  if (n < min) return min;\n  if (n > max) return max;\n  return n;\n}\n\nconsole.log(clamp(-5, 0, 10), clamp(15, 0, 10), clamp(4, 0, 10));',
      "Two early guards clamp cleanly without nested ternaries.",
      {
        starter: 'export function clamp(n, min, max) {\n  return n;\n}',
        packCode: 'export function clamp(n, min, max) {\n  if (n < min) return min;\n  if (n > max) return max;\n  return n;\n}',
        tests: 'assert.equal(ex.clamp(-5, 0, 10), 0);\nassert.equal(ex.clamp(15, 0, 10), 10);\nassert.equal(ex.clamp(4, 0, 10), 4);',
      },
    ),
    ex(
      "challenge-discount", "challenge", "Tiered discount lookup",
      "Write `discountRate(tier)` using a `Map` or `Object.hasOwn` lookup: `\"gold\"` -> `0.2`, `\"silver\"` -> `0.1`, anything else (including `\"toString\"`) -> `0`.",
      'function discountRate(tier) {\n  return 0;\n}\n\nconsole.log(discountRate("gold"), discountRate("toString"));',
      "0.2 0",
      ["Use `const TIERS = new Map([[\"gold\", 0.2], [\"silver\", 0.1]]); return TIERS.get(tier) ?? 0;`."],
      'const TIERS = new Map([["gold", 0.2], ["silver", 0.1]]);\nfunction discountRate(tier) {\n  return TIERS.get(tier) ?? 0;\n}\n\nconsole.log(discountRate("gold"), discountRate("toString"));',
      "`Map` lookup is O(1) and completely immune to `Object.prototype` keys.",
      {
        starter: 'export function discountRate(tier) {\n  return 0;\n}',
        packCode: 'const TIERS = new Map([["gold", 0.2], ["silver", 0.1]]);\nexport function discountRate(tier) {\n  return TIERS.get(tier) ?? 0;\n}',
        tests: 'assert.equal(ex.discountRate("gold"), 0.2);\nassert.equal(ex.discountRate("silver"), 0.1);\nassert.equal(ex.discountRate("toString"), 0);',
      },
    ),
  ],
  takeaways: [
    "Use `const` + ternary for simple two-way values; avoid nested ternaries.",
    "Use `Map` or `Object.hasOwn` when looking up arbitrary string keys.",
  ],
  next: { id: "m06-guard-clauses", connection: "Next, flatten nested if/else pyramids with guard clauses and early returns." },
  references: [
    { title: "MDN: Conditional (ternary) operator", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Conditional_operator", note: "Syntax and usage." },
  ],
});
