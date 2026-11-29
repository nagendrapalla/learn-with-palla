// JavaScript course, Module 14 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m14-overview",
  module: 14,
  title: "Module 14: Advanced Functions",
  subtitle: "What you will learn, in what order, and how to practise",
  intro:
    "Module 14 opens Level 2 by putting JavaScript's first-class functions to work: closure-backed counters and memoization, currying, `compose` and `pipe` utilities, partial application, and understanding why deeply nested callbacks led to Promises.",
  fits:
    "Level 1 taught you how functions are declared and called. Level 2 starts here by showing how functions combine into reusable pipelines and encapsulated factories.",
  objectives: [
    "Build closure-backed counters, private state, and memoization caches",
    "Implement currying, partial application, `compose`, and `pipe`",
    "Explain why callback nesting (“callback hell”) motivated Promises and `async/await`",
  ],
  ids: [
    "m14-closures-basics",
    "m14-currying-composition",
    "m14-callbacks-and-hof",
    "m14-review",
    "m14-interview",
  ],
  notes: [
    "Closure lifecycle, private state, memoization and revealing module.",
    "Currying, partial application, compose/pipe and referential transparency.",
    "Functions returning functions, callback nesting problems and error-first callbacks.",
    "A recap, a FunctionToolkit mini project, a real-world case and a 15-question quiz.",
    "Interview questions on closures, currying, composition and higher-order functions.",
  ],
  takeaways: [
    "Module 14 has three lessons, a review with a mini project and 15-question quiz, and an interview-questions page.",
    "`pipe(f, g, h)(x)` applies functions left-to-right; `compose(f, g)(x)` applies right-to-left.",
  ],
  next: { id: "m14-closures-basics", connection: "Start with Lesson 56 to build stateful closures, memoizers, and partial application." },
});
