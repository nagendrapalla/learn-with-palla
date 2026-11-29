// JavaScript course, Module 7 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m07-overview",
  module: 7,
  title: "Module 7: Loops and Iteration",
  subtitle: "What you will learn, in what order, and how to practise",
  intro:
    "Module 7 covers every loop construct in JavaScript: `for`, `while`, `do-while`, `for...of`, `for...in`, `Array.forEach`, `break`, `continue`, labeled jumps, and nested loop algorithms.",
  fits:
    "Choosing the right loop—especially `for...of` for values vs `Object.entries` instead of `for...in`—makes iteration bugs and off-by-one errors rare.",
  objectives: [
    "Write counting `for` loops, condition-first `while` loops, and post-test `do-while` loops",
    "Iterate arrays, strings, Maps, and Sets with `for...of`, and objects with `Object.entries`",
    "Use `break`, `continue`, and labeled statements in nested loops",
  ],
  ids: [
    "m07-for-and-while",
    "m07-for-of-and-for-in",
    "m07-break-continue-nested",
    "m07-review",
    "m07-interview",
  ],
  notes: [
    "for, while, do-while, loop variable scope (let vs var) and off-by-one bounds.",
    "for-of for iterables, for-in pitfalls and forEach vs for-of trade-offs.",
    "break, continue, labeled loops and 2D pattern/search algorithms.",
    "A recap, a NumberStats mini project, a real-world case and a 15-question quiz.",
    "Interview questions on for-of vs for-in, loop control and iteration patterns.",
  ],
  takeaways: [
    "Module 7 has three lessons, a review with a mini project and 15-question quiz, and an interview-questions page.",
    "Prefer `for...of` for arrays/strings/iterables and `Object.entries()` for objects; avoid `for...in` on arrays.",
  ],
  next: { id: "m07-for-and-while", connection: "Start with Lesson 24 to master for, while, and do-while loops." },
});
