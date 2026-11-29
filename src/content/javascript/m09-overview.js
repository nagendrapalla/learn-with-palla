// JavaScript course, Module 9 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m09-overview",
  module: 9,
  title: "Module 9: Arrays",
  subtitle: "What you will learn, in what order, and how to practise",
  intro:
    "Module 9 covers JavaScript arrays thoroughly: creating and mutating arrays, non-mutating methods (`slice`, `flat`, `flatMap`, `toSorted`), transforming pipelines (`map`, `filter`, `reduce`), spread and destructuring, `Array.from`, and sorting with comparators.",
  fits:
    "Arrays are the workhorse data structure of JavaScript. Knowing which methods mutate in place (`sort`, `splice`, `reverse`) vs return a new array (`map`, `filter`, `slice`, `toSorted`) prevents hard-to-trace state bugs.",
  objectives: [
    "Distinguish mutating array methods (`push`, `pop`, `splice`, `sort`) from non-mutating ones (`slice`, `toSorted`, `map`, `filter`)",
    "Search arrays with `includes`, `indexOf`, `find`, `findIndex`, and `findLast`",
    "Build declarative pipelines with `map`, `filter`, `reduce`, `some`, and `every`",
    "Use spread (`...`), destructuring (`[a, , ...rest]`), `Array.from`, and numeric sort comparators",
  ],
  ids: [
    "m09-basics-and-mutating",
    "m09-non-mutating",
    "m09-iteration-methods",
    "m09-spread-and-destructuring",
    "m09-from-and-algorithms",
    "m09-review",
    "m09-interview",
  ],
  notes: [
    "Literals, length, push, pop, shift, unshift, splice, sort, fill and reverse.",
    "slice, concat, indexOf, includes, find, findIndex, findLast, flat and flatMap.",
    "map, filter, reduce, some, every, entries, keys and values.",
    "Spread in calls and literals, rest in destructuring and default values.",
    "Array.from, Array.of, numeric comparators and common array algorithms.",
    "A recap, an ArrayPipeline mini project, a real-world case and a 15-question quiz.",
    "Interview questions on map/filter/reduce, mutating vs non-mutating and destructuring.",
  ],
  takeaways: [
    "Module 9 has five lessons, a review with a mini project and 15-question quiz, and an interview-questions page.",
    "Always pass a comparator `(a, b) => a - b` when sorting numbers, because `.sort()` defaults to lexicographical string order.",
  ],
  next: { id: "m09-basics-and-mutating", connection: "Start with Lesson 31 to master array basics and mutating methods." },
});
