import {
  lesson,
  p,
  note,
  code,
  table,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m35-class-vs-factory",
  n: 136,
  module: 35,
  title: "Class vs factory function: tradeoffs and patterns",
  subtitle: "Prototype overhead, monkey-patching risks, class expression scope and when factories win.",
  intro:
    "JavaScript gives you two first-class ways to construct objects with behavior: ES6 classes (prototype-based) and factory functions returning plain objects backed by closures. Choosing the right one simplifies testing, callbacks, and memory.",
  objectives: [
    "Compare ES classes and factory functions across memory, `this` safety, privacy, and composition",
    "Recognize when factory functions eliminate `.bind(this)` bugs",
    "Recognize when classes win for large instance counts and `instanceof` / `#brand` checks",
  ],
  parts: [
    part(
      "01",
      "Side-by-side comparison",
      3,
      table(
        ["Dimension", "ES Class", "Factory Function"],
        ["Method sharing", "Shared once on Prototype (low memory for 10k+ instances)", "New closure functions per instance (unless shared)"],
        ["`this` binding", "Detaching `obj.method` loses `this` unless bound", "Zero `this`—methods capture state lexically"],
        ["Privacy", "`#privateField` (hard private)", "Closure variables (hard private)"],
        ["Composition", "Single `extends` chain + mixins", "Arbitrary object composition (`{ ...a, ...b }`)"],
        ["Type checks", "`instanceof` and `#field in obj`", "Structural / duck typing or Symbol tag"]
      ),
      code(
        `// Factory function: safe to pass methods directly as callbacks!
function createCounter(initial = 0) {
  let count = initial;
  return {
    inc: () => ++count,
    value: () => count,
  };
}

const c = createCounter(5);
const { inc } = c; // destructuring works without .bind(c)!
console.log(inc(), inc());`,
        `6 7`
      )
    ),
    part(
      "02",
      "When to choose each",
      2,
      p(
        "- Choose **classes** when creating many instances (AST nodes, game entities, models), when subclassing built-ins (`Error`), or when you want `#private` brand checks.\n- Choose **factory functions** for singletons/services (API clients, stores, React hooks/controllers) where methods are frequently passed as callbacks and composition beats inheritance."
      ),
      note(
        "Class expression inner name",
        "In `const A = class Inner { self() { return Inner; } };`, `Inner` is scoped strictly inside the class body, so `A` can be reassigned externally without breaking internal references."
      )
    ),
  ],
  mistakes: [
    {
      title: "Overusing deep `class extends` hierarchies for code reuse",
      body: "Deep inheritance couples subclasses to parent implementation details; prefer small composable factories or class composition.",
    },
    {
      title: "Creating 50,000 instances via closure factories in a tight loop",
      body: "Each factory call allocates fresh closure function objects per method. Use a class so all 50,000 instances share one prototype.",
    },
  ],
  exercises: [
    ex(
      "m35-e3",
      "code",
      "Detachment-safe factory service",
      "Write `createCounterService(step = 1)` as a closure-based factory returning `{ increment, getValue }` so destructuring `const { increment, getValue } = createCounterService(3)` works without `.bind()`.",
      `function createCounterService(step = 1) {
  // closure factory without \`this\`
}`,
      `6`,
      [
        "Store `let total = 0;` inside `createCounterService`.",
        "Return `{ increment() { total += step; return total; }, getValue() { return total; } }`.",
      ],
      `export function createCounterService(step = 1) {
  let total = 0;
  return {
    increment() {
      total += step;
      return total;
    },
    getValue() {
      return total;
    },
  };
}

const { increment, getValue } = createCounterService(3);
increment();
increment();
console.log(getValue());`,
      "Because increment and getValue reference `total` and `step` via lexical closure rather than `this`, destructuring them works directly.",
      {
        starter: `export function createCounterService(step = 1) {
  // TODO
}`,
        packCode: `export function createCounterService(step = 1) {
  let total = 0;
  return {
    increment() {
      total += step;
      return total;
    },
    getValue() {
      return total;
    },
  };
}`,
        tests: `const { increment, getValue } = ex.createCounterService(5);
assert.equal(getValue(), 0);
assert.equal(increment(), 5);
assert.equal(increment(), 10);
assert.equal(getValue(), 10);`,
      }
    ),
  ],
  takeaways: [
    "Classes share methods on the prototype—ideal for high instance counts and Error subclasses.",
    "Factories avoid `this` binding bugs and compose cleanly—ideal for services and controllers.",
    "Both provide true privacy (`#fields` vs closure variables).",
  ],
  next: {
    id: "m35-review",
    title: "Module 35 review: decorated validator",
    why: "Consolidate static blocks, field order, Stage 3 decorators, and class vs factory with a mini project and quiz.",
  },
});
