// JavaScript course, Module 15 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m15-overview",
  module: 15,
  title: "Module 15: Scope, Hoisting and the Temporal Dead Zone",
  subtitle: "What you will learn, in what order, and how to practise",
  intro:
    "Module 15 explains how JavaScript resolves variable names at runtime: lexical scoping and the scope chain, `var` and function declaration hoisting, `let`/`const` hoisting and the Temporal Dead Zone (TDZ), and why `eval` and `with` are avoided.",
  fits:
    "Understanding lexical scope and the TDZ turns confusing `ReferenceError` and `undefined` hoisting mysteries into simple two-phase (creation vs execution) rules.",
  objectives: [
    "Trace variable lookup along the lexical scope chain (not the dynamic call stack)",
    "Contrast `var` hoisting (`undefined`) with `function` hoisting and `let`/`const` TDZ",
    "Explain why `for (let i = 0; ...)` captures a fresh binding per iteration",
    "Explain why `with` is forbidden in strict mode and why `eval` hurts security and V8 optimisation",
  ],
  ids: [
    "m15-scope-chain",
    "m15-hoisting",
    "m15-tdz",
    "m15-eval-and-with",
    "m15-review",
    "m15-interview",
  ],
  notes: [
    "Global, function and block scope; lexical scope chain and shadowing.",
    "var hoisting, function declaration hoisting and creation vs execution phases.",
    "let/const Temporal Dead Zone, loop let capture and module/class scope.",
    "Why with is forbidden, eval scope/perf penalties and safer alternatives.",
    "A recap, a ScopeDetective mini project, a real-world case and a 15-question quiz.",
    "Interview questions on scope chains, hoisting and the Temporal Dead Zone.",
  ],
  takeaways: [
    "Module 15 has four lessons, a review with a mini project and 15-question quiz, and an interview-questions page.",
    "JavaScript uses **lexical** (static) scoping: a function's outer scope is determined by where it is *written*, not where it is *called*.",
  ],
  next: { id: "m15-scope-chain", connection: "Start with Lesson 59 to trace lexical scope chains and variable shadowing." },
});
