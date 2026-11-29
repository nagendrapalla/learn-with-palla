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
  id: "m38-measurement",
  n: 145,
  module: 38,
  packTitle: "Module 38 practice pack",
  title: "Measuring performance: Performance API and User Timing",
  subtitle: "performance.now(), marks, measures and PerformanceObserver.",
  intro:
    "`Date.now()` reads wall-clock time, which jumps if the OS adjusts the clock and only has 1ms resolution. The standard `performance` API (`performance.now()`, `mark()`, `measure()`, and `PerformanceObserver`) provides monotonic, sub-millisecond timing across both browsers and Node.js.",
  introExtra: [
    pack("m38", "JavaScript Performance", "User Timing marks/measures, shape stability and allocation-light exercises."),
  ],
  objectives: [
    "Measure elapsed durations monotonically with `performance.now()`",
    "Create named spans with `performance.mark()` and `performance.measure()`",
    "Subscribe to timing entries using `PerformanceObserver`",
  ],
  parts: [
    part(
      "01",
      "Monotonic timing and User Timing marks",
      3,
      p(
        "`performance.mark(name)` records a timestamp in the browser/Node performance timeline; `performance.measure(label, startMark, endMark)` computes a `PerformanceMeasure` entry visible in DevTools Performance timelines too."
      ),
      code(
        `performance.mark("parse:start");
const data = JSON.parse('{"items":[1,2,3]}');
performance.mark("parse:end");

const entry = performance.measure("parse", "parse:start", "parse:end");
console.log(entry.name, entry.entryType, typeof entry.duration === "number", data.items.length);`,
        `parse measure true 3`
      ),
      note(
        "Clean up marks in long-running apps",
        "Call `performance.clearMarks()` and `performance.clearMeasures()` periodically if you record thousands of marks in a long-lived session."
      ),
      warn(
        "Browser timer coarsening",
        "To mitigate Spectre timing attacks, browsers coarsen `performance.now()` slightly (e.g. 5–100µs) unless the page is cross-origin isolated (COOP + COEP)."
      )
    ),
  ],
  mistakes: [
    {
      title: "Using `Date.now()` for benchmarks",
      body: "Date.now() is non-monotonic (NTP clock adjustments can make `end - start` negative) and lacks sub-millisecond precision.",
    },
    {
      title: "Benchmarking a cold function once without warm-up",
      body: "First-run timing includes parsing and Ignition warmup rather than steady-state JIT performance.",
    },
  ],
  exercises: [
    ex(
      "m38-e1",
      "code",
      "Measure helper with User Timing",
      "Write `measureSync(label, fn)` using `performance.mark` and `performance.measure` that executes `fn()`, cleans up its temporary marks, and returns `{ result, durationMs }`.",
      `function measureSync(label, fn) {
  // mark start/end, measure, clearMarks, return { result, durationMs }
}`,
      `42 true`,
      [
        "Use unique mark names like `` `${label}:start` `` and `` `${label}:end` ``.",
        "Wrap `fn()` in `try/finally` so marks are still recorded/cleaned up cleanly.",
      ],
      `export function measureSync(label, fn) {
  const startMark = \`\${label}:start\`;
  const endMark = \`\${label}:end\`;
  performance.mark(startMark);
  try {
    const result = fn();
    performance.mark(endMark);
    const m = performance.measure(label, startMark, endMark);
    return { result, durationMs: m.duration };
  } finally {
    performance.clearMarks(startMark);
    performance.clearMarks(endMark);
    performance.clearMeasures(label);
  }
}

const out = measureSync("calc", () => 6 * 7);
console.log(out.result, typeof out.durationMs === "number" && out.durationMs >= 0);`,
      "Using try/finally guarantees marks and measures are cleaned up without leaking entries in the timeline.",
      {
        starter: `export function measureSync(label, fn) {
  // TODO
}`,
        packCode: `export function measureSync(label, fn) {
  const startMark = \`\${label}:start\`;
  const endMark = \`\${label}:end\`;
  performance.mark(startMark);
  try {
    const result = fn();
    performance.mark(endMark);
    const m = performance.measure(label, startMark, endMark);
    return { result, durationMs: m.duration };
  } finally {
    performance.clearMarks(startMark);
    performance.clearMarks(endMark);
    performance.clearMeasures(label);
  }
}`,
        tests: `const out = ex.measureSync("double", () => 21 * 2);
assert.equal(out.result, 42);
assert.equal(typeof out.durationMs, "number");
assert.ok(out.durationMs >= 0);`,
      }
    ),
  ],
  takeaways: [
    "Always use `performance.now()` / `mark()` / `measure()` instead of `Date.now()`.",
    "Marks and measures appear automatically in Chrome DevTools Performance tracks.",
    "Clear marks/measures in long-running apps to avoid timeline bloat.",
  ],
  next: {
    id: "m38-rendering-pipeline",
    title: "Rendering pipeline, layout thrash and requestAnimationFrame",
    why: "Next, optimize browser frames by targeting compositor-only properties and batching reads.",
  },
});
