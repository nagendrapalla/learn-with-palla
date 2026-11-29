// JavaScript course, Module 6 review.
import { review, q, qs } from "./_kit.js";

export default review({
  id: "m06-review",
  module: 6,
  title: "Module 6 review: decision flows",
  intro:
    "Review `if / else if / else`, `switch` strict equality and fall-through, ternary expressions, `Map` lookups, and guard clauses.",
  objectives: [
    "Write bug-free `switch` statements and ordered `else if` chains",
    "Use `Map` or `Object.hasOwn` for safe key-value dispatch",
    "Flatten nested conditions with guard clauses",
  ],
  ids: [
    "m06-if-switch",
    "m06-ternary-and-short-circuit",
    "m06-guard-clauses",
  ],
  notes: [
    "if/else if ordering, switch === semantics and break/fall-through.",
    "const + ternary, Map lookups and Object.prototype safety.",
    "Guard clauses, early returns and nullish checks.",
  ],
  project: {
    short: "GradeCalculator with guards",
    block: {
      title: "GradeCalculator",
      goal: "Write `letterGrade(score)` that validates `score` with guard clauses (must be a finite number between `0` and `100`, otherwise `\"Invalid\"`), then maps `>=90` -> `\"A\"`, `>=80` -> `\"B\"`, `>=70` -> `\"C\"`, `>=60` -> `\"D\"`, else `\"F\"`.",
      requirements: [
        "Guard `typeof score !== \"number\" || Number.isNaN(score)`",
        "Guard `score < 0 || score > 100`",
        "Return `\"A\"` through `\"F\"` cleanly with early returns",
      ],
      steps: [
        "Implement `letterGrade(score)` with guard clauses.",
        "Verify boundary scores `0`, `60`, `90`, `100`, and invalid `-1`, `NaN`.",
      ],
      starter: 'function letterGrade(score) {\n  return "Invalid";\n}\nconsole.log(letterGrade(92), letterGrade(0), letterGrade(-5));',
      stretch: [
        "Add `+`/`-` modifiers for scores ending in `>=7` or `<=2`.",
      ],
      solution: {
        code: 'function letterGrade(score) {\n  if (typeof score !== "number" || !Number.isFinite(score)) return "Invalid";\n  if (score < 0 || score > 100) return "Invalid";\n  if (score >= 90) return "A";\n  if (score >= 80) return "B";\n  if (score >= 70) return "C";\n  if (score >= 60) return "D";\n  return "F";\n}\nconsole.log(letterGrade(92), letterGrade(0), letterGrade(-5));',
        output: "A F Invalid",
        explanation: "Guard clauses reject invalid numbers first, then ordered `>=` checks return the grade.",
      },
    },
  },
  real: {
    lead: "Replacing nested `if/else` pyramids with guard clauses is one of the highest-leverage readability improvements in code reviews.",
    helps: [
      "Guard clauses make error paths obvious at the top of request handlers.",
      "`Map` lookups eliminate prototype-pollution surprises on user-supplied keys.",
    ],
    title: "Prototype key collisions in plain-object dispatch tables",
    text: "Using `const handlers = { create, delete }; handlers[action]?.()` works until `action` is `\"toString\"` or `\"constructor\"`, which returns `Object.prototype.toString`! Switching dispatch tables to `new Map(...)` or checking `Object.hasOwn` closes that bug permanently.",
    takeaway: "Use `Map` for dynamic string-keyed dispatch tables and guard clauses for flat validation.",
    tryIt: [
      "Refactor a multi-level nested `if/else` function into flat early-return guards.",
    ],
  },
  quiz: [
    q("basic", "Which equality operator does `switch` use to compare cases?", ["==", "===", "Object.is", "localeCompare"], 1, "`switch` uses strict equality (`===`)."),
    q("basic", "What happens in a `switch` when you omit `break` (and do not `return`)?", ["Throws SyntaxError", "Exits the switch", "Falls through into the next case", "Jumps to default"], 2, "Execution falls straight through into the next `case`."),
    q("basic", "Why is `const x = cond ? \"a\" : \"b\"` often preferred over `let x; if (cond) x = \"a\"; else x = \"b\";`?", ["It runs 10x faster", "It lets `x` be `const` with no mutable intermediate state", "Ternaries cannot have bugs", "let is deprecated"], 1, "Using `const` guarantees `x` is initialized once and never accidentally reassigned."),
    q("basic", "What is a guard clause?", ["A try/catch block", "An early-return check for invalid or edge cases at the top of a function", "A switch default case", "A strict-mode pragma"], 1, "Guard clauses fail fast and keep the main logic unindented."),
    q("basic", "Which value is returned by `({ a: 1 })[\"toString\"]`?", ["undefined", "null", "Object.prototype.toString function", "Throws TypeError"], 2, "Plain objects inherit properties from `Object.prototype`."),
    q("intermediate", "What happens if two `case` clauses in the same `switch` both write `const msg = \"hi\";` without `{ ... }`?", ["Both work fine", "Throws SyntaxError: Identifier 'msg' has already been declared", "The second overwrites the first", "msg becomes undefined"], 1, "All `case` clauses share the `switch` block scope unless wrapped in `{ ... }`."),
    q("intermediate", "Which check guards against `null` and `undefined` while allowing `0`?", ["if (!n)", "if (n == null)", "if (Boolean(n))", "if (n === false)"], 1, "`n == null` is `true` only for `null` and `undefined`."),
    q("intermediate", "In `if (x >= 60) return \"D\"; else if (x >= 90) return \"A\";`, what does `95` return?", ["\"A\"", "\"D\"", "\"Invalid\"", "undefined"], 1, "`95 >= 60` matches first! Always order overlapping ranges from most specific (`>= 90`) to least specific."),
    q("intermediate", "Why is `new Map()` safer than `{}` for user-supplied key lookups?", ["Map is immutable", "Map has no inherited Object.prototype keys like 'constructor' or 'toString'", "Map converts keys to lowercase", "Objects cannot store numbers"], 1, "`Map.get(key)` only returns keys explicitly added to the `Map`."),
    q("intermediate", "What does `user?.profile?.name ?? \"Anon\"` return when `user` is `{ profile: { name: \"\" } }`?", ["\"Anon\"", "\"\"", "undefined", "null"], 1, "`\"\"` is not nullish, so `??` preserves `\"\"`."),
    q("advanced", "When is `switch` fall-through considered good practice?", ["When each case has 10 lines of code", "When multiple empty `case` labels share the exact same body (e.g. `case \"Sat\": case \"Sun\":`)", "Never", "Only with `var`"], 1, "Stacking empty `case` labels before a shared body is clean and standard."),
    q("advanced", "What does `Object.hasOwn(obj, key)` check that `key in obj` does not?", ["Whether value is truthy", "Whether `key` is an own property rather than inherited from the prototype chain", "Whether `key` is enumerable", "Whether `obj` is frozen"], 1, "`in` checks the prototype chain too; `Object.hasOwn` checks only the object itself."),
    qs("A function writes `if (score) return score; return \"missing\";` and receives `score = 0`.", "What does it return?", ["0", "\"missing\"", "null", "undefined"], 1, "`0` is falsy, so `if (score)` skips `0` and returns `\"missing\"`."),
    qs("You have `switch (true) { case age >= 18: return \"adult\"; default: return \"minor\"; }`.", "Is `switch (true)` valid JavaScript?", ["No, switch requires a string or number", "Yes — `true === (age >= 18)` matches the first truthy condition", "Only in strict mode", "Only with break"], 1, "`switch (true)` is valid JS, though `if/else if` is usually clearer."),
    q("advanced", "Why does `switch (NaN) { case NaN: ... }` NOT match `case NaN`?", ["NaN is a string", "`switch` uses `===`, and `NaN === NaN` is `false`", "switch skips numbers", "NaN throws RangeError"], 1, "Because `switch` uses `===`, `NaN` never matches `case NaN:`."),
  ],
  takeaways: [
    "Keep conditions flat with guard clauses, use `Map` or `Object.hasOwn` for dynamic lookups, and remember `switch` uses `===`.",
  ],
  next: { id: "m06-interview", connection: "Practise explaining conditionals, switch, and guard clauses out loud in the Module 6 interview Q&A." },
});
