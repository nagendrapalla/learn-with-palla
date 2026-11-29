import { overview } from "./_kit.js";

export default overview({
  id: "m21-overview",
  module: 21,
  title: "Module 21: Functional Programming",
  subtitle: "Pure functions, immutability, pipelines, currying and recursion.",
  intro:
    "Functional programming treats computation as evaluating pure functions over immutable data rather than mutating shared state step by step. In JavaScript, FP sits comfortably alongside objects and classes—you already use it whenever you write items.filter(...).map(...).",
  fits:
    "Follows Module 20 (Advanced Arrays and Objects), where you practised shallow/deep copying and Object.freeze, and sets up Modules 22 and 23 for lazy iterators and generators.",
  objectives: [
    "Distinguish pure functions from side effects and explain referential transparency",
    "Update nested arrays and objects immutably without mutating inputs",
    "Build reusable compose and pipe utilities for data transformation pipelines",
    "Apply currying, partial application and point-free style cleanly",
    "Write recursive functions safely and understand TCO status in JS engines",
  ],
  ids: [
    "m21-purity-immutability",
    "m21-pipelines",
    "m21-currying-and-pointfree",
    "m21-recursion",
    "m21-review",
    "m21-interview",
  ],
  notes: {
    "m21-purity-immutability": "Side-effect isolation, referential transparency and immutable updates.",
    "m21-pipelines": "Method chaining, compose/pipe utilities and simple functor wrappers.",
    "m21-currying-and-pointfree": "Data-last APIs, partial application and point-free composition.",
    "m21-recursion": "Base cases, accumulator recursion and why JS rarely uses TCO.",
    "m21-review": "DataTransformer mini project, real-world case study and 15-question quiz.",
    "m21-interview": "Interview Q&A on purity, immutability, pipelines and currying.",
  },
  aside: [
    "Practice habit",
    "Refactor imperative loops into small pure functions chained with pipe, keeping side effects at the edges.",
  ],
  takeaways: [
    "Pure functions return the same output for the same input and cause no observable side effects.",
    "Immutability turns hidden shared-state bugs into explicit data transformations.",
    "Small, composable functions scale better than monolithic multi-purpose procedures.",
  ],
  next: {
    id: "m21-purity-immutability",
    title: "Pure functions and immutability",
    why: "Start with purity, referential transparency and safe immutable updates.",
  },
});
