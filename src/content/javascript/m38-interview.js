import { interview, a } from "./_kit.js";

export default interview({
  id: "m38-interview",
  module: 38,
  title: "Module 38 interview questions",
  about: "Performance API, layout thrash, long tasks and GC pressure",
  basic: [
    a(
      "Why use `performance.now()` instead of `Date.now()` for measuring elapsed time?",
      "basic",
      "Date.now() uses wall-clock time (1ms resolution, can jump backward on NTP clock sync). performance.now() is monotonic and sub-millisecond."
    ),
    a(
      "Why are `transform` and `opacity` faster to animate than `top`, `left`, or `width`?",
      "basic",
      "`top`/`left`/`width` trigger Layout and Paint on every frame. `transform` and `opacity` can be handled directly by the GPU Compositor thread, skipping Layout and Paint."
    ),
  ],
  intermediate: [
    a(
      "How do you read Self Time vs Total Time in a DevTools CPU flame chart?",
      "intermediate",
      "Total Time is the duration a function and all its callees spent on CPU. Self Time is only the time spent directly inside that function's own body. Sorting Bottom-Up by Self Time immediately highlights the leaf bottleneck."
    ),
    a(
      "Why is `arr.reduce((acc, x) => ({ ...acc, [x.id]: x }), {})` slow on large arrays?",
      "intermediate",
      "Object spreading copies every existing key on every iteration, making it O(N²) time and allocating N temporary objects. Mutating a freshly created local `acc` object (`acc[x.id] = x; return acc;`) keeps the function externally pure in O(N) time."
    ),
  ],
  advanced: [
    a(
      "How do you diagnose and fix a Long Task (>50ms) hurting Interaction to Next Paint (INP)?",
      "advanced",
      "Record a Performance trace (with 4x CPU throttling) or observe `'longtask'` entries with PerformanceObserver, identify whether the >50ms frame is caused by layout thrashing (batch reads before writes), O(N²) JS (replace with Set/Map), or heavy synchronous parsing (move to a Web Worker or chunk with `scheduler.yield()`)."
    ),
  ],
  takeaways: [
    "Always connect rendering performance to JS -> Style -> Layout -> Paint -> Composite.",
    "Distinguish Self Time vs Total Time in flame charts.",
    "Spot O(N²) spreads and nested includes() immediately.",
  ],
  next: {
    id: "m39-overview",
    title: "Module 39: JavaScript Security",
    why: "Next, defend apps against XSS, CSRF, prototype pollution, and use SubtleCrypto.",
  },
});
