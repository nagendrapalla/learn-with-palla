// JavaScript course, Module 16 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m16-overview",
  module: 16,
  title: "Module 16: Closures",
  subtitle: "What you will learn, in what order, and how to practise",
  intro:
    "Module 16 goes deeper into closures: how the internal `[[Environment]]` slot retains lexical environments, how closures power the module and factory patterns, why `var` loops trap closures, and how to avoid closure memory leaks.",
  fits:
    "Closures are everywhere in JavaScript—event handlers, React hooks, timers, private state, and factory functions. Understanding how references are retained keeps both your logic and memory usage clean.",
  objectives: [
    "Explain how `[[Environment]]` keeps closed-over bindings alive after an outer call returns",
    "Use the revealing module pattern and factory functions for encapsulation",
    "Fix closure-in-loop bugs with `let` or IIFEs and prevent closure memory leaks",
  ],
  ids: [
    "m16-mechanics",
    "m16-module-pattern",
    "m16-loops-and-async",
    "m16-review",
    "m16-interview",
  ],
  notes: [
    "[[Environment]] slot, reference retention, GC implications and private state.",
    "IIFE-based revealing module pattern and factory functions vs classes.",
    "Classic var loop trap, fix with let/IIFE, and closures in async callbacks.",
    "A recap, a CounterFactory mini project, a real-world case and a 15-question quiz.",
    "Interview questions on closure mechanics, loop traps and memory leak risks.",
  ],
  takeaways: [
    "Module 16 has three lessons, a review with a mini project and 15-question quiz, and an interview-questions page.",
    "Closures capture **live variable bindings** (references), not snapshots of primitive values.",
  ],
  next: { id: "m16-mechanics", connection: "Start with Lesson 63 to trace [[Environment]] and closure lifetime." },
});
