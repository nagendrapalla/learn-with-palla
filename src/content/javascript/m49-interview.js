import { interview, a } from "./_kit.js";

export default interview({
  id: "m49-interview",
  module: 49,
  title: "Module 49 interview questions",
  about: "private fields, logical assignment, WeakRef, and ES2022 highlights",
  basic: [
    a(
      "How do ES2022 `#private` fields differ from TypeScript `private`?",
      "basic",
      "TypeScript's `private` keyword is erased at compile time — at runtime, the property is still a normal public property on the object. ES2022 `#field` syntax is enforced by the JavaScript engine itself: external code cannot read, overwrite, or reflect on `#field` at runtime.",
      `class Box {
  #val = 1;
  getVal() { return this.#val; }
}`
    ),
    a(
      "Why is `Object.hasOwn(obj, key)` preferred over `obj.hasOwnProperty(key)`?",
      "basic",
      "`obj.hasOwnProperty` fails with a `TypeError` if `obj` was created with `Object.create(null)` (which has no prototype) or if `obj` defines its own property named `hasOwnProperty`. `Object.hasOwn(obj, key)` is a static method that works safely on every object.",
      `const dict = Object.create(null);
dict.a = 1;
Object.hasOwn(dict, 'a'); // true`
    ),
  ],
  intermediate: [
    a(
      "What is the difference between `a ||= b` and `a = a || b`?",
      "intermediate",
      "Logical assignment short-circuits the assignment itself. If `a` is already truthy, `a ||= b` never performs the write — which avoids triggering setters, Proxy `set` traps, or DOM property updates unnecessarily.",
      `obj.title ||= 'Untitled'; // setter only runs if obj.title is falsy`
    ),
    a(
      "How does `Promise.any` differ from `Promise.race`?",
      "intermediate",
      "`Promise.race` settles as soon as the **first** Promise settles — whether fulfilled or rejected. `Promise.any` ignores rejections and resolves as soon as the first Promise **fulfils**, rejecting with an `AggregateError` only if every Promise rejects.",
      `const fastest = await Promise.any([cdn1, cdn2, cdn3]);`
    ),
  ],
  advanced: [
    a(
      "When is `WeakRef` appropriate, and what happens if you dereference it twice in the same synchronous turn?",
      "advanced",
      "`WeakRef` is appropriate for large memory caches (like decoded images or ASTs) where entries may be discarded under memory pressure. By spec, if `ref.deref()` returns an object during the current synchronous execution turn, that object is guaranteed not to be collected until at least the end of that microtask/turn, preventing mid-function disappearance.",
      `const cached = ref.deref();
if (cached) use(cached);`
    ),
  ],
  takeaways: [
    "Highlight runtime `#private` enforcement vs TypeScript compile-time erasure.",
    "Explain `Object.hasOwn`, logical assignment short-circuiting, and `Promise.any` vs `Promise.race`.",
  ],
  next: {
    id: "m50-overview",
    title: "Module 50: ECMAScript 2023–2024",
    why: "Continue to immutable array methods (`toSorted`, `toReversed`), `Object.groupBy`, and `Promise.withResolvers`.",
  },
});
