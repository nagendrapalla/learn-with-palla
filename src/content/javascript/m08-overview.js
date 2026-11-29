// JavaScript course, Module 8 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m08-overview",
  module: 8,
  title: "Module 8: Functions Fundamentals",
  subtitle: "What you will learn, in what order, and how to practise",
  intro:
    "Module 8 covers JavaScript functions from the ground up: declarations vs expressions and hoisting, arrow functions, default and rest parameters, first-class callbacks, pure functions, and recursion.",
  fits:
    "In JavaScript, functions are first-class values—you can store them in variables, pass them as callbacks, and return them from other functions. Mastering these fundamentals unlocks arrays, async code, and closures.",
  objectives: [
    "Contrast function declarations (hoisted) with function expressions and IIFEs",
    "Write concise arrow functions, default parameters, and rest parameters (`...args`)",
    "Pass functions as callbacks and build simple higher-order functions",
    "Write pure functions and recursive functions with clear base cases",
  ],
  ids: [
    "m08-declarations-expressions",
    "m08-arrow-and-parameters",
    "m08-first-class-and-callbacks",
    "m08-scope-and-recursion",
    "m08-review",
    "m08-interview",
  ],
  notes: [
    "Function declarations vs expressions, hoisting, named expressions and IIFE.",
    "Arrow syntax, concise object-literal returns, default params and rest params.",
    "First-class functions, callbacks and higher-order functions.",
    "Function scope, pure functions vs side effects and recursion with base cases.",
    "A recap, a FunctionCalc mini project, a real-world case and a 15-question quiz.",
    "Interview questions on hoisting, arrow functions, callbacks and recursion.",
  ],
  takeaways: [
    "Module 8 has four lessons, a review with a mini project and 15-question quiz, and an interview-questions page.",
    "Prefer `const` arrow/function expressions or top-level function declarations, default parameters, and `...rest` over `arguments`.",
  ],
  next: { id: "m08-declarations-expressions", connection: "Start with Lesson 27 to compare function declarations, expressions, and hoisting." },
});
