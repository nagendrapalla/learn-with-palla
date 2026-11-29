import { review, q, qs, code } from "./_kit.js";

export default review({
  id: "m38-review",
  module: 38,
  title: "Module 38 review: performance profiler utility",
  intro:
    "In Module 38 you learned monotonic User Timing (`performance.mark`/`measure`), browser pixel-pipeline stages, DevTools flame charts, and high-impact code optimizations (Set/Map lookups and avoiding O(N²) reduce spreads).",
  objectives: [
    "Measure accurately with performance.mark() and performance.measure()",
    "Target compositor-only CSS properties (`transform`, `opacity`) and batch DOM reads/writes",
    "Diagnose bottlenecks in flame charts and fix O(N²) loop patterns",
  ],
  ids: [
    "m38-measurement",
    "m38-rendering-pipeline",
    "m38-profiling",
    "m38-code-performance",
  ],
  notes: {
    "m38-measurement": "performance.now(), mark(), measure(), PerformanceObserver, timer coarsening.",
    "m38-rendering-pipeline": "JS -> Style -> Layout -> Paint -> Composite; transform/opacity.",
    "m38-profiling": "Flame charts, Self Time vs Total Time, 4x CPU throttling, --cpu-prof.",
    "m38-code-performance": "Set/Map O(1) lookups, avoiding reduce({ ...acc }), hoisting RegExp.",
  },
  project: {
    short:
      "Build a PerfProfiler utility that times async or sync stages with User Timing marks and records a structured summary report.",
    block: {
      title: "PerfProfiler",
      description:
        "Instrument multi-step work cleanly using performance.mark and performance.measure.",
      ...code(
        `function runProfiled(steps) {
  const report = [];
  for (const [name, fn] of steps) {
    performance.mark(\`\${name}:start\`);
    fn();
    performance.mark(\`\${name}:end\`);
    const m = performance.measure(name, \`\${name}:start\`, \`\${name}:end\`);
    report.push({ name, ok: m.duration >= 0 });
  }
  performance.clearMarks();
  performance.clearMeasures();
  return report;
}

console.log(runProfiled([
  ["buildSet", () => new Set([1, 2, 3])],
  ["sum", () => [1, 2, 3].reduce((a, b) => a + b, 0)],
]));`,
        `[ { name: 'buildSet', ok: true }, { name: 'sum', ok: true } ]`
      ),
    },
  },
  real: {
    lead: "Replacing O(N²) reduce spreads and layout-triggering animations fixes most real-world web performance regressions.",
    helps: [
      "Speed up 50k-row grouping from seconds to milliseconds by mutating a fresh local accumulator",
      "Keep scroll/drawer animations silky at 60/120fps using `transform` instead of `left`/`width`",
      "Catch mobile CPU bottlenecks early with DevTools 4x CPU throttling",
    ],
    title: "O(N²) reduce spread in state normalization",
    text: "Switching `items.reduce((acc, x) => ({ ...acc, [x.id]: x }), {})` to `acc[x.id] = x; return acc;` cut an API response normalizer from 420ms to 2ms.",
    takeaway: "Profile first, fix algorithms and layout thrash before micro-tuning syntax.",
    tryIt: [
      "Run `node --cpu-prof` on a small script and open the generated `.cpuprofile` in Chrome DevTools Performance tab.",
    ],
  },
  quiz: [
    q(
      "recall",
      "Why is `performance.now()` preferred over `Date.now()` for benchmarking?",
      [
        "Date.now() only works in Node.js",
        "performance.now() is monotonic and sub-millisecond, unaffected by OS wall-clock adjustments",
        "performance.now() disables GC",
        "Date.now() returns a string",
      ],
      1,
      "Monotonic clocks never jump backward when NTP syncs the system clock."
    ),
    q(
      "recall",
      "What is the order of the browser's pixel rendering pipeline?",
      [
        "Paint -> Layout -> Style -> JS -> Composite",
        "JS -> Style -> Layout -> Paint -> Composite",
        "Composite -> Paint -> Layout -> Style -> JS",
        "Layout -> JS -> Composite -> Paint -> Style",
      ],
      1,
      "JS runs -> Style recalculation -> Layout -> Paint -> Composite."
    ),
    q(
      "apply",
      "Which two CSS properties can be animated purely on the GPU Compositor thread, skipping Layout and Paint?",
      [
        "width and height",
        "top and left",
        "transform and opacity",
        "margin and padding",
      ],
      2,
      "`transform` and `opacity` can be composited without re-running Layout or Paint."
    ),
    q(
      "understand",
      "In a Chrome DevTools flame chart, what is the difference between Self Time and Total Time?",
      [
        "Self Time is time inside that function's own body; Total Time includes all functions it called",
        "Total Time is always smaller than Self Time",
        "Self Time only counts async waits",
        "They are identical",
      ],
      0,
      "Sort Bottom-Up by Self Time to find the exact leaf function consuming CPU."
    ),
    q(
      "analyse",
      "What is the time complexity of `items.reduce((acc, x) => ({ ...acc, [x.id]: x }), {})` over N items?",
      ["O(1)", "O(N)", "O(N log N)", "O(N²)"],
      3,
      "Copying all accumulated keys on every iteration copies 1+2+...+N = O(N²) properties."
    ),
    q(
      "apply",
      "How do you turn `items.filter(x => allowedArray.includes(x.id))` from O(N × M) into O(N + M)?",
      [
        "Use `Object.freeze(allowedArray)`",
        "Convert `allowedArray` into `const allowedSet = new Set(allowedArray)` outside the filter",
        "Replace `filter` with `forEach`",
        "Use `allowedArray.indexOf(x.id) !== -1`",
      ],
      1,
      "Set.has() is O(1) average time compared to Array.includes() O(M)."
    ),
    q(
      "recall",
      "Why do browsers coarsen `performance.now()` resolution unless COOP/COEP headers are set?",
      [
        "To save battery",
        "To mitigate Spectre-style timing side-channel attacks",
        "Because JavaScript Numbers are 32-bit",
        "To match Date.now()",
      ],
      1,
      "High-precision timers are coarsened outside cross-origin isolated contexts."
    ),
    q(
      "understand",
      "Why should `will-change: transform` be used sparingly?",
      [
        "It disables CSS transitions",
        "Each promoted compositor layer consumes GPU texture memory",
        "It forces Layout on every frame",
        "It blocks Web Workers",
      ],
      1,
      "Overusing will-change wastes GPU memory and can degrade compositing."
    ),
    q(
      "recall",
      "Which Node.js CLI flag generates a `.cpuprofile` file compatible with Chrome DevTools?",
      ["--inspect-brk", "--cpu-prof", "--trace-gc", "--prof-process"],
      1,
      "`node --cpu-prof script.mjs` writes a standard `.cpuprofile` file."
    ),
    q(
      "understand",
      "Why does profiling with 4x CPU throttling in DevTools help catch real user bugs?",
      [
        "It doubles network speed",
        "It simulates slower mobile CPUs so borderline 30ms tasks show up clearly as >120ms Long Tasks",
        "It disables JIT",
        "It clears localStorage",
      ],
      1,
      "Fast developer laptops hide main-thread bottlenecks that hurt mid-range phones."
    ),
    q(
      "apply",
      "What is wrong with creating `new RegExp(pattern)` inside a loop over 50,000 log lines?",
      [
        "RegExp throws after 1,000 calls",
        "It unnecessarily recompiles the regex object 50,000 times; hoist it outside the loop",
        "RegExp is async",
        "It mutates the log lines",
      ],
      1,
      "Compile static or loop-invariant RegExp objects once before the loop."
    ),
    q(
      "understand",
      "Why is mutating a freshly created `const out = {}` inside a helper function still safe for callers?",
      [
        "Because callers don't share a reference to `out` until it is returned—it is externally pure",
        "Because `{}` is frozen",
        "Because V8 copies it on return",
        "Only in strict mode",
      ],
      0,
      "Local mutation of a fresh object inside a function causes zero observable side effects."
    ),
    q(
      "recall",
      "What does `performance.measure('step', 'start', 'end')` return?",
      ["A number in seconds", "A PerformanceMeasure entry with `.duration` in milliseconds", "undefined", "A Promise"],
      1,
      "performance.measure() returns a PerformanceMeasure object with duration in ms."
    ),
    qs(
      "In a flame chart, you see `renderList` with Total Time = 180ms and Self Time = 2ms, calling `Recalculate Style` and `Layout` 100 times.",
      "What is the real bottleneck?",
      [
        "Arithmetic inside `renderList`",
        "Forced synchronous layout (layout thrashing) triggered by interleaving DOM writes and reads",
        "Garbage collection",
        "Network latency",
      ],
      1,
      "Low Self Time in `renderList` with repeated Layout children points straight to layout thrashing."
    ),
    q(
      "recall",
      "What should you do in long-running apps if you record many `performance.mark()` entries?",
      [
        "Nothing, they auto-delete every second",
        "Call `performance.clearMarks()` / `clearMeasures()` periodically",
        "Call `gc()`",
        "Disable PerformanceObserver",
      ],
      1,
      "Clearing old marks/measures prevents unbounded growth of the performance entry buffer."
    ),
  ],
  takeaways: [
    "Measure with `performance.mark()` / `measure()` and DevTools flame charts.",
    "Animate `transform` and `opacity`; batch DOM reads before writes.",
    "Fix O(N²) loops (nested `includes`, `reduce` object spreads) before micro-optimizing.",
  ],
  next: {
    id: "m38-interview",
    title: "Module 38 interview questions",
    why: "Practise answering Performance API, rendering pipeline, and optimization questions.",
  },
});
