// Java course, Module 3 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m03-overview",
  module: 3,
  title: "Module 3: Operators and Expressions",
  subtitle: "Arithmetic, relational, logical, bitwise shifts, ternary and precedence",
  intro:
    "Operators turn stored values into calculations and boolean decisions. This module covers every core Java operator—and the precedence, evaluation order and type-promotion traps that catch even experienced programmers.",
  objectives: [
    "Predict exact integer division, negative remainder (%) and pre/post-increment outcomes",
    "Combine relational checks with short-circuit logical operators (&&, ||, !) safely",
    "Read and apply bitwise masks and signed vs unsigned right shifts (>> vs >>>)",
    "Use the ternary conditional operator, operator precedence and parentheses cleanly",
  ],
  fits:
    "Module 2 gave you typed variables; Module 3 shows how values combine inside expressions before Module 4 uses those boolean expressions to steer if statements and loops.",
  before: ["m02-review"],
  beforeNotes: ["Make sure numeric promotion and casting from Module 2 feel comfortable before tackling operators."],
  ids: [
    "m03-arithmetic-unary",
    "m03-relational-logical",
    "m03-bitwise-shifts",
    "m03-precedence-expressions",
    "m03-review",
    "m03-interview",
  ],
  notes: [
    "Arithmetic, integer division, negative modulo, ++/-- prefix vs postfix and compound assignments.",
    "Relational comparisons, boolean logic and short-circuit evaluation.",
    "Bitwise &, |, ^, ~ and bit shifts <<, >>, >>> with real uses like bit flags and midpoint math.",
    "Ternary conditional, precedence/associativity, expressions vs statements and common traps.",
    "A recap, SecondsBreakdown mini project, the binary-search >>> 1 bug case and a 15-question quiz.",
    "Interview questions on Java operators, short-circuiting and bitwise shifts.",
  ],
  aside: [
    "Why Java enforces left-to-right operand evaluation",
    "Unlike C/C++ where operand order in `f() + g()` is unspecified, Java *always* evaluates operands left to right—making tricky expressions predictable (though keeping side effects simple is still best).",
  ],
  takeaways: [
    "Module 3 has four lessons, a review with a mini project and quiz, and an interview-questions page.",
    "Every lesson ends with six exercises; tested helpers go into the Module 3 practice pack.",
  ],
  next: {
    id: "m03-arithmetic-unary",
    connection: "Start with arithmetic, remainder (%) signs, ++/-- and compound assignments.",
  },
});

