import { interview, a } from "./_kit.js";

export default interview({
  id: "m34-interview",
  module: 34,
  title: "Module 34 interview questions",
  about: "prototype performance, descriptor flags, species and brand checks",
  basic: [
    a(
      "Why is Object.create(null) useful for dictionary objects?",
      "basic",
      "It creates an object with no prototype ([[Prototype]] === null), so keys like 'toString', 'constructor', or '__proto__' cannot collide with inherited Object.prototype properties. Use Object.hasOwn(dict, key) to check keys safely."
    ),
    a(
      "Compare Object.preventExtensions, Object.seal, and Object.freeze.",
      "basic",
      "preventExtensions blocks adding new properties. seal also marks existing properties non-configurable (can't delete or reconfigure, though writable values can still change). freeze also marks existing data properties non-writable (all shallowly)."
    ),
  ],
  intermediate: [
    a(
      "Why does `child.x = 1` throw in strict mode if `proto.x` is `writable: false`?",
      "intermediate",
      "Property assignment uses [[Set]], which inspects the prototype chain. Finding a non-writable data property (or getter-only accessor) on a prototype blocks creating a shadowing property via `=`. Using `Object.defineProperty(child, 'x', { value: 1 })` bypasses [[Set]] and succeeds."
    ),
    a(
      "What does Symbol.species do?",
      "intermediate",
      "Defining `static get [Symbol.species]()` on a built-in subclass (like `class MyArray extends Array`) tells methods such as `.map()`, `.filter()`, and `.slice()` which constructor to instantiate for their return value (e.g., returning a plain `Array`)."
    ),
  ],
  advanced: [
    a(
      "Why is `#field in obj` a better brand check than `obj instanceof MyClass`?",
      "advanced",
      "`Object.create(MyClass.prototype)` passes `instanceof MyClass` without running the constructor or installing `#field`. Checking `typeof obj === 'object' && obj !== null && #field in obj` verifies the genuine private internal slot and cannot be spoofed."
    ),
  ],
  takeaways: [
    "Explain why setPrototypeOf hurts V8 inline caches.",
    "Distinguish [[Set]] vs [[DefineOwnProperty]] for non-writable prototype properties.",
    "Use `#field in obj` for exact brand checks.",
  ],
  next: {
    id: "m35-overview",
    title: "Module 35: Advanced Classes",
    why: "Next, explore static initialization blocks, field order, Stage 3 decorators, and class vs factory tradeoffs.",
  },
});
