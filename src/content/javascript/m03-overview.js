// JavaScript course, Module 3 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m03-overview",
  module: 3,
  title: "Module 3: Variables and Data Types",
  subtitle: "What you will learn, in what order, and how to practise",
  intro:
    "Module 3 covers how JavaScript stores values: declaring variables with `var`, `let` and `const`, the seven primitive types, `typeof`, truthy and falsy rules, IEEE 754 numbers, `BigInt`, strings, and how objects differ as reference values.",
  fits:
    "Every expression, function, and data structure you write in JavaScript relies on knowing which values are copied by value (primitives) and which are shared by reference (objects and arrays).",
  objectives: [
    "Choose `const` by default, `let` when reassigning, and avoid `var`",
    "Name all seven primitive types and distinguish `null` from `undefined`",
    "Explain IEEE 754 number quirks (`NaN`, `Infinity`, `0.1 + 0.2`) and when to use `BigInt`",
    "Distinguish primitive value copies from object reference semantics",
  ],
  ids: [
    "m03-variables",
    "m03-primitives",
    "m03-numbers-and-strings",
    "m03-reference-types",
    "m03-review",
    "m03-interview",
  ],
  notes: [
    "var vs let vs const, block scope, Temporal Dead Zone preview and const binding.",
    "undefined, null, boolean, symbol, typeof quirks and truthy/falsy values.",
    "IEEE 754 doubles, NaN, Infinity, BigInt, string literals and template literals.",
    "Objects as references, dynamic typing and reliable type checking patterns.",
    "A recap, a TypeDetective mini project, a real-world case and a 15-question quiz.",
    "Interview questions on primitives, typeof, null vs undefined and references.",
  ],
  takeaways: [
    "Module 3 has four lessons, a review with a mini project and 15-question quiz, and an interview-questions page.",
    "Default to `const`, use `let` only when you must reassign, and understand why `typeof null === \"object\"`.",
  ],
  next: { id: "m03-variables", connection: "Start with Lesson 10 to compare var, let, and const." },
});
