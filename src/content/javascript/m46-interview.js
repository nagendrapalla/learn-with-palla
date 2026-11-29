import { interview, a } from "./_kit.js";

export default interview({
  id: "m46-interview",
  module: 46,
  title: "Module 46 interview questions",
  about: "ES2015 significance and all major features",
  basic: [
    a(
      "What is the difference between `var`, `let`, and `const`?",
      "basic",
      "`var` is function-scoped and hoisted with an initial value of `undefined`. `let` and `const` are block-scoped and stay in the Temporal Dead Zone until their declaration line runs. `const` also forbids rebinding the variable, though objects referenced by a `const` binding can still be mutated.",
      `{
  let a = 1;
  const b = { n: 2 };
  b.n = 3; // valid — binding unchanged
}`
    ),
    a(
      "How do arrow functions differ from regular functions?",
      "basic",
      "Arrow functions are shorter, cannot be used as constructors with `new`, have no `arguments` object, and bind `this` lexically from their enclosing scope rather than dynamically from the call site.",
      `const obj = {
  name: 'Ada',
  delayed() {
    return () => this.name; // captures obj
  }
};`
    ),
  ],
  intermediate: [
    a(
      "How do ES2015 modules differ from CommonJS?",
      "intermediate",
      "ES modules (`import`/`export`) are statically analysable at parse time, always run in strict mode, support asynchronous loading, and expose live read-only bindings. CommonJS (`require`/`module.exports`) loads synchronously at runtime and copies exported values when `require()` runs.",
      `// ESM: static & tree-shakeable
export const add = (a, b) => a + b;`
    ),
    a(
      "When would you choose `WeakMap` over `Map`?",
      "intermediate",
      "Use `WeakMap` when associating private metadata or caches with object instances whose lifetimes you don't control. Because `WeakMap` holds object keys weakly, entries are garbage-collected automatically when the key object is no longer referenced elsewhere.",
      `const cache = new WeakMap();
function meta(obj) {
  if (!cache.has(obj)) cache.set(obj, { hits: 0 });
  return cache.get(obj);
}`
    ),
  ],
  advanced: [
    a(
      "Why does `Proxy` pair with `Reflect`, and what breaks if you omit `receiver`?",
      "advanced",
      "`Reflect` mirrors every `Proxy` trap with the exact default ECMAScript internal operation. Forwarding `Reflect.get(target, prop, receiver)` preserves the `receiver` (the proxy or inheriting object) as `this` inside getters on `target`. Skipping `receiver` breaks inheritance and bypasses proxy traps when a getter reads `this.otherProp`.",
      `const p = new Proxy({ a: 1, get b() { return this.a * 2; } }, {
  get(target, prop, receiver) {
    return Reflect.get(target, prop, receiver);
  }
});`
    ),
  ],
  takeaways: [
    "Know `let`/`const` TDZ, lexical `this` in arrows, and ES module live bindings.",
    "Explain `WeakMap` GC semantics and why `Reflect` preserves `receiver` in `Proxy` traps.",
  ],
  next: {
    id: "m47-overview",
    title: "Module 47: ECMAScript 2016–2018",
    why: "Continue into the annual release cadence: ES2016, ES2017 async/await, and ES2018.",
  },
});
