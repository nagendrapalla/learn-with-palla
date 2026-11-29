import { overview } from "./_kit.js";

export default overview({
  id: "m35-overview",
  module: 35,
  title: "Module 35: Advanced Classes",
  subtitle: "Static initialization blocks, private static traps, field order, Stage 3 decorators and class vs factory.",
  intro:
    "Modern JavaScript classes include static initialization blocks (ES2022), private static members, strict field initialization order, and Stage 3 decorators with `accessor` auto-accessors. Knowing these mechanics—and when a plain factory function is still cleaner—rounds out OOP in JS.",
  fits:
    "Builds on Module 19 (ES6 Classes) and Module 34 (Descriptors & #brand checks), and prepares for Module 41 (Metaprogramming).",
  objectives: [
    "Use static initialization blocks (`static { ... }`) and avoid the private static inheritance trap",
    "Trace exact initialization order across super(), class fields, and subclass constructors",
    "Understand Stage 3 class/method/field decorators and `accessor` auto-accessors",
    "Choose objectively between ES classes and closure-based factory functions",
  ],
  ids: [
    "m35-static-blocks",
    "m35-decorators",
    "m35-class-vs-factory",
    "m35-review",
    "m35-interview",
  ],
  notes: {
    "m35-static-blocks": "Static blocks, private static `this` pitfall and super() field initialization order.",
    "m35-decorators": "Stage 3 decorator signature (value, context), addInitializer and auto-accessors.",
    "m35-class-vs-factory": "Class vs factory tradeoffs, `this` binding, private state and prototype sharing.",
    "m35-review": "DecoratedValidator mini project, real-world class-field trap case and 15-question quiz.",
    "m35-interview": "Interview Q&A on static blocks, Stage 3 decorators and class vs factory tradeoffs.",
  },
  aside: [
    "Avoid `this.#secret` inside static methods",
    "If a subclass inherits a static method that reads `this.#secret`, calling `SubClass.method()` throws TypeError because `this` is SubClass, which lacks the parent's private static slot. Use `ParentClass.#secret` instead.",
  ],
  takeaways: [
    "Static blocks run once at class evaluation time and can share private `#fields` with friend helpers.",
    "Base class fields initialize during `super()`, before subclass fields and subclass constructor body.",
    "Factory functions avoid `this` binding bugs; classes shine when you want shared prototype methods and `instanceof`.",
  ],
  next: {
    id: "m35-static-blocks",
    title: "Static blocks, private static and field initializer order",
    why: "Start with static initialization blocks and the exact order fields initialize during construction.",
  },
});
