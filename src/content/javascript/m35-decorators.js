import {
  lesson,
  p,
  note,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m35-decorators",
  n: 135,
  module: 35,
  title: "Class decorators and auto-accessors (stage 3)",
  subtitle: "Decorator semantics, @decorator syntax, auto-accessor fields and use cases.",
  intro:
    "TC39 Stage 3 Decorators standardize a clean, metadata-friendly `@decorator` syntax for classes, methods, getters, setters, fields, and `accessor` auto-accessors—replacing incompatible legacy TypeScript/Babel experimental decorators.",
  objectives: [
    "Read the standard Stage 3 decorator signature `(value, context)`",
    "Understand `context.kind`, `context.name`, and `context.addInitializer`",
    "Explain `accessor prop = init` auto-accessors",
  ],
  parts: [
    part(
      "01",
      "The Stage 3 decorator signature: (value, context)",
      3,
      p(
        "Every Stage 3 decorator is a function receiving `(value, context)` where `context` describes what is being decorated (`kind`: `'class' | 'method' | 'getter' | 'setter' | 'field' | 'accessor'`, `name`, `static`, `private`, `addInitializer`, `metadata`). Returning a new function/class replaces the decorated member."
      ),
      code(
        `function logged(method, context) {
  if (context.kind !== "method") return method;
  return function (...args) {
    console.log(\`Calling \${String(context.name)} with\`, args);
    return method.apply(this, args);
  };
}

class Calculator {
  @logged
  add(a, b) {
    return a + b;
  }
}`,
        undefined,
        { verify: false, reason: "Stage 3 @decorator syntax requires a transpiler (TypeScript 5+ / Babel) until native engines ship it unflagged." }
      ),
      note(
        "Auto-accessors (`accessor`)",
        "`accessor count = 0;` generates a private backing slot plus default `get count()` and `set count(v)`—allowing an `@observed` or `@validate` decorator to wrap `{ get, set, init }` cleanly."
      )
    ),
    part(
      "02",
      "What decorators do under the hood (desugared)",
      2,
      p(
        "Without `@` syntax, the exact same higher-order decorator function pattern works natively in every JS runtime today by wrapping prototype methods or class constructors explicitly."
      ),
      code(
        `function withTiming(fn, label) {
  return function (...args) {
    const start = performance.now();
    try {
      return fn.apply(this, args);
    } finally {
      const ms = (performance.now() - start).toFixed(2);
      console.log(\`\${label} took \${ms}ms\`);
    }
  };
}

class Worker {
  work(n) { return n * 2; }
}
Worker.prototype.work = withTiming(Worker.prototype.work, "work");
console.log(new Worker().work(21));`,
        undefined,
        { verify: false, reason: "Timing output in ms varies per machine." }
      )
    ),
  ],
  mistakes: [
    {
      title: "Confusing legacy experimentalDecorators with TC39 Stage 3 decorators",
      body: "Legacy TypeScript experimental decorators used `(target, propertyKey, descriptor)` and parameter decorators. Stage 3 decorators use `(value, context)` and work without descriptor mutation.",
    },
    {
      title: "Using arrow functions as method decorators",
      body: "The wrapper returned by a method decorator must be a regular `function (...args)` so `this` binds to the class instance at call time.",
    },
  ],
  exercises: [
    ex(
      "m35-e2",
      "code",
      "Stage-3-style method decorator function",
      "Write `readonlyReturn(method, context)` following the Stage 3 `(value, context)` signature that wraps `method` so its returned object is passed through `Object.freeze(...)`.",
      `function readonlyReturn(method, context) {
  // return wrapped function that freezes return value
}`,
      `true`,
      [
        "Return `function (...args) { const res = method.apply(this, args); return typeof res === 'object' && res !== null ? Object.freeze(res) : res; }`.",
      ],
      `export function readonlyReturn(method, context) {
  if (context?.kind && context.kind !== "method") {
    throw new TypeError("readonlyReturn only decorates methods");
  }
  return function (...args) {
    const res = method.apply(this, args);
    return typeof res === "object" && res !== null ? Object.freeze(res) : res;
  };
}

class Config {
  getDefaults() {
    return { retries: 3 };
  }
}
Config.prototype.getDefaults = readonlyReturn(Config.prototype.getDefaults, { kind: "method", name: "getDefaults" });
console.log(Object.isFrozen(new Config().getDefaults()));`,
      "Writing decorators with the (value, context) signature works directly today via manual wrapping and matches Stage 3 @decorator semantics.",
      {
        starter: `export function readonlyReturn(method, context) {
  // TODO
}`,
        packCode: `export function readonlyReturn(method, context) {
  if (context?.kind && context.kind !== "method") {
    throw new TypeError("readonlyReturn only decorates methods");
  }
  return function (...args) {
    const res = method.apply(this, args);
    return typeof res === "object" && res !== null ? Object.freeze(res) : res;
  };
}`,
        tests: `const fn = ex.readonlyReturn(function (x) { return { x }; }, { kind: "method", name: "make" });
const out = fn.call({}, 42);
assert.equal(out.x, 42);
assert.equal(Object.isFrozen(out), true);`,
      }
    ),
  ],
  takeaways: [
    "Stage 3 decorators receive `(value, context)` rather than `(target, key, descriptor)`.",
    "Always return a regular function (not an arrow function) when wrapping methods so `this` works.",
    "`accessor` fields generate a private slot + getter/setter pair for decorators to intercept.",
  ],
  next: {
    id: "m35-class-vs-factory",
    title: "Class vs factory function: tradeoffs and patterns",
    why: "Next, weigh ES classes against closure-based factory functions objectively.",
  },
});
