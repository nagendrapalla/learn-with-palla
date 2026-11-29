import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m21-interview",
  module: 21,
  title: "Module 21 interview questions",
  about: "pure functions, immutability, pipe/compose, currying and TCO",
  basic: [
    a(
      "What makes a function pure?",
      "basic",
      "Two conditions: (1) deterministic output—calling it with the same arguments always returns the same result; (2) no observable side effects—it does not mutate inputs, modify external state, or perform I/O."
    ),
    a(
      "What is referential transparency?",
      "basic",
      "An expression is referentially transparent if it can be replaced with its evaluated value without changing the program's behaviour. Purity enables safe memoisation and refactoring."
    ),
    a(
      "What is the difference between map and forEach?",
      "basic",
      "map transforms each element and returns a new array of the same length, fitting pure pipelines. forEach always returns undefined and exists solely to run side effects."
    ),
  ],
  intermediate: [
    a(
      "What is the difference between currying and partial application?",
      "intermediate",
      "Currying transforms a function of N arguments into N nested unary functions: f(a, b, c) becomes f(a)(b)(c). Partial application fixes one or more arguments upfront and returns a function expecting the remaining arguments.",
      code(
        `const add = (a) => (b) => a + b; // curried
const add10 = add(10); // partial application
console.log(add10(5));`,
        `15`
      )
    ),
    a(
      "How do pipe and compose differ?",
      "intermediate",
      "pipe applies functions left-to-right (reduce), matching reading order. compose applies functions right-to-left (reduceRight), matching mathematical f(g(x)) notation."
    ),
    a(
      "Why does ['1', '2', '3'].map(parseInt) return [1, NaN, NaN]?",
      "intermediate",
      "Array.prototype.map passes (element, index, array) to its callback. parseInt takes (string, radix), so it receives radices 0, 1, and 2—and base 1 is invalid."
    ),
  ],
  advanced: [
    a(
      "Does JavaScript support Tail Call Optimisation (TCO)?",
      "advanced",
      "ES6 specified Proper Tail Calls for strict mode, but only Safari (JavaScriptCore) implements it. V8 (Node/Chrome) and SpiderMonkey (Firefox) do not, so deep recursion in Node/Chrome should use an explicit loop or a trampoline."
    ),
    a(
      "How does structural sharing make immutable updates efficient?",
      "advanced",
      "Instead of deep-cloning an entire object graph, you clone only the objects along the changed path and reuse existing references for all untouched branches."
    ),
  ],
  takeaways: [
    "Explain purity with both determinism and absence of side effects.",
    "Be ready to implement pipe or curry on a whiteboard in 4–5 lines.",
    "Mention that V8 does not implement ES6 proper tail calls.",
  ],
  next: {
    id: "m22-overview",
    title: "Module 22: JavaScript Iterators",
    why: "Move from eager array pipelines to lazy, pull-based iteration protocols.",
  },
});
