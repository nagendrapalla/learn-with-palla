import { overview } from "./_kit.js";

export default overview({
  id: "m38-overview",
  module: 38,
  title: "Module 38: JavaScript Performance",
  subtitle: "Performance API, rendering pipeline, layout thrash, profiling, long tasks and shape stability.",
  intro:
    "Fast JavaScript comes from measuring first, eliminating main-thread bottlenecks, respecting the browser's rendering pipeline, and avoiding unnecessary allocations and shape changes in hot loops.",
  fits:
    "Applies your V8 internals (Module 31), GC (Module 32), and Event Loop (Module 26) knowledge to real-world performance engineering.",
  objectives: [
    "Instrument code with `performance.now()`, `performance.mark()`, and `performance.measure()`",
    "Avoid forced synchronous layouts (layout thrashing) and animate on compositor-only properties (`transform`, `opacity`)",
    "Read DevTools CPU flame charts and detect Long Tasks (>50ms)",
    "Reduce GC pressure, string/array allocation overhead, and hidden-class transitions in hot paths",
  ],
  ids: [
    "m38-measurement",
    "m38-rendering-pipeline",
    "m38-profiling",
    "m38-code-performance",
    "m38-review",
    "m38-interview",
  ],
  notes: {
    "m38-measurement": "performance.now(), User Timing marks/measures and PerformanceObserver.",
    "m38-rendering-pipeline": "Style -> Layout -> Paint -> Composite, read-then-write and compositor properties.",
    "m38-profiling": "CPU flame charts, bottom-up/call-tree views and Long Task attribution.",
    "m38-code-performance": "Shape stability, string building, TypedArrays and avoiding hot-loop allocations.",
    "m38-review": "PerfProfiler mini project, real-world rendering case and 15-question quiz.",
    "m38-interview": "Interview Q&A on Performance API, layout thrash, flame charts and GC pressure.",
  },
  aside: [
    "Measure before optimizing",
    "Premature micro-optimizations complicate code for 0% real gain. Profile first to find the actual 5% of code taking 90% of the time.",
  ],
  takeaways: [
    "Use `performance.mark()` / `performance.measure()` rather than `Date.now()`.",
    "Animate `transform` and `opacity` to skip Layout and Paint on the compositor.",
    "Keep hot loops allocation-light and shape-stable.",
  ],
  next: {
    id: "m38-measurement",
    title: "Measuring performance: Performance API and User Timing",
    why: "Start by instrumenting code accurately with the standard Performance API.",
  },
});
