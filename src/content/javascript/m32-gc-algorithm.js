import {
  lesson,
  p,
  note,
  analogy,
  code,
  part,
  ex,
  pack,
} from "./_kit.js";

export default lesson({
  id: "m32-gc-algorithm",
  n: 124,
  module: 32,
  packTitle: "Module 32 practice pack",
  title: "Mark-and-sweep and generational GC in V8",
  subtitle: "Object allocation, young/old generation, Orinoco incremental GC and GC pauses.",
  intro:
    "Garbage collection in JavaScript is built around one core question: is this object still reachable from a root (active call stack, globalThis, event listeners, or open timers)? If not, V8 reclaims its memory.",
  introExtra: [
    analogy(
      "Reachability is like checking which islands have a bridge path from the mainland (roots): two islands connected only to each other with no bridge to the mainland are still unreachable and reclaimed."
    ),
    pack("m32", "Memory Management", "WeakMap, WeakRef, FinalizationRegistry and leak-free cache exercises."),
  ],
  objectives: [
    "Explain why reachability-based mark-and-sweep handles circular references",
    "Describe V8's Young Generation (Nursery / Scavenger) vs Old Generation",
    "Understand how Orinoco reduces main-thread GC pauses via incremental/concurrent marking",
  ],
  parts: [
    part(
      "01",
      "Reachability and mark-and-sweep",
      3,
      p(
        "During **mark-and-sweep**, the GC starts from **roots** (stack locals, `globalThis`, active DOM/timers) and marks every reachable object. Anything unmarked is unreachable and swept away. Even circular references (`a.ref = b; b.ref = a;`) are collected once neither `a` nor `b` is reachable from a root."
      ),
      code(
        `function createCycle() {
  const a = {};
  const b = {};
  a.other = b;
  b.other = a;
  return "done";
}

// Once createCycle() returns, both a and b are unreachable from any root
console.log(createCycle());`,
        `done`
      )
    ),
    part(
      "02",
      "Generational GC and Orinoco",
      3,
      p(
        "Most objects in JavaScript (temporary arrays, strings, Promise wrappers) die within milliseconds—the **generational hypothesis**. V8 splits the heap into:\n- **Young Generation (New Space)**: small, fast bump-pointer allocation; collected frequently by the **Scavenger** (copying live objects and reclaiming the rest in ~1ms).\n- **Old Generation**: objects that survive two scavenges are promoted here and collected less often by Mark-Sweep-Compact.\n\nV8's **Orinoco** GC performs marking incrementally and concurrently on background threads so main-thread pauses stay tiny."
      ),
      note(
        "Allocation rate still matters",
        "Creating thousands of temporary objects inside a 60fps animation frame triggers frequent Scavenger runs and GC pressure—reuse buffers or TypedArrays in hot render loops."
      )
    ),
  ],
  mistakes: [
    {
      title: "Thinking circular references leak in modern JavaScript",
      body: "Mark-and-sweep traces reachability from roots, so isolated cycles are collected normally (unlike naive reference counting).",
    },
    {
      title: "Assuming `obj = null` guarantees immediate memory release",
      body: "Setting a reference to null only makes the object eligible for collection on the next GC cycle—you cannot force synchronous GC in standard JS.",
    },
  ],
  exercises: [
    ex(
      "m32-e1",
      "code",
      "Ring buffer to avoid unbounded allocation",
      "Write `createRingBuffer(capacity)` returning `{ push(v), values() }` that keeps at most the latest `capacity` items in a fixed-size array, overwriting the oldest slot without growing endlessly.",
      `function createRingBuffer(capacity) {
  // fixed-capacity circular buffer
}`,
      `[ 3, 4, 5 ]`,
      [
        "Store `const buf = new Array(capacity)`, `let head = 0`, `let count = 0`.",
        "On `push(v)`, write `buf[(head + count) % capacity] = v` (or advance `head` when full).",
      ],
      `export function createRingBuffer(capacity) {
  const buf = new Array(capacity);
  let start = 0;
  let count = 0;
  return {
    push(val) {
      if (count < capacity) {
        buf[(start + count) % capacity] = val;
        count++;
      } else {
        buf[start] = val;
        start = (start + 1) % capacity;
      }
    },
    values() {
      const out = [];
      for (let i = 0; i < count; i++) {
        out.push(buf[(start + i) % capacity]);
      }
      return out;
    },
  };
}

const rb = createRingBuffer(3);
[1, 2, 3, 4, 5].forEach((n) => rb.push(n));
console.log(rb.values());`,
      "A fixed-size ring buffer bounds memory to O(capacity) and avoids unbounded array growth or O(N) shift() calls.",
      {
        starter: `export function createRingBuffer(capacity) {
  // TODO
}`,
        packCode: `export function createRingBuffer(capacity) {
  const buf = new Array(capacity);
  let start = 0;
  let count = 0;
  return {
    push(val) {
      if (count < capacity) {
        buf[(start + count) % capacity] = val;
        count++;
      } else {
        buf[start] = val;
        start = (start + 1) % capacity;
      }
    },
    values() {
      const out = [];
      for (let i = 0; i < count; i++) {
        out.push(buf[(start + i) % capacity]);
      }
      return out;
    },
  };
}`,
        tests: `const rb = ex.createRingBuffer(3);
[10, 20, 30, 40].forEach((n) => rb.push(n));
assert.deepEqual(rb.values(), [20, 30, 40]);`,
      }
    ),
  ],
  takeaways: [
    "GC reclaims objects unreachable from roots, including isolated cycles.",
    "V8 separates Young Generation (fast Scavenger) from Old Generation (Mark-Sweep-Compact).",
    "Bounding buffers and reducing short-lived allocations in hot loops reduces GC pauses.",
  ],
  next: {
    id: "m32-weakref",
    title: "WeakRef, FinalizationRegistry and weak collections",
    why: "Next, hold object metadata and caches without blocking garbage collection.",
  },
});
