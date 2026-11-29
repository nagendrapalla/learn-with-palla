import {
  lesson,
  p,
  note,
  warn,
  code,
  part,
  ex,
  pack,
} from "./_kit.js";

export default lesson({
  id: "m37-atomics",
  n: 143,
  module: 37,
  packTitle: "Module 37 practice pack",
  title: "Atomics and lock-free data structures",
  subtitle: "Atomics.wait, notify, compareExchange, add and lock-free queue patterns.",
  intro:
    "When multiple threads share a SharedArrayBuffer, ordinary `view[0]++` is a race condition (read, add, write can interleave). The global `Atomics` object provides indivisible CPU-level operations and thread wait/notify primitives.",
  introExtra: [
    pack("m37", "Parallel Execution & Atomics", "SharedArrayBuffer, Atomics.add, compareExchange and lock-free counter exercises."),
  ],
  objectives: [
    "Use `Atomics.load`, `Atomics.store`, `Atomics.add`, and `Atomics.compareExchange` on Int32Array",
    "Understand compare-and-swap (CAS) retry loops for lock-free updates",
    "Explain `Atomics.wait` (worker-only) vs `Atomics.waitAsync` (main-thread safe) and `Atomics.notify`",
  ],
  parts: [
    part(
      "01",
      "Atomic read/modify/write and CAS loops",
      3,
      p(
        "`Atomics` works on integer TypedArrays (`Int32Array`, `Uint32Array`, `BigInt64Array`) backed by a `SharedArrayBuffer` (or even regular `ArrayBuffer` in modern JS). `Atomics.compareExchange(view, index, expected, replacement)` atomically writes `replacement` **only if** `view[index] === expected`, returning the old value."
      ),
      code(
        `const sab = new SharedArrayBuffer(8);
const view = new Int32Array(sab);

Atomics.store(view, 0, 10);
const prev = Atomics.add(view, 0, 5);
console.log("prev:", prev, "now:", Atomics.load(view, 0));

// Compare-and-swap (CAS): double view[1] atomically
Atomics.store(view, 1, 7);
let cur;
do {
  cur = Atomics.load(view, 1);
} while (Atomics.compareExchange(view, 1, cur, cur * 2) !== cur);
console.log("doubled:", Atomics.load(view, 1));`,
        `prev: 10 now: 15
doubled: 14`
      )
    ),
    part(
      "02",
      "Atomics.wait, waitAsync, and notify",
      2,
      p(
        "`Atomics.wait(int32View, index, expectedValue, timeout)` puts a **Worker thread** to sleep without spinning CPU until another thread calls `Atomics.notify(int32View, index, count)`."
      ),
      warn(
        "Never call Atomics.wait() on the browser main thread",
        "Blocking the UI thread throws TypeError in browsers. Use `Atomics.waitAsync()` (ES2024) on the main thread, which returns `{ async: true, value: Promise }`."
      ),
      note(
        "Node.js worker_threads",
        "In Node.js, `node:worker_threads` uses the exact same `SharedArrayBuffer`, `Atomics`, and `MessagePort` primitives."
      )
    ),
  ],
  mistakes: [
    {
      title: "Using Float64Array or Uint8ClampedArray with Atomics",
      body: "Atomics only supports integer TypedArrays (such as Int32Array, Uint32Array, BigInt64Array); float arrays throw TypeError.",
    },
    {
      title: "Calling Atomics.wait() on the browser main thread",
      body: "Main-thread blocking wait is forbidden and throws TypeError; use Atomics.waitAsync().",
    },
  ],
  exercises: [
    ex(
      "m37-e3",
      "code",
      "Lock-free atomic max using compareExchange",
      "Write `atomicMax(int32View, index, candidate)` using an `Atomics.compareExchange` loop so `int32View[index]` is atomically updated to `Math.max(current, candidate)` and returns the new maximum.",
      `function atomicMax(int32View, index, candidate) {
  // CAS loop to store max(current, candidate)
}`,
      `12 12`,
      [
        "Load `let cur = Atomics.load(int32View, index)`.",
        "If `candidate <= cur`, return `cur`. Otherwise loop `while (Atomics.compareExchange(int32View, index, cur, candidate) !== cur)` reloading `cur`.",
      ],
      `export function atomicMax(int32View, index, candidate) {
  let cur = Atomics.load(int32View, index);
  while (candidate > cur) {
    const observed = Atomics.compareExchange(int32View, index, cur, candidate);
    if (observed === cur) return candidate;
    cur = observed;
  }
  return cur;
}

const sab = new SharedArrayBuffer(4);
const view = new Int32Array(sab);
Atomics.store(view, 0, 5);
console.log(atomicMax(view, 0, 12), atomicMax(view, 0, 8));`,
      "The compareExchange loop retries cleanly if another thread changed view[index] between load and store.",
      {
        starter: `export function atomicMax(int32View, index, candidate) {
  // TODO
}`,
        packCode: `export function atomicMax(int32View, index, candidate) {
  let cur = Atomics.load(int32View, index);
  while (candidate > cur) {
    const observed = Atomics.compareExchange(int32View, index, cur, candidate);
    if (observed === cur) return candidate;
    cur = observed;
  }
  return cur;
}`,
        tests: `const sab = new SharedArrayBuffer(4);
const view = new Int32Array(sab);
Atomics.store(view, 0, 10);
assert.equal(ex.atomicMax(view, 0, 4), 10);
assert.equal(ex.atomicMax(view, 0, 25), 25);
assert.equal(Atomics.load(view, 0), 25);`,
      }
    ),
  ],
  takeaways: [
    "Atomics prevents data races and torn reads/writes on SharedArrayBuffer.",
    "compareExchange enables lock-free retry loops for arbitrary atomic updates.",
    "Use Atomics.wait in Workers and Atomics.waitAsync on the main thread.",
  ],
  next: {
    id: "m37-service-workers",
    title: "Service Workers: install, fetch and caching strategies",
    why: "Next, intercept network requests for offline support and instant caching with Service Workers.",
  },
});
