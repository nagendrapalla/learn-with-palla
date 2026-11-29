import { overview } from "./_kit.js";

export default overview({
  id: "m26-overview",
  module: 26,
  title: "Module 26: Event Loop and Concurrency",
  subtitle: "HTML event loop spec, rendering frames, long tasks, scheduler APIs, debounce and throttle.",
  intro:
    "Knowing that microtasks run before setTimeout is only half the story. In the browser, the event loop also schedules painting frames (around every 16.6ms at 60Hz), requestAnimationFrame callbacks, and user input—so blocking the main thread for even 60ms causes visible jank.",
  fits:
    "Deepens Module 25 (Asynchronous JavaScript) with browser frame scheduling and rate-limiting patterns used throughout DOM and event programming (Modules 27–29).",
  objectives: [
    "Trace the browser event loop turn: task -> microtasks -> rAF -> render",
    "Identify main-thread long tasks (>50ms) and yield cooperatively with scheduler.yield / MessageChannel",
    "Implement debounce and throttle from scratch with clean timer management",
  ],
  ids: [
    "m26-tasks-and-microtasks",
    "m26-blocking-and-longtask",
    "m26-debounce-throttle",
    "m26-review",
    "m26-interview",
  ],
  notes: {
    "m26-tasks-and-microtasks": "Macrotasks, microtasks, MutationObserver and requestAnimationFrame ordering.",
    "m26-blocking-and-longtask": "50ms long task threshold, PerformanceObserver and yielding to the main thread.",
    "m26-debounce-throttle": "Debounce, throttle, MessageChannel zero-delay macrotasks and producer-consumer.",
    "m26-review": "Scheduler mini project, real-world UI responsiveness case and 15-question quiz.",
    "m26-interview": "Interview Q&A on rendering frames, microtask starvation and debounce vs throttle.",
  },
  aside: [
    "16.6ms frame budget",
    "At 60fps, a browser has 16.6ms per frame for JS, style, layout, and paint. Any synchronous task over 50ms is flagged as a Long Task.",
  ],
  takeaways: [
    "One macrotask runs per turn, followed by draining all microtasks, and then rendering if a frame is due.",
    "Chunk heavy work with scheduler.yield() or setTimeout/MessageChannel to keep UI responsive.",
    "Debounce waits for quiet; throttle caps execution rate.",
  ],
  next: {
    id: "m26-tasks-and-microtasks",
    title: "Tasks, microtasks and rendering frames",
    why: "Start by seeing how rendering and requestAnimationFrame fit into the event loop.",
  },
});
