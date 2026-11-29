import { review, q, qs, code } from "./_kit.js";

export default review({
  id: "m32-review",
  module: 32,
  title: "Module 32 review: leak-free cache",
  intro:
    "In Module 32 you learned reachability-based mark-and-sweep, V8's Young/Old generations and Orinoco GC, WeakMap/WeakRef/FinalizationRegistry, common leak patterns, and DevTools heap snapshot debugging.",
  objectives: [
    "Design leak-free caches using WeakMap, WeakRef, or bounded LRU eviction",
    "Prevent detached DOM, timer/listener, and closure Context leaks",
    "Diagnose memory growth using the 3-snapshot DevTools workflow",
  ],
  ids: [
    "m32-gc-algorithm",
    "m32-weakref",
    "m32-leak-patterns",
    "m32-devtools-memory",
  ],
  notes: {
    "m32-gc-algorithm": "Reachability from roots, Scavenger vs Mark-Sweep-Compact, Orinoco.",
    "m32-weakref": "WeakMap/WeakSet, WeakRef.deref(), FinalizationRegistry non-determinism.",
    "m32-leak-patterns": "Detached DOM nodes, uncleaned listeners/timers, unbounded caches, closure Contexts.",
    "m32-devtools-memory": "3-snapshot technique, Retained Size, Retainers tree, Detached filter.",
  },
  project: {
    short:
      "Build a WeakCache combining Map<key, WeakRef<value>> and FinalizationRegistry so cached entries clean up their map slots automatically after GC collects the value.",
    block: {
      title: "WeakCache",
      description:
        "Combine WeakRef with FinalizationRegistry so large cached objects can be reclaimed under memory pressure without leaking map keys.",
      ...code(
        `function createWeakCache() {
  const cache = new Map();
  const registry = new FinalizationRegistry((key) => {
    const ref = cache.get(key);
    if (ref && ref.deref() === undefined) {
      cache.delete(key);
    }
  });

  return {
    set(key, value) {
      cache.set(key, new WeakRef(value));
      registry.register(value, key);
    },
    get(key) {
      return cache.get(key)?.deref();
    },
  };
}

const wc = createWeakCache();
const heavy = { data: [1, 2, 3] };
wc.set("item-1", heavy);
console.log(wc.get("item-1").data);`,
        `[ 1, 2, 3 ]`
      ),
    },
  },
  real: {
    lead: "Long-lived single-page apps and Node.js servers depend on bounded caches and clean teardown to avoid OOM crashes.",
    helps: [
      "Store per-DOM-element metadata in WeakMap so removed nodes auto-GC",
      "Replace unbounded Map caches with bounded LRU or WeakCache",
      "Spot detached subtrees in minutes with DevTools 3-snapshot diffs",
    ],
    title: "SPA route-switch leak audit",
    text: "Navigating back and forth between two heavy views while taking 3 heap snapshots immediately surfaces any uncleaned window listeners or detached chart canvases.",
    takeaway: "Use WeakMap for object-keyed metadata, bounded LRU for string-keyed caches, and AbortSignal for listeners.",
    tryIt: [
      "Open Chrome DevTools -> Memory -> Heap Snapshot on a tab and filter by 'Detached' to inspect any retained DOM nodes.",
    ],
  },
  quiz: [
    q(
      "recall",
      "What determines whether an object is kept alive by JavaScript's Garbage Collector?",
      [
        "Its reference count > 0",
        "Whether it is reachable from a GC root (stack, globalThis, active listeners/timers)",
        "Its age in milliseconds",
        "Whether it was created with `new`",
      ],
      1,
      "Mark-and-sweep traces reachability from GC roots."
    ),
    q(
      "understand",
      "Why do circular references `{ a -> b -> a }` NOT cause memory leaks once detached from all roots?",
      [
        "JS forbids circular objects",
        "Reachability tracing from roots never reaches `a` or `b`, so both are swept",
        "V8 converts cycles to WeakMaps",
        "Reference counting deletes them immediately",
      ],
      1,
      "Mark-and-sweep only marks objects reachable from roots; unreachable cycles are unmarked and collected."
    ),
    q(
      "recall",
      "Which V8 heap space collects short-lived objects most frequently?",
      ["Old Generation", "Young Generation (New Space / Scavenger)", "Code Space", "Large Object Space"],
      1,
      "Most objects die young and are reclaimed rapidly in Young Generation by the Scavenger."
    ),
    q(
      "recall",
      "Why does `WeakMap` have no `.keys()` or `.size` property?",
      [
        "To save 8 bytes per instance",
        "Because GC timing is non-deterministic, exposing keys/size would make GC observable",
        "WeakMap only stores strings",
        "ES6 forgot to add them",
      ],
      1,
      "Making WeakMap enumerable would expose non-deterministic garbage collection state."
    ),
    q(
      "understand",
      "What happens if you pass `target` itself as the `heldValue` in `registry.register(target, target)`?",
      [
        "It cleans up faster",
        "The registry holds a strong reference to `heldValue`, preventing `target` from ever being collected",
        "Throws TypeError immediately",
        "target is frozen",
      ],
      1,
      "heldValue is strongly retained by FinalizationRegistry until cleanup runs; pass a key/ID instead."
    ),
    q(
      "apply",
      "Why should you NEVER rely on `FinalizationRegistry` to close database connections or file descriptors?",
      [
        "It only works on numbers",
        "GC timing is non-deterministic and the callback may never run before exit",
        "It throws in Node.js",
        "It leaks Web Workers",
      ],
      1,
      "Use explicit deterministic cleanup (`try/finally` or `using` / `await using`)."
    ),
    q(
      "recall",
      "What does `weakRef.deref()` return after the referenced object has been garbage collected?",
      ["null", "undefined", "false", "Throws ReferenceError"],
      1,
      "deref() returns the target object if alive, or `undefined` once collected."
    ),
    q(
      "understand",
      "What is a 'Detached DOM node' leak?",
      [
        "A CSS rule with display: none",
        "An element removed from the document that is still referenced by JS variables, maps, or closures",
        "An empty <div>",
        "A Shadow DOM root",
      ],
      1,
      "A single JS reference to a removed element keeps its entire detached subtree alive."
    ),
    q(
      "recall",
      "In Chrome DevTools Heap Snapshot, what is the difference between Shallow Size and Retained Size?",
      [
        "Shallow is bytes of the object itself; Retained is total memory freed if that object is collected",
        "They are identical",
        "Retained only counts strings",
        "Shallow includes child objects",
      ],
      0,
      "Retained Size measures the full memory subgraph kept alive solely by that object."
    ),
    q(
      "apply",
      "How do you implement an O(1) LRU cache in vanilla JavaScript?",
      [
        "Use a WeakMap",
        "Use a `Map` (insertion-ordered): delete & re-set on access, and evict `map.keys().next().value` when over capacity",
        "Use Object.freeze()",
        "Sort an array on every get()",
      ],
      1,
      "Map maintains insertion order, making move-to-back and oldest-key eviction O(1)."
    ),
    q(
      "understand",
      "Why can an inner function that doesn't mention `bigBuffer` still keep `bigBuffer` alive in V8?",
      [
        "All functions share globalThis",
        "If another sibling closure in the same outer scope captured `bigBuffer`, they share one V8 Context object",
        "V8 never frees Uint8Array",
        "Closures copy the entire heap",
      ],
      1,
      "Closures created in the same outer scope share one heap Context object."
    ),
    q(
      "recall",
      "In the 3-snapshot DevTools leak technique, why do you perform the action multiple times across snapshots?",
      [
        "Snapshots require 3 clicks",
        "To filter out one-time lazy initializations and isolate objects that keep growing/surviving",
        "To disable Orinoco GC",
        "To measure network speed",
      ],
      1,
      "Comparing allocations between Snapshot 1 and 2 that still survive in Snapshot 3 reveals real leaks."
    ),
    q(
      "understand",
      "Which keys are allowed in a `WeakMap`?",
      [
        "Any string or number",
        "Objects and non-registered Symbols (not primitives like strings/numbers)",
        "Only plain objects",
        "Only DOM elements",
      ],
      1,
      "WeakMap keys must be garbage-collectable values: objects or non-registered Symbols."
    ),
    qs(
      "In `WeakCache`, a cleanup callback deletes `cache.delete(key)` when the old value is GC'd—what if `cache.set(key, newValue)` already replaced that key earlier?",
      "Why must the cleanup callback check `ref.deref() === undefined` before deleting `key`?",
      [
        "To avoid deleting the newer live entry stored under the same `key`",
        "Because Map.delete throws otherwise",
        "To trigger another GC",
        "Because WeakRef is async",
      ],
      0,
      "If the key was overwritten with a newer value, the old value's finalizer must not delete the new entry."
    ),
    q(
      "recall",
      "What does V8's Orinoco GC project primarily optimize?",
      [
        "Syntax highlighting",
        "Incremental and concurrent garbage collection to minimize main-thread pauses",
        "CSS layout speed",
        "Dynamic import()",
      ],
      1,
      "Orinoco moves marking and sweeping off the main thread / into tiny increments to avoid UI jank."
    ),
  ],
  takeaways: [
    "Reachability from roots governs GC—circular references are not leaks.",
    "Use WeakMap/WeakSet for object metadata, bounded LRU for string caches, and AbortSignal for listeners.",
    "Verify leaks objectively with DevTools 3-snapshot comparisons and Retained Size.",
  ],
  next: {
    id: "m32-interview",
    title: "Module 32 interview questions",
    why: "Practise answering GC, WeakRef, and memory leak debugging questions.",
  },
});
