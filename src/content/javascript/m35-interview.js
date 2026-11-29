import { interview, a } from "./_kit.js";

export default interview({
  id: "m35-interview",
  module: 35,
  title: "Module 35 interview questions",
  about: "static blocks, class decorators and class vs factory tradeoffs",
  basic: [
    a(
      "What are static initialization blocks (`static { ... }`) used for?",
      "basic",
      "They run once when the class is evaluated and allow multi-statement static setup (try/catch, loops) as well as accessing private `#fields` to expose controlled 'friend' helper functions."
    ),
    a(
      "When would you choose a factory function over an ES class?",
      "basic",
      "Use a factory function for services or singletons whose methods are passed around as callbacks (eliminating `this` binding bugs) and when composing behaviors without inheritance. Use a class when creating many instances that benefit from shared prototype methods or `instanceof`."
    ),
  ],
  intermediate: [
    a(
      "Why does `this.#secret` inside a static method break when inherited by a subclass?",
      "intermediate",
      "Private static fields live only on the declaring constructor object (`BaseClass`), not on subclasses. Calling `SubClass.method()` sets `this` to `SubClass`, causing `this.#secret` to throw TypeError. Always write `BaseClass.#secret`."
    ),
    a(
      "What is the exact initialization order of fields and constructors in `class Child extends Parent`?",
      "intermediate",
      "(1) Parent instance fields -> (2) Parent constructor body -> (3) Child instance fields (right after `super()` returns) -> (4) Child constructor body. Calling an overridden method from Parent's constructor therefore sees Child's fields as `undefined`."
    ),
  ],
  advanced: [
    a(
      "How do TC39 Stage 3 decorators differ from legacy experimental decorators?",
      "advanced",
      "Stage 3 decorators receive `(value, context)`—where `context` has `kind`, `name`, `metadata`, and `addInitializer`—rather than `(target, key, descriptor)`. They also support `accessor` auto-accessors (`{ get, set, init }`) without relying on mutable property descriptors."
    ),
  ],
  takeaways: [
    "Know the `this.#privateStatic` inheritance trap.",
    "Trace `super()` field timing cleanly.",
    "Explain Stage 3 `(value, context)` + `accessor` and class vs factory tradeoffs.",
  ],
  next: {
    id: "m36-overview",
    title: "Module 36: Advanced Promise Patterns and Async Engineering",
    why: "Next, dive into microtask scheduling, async generators, `using` / `await using`, and resilient retries.",
  },
});
