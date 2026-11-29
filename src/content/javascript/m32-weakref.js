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
  id: "m32-weakref",
  n: 125,
  module: 32,
  title: "WeakRef, FinalizationRegistry and weak collections",
  subtitle: "WeakRef, FinalizationRegistry, WeakMap and WeakSet for cache-safe maps.",
  intro:
    "A normal Map or Set holds strong references to its keys and values—preventing GC forever until you manually delete them. WeakMap, WeakSet, WeakRef, and FinalizationRegistry let you associate data or caches with objects without keeping them alive.",
  objectives: [
    "Attach per-object metadata safely with WeakMap and WeakSet",
    "Hold a weak pointer to a cached value with WeakRef and deref()",
    "Register cleanup callbacks with FinalizationRegistry while respecting GC non-determinism",
  ],
  parts: [
    part(
      "01",
      "WeakMap and WeakSet",
      3,
      p(
        "`WeakMap` keys and `WeakSet` values must be **objects or unregistered Symbols**. Once the key object has no other strong references, its entry is automatically reclaimed by GC—which is why `WeakMap` has no `.keys()`, `.size`, or iteration (otherwise GC timing would be observable!)."
      ),
      code(
        `const meta = new WeakMap();

function tagObject(obj, label) {
  meta.set(obj, { label, taggedAt: Date.now() });
}

let record = { id: 1 };
tagObject(record, "user");
console.log(meta.get(record).label);
record = null; // entry can now be garbage collected automatically`,
        `user`
      )
    ),
    part(
      "02",
      "WeakRef and FinalizationRegistry (ES2021)",
      3,
      p(
        "`new WeakRef(target)` wraps an object without preventing GC; calling `ref.deref()` returns the object if still alive, or `undefined` if collected. `new FinalizationRegistry(cleanupFn)` runs `cleanupFn(heldValue)` asynchronously after a registered object is collected."
      ),
      code(
        `const registry = new FinalizationRegistry((key) => {
  // runs asynchronously after target is GC'd
  console.log("Cleaned key:", key);
});

let big = { payload: new Uint8Array(1024) };
const weak = new WeakRef(big);
registry.register(big, "cache-slot-1");

console.log("Alive:", weak.deref() !== undefined);`,
        `Alive: true`
      ),
      warn(
        "Never rely on FinalizationRegistry for critical resource cleanup",
        "GC timing is non-deterministic and FinalizationRegistry callbacks may never run before the process exits. Use try/finally or `using` (Explicit Resource Management) for files, locks, and sockets."
      ),
      note(
        "Do not store the target inside heldValue",
        "If `registry.register(target, target)` passes `target` itself as the heldValue, the registry holds a strong reference to heldValue and the object can NEVER be collected!"
      )
    ),
  ],
  mistakes: [
    {
      title: "Calling deref() twice expecting the same non-undefined result",
      body: "Save `const val = weakRef.deref(); if (val) { ... }` in a local variable rather than calling deref() repeatedly.",
    },
    {
      title: "Passing the target object as its own heldValue in FinalizationRegistry",
      body: "Always pass a primitive key or separate descriptor as heldValue—never the registered target itself.",
    },
  ],
  exercises: [
    ex(
      "m32-e2",
      "code",
      "WeakMap-backed private metadata",
      "Write `createAccessTracker()` returning `{ markSeen(obj), hasSeen(obj) }` backed by a `WeakSet` so tracked objects can be garbage collected when callers drop them.",
      `function createAccessTracker() {
  // use WeakSet
}`,
      `true false`,
      [
        "Create `const seen = new WeakSet()`.",
        "Return `{ markSeen(obj) { seen.add(obj); }, hasSeen(obj) { return seen.has(obj); } }`.",
      ],
      `export function createAccessTracker() {
  const seen = new WeakSet();
  return {
    markSeen(obj) {
      seen.add(obj);
    },
    hasSeen(obj) {
      return seen.has(obj);
    },
  };
}

const tracker = createAccessTracker();
const a = {};
const b = {};
tracker.markSeen(a);
console.log(tracker.hasSeen(a), tracker.hasSeen(b));`,
      "WeakSet tracks object membership in O(1) without preventing garbage collection when references are dropped.",
      {
        starter: `export function createAccessTracker() {
  // TODO
}`,
        packCode: `export function createAccessTracker() {
  const seen = new WeakSet();
  return {
    markSeen(obj) {
      seen.add(obj);
    },
    hasSeen(obj) {
      return seen.has(obj);
    },
  };
}`,
        tests: `const t = ex.createAccessTracker();
const obj1 = { id: 1 };
const obj2 = { id: 2 };
t.markSeen(obj1);
assert.equal(t.hasSeen(obj1), true);
assert.equal(t.hasSeen(obj2), false);`,
      }
    ),
  ],
  takeaways: [
    "WeakMap and WeakSet hold weak keys so entries disappear automatically with their key objects.",
    "WeakRef.deref() returns the target or undefined; always store its result in a local variable.",
    "Never use FinalizationRegistry for deterministic cleanup (prefer try/finally or `using`).",
  ],
  next: {
    id: "m32-leak-patterns",
    title: "Memory leak patterns and detection",
    why: "Next, recognize and prevent the four most common memory leaks in browser and Node apps.",
  },
});
