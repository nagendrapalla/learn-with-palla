// JavaScript course, Module 2 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m02-overview",
  module: 2,
  title: "Module 2: JavaScript Environment and Execution",
  subtitle: "What you will learn, in what order, and how to practise",
  intro:
    "Module 2 opens the hood on how a JavaScript runtime executes your code: the call stack, execution contexts, the global object, why JavaScript is single-threaded yet handles asynchronous tasks, and what differs between Node.js and the browser.",
  fits:
    "This module builds directly on Module 1. Understanding the call stack and host environment early will make closures, async/await, and debugging stack traces much easier later.",
  objectives: [
    "Trace function calls and returns on the JavaScript call stack",
    "Explain how globalThis, module scope, and script scope differ",
    "Distinguish synchronous blocking code from asynchronous callbacks",
    "Identify which APIs belong to ECMAScript vs the browser vs Node.js",
  ],
  ids: [
    "m02-call-stack",
    "m02-global-object",
    "m02-async-preview",
    "m02-environment-differences",
    "m02-review",
    "m02-interview",
  ],
  notes: [
    "Single-threaded execution, stack frames, LIFO order and stack overflow.",
    "window vs globalThis, module scope vs classic script scope and Node globals.",
    "Blocking vs non-blocking, timers and a first look at the event loop.",
    "Available globals, module systems, filesystem access and runtime-specific APIs.",
    "A recap, an EnvProbe mini project, a real-world case and a 15-question quiz.",
    "Interview questions on the call stack, event loop preview and global object.",
  ],
  takeaways: [
    "Module 2 has four lessons, a review with a mini project and 15-question quiz, and an interview-questions page.",
    "Every lesson includes runnable Node.js examples and six exercises.",
  ],
  next: { id: "m02-call-stack", connection: "Start with Lesson 6 to trace how the call stack executes functions one frame at a time." },
});
