// JavaScript course, Module 6 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m06-overview",
  module: 6,
  title: "Module 6: Conditional Statements",
  subtitle: "What you will learn, in what order, and how to practise",
  intro:
    "Module 6 covers decision-making in JavaScript: `if` / `else if` / `else`, `switch` with strict equality and fall-through, ternary and short-circuit defaults, and clean guard clauses with early returns.",
  fits:
    "Readable branching keeps business logic easy to follow and test. Learning guard clauses and `switch` block-scoping avoids deep nesting and subtle fall-through bugs.",
  objectives: [
    "Write clear `if / else if / else` chains and `switch` statements with `break` or `return`",
    "Choose between `if/else`, `switch`, object/Map lookup, and ternary expressions",
    "Flatten deeply nested conditions using guard clauses and early returns",
  ],
  ids: [
    "m06-if-switch",
    "m06-ternary-and-short-circuit",
    "m06-guard-clauses",
    "m06-review",
    "m06-interview",
  ],
  notes: [
    "if/else if/else, switch strict equality (===), fall-through and case block scope.",
    "Ternary expressions, &&/|| vs ?? for default values.",
    "Early return, fail-fast guard clauses and optional chaining in conditions.",
    "A recap, a GradeCalculator mini project, a real-world case and a 15-question quiz.",
    "Interview questions on switch, ternary, early return and short-circuit evaluation.",
  ],
  takeaways: [
    "Module 6 has three lessons, a review with a mini project and 15-question quiz, and an interview-questions page.",
    "`switch` uses `===` and falls through without `break` or `return`; wrap `case` blocks in `{ ... }` if declaring `const`/`let`.",
  ],
  next: { id: "m06-if-switch", connection: "Start with Lesson 21 to master if/else and switch statements." },
});
