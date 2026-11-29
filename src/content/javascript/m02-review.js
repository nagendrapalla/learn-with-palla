// JavaScript course, Module 2 review.
import { review, q, qs } from "./_kit.js";

export default review({
  id: "m02-review",
  module: 2,
  title: "Module 2 review",
  intro:
    "Check your understanding of the JavaScript call stack, execution contexts, `globalThis`, synchronous vs asynchronous order, and Node.js vs browser capabilities.",
  objectives: [
    "Trace call stack frames and read stack traces",
    "Distinguish module scope from classic global scope",
    "Predict sync, microtask and timer execution order",
  ],
  ids: [
    "m02-call-stack",
    "m02-global-object",
    "m02-async-preview",
    "m02-environment-differences",
  ],
  notes: [
    "LIFO stack frames, stack traces and RangeError stack overflow.",
    "Execution context, module scope vs script scope and globalThis.",
    "Blocking vs non-blocking, microtasks and setTimeout order.",
    "ECMAScript vs Web APIs vs Node.js APIs and shared standards.",
  ],
  project: {
    short: "EnvProbe runtime inspector",
    block: {
      title: "EnvProbe Runtime Inspector",
      goal: "Write a portable `.mjs` probe that inspects the current JavaScript runtime, reports shared vs host-specific globals, and verifies microtask vs timer ordering.",
      requirements: [
        "Detect `window`, `document`, `process`, `fetch` and `URL` safely with `typeof`",
        "Check `this === undefined` at module top level",
        "Record execution order across sync, `queueMicrotask` and `setTimeout`",
      ],
      steps: [
        "Create `env-probe.mjs`.",
        "Write `probeGlobals()` returning an object of booleans.",
        "Print the capability summary.",
      ],
      starter: 'function probeGlobals() {\n  return {\n    // TODO: check globalThis, fetch, document, process\n  };\n}\nconsole.log(JSON.stringify(probeGlobals()));',
      stretch: [
        "Also verify `queueMicrotask` runs before `setTimeout(..., 0)`.",
      ],
      solution: {
        code: 'function probeGlobals() {\n  return {\n    hasGlobalThis: typeof globalThis !== "undefined",\n    hasFetch: typeof fetch !== "undefined",\n    hasDocument: typeof document !== "undefined",\n    hasProcess: typeof process !== "undefined",\n  };\n}\nconsole.log(JSON.stringify(probeGlobals()));',
        output: '{"hasGlobalThis":true,"hasFetch":true,"hasDocument":false,"hasProcess":true}',
        explanation: "Using `typeof` guarantees the probe runs without crashing in any JavaScript host.",
      },
    },
  },
  real: {
    lead: "Understanding the single-threaded call stack and event loop prevents UI freezes and makes cross-runtime libraries possible.",
    helps: [
      "Long synchronous loops block rendering and timers until the call stack clears.",
      "Using `typeof` checks and `globalThis` lets shared utilities run in browsers, Workers, and Node.js.",
    ],
    title: "Diagnosing a frozen browser tab",
    text: "When a browser UI freezes during a large JSON parse or data loop, DevTools Performance shows a single long task on the main call stack. Knowing that JS executes one stack at a time explains why `setTimeout` and click handlers cannot fire until the blocking function returns.",
    takeaway: "Keep synchronous work small on the call stack and separate host APIs from core logic.",
    tryIt: [
      "Run a `queueMicrotask` + `setTimeout` snippet in both Node.js and your browser DevTools Console to see identical ordering.",
    ],
  },
  quiz: [
    q("basic", "In what order are stack frames pushed and popped on the JavaScript call stack?", ["FIFO (First-In, First-Out)", "LIFO (Last-In, First-Out)", "Random order", "Alphabetical order"], 1, "The most recently called function is on top of the stack and finishes first (LIFO)."),
    q("basic", "Which error is thrown when infinite recursion fills the call stack?", ["TypeError", "SyntaxError", "RangeError", "ReferenceError"], 2, "V8 throws `RangeError: Maximum call stack size exceeded`."),
    q("basic", "Where is the line that actually threw the error in a stack trace?", ["At the bottom", "At the top", "In the middle", "It is omitted"], 1, "The top frame of the stack trace is the innermost function where the error was thrown."),
    q("basic", "Which API exists in BOTH Node.js 20+ and browsers?", ["document", "node:fs", "URL", "localStorage"], 2, "`URL` and `URLSearchParams` are shared Web Standards available in both runtimes."),
    q("basic", "What is `this` at the top level of an ES module (`.mjs`)?", ["globalThis", "window", "undefined", "null"], 2, "ES modules always run in strict mode with top-level `this` set to `undefined`."),
    q("intermediate", "What prints when you run `console.log(1); setTimeout(() => console.log(2), 0); console.log(3);`?", ["1, 2, 3", "1, 3, 2", "2, 1, 3", "3, 1, 2"], 1, "Synchronous `1` and `3` run first; the `setTimeout` callback waits until the call stack is empty."),
    q("intermediate", "Which runs first after synchronous code finishes?", ["setTimeout(fn, 0)", "Promise.resolve().then(fn)", "setInterval(fn, 0)", "They run in random order"], 1, "Microtasks (`Promise.then`, `queueMicrotask`) drain before macrotasks like `setTimeout`."),
    q("intermediate", "How do you safely check whether `window` exists without throwing in Node.js?", ["window !== undefined", "typeof window !== \"undefined\"", "Boolean(window)", "window in globalThis"], 1, "`typeof` never throws a `ReferenceError` on undeclared identifiers."),
    q("intermediate", "Why is `__dirname` unavailable in `.mjs` files in Node.js?", ["Node.js removed paths", "__dirname is a CommonJS wrapper variable, not part of ES modules", "It was renamed to globalThis.__dirname", "Strict mode deletes it"], 1, "ES modules use `import.meta.url` (or `import.meta.dirname` in Node 20.11+)."),
    q("intermediate", "Why does a busy `while` loop freeze a browser page?", ["It disables the network", "JavaScript has one call stack; rendering and click handlers cannot run while it is occupied", "The garbage collector pauses forever", "Browsers block after 100 iterations"], 1, "A single call stack means nothing else runs on that thread until the synchronous function returns."),
    q("advanced", "What does an execution context contain?", ["Only global variables", "Local variable bindings, outer scope link, and `this`", "Only CSS styles", "The HTML DOM"], 1, "Each execution context tracks its lexical bindings, outer scope reference, and `this` binding."),
    q("advanced", "Which statement about top-level `const x = 1;` in `<script type=\"module\">` is true?", ["It creates `window.x`", "It stays scoped to that module only", "It throws SyntaxError", "It is shared across all scripts"], 1, "ES modules have their own module scope."),
    qs("You write `function wait() { setTimeout(() => { return 5; }, 0); }` and call `console.log(wait())`.", "What does it print?", ["5", "undefined", "Promise { 5 }", "Throws Error"], 1, "`return 5` only returns from the inner timer callback; `wait()` itself returns `undefined`."),
    qs("A helper function uses `new TextEncoder().encode(str)` and `new URL(url)`.", "Where can it run without changes?", ["Browser only", "Node.js only", "Both modern browsers and Node.js 20+", "Neither"], 2, "Both `TextEncoder` and `URL` are standard Web APIs built into browsers and Node.js."),
    q("advanced", "What happens when `queueMicrotask(fn)` is called inside another microtask?", ["It waits for the next setTimeout", "It runs in the same microtask checkpoint before rendering or timers", "It throws RangeError", "It is ignored"], 1, "The engine drains the entire microtask queue—including newly queued microtasks—before moving to the next macrotask."),
  ],
  takeaways: [
    "Trace synchronous code as LIFO stack frames, microtasks right after the stack clears, and timers afterward.",
    "Use `globalThis`, `typeof` guards, and shared Web Standards to keep core JavaScript portable.",
  ],
  next: { id: "m02-interview", connection: "Practise explaining these runtime concepts out loud with the Module 2 interview Q&A." },
});
