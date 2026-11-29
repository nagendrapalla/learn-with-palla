// JavaScript course, Module 2 interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m02-interview",
  module: 2,
  title: "Module 2 interview questions",
  about: "the call stack, execution context, event loop preview and runtimes",
  basic: [
    a("What is the JavaScript call stack?", "basic", [
      "The call stack is a Last-In, First-Out (LIFO) data structure the engine uses to track active function calls. Calling a function pushes a frame; returning pops it.",
    ]),
    a("What causes `RangeError: Maximum call stack size exceeded`?", "basic", [
      "Calling functions nested too deeply—most commonly from a recursive function that lacks or never reaches its base case.",
    ]),
    a("What is the difference between ECMAScript built-ins and host APIs?", "basic", [
      "ECMAScript defines core language features (`Array`, `Promise`, `Map`, `JSON`). Host APIs are added by the runtime: browsers provide `document` and `localStorage`, while Node.js provides `node:fs` and `process`.",
    ]),
    a("Why does `setTimeout(fn, 0)` not run immediately before the next line?", "basic", [
      "Timers always enqueue their callback onto the task queue. The event loop cannot run queued callbacks until the current synchronous script finishes and empties the call stack.",
    ]),
  ],
  intermediate: [
    a("In what order do synchronous code, `Promise.then`, and `setTimeout(..., 0)` execute?", "intermediate", [
      "Synchronous code on the call stack finishes first, then the microtask queue (`Promise.then`, `queueMicrotask`) drains completely, and then the next macrotask (`setTimeout`) runs.",
    ], code('setTimeout(() => console.log("3"), 0);\nPromise.resolve().then(() => console.log("2"));\nconsole.log("1");', "1\n2\n3")),
    a("How does module scope differ from classic `<script>` scope?", "intermediate", [
      "In a classic script, top-level `var` and `function` declarations become properties on `globalThis` (`window`). In an ES module, top-level bindings stay private to the module and top-level `this` is `undefined`.",
    ]),
    a("How can you safely detect whether `document` exists in code that may run in Node.js?", "intermediate", [
      "Use `typeof document !== \"undefined\"`. Unlike referencing `document` directly, `typeof` never throws a `ReferenceError` on undeclared globals.",
    ]),
    a("What is an execution context?", "intermediate", [
      "An execution context is the internal record created when running global, module, or function code. It tracks local variable bindings (LexicalEnvironment), a link to outer scopes, and the `this` value.",
    ]),
    a("Why can a `return` inside `setTimeout` not return a value from the enclosing function?", "intermediate", [
      "The enclosing function has already returned by the time the timer callback runs. Asynchronous results must be passed to a callback or resolved via a `Promise`.",
    ]),
  ],
  advanced: [
    a("What happens if a microtask continuously schedules another microtask?", "advanced", [
      "Because the event loop drains the entire microtask queue before moving to rendering or timers, an infinite microtask loop starves the event loop and freezes the UI just like a synchronous `while (true)` loop.",
    ]),
    a("Why do modern JavaScript runtimes share APIs like `fetch`, `URL`, and `TextEncoder`?", "advanced", [
      "WinterCG / Web Standards alignment lets browsers, Node.js, Deno, and edge workers support the same core web APIs so libraries can run unchanged across runtimes.",
    ]),
    a("Why is JavaScript's single-threaded call stack an advantage for UI code?", "advanced", [
      "Run-to-completion semantics guarantee that a synchronous function will not be interrupted mid-execution by another JS thread mutating the same DOM node or object, eliminating low-level data races on normal objects.",
    ]),
    a("When reading a stack trace in Node.js or Chrome DevTools, how do you locate the root cause?", "advanced", [
      "Start at the top frame to see the exact file, line, and function where the error threw, then walk down the frames to see the chain of callers and arguments that led there.",
    ]),
  ],
  takeaways: [
    "Explain LIFO stack frames, sync -> microtask -> macrotask ordering, and module vs global scope clearly.",
  ],
  next: { id: "m03-overview", connection: "Continue to Module 3 to master variables (`var`, `let`, `const`) and all JavaScript data types." },
});
