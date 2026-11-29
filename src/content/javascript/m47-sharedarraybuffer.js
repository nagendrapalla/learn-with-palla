import { lesson, p, note, warn, code, part, ex, table } from "./_kit.js";

export default lesson({
  id: "m47-sharedarraybuffer",
  n: 188,
  module: 47,
  title: "SharedArrayBuffer, Atomics and the Spectre saga",
  subtitle: "SAB initial ship, Spectre removal, re-enabling and COOP/COEP requirements.",
  intro:
    "ES2017 introduced `SharedArrayBuffer` and `Atomics` so Web Workers and Node worker threads could share raw memory without copying. In January 2018, the Spectre CPU vulnerability forced browsers to disable `SharedArrayBuffer` overnight — until cross-origin isolation (COOP/COEP) brought it back safely.",
  objectives: [
    "Explain what `SharedArrayBuffer` and `Atomics` enable for multi-threaded JS",
    "Describe why Spectre forced browsers to restrict `SharedArrayBuffer`",
    "Identify the COOP and COEP HTTP headers required to re-enable `SharedArrayBuffer` in browsers",
  ],
  parts: [
    part(
      "01",
      "Shared memory and Atomics",
      3,
      p(
        "A normal `ArrayBuffer` transferred to a Worker detaches from the sender. A `SharedArrayBuffer` can be viewed by multiple threads simultaneously via `Int32Array`, with `Atomics.add`, `Atomics.load`, and `Atomics.compareExchange` preventing race conditions."
      ),
      code(
        `const sab = new SharedArrayBuffer(16); // 4 x 32-bit ints
const view = new Int32Array(sab);

Atomics.store(view, 0, 10);
const prev = Atomics.add(view, 0, 5);
console.log(prev, Atomics.load(view, 0));`,
        `10 15`
      )
    ),
    part(
      "02",
      "Spectre and high-resolution timing",
      3,
      p(
        "Spectre attacks exploit speculative execution in CPUs, using high-resolution timers to measure cache hits vs misses across process memory. Even if `performance.now()` is coarsened, a Worker incrementing a `SharedArrayBuffer` counter in a tight loop acts as a sub-nanosecond clock."
      ),
      note(
        "Emergency browser removal (Jan 2018)",
        "Because a shared counter let malicious scripts read cross-origin secrets in the same browser process, Chrome, Firefox, Edge, and Safari disabled `SharedArrayBuffer` within days of Spectre's disclosure."
      )
    ),
    part(
      "03",
      "Re-enabling with COOP and COEP",
      3,
      p(
        "Browsers re-enabled `SharedArrayBuffer` only for pages that opt into **cross-origin isolation** (`self.crossOriginIsolated === true`), ensuring no untrusted cross-origin data shares the process."
      ),
      table(
        ["HTTP Header", "Required Value", "Purpose"],
        ["`Cross-Origin-Opener-Policy` (COOP)", "`same-origin`", "Isolates browsing context group from other origins"],
        ["`Cross-Origin-Embedder-Policy` (COEP)", "`require-corp` (or `credentialless`)", "Prevents loading cross-origin resources without explicit permission"]
      ),
      warn(
        "Node.js has no COOP/COEP gate",
        "In Node.js `worker_threads`, `SharedArrayBuffer` is always available because Node processes don't host untrusted third-party origins in the same renderer."
      )
    ),
  ],
  mistakes: [
    {
      title: "Reading/writing a `SharedArrayBuffer` without `Atomics`",
      body: "Plain `view[0]++` is a non-atomic read-modify-write and will lose updates across threads. Always use `Atomics.add`, `Atomics.store`, and `Atomics.load`.",
    },
  ],
  exercises: [
    ex(
      "m47-e3",
      "code",
      "Atomic compare-and-swap",
      "Create a 4-byte `SharedArrayBuffer` wrapped in `Int32Array`. Store `100` at index `0`, use `Atomics.compareExchange(view, 0, 100, 200)` to swap `100` to `200`, and log the returned old value and new `Atomics.load(view, 0)`.",
      `const sab = new SharedArrayBuffer(4);
const view = new Int32Array(sab);`,
      `100 200`,
      [
        "Use `Atomics.store(view, 0, 100)` first.",
        "Then `const old = Atomics.compareExchange(view, 0, 100, 200);`.",
        "Log `old` and `Atomics.load(view, 0)`.",
      ],
      `const sab = new SharedArrayBuffer(4);
const view = new Int32Array(sab);
Atomics.store(view, 0, 100);
const old = Atomics.compareExchange(view, 0, 100, 200);
console.log(old, Atomics.load(view, 0));`,
      "Atomics.compareExchange atomically replaces the value only if it still equals the expected value, returning the previous value.",
      {
        starter: `const sab = new SharedArrayBuffer(4);
const view = new Int32Array(sab);
// store 100, compareExchange 100 -> 200, log old and new`,
        packCode: `export function atomicSwap() {
  const sab = new SharedArrayBuffer(4);
  const view = new Int32Array(sab);
  Atomics.store(view, 0, 100);
  const old = Atomics.compareExchange(view, 0, 100, 200);
  return [old, Atomics.load(view, 0)];
}`,
        tests: `assert.deepEqual(ex.atomicSwap(), [100, 200]);`,
      }
    ),
  ],
  takeaways: [
    "`SharedArrayBuffer` + `Atomics` enable lock-free shared memory across JS threads.",
    "Spectre showed that shared-memory counters act as high-resolution timers for side-channel attacks.",
    "Browsers require `COOP: same-origin` and `COEP: require-corp` (`crossOriginIsolated`) to unlock `SharedArrayBuffer`.",
  ],
  next: {
    id: "m47-review",
    title: "Module 47 review",
    why: "Consolidate ES2016–2018 with a FeatureQuiz mini project and 15-question quiz.",
  },
});
