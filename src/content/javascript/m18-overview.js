// JavaScript course, Module 18 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m18-overview",
  module: 18,
  title: "Module 18: Prototypes and Inheritance",
  subtitle: "What you will learn, in what order, and how to practise",
  intro:
    "Module 18 reveals how inheritance actually works under the hood in JavaScript: the `[[Prototype]]` delegation chain, `Object.getPrototypeOf`, `Object.create()`, constructor functions and `new`, `instanceof`, mixins, and prototype pollution.",
  fits:
    "ES6 `class` syntax is built directly on prototypes. Understanding `[[Prototype]]` delegation explains `Object.create(null)`, `instanceof`, and why `__proto__` pollution is a real security risk.",
  objectives: [
    "Distinguish an object's internal `[[Prototype]]` link from a function's `.prototype` property",
    "Build prototype chains with `Object.create(proto)` and inspect them with `Object.getPrototypeOf`",
    "Explain the four steps of `new Fn(...)` and how `instanceof` checks the chain",
    "Prevent prototype pollution with `Object.create(null)`, `Map`, and `Object.hasOwn`",
  ],
  ids: [
    "m18-prototype-chain",
    "m18-object-create",
    "m18-constructor-functions",
    "m18-mixin-and-pollution",
    "m18-review",
    "m18-interview",
  ],
  notes: [
    "[[Prototype]] vs .prototype, Object.getPrototypeOf and property shadowing.",
    "Object.create(), prototype chain setup and delegation vs classical inheritance.",
    "new binding, .prototype property, instanceof and Object.hasOwn.",
    "Mixin patterns, prototype pollution attacks and Object.create(null) for safe maps.",
    "A recap, a ShapeHierarchy mini project, a real-world case and a 15-question quiz.",
    "Interview questions on prototype chains, Object.create and constructor functions.",
  ],
  takeaways: [
    "Module 18 has four lessons, a review with a mini project and 15-question quiz, and an interview-questions page.",
    "Property reads walk the `[[Prototype]]` chain up to `Object.prototype` -> `null`; property writes always happen on the receiver object itself.",
  ],
  next: { id: "m18-prototype-chain", connection: "Start with Lesson 69 to trace [[Prototype]] lookup and property shadowing." },
});
