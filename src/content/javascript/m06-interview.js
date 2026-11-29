// JavaScript course, Module 6 interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m06-interview",
  module: 6,
  title: "Module 6 interview questions",
  about: "conditionals, switch, ternary and guard clauses",
  basic: [
    a("Does JavaScript's `switch` use `==` or `===`?", "basic", [
      "`switch` always uses strict equality (`===`), so `case 1:` will not match `\"1\"`.",
    ]),
    a("What is fall-through in a `switch` statement?", "basic", [
      "Once a `case` matches, execution continues into subsequent `case` blocks until it encounters `break`, `return`, `throw`, or the end of the `switch`.",
    ]),
    a("What is a guard clause?", "basic", [
      "An early-return check at the top of a function that handles invalid or edge inputs immediately, keeping the main logic flat and easy to read.",
    ]),
    a("When should you use `if/else` vs a ternary (`? :`)?", "basic", [
      "Use a ternary when picking between two simple values inline (especially in a `const` declaration). Use `if/else` for multi-line statements, side effects, or more than two branches.",
    ]),
  ],
  intermediate: [
    a("Why can declaring `const` or `let` inside two different `case` clauses of a `switch` throw a `SyntaxError`?", "intermediate", [
      "A `switch` statement has a single shared block scope across all its `case` clauses. Wrapping a `case` body in `{ ... }` gives that case its own block scope.",
    ], code('switch (x) {\n  case 1: {\n    const msg = "one";\n    break;\n  }\n  case 2: {\n    const msg = "two";\n    break;\n  }\n}')),
    a("Why is `new Map()` or `Object.hasOwn` safer than `obj[key]` for dispatch tables?", "intermediate", [
      "Plain objects inherit properties like `toString` and `constructor` from `Object.prototype`. If `key` comes from user input, `obj[\"toString\"]` returns a function instead of `undefined`.",
    ]),
    a("What is wrong with `if (!count)` when validating a numeric parameter?", "intermediate", [
      "`0` is falsy in JavaScript, so `!0` is `true`. Use `count == null` or `typeof count !== \"number\"` when `0` is a valid input.",
    ]),
    a("How should overlapping `else if` conditions be ordered?", "intermediate", [
      "From most specific to most general (for example `>= 90` before `>= 80`, or `n % 15 === 0` before `n % 3 === 0`), so a broader condition does not shadow a narrower one.",
    ]),
    a("Can `switch` match `NaN` with `case NaN:`?", "intermediate", [
      "No. `switch` uses `===`, and `NaN === NaN` is `false`. Test for `NaN` with `Number.isNaN(x)` before the `switch`.",
    ]),
  ],
  advanced: [
    a("Why is `Object.hasOwn(obj, key)` preferred over `obj.hasOwnProperty(key)`?", "advanced", [
      "An object created with `Object.create(null)` has no prototype and therefore no `.hasOwnProperty` method, and a user-controlled object could shadow `hasOwnProperty` with its own property. Static `Object.hasOwn(obj, key)` (ES2022) works safely on both.",
    ]),
    a("When is `switch (true)` useful, and what is its trade-off?", "advanced", [
      "`switch (true)` lets each `case` hold a boolean expression (e.g. `case score >= 90:`), which works because `true === (score >= 90)`. However, an `if/else if` chain with early returns is usually clearer to readers.",
    ]),
    a("How does optional chaining (`?.`) interact with short-circuiting in conditions?", "advanced", [
      "If `user?.address?.zip` encounters `null` or `undefined` anywhere in the chain, it immediately yields `undefined` (falsy) without throwing, making `if (user?.address?.zip)` a concise null-safe guard.",
    ]),
    a("Why do teams discourage nested ternary expressions like `a ? b : c ? d : e`?", "advanced", [
      "Nested ternaries hurt readability and invite precedence mistakes. Replacing them with a helper function using early `return`s or a `Map` lookup makes intent immediate.",
    ]),
  ],
  takeaways: [
    "Know `switch` strict equality and shared block scope, `Object.hasOwn` vs prototype keys, and flat guard clauses.",
  ],
  next: { id: "m07-overview", connection: "Continue to Module 7 to master all JavaScript loops and iteration statements." },
});
