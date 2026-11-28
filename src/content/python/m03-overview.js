import { overview } from "./_kit.js";

export default overview({
  id: "m03-overview", module: 3,
  title: "Module 3: Operators and Expressions",
  subtitle: "Arithmetic, comparison, logic, bits and precedence",
  intro: "Module 3 is about the symbols that make Python do things with values. By the end you can write expressions that calculate, compare and combine, and read any line and know which part is worked out first.",
  objectives: ["Calculate with the arithmetic operators, including // and %", "Compare values and combine conditions with and, or and not", "Use membership, identity and bitwise operators", "Predict the result of a line with several operators", "Tell an expression from a statement"],
  fits: "You now have values and names. Operators are how you combine and question them, and Module 4 uses the questions to make decisions.",
  before: ["m02-review"], beforeNotes: ["Variables and types come first. Finish the Module 2 review if you have not."],
  ids: ["m03-arithmetic", "m03-comparison-logic", "m03-membership-identity-bitwise", "m03-precedence-expressions", "m03-review", "m03-interview"],
  notes: ["+ - * / // % **, divmod and the compound assignments.", "== != < > <= >=, chaining, and, or, not and short-circuiting.", "in, not in, is, is not, and the bitwise operators with flags.", "Precedence, associativity, expressions and statements.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  takeaways: ["Module 3 has four lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises with hints and solutions."],
  next: { id: "m03-arithmetic", connection: "Start with the operators you already know from school, and the two that surprise people: // and %." },
});
