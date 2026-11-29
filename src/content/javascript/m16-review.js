// JavaScript course, Module 16 review.
import { review, q, qs } from "./_kit.js";

export default review({
  id: "m16-review",
  module: 16,
  title: "Module 16 review: counter factory",
  intro:
    "Review closure `[[Environment]]` mechanics, live-binding capture, the revealing module pattern, factory functions vs classes, and closure-in-loop fixes.",
  objectives: [
    "Explain live bindings vs snapshots in closures",
    "Build encapsulated factories without exposing private state",
    "Avoid `var` and outer-`let` loop closure traps",
  ],
  ids: [
    "m16-mechanics",
    "m16-module-pattern",
    "m16-loops-and-async",
  ],
  notes: [
    "[[Environment]] slot, live bindings and GC retention.",
    "Revealing module pattern, getters for live state, and factories vs classes.",
    "for (let ...) per-iteration bindings vs var/outer-let traps.",
  ],
  project: {
    short: "CounterFactory with reset & step",
    block: {
      title: "CounterFactory",
      goal: "Build `createCounter({ start = 0, step = 1 } = {})` with private `count`, returning `{ inc(), dec(), reset(), get value() }`.",
      requirements: [
        "Keep `count` completely private in the closure",
        "Expose live `value` via a getter",
      ],
      steps: [
        "Initialize `let count = start;`.",
        "Implement `inc()`, `dec()`, `reset()`, and `get value()`.",
      ],
      starter: 'function createCounter({ start = 0, step = 1 } = {}) {\n  return { get value() { return 0; } };\n}\nconst c = createCounter({ start: 10, step: 5 });\nconsole.log(c.value);',
      stretch: [
        "Add `onChange(fn)` listener support.",
      ],
      solution: {
        code: 'function createCounter({ start = 0, step = 1 } = {}) {\n  let count = start;\n  return {\n    inc() { count += step; return count; },\n    dec() { count -= step; return count; },\n    reset() { count = start; return count; },\n    get value() { return count; },\n  };\n}\nconst c = createCounter({ start: 10, step: 5 });\nc.inc(); c.inc();\nconsole.log(c.value, c.reset());',
        output: "20 10",
        explanation: "Getter `value` always reads the live private `count` binding.",
      },
    },
  },
  real: {
    lead: "Closures let UI components and event listeners stay clean, yet holding onto forgotten listeners can retain large DOM subtrees in memory.",
    helps: [
      "Removing event listeners when a view unmounts frees the closure's captured references for GC.",
      "Factory functions avoid `this`-binding bugs when methods are passed as callbacks.",
    ],
    title: "How a single forgotten event listener leaks megabytes",
    text: "If an event listener on `window` closes over a large buffer or DOM subtree and is never removed with `removeEventListener` (or `{ signal }`), the closure's `[[Environment]]` keeps that buffer alive for the entire lifetime of the tab.",
    takeaway: "Clean up long-lived listeners and avoid closing over huge unused objects.",
    tryIt: [
      "Pass an `AbortController` `signal` when registering long-lived `addEventListener` callbacks.",
    ],
  },
  quiz: [
    q("basic", "What internal slot links a function to its outer lexical environment?", ["[[Prototype]]", "[[Environment]]", "[[Target]]", "[[Scope]]"], 1, "ECMAScript stores the outer lexical environment reference in `[[Environment]]`."),
    q("basic", "Do closures capture a frozen snapshot of an outer primitive, or a live binding?", ["Frozen snapshot", "Live binding — updates to the outer variable are visible inside the closure", "Only objects are live", "Only in strict mode"], 1, "Closures capture live variable bindings."),
    q("basic", "Why does `return { count, inc: () => ++count }` fail to update `obj.count`?", ["SyntaxError", "`{ count }` copied the initial primitive value once; use a getter or method instead", "++count throws", "Object properties are frozen"], 1, "Shorthand `{ count }` copies the value at creation time."),
    q("basic", "Which loop variable declaration creates a fresh binding per iteration?", ["var i = 0", "let i = 0 inside for (...)", "let i declared outside for", "global i"], 1, "Only `for (let i = 0; ...)` in the `for` header creates per-iteration bindings."),
    q("basic", "In the revealing module pattern, how are private variables hidden?", ["With the private keyword", "Inside the enclosing IIFE or factory function scope", "With Object.freeze", "With Symbol.private"], 1, "Variables declared inside the function are inaccessible outside unless returned."),
    q("intermediate", "What is a key advantage of a closure factory over an ES6 `class`?", ["Uses less memory per instance", "Methods don't rely on `this`, so passing `obj.method` as a callback never loses context", "Supports inheritance better", "Runs faster in tight loops"], 1, "Closure factory methods close over state directly instead of using `this`."),
    q("intermediate", "What is a key advantage of an ES6 `class` over a closure factory?", ["Stronger privacy", "Methods live once on the prototype, saving memory when creating thousands of instances", "Works without new", "Supports closures"], 1, "Prototype methods are shared across all instances."),
    q("intermediate", "How did ES5 code fix `for (var i = 0; i < 3; i++)` before `let` existed?", ["Using const", "Wrapping the body in an IIFE `((j) => ...)(i)` to create a per-call parameter", "Using break", "Using eval"], 1, "Passing `i` into an IIFE created a fresh parameter `j` per iteration."),
    q("intermediate", "What happens if `let i; for (i = 0; i < 3; i++) fns.push(() => i);` runs?", ["Prints 0,1,2", "All closures share the single outer `i` and return `3`", "Throws ReferenceError", "Prints undefined"], 1, "Declaring `let i` *before* `for` creates only one shared binding."),
    q("intermediate", "How can a closure cause a memory leak?", ["Closures never leak", "A long-lived callback (like a `window` listener or timer) retains a closure whose `[[Environment]]` points to large objects", "Closures duplicate code", "Closures disable GC globally"], 1, "As long as the closure is reachable, its captured references cannot be garbage-collected."),
    q("advanced", "In V8, if two closures are created in the same function—one referencing `bigObj` and the other only referencing `small`—what happens if the first closure stays alive?", ["`bigObj` is always freed", "Because closures in the same scope share a V8 Context object, the live closure can keep `bigObj` alive too!", "Both are freed", "V8 throws RangeError"], 1, "V8 allocates one shared Context per scope for closed-over variables, so a surviving closure can retain sibling closed-over variables."),
    q("advanced", "Why does returning `[...privateArr]` from a getter protect encapsulation?", ["Freezes the array", "Callers mutating the returned copy cannot corrupt the private `privateArr` inside the closure", "Converts to Set", "Avoids GC"], 1, "Defensive copying prevents external `.push()` from mutating internal state."),
    qs("You write `const fns = []; for (const x of [10, 20]) fns.push(() => x);`.", "What do `fns[0]()` and `fns[1]()` return?", ["20 and 20", "10 and 20", "undefined and undefined", "Throws TypeError"], 1, "`for (const x of ...)` creates a fresh `x` binding on every iteration."),
    qs("A factory returns `{ get total() { return sum; }, add(n) { sum += n; } }`.", "Can external code overwrite `obj.total = 999`?", ["Yes", "No — a getter without a setter ignores assignment (throws `TypeError` in strict mode)", "Only in Node.js", "Yes, with delete"], 1, "In strict mode, assigning to a getter-only property throws `TypeError`."),
    q("advanced", "When does `[[Environment]]` become eligible for garbage collection?", ["As soon as the outer function returns", "Once no reachable inner closure still references that environment", "Only at process exit", "Never"], 1, "The GC collects the lexical environment once all closures referencing it become unreachable."),
  ],
  takeaways: [
    "Closures capture live bindings; use `for (let ...)` inside loop headers and clean up long-lived listeners.",
  ],
  next: { id: "m16-interview", connection: "Practise explaining closure mechanics and traps out loud in the Module 16 interview Q&A." },
});
