// JavaScript course, Module 4, Lesson 16: Optional chaining and logical assignment.
import { lesson, p, ul, t, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m04-optional-chaining",
  n: 16,
  module: 4,
  title: "Optional chaining and logical assignment",
  subtitle: "?., ??=, &&=, ||= and safe deep property access patterns",
  intro:
    "Reading a nested property like `user.profile.city` throws a `TypeError` if `user` or `profile` is `null` or `undefined`. Optional chaining (`?.`) short-circuits to `undefined` instead, and logical assignment (`??=`) sets defaults concisely.",
  objectives: [
    "Use `?.`, `?.[index]`, and `?.()` to safely read nested properties, elements, and optional callbacks",
    "Combine `?.` with `??` for clean nested fallback values",
    "Use `??=`, `||=`, and `&&=` and understand their short-circuiting behaviour",
  ],
  parts: [
    {
      id: "optional-chaining",
      short: "Optional chaining",
      title: "Optional chaining (?.) in three forms",
      minutes: 3,
      blocks: [
        p("ES2020 added three forms of optional chaining. If the left side is `null` or `undefined`, evaluation stops immediately and returns `undefined`:"),
        ul(
          t("Property access: `obj?.prop`", "Safely reads `prop` without throwing when `obj` is nullish."),
          t("Dynamic/index access: `arr?.[0]`", "Safely indexes an array or dynamic key."),
          t("Optional call: `fn?.(arg)`", "Calls `fn` only if it is not nullish."),
        ),
        code('const user = { name: "Asha" };\nconsole.log(user.address?.city ?? "Unknown");\nconst list = null;\nconsole.log(list?.[0]);\nconst cb = undefined;\nconsole.log(cb?.());', "Unknown\nundefined\nundefined", { since: "2020", filename: "optional-chaining.mjs" }),
      ],
    },
    {
      id: "logical-assignment",
      short: "Logical assignment",
      title: "Logical assignment: ??=, ||= and &&=",
      minutes: 2,
      blocks: [
        p("ES2021 added logical assignment operators, which only assign if the short-circuit condition triggers:"),
        code('const config = { retries: 0 };\nconfig.retries ??= 3;\nconfig.timeout ??= 5000;\nconsole.log(config.retries, config.timeout);', "0 5000", { since: "2021", filename: "logical-assign.mjs" }),
        note("Short-circuit benefit", "`obj.prop ??= makeDefault()` does not even assign (or call `makeDefault()`) if `obj.prop` is already non-nullish."),
      ],
    },
  ],
  mistakes: [
    t("Overusing `?.` on guaranteed-present objects", "Putting `?.` everywhere hides real bugs where an object should never be `null`. Use `?.` only where `null`/`undefined` is genuinely valid."),
    t("Writing `user?.name = \"Asha\"`", "Optional chaining cannot appear on the left side of an assignment (`SyntaxError`)."),
  ],
  exercises: [
    ex(
      "predict-opt-chain", "predict", "Optional chaining + nullish coalescing",
      "Decide what this script prints before running it.",
      'const order = { customer: { name: "Ravi" } };\nconsole.log(order.customer?.name);\nconsole.log(order.shipping?.city ?? "Pickup");',
      "Ravi\nPickup",
      ["`order.shipping` is `undefined`, so `?.city` short-circuits to `undefined`, and `??` returns `\"Pickup\"`."],
      'const order = { customer: { name: "Ravi" } };\nconsole.log(order.customer?.name);\nconsole.log(order.shipping?.city ?? "Pickup");',
      "`?.` safely returns `undefined` when `shipping` is missing, and `??` supplies the fallback.",
    ),
    ex(
      "predict-nullish-assign", "predict", "??= vs ||=",
      "What does `obj` hold after `??=` and `||=`?",
      'const obj = { a: 0, b: 0 };\nobj.a ??= 10;\nobj.b ||= 10;\nconsole.log(obj.a, obj.b);',
      "0 10",
      ["`0` is not nullish so `??=` keeps `0`, whereas `0` is falsy so `||=` replaces it with `10`."],
      'const obj = { a: 0, b: 0 };\nobj.a ??= 10;\nobj.b ||= 10;\nconsole.log(obj.a, obj.b);',
      "`??=` only assigns when the target is `null` or `undefined`.",
    ),
    ex(
      "fix-nested-crash", "fix", "Prevent TypeError on missing nested property",
      "`getCity(user)` crashes when `user.address` is missing. Fix it using `?.` and `?? \"N/A\"`.",
      'function getCity(user) {\n  return user.address.city;\n}\nconsole.log(getCity({ name: "Asha" }));',
      "N/A",
      ["Return `user?.address?.city ?? \"N/A\"`."],
      'function getCity(user) {\n  return user?.address?.city ?? "N/A";\n}\nconsole.log(getCity({ name: "Asha" }));',
      "Chaining `?.` with `??` handles missing `user`, `address`, or `city` cleanly.",
      { verify: false, reason: "Starter code throws TypeError on purpose." },
    ),
    ex(
      "complete-opt-call", "complete", "Optional callback invocation",
      "Replace `___` so `runHook(hook)` calls `hook()` only if it is not nullish, otherwise returns `\"skipped\"`.",
      'function runHook(hook) {\n  return hook___() ?? "skipped";\n}\nconsole.log(runHook(null), runHook(() => "ran"));',
      "skipped ran",
      ["Use `?.` right before `()`."],
      'function runHook(hook) {\n  return hook?.() ?? "skipped";\n}\nconsole.log(runHook(null), runHook(() => "ran"));',
      "`hook?.()` safely returns `undefined` when `hook` is `null` or `undefined`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-first-item", "build", "Safe first element",
      "Write `firstOrDefault(arr, fallback)` using `?.[0]` and `??` so empty/nullish arrays return `fallback` (while `[0]` returns `0`).",
      'function firstOrDefault(arr, fallback) {\n  return fallback;\n}\n\nconsole.log(firstOrDefault(null, "none"), firstOrDefault([0, 2], "none"));',
      "none 0",
      ["Return `arr?.[0] ?? fallback`."],
      'function firstOrDefault(arr, fallback) {\n  return arr?.[0] ?? fallback;\n}\n\nconsole.log(firstOrDefault(null, "none"), firstOrDefault([0, 2], "none"));',
      "`arr?.[0] ?? fallback` preserves falsy element `0` while guarding `null`, `undefined`, and `[]`.",
      {
        starter: 'export function firstOrDefault(arr, fallback) {\n  return fallback;\n}',
        packCode: 'export function firstOrDefault(arr, fallback) {\n  return arr?.[0] ?? fallback;\n}',
        tests: 'assert.equal(ex.firstOrDefault(null, "x"), "x");\nassert.equal(ex.firstOrDefault([], "x"), "x");\nassert.equal(ex.firstOrDefault([0, 1], "x"), 0);',
      },
    ),
    ex(
      "challenge-apply-defaults", "challenge", "Apply defaults in-place with ??=",
      "Write `applyDefaults(opts)` that mutates and returns `opts` with `opts.retries ??= 3` and `opts.verbose ??= false`.",
      'function applyDefaults(opts) {\n  return opts;\n}\n\nconsole.log(JSON.stringify(applyDefaults({ retries: 0 })));',
      '{"retries":0,"verbose":false}',
      ["Use `opts.retries ??= 3;` and `opts.verbose ??= false;` then `return opts;`."],
      'function applyDefaults(opts) {\n  opts.retries ??= 3;\n  opts.verbose ??= false;\n  return opts;\n}\n\nconsole.log(JSON.stringify(applyDefaults({ retries: 0 })));',
      "`??=` leaves explicit `0` or `false` intact while filling in missing options.",
      {
        starter: 'export function applyDefaults(opts) {\n  return opts;\n}',
        packCode: 'export function applyDefaults(opts) {\n  opts.retries ??= 3;\n  opts.verbose ??= false;\n  return opts;\n}',
        tests: 'assert.deepEqual(ex.applyDefaults({ retries: 0 }), { retries: 0, verbose: false });\nassert.deepEqual(ex.applyDefaults({}), { retries: 3, verbose: false });',
      },
    ),
  ],
  takeaways: [
    "`?.`, `?.[i]`, and `?.()` short-circuit to `undefined` when the receiver is `null` or `undefined`.",
    "`??=` assigns only if the target is currently `null` or `undefined`.",
  ],
  next: { id: "m04-bitwise-and-precedence", connection: "Next, cover bitwise operators, the ternary operator, and operator precedence." },
  references: [
    { title: "MDN: Optional chaining (?.)", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining", note: "Property, bracket and call forms." },
  ],
});
