// JavaScript course, Module 4, Lesson 17: Bitwise operators, ternary and precedence.
import { lesson, p, ul, t, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m04-bitwise-and-precedence",
  n: 17,
  module: 4,
  title: "Bitwise operators, ternary and precedence",
  subtitle: "Bit manipulation, ternary conditional and operator precedence traps",
  intro:
    "JavaScript converts numbers to 32-bit integers for bitwise operations, supports the concise ternary (`? :`) conditional expression, and follows a strict precedence table that catches even experienced developers when parentheses are omitted.",
  objectives: [
    "Use `&`, `|`, `^`, `~`, `<<`, `>>`, and `>>>` on 32-bit integers",
    "Write clean ternary expressions (`cond ? a : b`) without unreadable nesting",
    "Avoid precedence traps between `+`, `===`, `&&`, `||`, `??`, and `? :`",
  ],
  parts: [
    {
      id: "bitwise",
      short: "Bitwise",
      title: "Bitwise operators in JavaScript",
      minutes: 2,
      blocks: [
        p("Bitwise operators convert 64-bit IEEE 754 numbers into **signed 32-bit integers** (except `>>>`, which produces an **unsigned** 32-bit integer):"),
        code('const READ = 1 << 0;  // 1\nconst WRITE = 1 << 1; // 2\nlet perms = READ | WRITE;\nconsole.log((perms & WRITE) !== 0);\nperms ^= WRITE;\nconsole.log((perms & WRITE) !== 0);\nconsole.log(-1 >>> 0);', "true\nfalse\n4294967295", { filename: "bitwise.mjs" }),
      ],
    },
    {
      id: "ternary-precedence",
      short: "Ternary & precedence",
      title: "Ternary conditional and operator precedence",
      minutes: 3,
      blocks: [
        p("The ternary operator `cond ? whenTrue : whenFalse` is an **expression** that produces a value (unlike an `if/else` statement). Watch precedence when combining operators—for example, `+` binds *tighter* than `===` and `? :`!"),
        code('const items = 3;\nconsole.log("Total: " + (items === 1 ? "1 item" : `${items} items`));\n// Without parentheses around ternary, + runs first and turns into "Total: 3" === 1!', "Total: 3 items", { filename: "ternary-precedence.mjs" }),
        note("Precedence shortcut", "Whenever you mix arithmetic, comparisons, `??`, or `? :` in one expression, add parentheses so both the engine and the next human reader agree on the order."),
      ],
    },
  ],
  mistakes: [
    t("Omitting parentheses around `cond ? a : b` inside `+` concatenation", "`\"Val: \" + ok ? \"yes\" : \"no\"` evaluates `(\"Val: \" + ok)` as truthy and always returns `\"yes\"`!"),
    t("Nesting three or more ternaries", "Deeply nested `a ? b : c ? d : e` becomes hard to read; use `if/else` or early `return` instead."),
  ],
  exercises: [
    ex(
      "predict-ternary-trap", "predict", "String + ternary precedence trap",
      "Decide what this script prints before running it.",
      'const ok = false;\nconsole.log("Status: " + ok ? "yes" : "no");\nconsole.log("Status: " + (ok ? "yes" : "no"));',
      "yes\nStatus: no",
      ["`+` has higher precedence than `? :`, so `\"Status: \" + ok` (`\"Status: false\"`, truthy!) is tested as the ternary condition!"],
      'const ok = false;\nconsole.log("Status: " + ok ? "yes" : "no");\nconsole.log("Status: " + (ok ? "yes" : "no"));',
      "Adding parentheses around `(ok ? \"yes\" : \"no\")` evaluates the ternary first.",
    ),
    ex(
      "predict-unsigned-shift", "predict", ">> vs >>> on negative numbers",
      "Compare signed right shift `>>` and unsigned right shift `>>>` on `-8`.",
      'console.log(-8 >> 1);\nconsole.log((-8 >>> 1) > 0);',
      "-4\ntrue",
      ["`>>>` shifts in `0` from the left, turning the sign bit to `0` (a large positive 32-bit unsigned integer)."],
      'console.log(-8 >> 1);\nconsole.log((-8 >>> 1) > 0);',
      "`>>` preserves the sign bit; `>>>` zero-fills from the left.",
    ),
    ex(
      "fix-ternary-parens", "fix", "Fix the precedence bug",
      "`formatFlag(false)` prints `\"yes\"` instead of `\"Flag: no\"` because `+` binds tighter than `? :`. Add parentheses to fix it.",
      'function formatFlag(flag) {\n  return "Flag: " + flag ? "yes" : "no";\n}\nconsole.log(formatFlag(false));',
      "Flag: no",
      ["Wrap `(flag ? \"yes\" : \"no\")` in parentheses."],
      'function formatFlag(flag) {\n  return "Flag: " + (flag ? "yes" : "no");\n}\nconsole.log(formatFlag(false));',
      "Parentheses force the ternary to evaluate before `+`.",
    ),
    ex(
      "complete-bitmask", "complete", "Test a permission bit",
      "Replace `___` so `hasFlag(mask, flag)` returns `true` when `flag` is set in `mask`.",
      'function hasFlag(mask, flag) {\n  return (mask ___ flag) === flag;\n}\nconsole.log(hasFlag(6, 2), hasFlag(6, 1));',
      "true false",
      ["Use bitwise AND `&`."],
      'function hasFlag(mask, flag) {\n  return (mask & flag) === flag;\n}\nconsole.log(hasFlag(6, 2), hasFlag(6, 1));',
      "Bitwise `&` isolates the bits present in `flag`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-pluralize", "build", "Ternary plural helper",
      "Write `pluralize(count, singular, plural = singular + \"s\")` returning `\"1 item\"` when `count === 1` and `\"3 items\"` otherwise.",
      'function pluralize(count, singular, plural = singular + "s") {\n  return "";\n}\n\nconsole.log(pluralize(1, "item"), "|", pluralize(3, "item"));',
      "1 item | 3 items",
      ["Use `${count} ${count === 1 ? singular : plural}`."],
      'function pluralize(count, singular, plural = singular + "s") {\n  return `${count} ${count === 1 ? singular : plural}`;\n}\n\nconsole.log(pluralize(1, "item"), "|", pluralize(3, "item"));',
      "A single flat ternary inside a template literal is clean and idiomatic.",
      {
        starter: 'export function pluralize(count, singular, plural = singular + "s") {\n  return "";\n}',
        packCode: 'export function pluralize(count, singular, plural = singular + "s") {\n  return `${count} ${count === 1 ? singular : plural}`;\n}',
        tests: 'assert.equal(ex.pluralize(1, "item"), "1 item");\nassert.equal(ex.pluralize(0, "item"), "0 items");\nassert.equal(ex.pluralize(2, "child", "children"), "2 children");',
      },
    ),
    ex(
      "challenge-toggle-bit", "challenge", "Toggle a bitmask flag",
      "Write `toggleBit(mask, bit)` using `^` (XOR) to flip `bit` on or off.",
      'function toggleBit(mask, bit) {\n  return mask;\n}\n\nconsole.log(toggleBit(5, 2), toggleBit(7, 2));',
      "7 5",
      ["Return `mask ^ bit`."],
      'function toggleBit(mask, bit) {\n  return mask ^ bit;\n}\n\nconsole.log(toggleBit(5, 2), toggleBit(7, 2));',
      "XOR flips the specified bit: `5 (101) ^ 2 (010) = 7 (111)`, and `7 ^ 2 = 5`.",
      {
        starter: 'export function toggleBit(mask, bit) {\n  return mask;\n}',
        packCode: 'export function toggleBit(mask, bit) {\n  return mask ^ bit;\n}',
        tests: 'assert.equal(ex.toggleBit(5, 2), 7);\nassert.equal(ex.toggleBit(7, 2), 5);',
      },
    ),
  ],
  takeaways: [
    "Bitwise operators operate on 32-bit integers (`>>>` zero-fills as unsigned 32-bit).",
    "`+` binds tighter than `? :`, so always parenthesize ternaries inside string concatenation.",
  ],
  next: { id: "m04-review", connection: "Review Module 4 with the ExprEval mini project and 15-question quiz." },
  references: [
    { title: "MDN: Operator precedence", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Operator_precedence", note: "Full JavaScript precedence table." },
  ],
});
