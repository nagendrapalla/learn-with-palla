// JavaScript course, Module 16 interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m16-interview",
  module: 16,
  title: "Module 16 interview questions",
  about: "closure mechanics, module pattern, loop traps and memory leaks",
  basic: [
    a("What is a closure in JavaScript?", "basic", [
      "A closure is a function together with its lexical environment—it remembers and can access variables from the outer scope where it was created even after the outer function has finished executing.",
    ]),
    a("What is the revealing module pattern?", "basic", [
      "Wrapping private variables and helpers inside an IIFE or factory function and returning an object containing only the public methods you want to expose.",
    ]),
    a("Do closures capture a copy of an outer variable's value or a live reference?", "basic", [
      "A live binding reference. If the outer variable changes later, the closure sees the updated value.",
    ]),
    a("How do you fix the classic `for (var i = 0; i < 3; i++)` closure bug?", "basic", [
      "Replace `var i` with `let i` inside the `for` header so JavaScript creates a fresh `i` binding for each iteration.",
    ]),
  ],
  intermediate: [
    a("Why does `let i; for (i = 0; i < 3; i++) fns.push(() => i);` still print `3, 3, 3`?", "intermediate", [
      "Declaring `let i` *outside* the `for` header creates only a single `i` binding shared by all iterations, just like `var`.",
    ], code('for (let i = 0; i < 3; i++) {\n  queueMicrotask(() => console.log(i));\n}', "0\n1\n2")),
    a("When would you choose a closure factory function over an ES6 `class`?", "intermediate", [
      "When you want methods that never lose `this` when passed as callbacks (e.g. event handlers) or simple encapsulation without `new`—at the cost of allocating per-instance closures instead of sharing prototype methods.",
    ]),
    a("Why does `{ count, inc() { count++; } }` not update `.count`?", "intermediate", [
      "Object shorthand `{ count }` copies the primitive number at the moment the object is created. Use a getter `get count() { return count; }` or a method `getCount()` to read the live binding.",
    ]),
    a("How do closures cause memory leaks in browser apps?", "intermediate", [
      "If a long-lived callback (e.g., an unremoved `window` event listener or `setInterval`) retains a closure, everything referenced in its lexical environment stays alive in memory.",
    ]),
    a("Can two closures created in the same function share private state?", "intermediate", [
      "Yes—any functions created during the same outer function call share the same lexical environment.",
    ]),
  ],
  advanced: [
    a("How does V8 store closed-over variables, and what subtle leak can happen with sibling closures?", "advanced", [
      "V8 allocates a shared `Context` object per scope containing only the variables referenced by *any* inner closure. If closure A holds `bigBuffer` and closure B (from the same scope) outlives A, closure B still keeps that shared `Context`—and `bigBuffer`—alive!",
    ]),
    a("How does direct `eval()` inside a function affect closure memory?", "advanced", [
      "Because `eval` can dynamically inspect any local variable name, the engine cannot optimize away unused variables and must retain the entire outer scope in memory.",
    ]),
    a("How do you return a private array from a closure safely?", "advanced", [
      "Return a defensive copy `[...items]` (or `structuredClone(items)`) so callers cannot mutate the private array directly.",
    ]),
    a("How does `AbortController` help prevent closure memory leaks with event listeners?", "advanced", [
      "Passing `{ signal: controller.signal }` to `addEventListener` lets you clean up all listeners in one `controller.abort()` call when a component unmounts, freeing their closures for GC.",
    ]),
  ],
  takeaways: [
    "Know `[[Environment]]`, live bindings, V8 shared Context retention, and `for (let ...)` vs outer `let`.",
  ],
  next: { id: "m17-overview", connection: "Continue to Module 17 to master the `this` keyword and call/apply/bind." },
});
