import {
  lesson,
  p,
  note,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m38-profiling",
  n: 147,
  module: 38,
  title: "CPU profiling, flame charts and long-task detection",
  subtitle: "DevTools flame chart, bottom-up view, longtask PerformanceObserver and cooperative yielding.",
  intro:
    "When a page feels sluggish, Chrome DevTools Performance panel turns guesswork into an exact map: the Main track's flame chart shows every function call stack over time, while Bottom-Up and Call Tree views rank functions by Self Time and Total Time.",
  objectives: [
    "Distinguish Self Time from Total Time in CPU profiles",
    "Read a flame chart's x-axis (time) and y-axis (call stack depth) to spot wide bars",
    "Use CPU throttling (4x/6x) when profiling to catch mobile bottlenecks",
  ],
  parts: [
    part(
      "01",
      "Reading Flame Charts, Self Time, and Total Time",
      3,
      p(
        "In a DevTools flame chart:\n- **Horizontal width** = how long a frame/function spent on CPU.\n- **Vertical depth** = call stack (caller on top, callee below).\n- **Self Time** = time spent directly inside that function's own body (excluding callees).\n- **Total Time** = time spent in that function plus everything it called.\n\nSort the **Bottom-Up** tab by **Self Time** to immediately find the exact leaf functions burning CPU—often `JSON.parse`, regex backtracking, or forced `Recalculate Style` / `Layout`."
      ),
      code(
        `// Node.js built-in CPU profiling from CLI:
// node --cpu-prof app.mjs
// Produces a .cpuprofile file you can drag straight into Chrome DevTools Performance tab!`,
        undefined,
        { verify: false, reason: "CLI profiling workflow note." }
      ),
      note(
        "Always profile with CPU throttling",
        "A desktop M-series/i9 CPU can hide a 45ms task that becomes a 250ms freeze on a mid-range phone. Test with 4x CPU slowdown in DevTools."
      )
    ),
  ],
  mistakes: [
    {
      title: "Profiling in development mode with React/Vite dev overlays active",
      body: "Always profile production builds (`npm run build && npm run preview`) so dev checks don't skew your flame chart.",
    },
    {
      title: "Looking only at Total Time instead of Self Time",
      body: "Top-level `main()` or `render()` always has 100% Total Time; sort by Self Time in Bottom-Up to find the actual bottleneck.",
    },
  ],
  exercises: [
    ex(
      "m38-e3",
      "code",
      "Long-task telemetry reporter",
      "Write `observeLongTasks(onLongTask)` using `PerformanceObserver` for `{ type: 'longtask', buffered: true }` that calls `onLongTask({ duration, startTime })` for each recorded entry and returns `() => observer.disconnect()`.",
      `function observeLongTasks(onLongTask) {
  // observe 'longtask' entries and return disconnect cleanup
}`,
      undefined,
      [
        "Create `const observer = new PerformanceObserver((list) => ...)`.",
        "Call `observer.observe({ type: 'longtask', buffered: true })` and return `() => observer.disconnect()`.",
      ],
      `function observeLongTasks(onLongTask) {
  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      onLongTask({ duration: entry.duration, startTime: entry.startTime });
    }
  });
  observer.observe({ type: "longtask", buffered: true });
  return () => observer.disconnect();
}`,
      "Returning a disconnect callback ensures telemetry observers can be torn down cleanly.",
      { verify: false, reason: "Requires browser longtask PerformanceObserver support; cannot run in Node.js." }
    ),
  ],
  takeaways: [
    "Wide bars in flame charts point directly to slow functions or forced layouts.",
    "Sort Bottom-Up by Self Time to find the actual CPU leaf hotspots.",
    "Profile production builds under 4x CPU throttling.",
  ],
  next: {
    id: "m38-code-performance",
    title: "Code-level optimisation: shapes, strings and allocations",
    why: "Next, reduce allocations, regex backtracking, and shape churn in hot JavaScript code.",
  },
});
