// JavaScript course, Module 4 interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m04-interview",
  module: 4,
  title: "Module 4 interview questions",
  about: "operators, == vs ===, short-circuiting, ?? and ?.",
  basic: [
    a("What is the difference between `==` and `===`?", "basic", [
      "`===` checks both type and value without coercion. `==` performs type coercion when operands have different types (for example `0 == \"\"` is `true`). Always default to `===`.",
    ]),
    a("What is the difference between `||` and `??`?", "basic", [
      "`||` falls back to the right operand for any **falsy** value (`false`, `0`, `\"\"`, `NaN`, `null`, `undefined`). `??` (nullish coalescing) falls back **only** for `null` and `undefined`, preserving `0`, `false`, and `\"\"`.",
    ]),
    a("What does optional chaining (`?.`) do?", "basic", [
      "If the value before `?.` is `null` or `undefined`, `?.` short-circuits and evaluates to `undefined` instead of throwing a `TypeError`.",
    ]),
    a("What is the difference between `x++` and `++x`?", "basic", [
      "Both increment `x` by `1`. Postfix `x++` returns the value before incrementing; prefix `++x` increments first and returns the new value.",
    ]),
  ],
  intermediate: [
    a("Do `&&` and `||` always return a boolean?", "intermediate", [
      "No. They return whichever operand decided the result. For example, `\"hi\" && 42` returns `42`, and `0 || \"default\"` returns `\"default\"`.",
    ], code('console.log("hi" && 42, 0 || "default");', "42 default")),
    a("When is `==` ever intentionally used in modern JavaScript?", "intermediate", [
      "The one idiomatic use of `==` is `value == null`, which is `true` for both `null` and `undefined` and `false` for everything else. Even there, `value === null || value === undefined` or `??` is often clearer.",
    ]),
    a("What does `obj.count ??= 1` do?", "intermediate", [
      "It assigns `1` to `obj.count` only if `obj.count` is currently `null` or `undefined`. If `obj.count` is already `0`, no assignment occurs.",
    ]),
    a("Why does `1 + 2 + \"3\"` equal `\"33\"` while `\"1\" + 2 + 3` equals `\"123\"`?", "intermediate", [
      "`+` associates left-to-right. In `1 + 2 + \"3\"`, numeric addition `1 + 2` runs first (`3`), then `3 + \"3\"` concatenates. Once a string appears, every subsequent `+` concatenates.",
    ]),
    a("Why is `a || b ?? c` a `SyntaxError`?", "intermediate", [
      "To prevent ambiguity over precedence between `||`/`&&` and `??`, ECMAScript requires explicit parentheses whenever you combine `??` with `||` or `&&`.",
    ]),
  ],
  advanced: [
    a("What does `cb?.()` do if `cb` is a number like `42`?", "advanced", [
      "`?.()` only guards against `null` and `undefined`. If `cb` is `42` (non-nullish and not callable), `cb?.()` still throws `TypeError: cb is not a function`.",
    ]),
    a("How do `>>` and `>>>` differ?", "advanced", [
      "`>>` is arithmetic (sign-propagating) right shift on a signed 32-bit integer; `>>>` is logical (zero-fill) right shift producing an unsigned 32-bit integer.",
    ]),
    a("Why does `\"a\" + cond ? \"x\" : \"y\"` produce `\"x\"` even when `cond` is `false`?", "advanced", [
      "Binary `+` has higher precedence than `? :`, so `(\"a\" + cond)` evaluates to the non-empty truthy string `\"afalse\"`, selecting `\"x\"`.",
    ]),
    a("Why does `const a = null; a?.[sideEffect()]` not call `sideEffect()`?", "advanced", [
      "Optional chaining short-circuits the entire remaining chain (`?.[...]`, `.prop`, `(...)`) as soon as the base is `null` or `undefined`.",
    ]),
  ],
  takeaways: [
    "Know `??` vs `||`, `&&`/`||` operand return values, `?.()` edge cases, and `+` vs `? :` precedence.",
  ],
  next: { id: "m05-overview", connection: "Continue to Module 5 to master explicit type conversion and implicit type coercion." },
});
