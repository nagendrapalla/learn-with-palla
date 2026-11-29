import {
  lesson,
  p,
  note,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m33-weakref-caching",
  n: 129,
  module: 33,
  title: "WeakRef and FinalizationRegistry caching patterns",
  subtitle: "Safe caching with WeakMap+WeakRef, FinalizationRegistry cleanup and observables.",
  intro:
    "When caching computed objects by string key (like parsed templates or decoded assets), a normal Map leaks forever. Combining Map + WeakRef + FinalizationRegistry lets GC reclaim unused values while keeping cache hits fast.",
  objectives: [
    "Combine Map + WeakRef + FinalizationRegistry into a self-pruning cache",
    "Implement weak event listeners that auto-unregister when subscribers are collected",
    "Prevent race conditions when keys are overwritten before finalization",
  ],
  parts: [
    part(
      "01",
      "Self-cleaning WeakRef value cache",
      3,
      p(
        "A `WeakMap` only makes the **key** weak. When your keys are strings (e.g. URLs or IDs) and your **values** are large objects, store `new WeakRef(value)` in a `Map` and use `FinalizationRegistry` to delete the `Map` entry once `value` is collected."
      ),
      code(
        `function createWeakValueCache() {
  const map = new Map();
  const registry = new FinalizationRegistry(({ key, ref }) => {
    if (map.get(key) === ref) map.delete(key);
  });

  return {
    get(key) {
      return map.get(key)?.deref();
    },
    set(key, obj) {
      const ref = new WeakRef(obj);
      map.set(key, ref);
      registry.register(obj, { key, ref }, ref);
    },
    get size() { return map.size; },
  };
}

const cache = createWeakValueCache();
const asset = { bytes: 4096 };
cache.set("hero.png", asset);
console.log(cache.get("hero.png").bytes, cache.size);`,
        `4096 1`
      ),
      note(
        "Unregister token on overwrite",
        "Notice the 3rd argument to registry.register(obj, heldValue, unregisterToken): comparing `map.get(key) === ref` ensures an old value's finalizer never deletes a newer value stored under the same key."
      )
    ),
    part(
      "02",
      "WeakMap + WeakRef for object-keyed computed caches",
      2,
      p(
        "If the **key** is an object and the **value** holds a back-reference to the key, a `WeakMap` entry keeps the value alive as long as the key is alive—and collects both together automatically."
      )
    ),
  ],
  mistakes: [
    {
      title: "Deleting cache[key] in FinalizationRegistry without checking identity",
      body: "Always verify `map.get(key) === ref` so an outdated finalizer doesn't evict a freshly replaced entry.",
    },
    {
      title: "Wrapping primitives in WeakRef",
      body: "WeakRef(42) or WeakRef('str') throws TypeError—WeakRef targets must be objects or unregistered Symbols.",
    },
  ],
  exercises: [
    ex(
      "m33-e2",
      "code",
      "WeakValueCache with getOrCompute",
      "Write `createWeakMemo(computeObj)` returning `get(key)` that checks a `Map<string, WeakRef<object>>` first, and on miss calls `computeObj(key)`, caches it with `WeakRef` + `FinalizationRegistry`, and returns the object.",
      `function createWeakMemo(computeObj) {
  // Map + WeakRef + FinalizationRegistry
}`,
      `true 2`,
      [
        "Check `const existing = map.get(key)?.deref(); if (existing !== undefined) return existing;`.",
        "On miss, compute `const val = computeObj(key)`, wrap in `new WeakRef(val)`, store in `map`, and register cleanup.",
      ],
      `export function createWeakMemo(computeObj) {
  const map = new Map();
  const registry = new FinalizationRegistry(({ key, ref }) => {
    if (map.get(key) === ref) map.delete(key);
  });

  return (key) => {
    const cached = map.get(key)?.deref();
    if (cached !== undefined) return cached;
    const value = computeObj(key);
    const ref = new WeakRef(value);
    map.set(key, ref);
    registry.register(value, { key, ref });
    return value;
  };
}

let runs = 0;
const getModel = createWeakMemo((id) => ({ id, run: ++runs }));
const a = getModel("u1");
const b = getModel("u1");
const c = getModel("u2");
console.log(a === b, runs);`,
      "Returning cached?.deref() on hit avoids recomputing while allowing GC to reclaim unused entries.",
      {
        starter: `export function createWeakMemo(computeObj) {
  // TODO
}`,
        packCode: `export function createWeakMemo(computeObj) {
  const map = new Map();
  const registry = new FinalizationRegistry(({ key, ref }) => {
    if (map.get(key) === ref) map.delete(key);
  });

  return (key) => {
    const cached = map.get(key)?.deref();
    if (cached !== undefined) return cached;
    const value = computeObj(key);
    const ref = new WeakRef(value);
    map.set(key, ref);
    registry.register(value, { key, ref });
    return value;
  };
}`,
        tests: `let count = 0;
const get = ex.createWeakMemo((k) => ({ k, n: ++count }));
const x1 = get("a");
const x2 = get("a");
const y1 = get("b");
assert.equal(x1, x2);
assert.notEqual(x1, y1);
assert.equal(count, 2);`,
      }
    ),
  ],
  takeaways: [
    "Use WeakRef + FinalizationRegistry when caching large objects under string keys.",
    "Always verify `map.get(key) === ref` inside the finalizer.",
    "WeakRef only accepts objects or unregistered Symbols.",
  ],
  next: {
    id: "m33-async-closures",
    title: "Advanced memoisation and closures in async code",
    why: "Next, prevent stale-closure bugs in async workflows and use closures for clean dependency injection.",
  },
});
