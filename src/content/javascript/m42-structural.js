import {
  lesson,
  p,
  note,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m42-structural",
  n: 162,
  module: 42,
  title: "Structural patterns: Adapter, Decorator, Facade and Flyweight",
  subtitle: "Adapter for legacy APIs, function/class decorators, Facade simplification, Flyweight sharing.",
  intro:
    "Structural patterns connect incompatible interfaces (Adapter), add cross-cutting behavior without subclassing (Decorator), hide complex multi-step APIs behind one clean entry point (Facade), and share heavy immutable state across thousands of objects (Flyweight).",
  objectives: [
    "Wrap legacy or third-party APIs behind a clean Adapter",
    "Compose behaviors with higher-order function Decorators",
    "Hide multi-step subsystems behind a Facade and share intrinsic data with Flyweight",
  ],
  parts: [
    part(
      "01",
      "Adapter and Facade in JavaScript",
      3,
      p(
        "An **Adapter** translates one interface into the shape your app expects (e.g. adapting a callback-based storage API or legacy `{ user_name }` payload into `{ get(k), set(k, v) }`). A **Facade** provides a simple single-call API over several complex lower-level steps."
      ),
      code(
        `// Adapter: wraps a Map-like store into a unified AsyncKV interface
function mapToAsyncKV(map) {
  return {
    async get(key) { return map.get(key); },
    async set(key, val) { map.set(key, val); },
  };
}

const kv = mapToAsyncKV(new Map());
await kv.set("mode", "fast");
console.log(await kv.get("mode"));`,
        `fast`
      ),
      note(
        "Flyweight pattern",
        "If a text editor or map renders 50,000 trees/glyphs, store shared heavy textures/fonts once in a Flyweight cache (Map) and keep only `(x, y, typeId)` per instance."
      )
    ),
  ],
  mistakes: [
    {
      title: "Leaking third-party library types directly across every module",
      body: "Wrap external SDKs behind a thin Adapter/Facade so swapping providers later only touches one file.",
    },
    {
      title: "Mutating shared Flyweight objects",
      body: "Flyweight shared state must be immutable (`Object.freeze`) because thousands of instances reference it.",
    },
  ],
  exercises: [
    ex(
      "m42-e2",
      "code",
      "Retry + logging Decorator",
      "Write a higher-order function decorator `withFallback(fn, fallbackVal)` that calls `fn(...args)` and returns `fallbackVal` if `fn` throws.",
      `function withFallback(fn, fallbackVal) {
  // wrap fn, catch errors, return fallbackVal
}`,
      `10 default`,
      [
        "Return `function (...args) { try { return fn.apply(this, args); } catch { return fallbackVal; } }`.",
      ],
      `export function withFallback(fn, fallbackVal) {
  return function (...args) {
    try {
      return fn.apply(this, args);
    } catch {
      return fallbackVal;
    }
  };
}

const safeParse = withFallback(JSON.parse, "default");
console.log(safeParse("10"), safeParse("{bad"));`,
      "Higher-order decorators add error recovery or logging without modifying the wrapped function.",
      {
        starter: `export function withFallback(fn, fallbackVal) {
  // TODO
}`,
        packCode: `export function withFallback(fn, fallbackVal) {
  return function (...args) {
    try {
      return fn.apply(this, args);
    } catch {
      return fallbackVal;
    }
  };
}`,
        tests: `const safe = ex.withFallback((s) => JSON.parse(s), null);
assert.deepEqual(safe('{"a":1}'), { a: 1 });
assert.equal(safe("invalid"), null);`,
      }
    ),
  ],
  takeaways: [
    "Adapter translates interfaces; Facade simplifies complex subsystems.",
    "Higher-order function decorators wrap cross-cutting behavior cleanly.",
    "Flyweight shares immutable intrinsic state to save memory.",
  ],
  next: {
    id: "m42-behavioural",
    title: "Behavioural patterns: Observer, Command, Strategy and State",
    why: "Next, replace rigid conditionals and tight coupling with Strategy maps and undoable Commands.",
  },
});
