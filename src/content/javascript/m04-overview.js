// JavaScript course, Module 4 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m04-overview",
  module: 4,
  title: "Module 4: Operators and Expressions",
  subtitle: "What you will learn, in what order, and how to practise",
  intro:
    "Module 4 covers every JavaScript operator: arithmetic and assignment, strict vs loose comparison, logical short-circuiting, nullish coalescing (`??`), optional chaining (`?.`), logical assignment (`??=`, `&&=`, `||=`), bitwise operators, ternary, and precedence.",
  fits:
    "Operators turn values into new values. Knowing the difference between `||` and `??`, and between `==` and `===`, prevents some of the most common JavaScript bugs.",
  objectives: [
    "Predict arithmetic results including floating-point division, `%`, `**`, and `++`/`--`",
    "Use `===` / `!==` by default and explain why `&&` / `||` return operands rather than booleans",
    "Apply `??`, `?.`, and logical assignment (`??=`, `&&=`, `||=`) safely",
    "Use bitwise operators, ternary conditionals, and precedence rules accurately",
  ],
  ids: [
    "m04-arithmetic-assignment",
    "m04-comparison-logical",
    "m04-optional-chaining",
    "m04-bitwise-and-precedence",
    "m04-review",
    "m04-interview",
  ],
  notes: [
    "Floating-point division, remainder %, **, unary +/-/++/--, compound assignment.",
    "== vs ===, relational comparisons, &&, ||, !, ?? and short-circuiting.",
    "Optional chaining (?.) on properties/calls/arrays and ??=/&&=/||=.",
    "Bitwise &, |, ^, ~, <<, >>, >>>, ternary operator and precedence traps.",
    "A recap, an ExprEval mini project, a real-world case and a 15-question quiz.",
    "Interview questions on == vs ===, short-circuiting, ?? and ?..",
  ],
  takeaways: [
    "Module 4 has four lessons, a review with a mini project and 15-question quiz, and an interview-questions page.",
    "Always prefer `===` over `==` and `??` over `||` when `0`, `false`, or `\"\"` are valid values.",
  ],
  next: { id: "m04-arithmetic-assignment", connection: "Start with Lesson 14 to master arithmetic, unary, and compound assignment operators." },
});
