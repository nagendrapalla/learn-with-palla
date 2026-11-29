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
  id: "m32-leak-patterns",
  n: 126,
  module: 32,
  title: "Memory leak patterns and detection",
  subtitle: "Detached DOM nodes, forgotten listeners, global accumulation and closure-retained refs.",
  intro:
    "A JavaScript memory leak happens when memory that your application no longer needs remains reachable from a GC root. Four patterns account for almost every real-world leak.",
  objectives: [
    "Spot and fix detached DOM node leaks, forgotten timers/listeners, unbounded caches, and closure retention",
    "Bound in-memory caches using LRU eviction or WeakMap",
    "Use AbortController / clearInterval on component teardown",
  ],
  parts: [
    part(
      "01",
      "The four classic leak patterns",
      3,
      p(
        "1. **Detached DOM nodes**: removing a `<div>` from the document (`el.remove()`) while a JS variable, array, or `Map` still holds a reference to `el`—pinning the entire detached subtree in memory.\n2. **Forgotten timers & listeners**: `setInterval(...)` or `window.addEventListener(...)` whose callback closes over component state and is never cleared (`clearInterval` / `AbortController`).\n3. **Unbounded global caches/logs**: appending to a module-level `Map` or `Array` without eviction.\n4. **Shared closure Context retention**: in V8, all inner functions created in the same outer scope share *one* closure Context object—if one tiny surviving callback shares a scope with a huge buffer, that buffer stays alive."
      ),
      code(
        `// Fix 3: Bounded LRU-style Map cache (evicts oldest key when full)
function createBoundedCache(maxSize = 100) {
  const cache = new Map();
  return {
    get(k) {
      if (!cache.has(k)) return undefined;
      const v = cache.get(k);
      cache.delete(k);
      cache.set(k, v); // move to most-recently-used end
      return v;
    },
    set(k, v) {
      if (cache.has(k)) cache.delete(k);
      cache.set(k, v);
      if (cache.size > maxSize) {
        const oldestKey = cache.keys().next().value;
        cache.delete(oldestKey);
      }
    },
    get size() { return cache.size; },
  };
}

const c = createBoundedCache(2);
c.set("a", 1); c.set("b", 2); c.set("c", 3);
console.log(c.size, c.get("a"), c.get("b"));`,
        `2 undefined 2`
      )
    ),
    part(
      "02",
      "Shared closure Context pitfall",
      2,
      p(
        "Even if an inner function `ping()` doesn't reference `hugeData`, if a sibling inner function in the same outer scope *did* capture `hugeData`, both share the same V8 Context object—keeping `hugeData` alive as long as `ping` is alive unless you null `hugeData` or separate their scopes."
      ),
      warn(
        "Null out large temporary buffers before returning long-lived callbacks",
        "If an initialization function allocates a large temporary object and also returns a long-lived closure, keep the large buffer in a separate helper function so it isn't part of the shared Context."
      ),
      note(
        "Event listeners & AbortSignal",
        "Registering listeners with `{ signal: controller.signal }` and calling `controller.abort()` on teardown eliminates forgotten window/document listener leaks."
      )
    ),
  ],
  mistakes: [
    {
      title: "Keeping DOM element references in a global Map instead of WeakMap",
      body: "A strong Map prevents removed DOM nodes from ever being collected. Use WeakMap<Element, Metadata>.",
    },
    {
      title: "Starting setInterval in a mount() function without returning a cleanup",
      body: "Every re-mount leaks another active interval and all objects it closes over.",
    },
  ],
  exercises: [
    ex(
      "m32-e3",
      "code",
      "Bounded LRU cache",
      "Write `createLRUCache(limit)` using a `Map` that evicts the least-recently-used entry whenever inserting a new key exceeds `limit`, and refreshes recency on `get(key)`.",
      `function createLRUCache(limit) {
  // Map preserves insertion order; delete + set moves key to newest
}`,
      `undefined 1 3`,
      [
        "On `get(k)`, if `!map.has(k)` return `undefined`; otherwise delete & re-insert `k` so it becomes newest.",
        "On `set(k, v)`, delete `k` if present, `map.set(k, v)`, and if `map.size > limit`, delete `map.keys().next().value`.",
      ],
      `export function createLRUCache(limit) {
  const map = new Map();
  return {
    get(key) {
      if (!map.has(key)) return undefined;
      const val = map.get(key);
      map.delete(key);
      map.set(key, val);
      return val;
    },
    set(key, val) {
      if (map.has(key)) map.delete(key);
      map.set(key, val);
      if (map.size > limit) {
        map.delete(map.keys().next().value);
      }
    },
  };
}

const lru = createLRUCache(2);
lru.set("x", 1);
lru.set("y", 2);
lru.get("x"); // refreshes "x", so "y" is now oldest
lru.set("z", 3);
console.log(lru.get("y"), lru.get("x"), lru.get("z"));`,
      "JavaScript's Map iterates in insertion order, making O(1) LRU eviction simple via delete + re-insert.",
      {
        starter: `export function createLRUCache(limit) {
  // TODO
}`,
        packCode: `export function createLRUCache(limit) {
  const map = new Map();
  return {
    get(key) {
      if (!map.has(key)) return undefined;
      const val = map.get(key);
      map.delete(key);
      map.set(key, val);
      return val;
    },
    set(key, val) {
      if (map.has(key)) map.delete(key);
      map.set(key, val);
      if (map.size > limit) {
        map.delete(map.keys().next().value);
      }
    },
  };
}`,
        tests: `const lru = ex.createLRUCache(2);
lru.set("a", 1);
lru.set("b", 2);
assert.equal(lru.get("a"), 1);
lru.set("c", 3);
assert.equal(lru.get("b"), undefined);
assert.equal(lru.get("a"), 1);
assert.equal(lru.get("c"), 3);`,
      }
    ),
  ],
  takeaways: [
    "Memory leaks occur when unneeded objects stay reachable from GC roots.",
    "Always pair timers/listeners with cleanup (clearInterval, AbortController).",
    "Bound caches with LRU eviction or WeakMap/WeakRef.",
  ],
  next: {
    id: "m32-devtools-memory",
    title: "DevTools Memory tab: heap snapshots and timelines",
    why: "Next, learn the practical DevTools workflow to track down leaks in minutes.",
  },
});
