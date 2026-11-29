import {
  lesson,
  p,
  note,
  warn,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m41-proxy-patterns",
  n: 160,
  module: 41,
  title: "Proxy patterns: validation, observable and memoisation",
  subtitle: "Validation proxy, reactive data proxy, transparent proxy and Proxy performance limits.",
  intro:
    "Proxies shine in developer-facing ergonomics and framework internals: schema validation on write, reactive state tracking (like Vue 3's `reactive()`), negative array indexing, and lazy-loading facades. They also carry per-access trap overhead, so reserve them for boundaries rather than tight math loops.",
  objectives: [
    "Build a schema-validating Proxy and a reactive observable Proxy",
    "Implement negative array indexing via `get` trap (comparing with `Array.prototype.at`)",
    "Understand Proxy performance limits in hot loops",
  ],
  parts: [
    part(
      "01",
      "Validation and reactive observable Proxies",
      3,
      p(
        "A reactive `observable(target, onChange)` Proxy intercepts `set` and notifies subscribers whenever a property's value actually changes (`!Object.is(oldVal, newVal)`)."
      ),
      code(
        `function observable(target, onChange) {
  return new Proxy(target, {
    set(t, prop, value, receiver) {
      const oldValue = Reflect.get(t, prop, receiver);
      const ok = Reflect.set(t, prop, value, receiver);
      if (ok && !Object.is(oldValue, value)) {
        onChange(prop, value, oldValue);
      }
      return ok;
    },
  });
}

const state = observable({ count: 0 }, (k, next, prev) =>
  console.log(\`\${String(k)}: \${prev} -> \${next}\`)
);
state.count = 1;
state.count = 1; // unchanged -> no notification
state.count = 2;`,
        `count: 0 -> 1
count: 1 -> 2`
      ),
      warn(
        "Proxy overhead in tight numeric loops",
        "Every property read/write through a Proxy invokes a JS trap function instead of a single V8 hidden-class memory offset instruction. Unwrap or avoid Proxies inside 100k-iteration math/pixel loops."
      ),
      note(
        "Deep reactivity",
        "Frameworks like Vue 3 lazily wrap nested objects on `get` (and cache the proxy in a WeakMap so `state.nested === state.nested` stays true)."
      )
    ),
  ],
  mistakes: [
    {
      title: "Creating a new nested Proxy on every `get` without caching",
      body: "If `get` returns `new Proxy(val, ...)` uncached, `state.user === state.user` becomes `false`! Cache child proxies in a `WeakMap`.",
    },
    {
      title: "Firing change listeners when `newValue === oldValue`",
      body: "Use `!Object.is(oldVal, newVal)` before notifying subscribers to prevent redundant re-renders.",
    },
  ],
  exercises: [
    ex(
      "m41-e4",
      "code",
      "Type-validated Proxy",
      "Write `createTypedModel(target, schema)` where `schema` maps property names to expected `typeof` strings (e.g. `{ age: 'number', name: 'string' }`). Setting a known schema key to the wrong type must throw `TypeError`.",
      `function createTypedModel(target, schema) {
  // validate typeof value === schema[prop] in set trap
}`,
      `Ada 30 TypeError`,
      [
        "In `set(t, prop, val, r)`, if `Object.hasOwn(schema, prop) && typeof val !== schema[prop]`, throw `new TypeError(...)`.",
        "Otherwise return `Reflect.set(t, prop, val, r)`.",
      ],
      `export function createTypedModel(target, schema) {
  return new Proxy(target, {
    set(t, prop, val, r) {
      if (Object.hasOwn(schema, prop) && typeof val !== schema[prop]) {
        throw new TypeError(\`Expected \${schema[prop]} for \${String(prop)}\`);
      }
      return Reflect.set(t, prop, val, r);
    },
  });
}

const user = createTypedModel({ name: "Ada", age: 29 }, { name: "string", age: "number" });
user.age = 30;
let errName = "";
try { user.age = "thirty"; } catch (e) { errName = e.name; }
console.log(user.name, user.age, errName);`,
      "Checking Object.hasOwn(schema, prop) avoids accidental prototype lookups on schema and enforces runtime types on write.",
      {
        starter: `export function createTypedModel(target, schema) {
  // TODO
}`,
        packCode: `export function createTypedModel(target, schema) {
  return new Proxy(target, {
    set(t, prop, val, r) {
      if (Object.hasOwn(schema, prop) && typeof val !== schema[prop]) {
        throw new TypeError(\`Expected \${schema[prop]} for \${String(prop)}\`);
      }
      return Reflect.set(t, prop, val, r);
    },
  });
}`,
        tests: `const m = ex.createTypedModel({ name: "A", count: 0 }, { name: "string", count: "number" });
m.count = 5;
assert.equal(m.count, 5);
assert.throws(() => { m.count = "bad"; }, TypeError);`,
      }
    ),
  ],
  takeaways: [
    "Observable and validation Proxies centralize cross-cutting logic cleanly.",
    "Check `!Object.is(oldVal, newVal)` before firing change listeners.",
    "Cache nested Proxies in a WeakMap and keep Proxies out of tight math loops.",
  ],
  next: {
    id: "m41-review",
    title: "Module 41 review: reactive store",
    why: "Consolidate Well-known Symbols, Reflect, and Proxy traps with a mini project and quiz.",
  },
});
