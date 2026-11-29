import { overview } from "./_kit.js";

export default overview({
  id: "m25-overview",
  module: 25,
  title: "Module 25: Asynchronous JavaScript",
  subtitle: "Event loop basics, Promises, combinators, async/await, AbortController and async iteration.",
  intro:
    "JavaScript executes your code on a single main thread, yet web apps and servers handle thousands of timers, network requests, and file reads without freezing. That non-blocking model is powered by the event loop, Promises, and async/await.",
  fits:
    "Builds on Module 24 (dynamic import() and top-level await) and sets up Module 26 for deep HTML event-loop scheduling, rendering frames, and debounce/throttle.",
  objectives: [
    "Predict execution order across the call stack, microtask queue, and macrotask queue",
    "Create, chain, and handle errors on Promises cleanly",
    "Choose the right combinator among Promise.all, race, any, and allSettled",
    "Write async/await without falling into unnecessary sequential waterfalls",
    "Cancel in-flight async work with AbortController and consume streams with for-await-of",
  ],
  ids: [
    "m25-event-loop",
    "m25-promises",
    "m25-combinators",
    "m25-async-await",
    "m25-cancellation",
    "m25-review",
    "m25-interview",
  ],
  notes: {
    "m25-event-loop": "Call stack, task queue, microtask queue and Promise vs setTimeout ordering.",
    "m25-promises": "new Promise(), pending/fulfilled/rejected states, then/catch/finally and Promise.withResolvers.",
    "m25-combinators": "Promise.all, race, any, and allSettled compared side-by-side.",
    "m25-async-await": "async functions, try/catch, and parallelizing independent awaits.",
    "m25-cancellation": "AbortController, AbortSignal, top-level await and for-await-of.",
    "m25-review": "AsyncQueue mini project, real-world fetch case and 15-question quiz.",
    "m25-interview": "Interview Q&A on event loop order, Promises, combinators and async/await.",
  },
  aside: [
    "Microtasks always drain first",
    "After every synchronous call stack empties, all queued Promise microtasks run before the next setTimeout macrotask.",
  ],
  takeaways: [
    "JavaScript's main thread is single-threaded; host APIs handle I/O concurrently and queue callbacks.",
    "Promises represent eventual values and settle at most once.",
    "Use Promise.all/allSettled with async/await to run independent tasks concurrently.",
  ],
  next: {
    id: "m25-event-loop",
    title: "The event loop, call stack and queues",
    why: "Start by tracing exact execution order across sync code, microtasks, and timers.",
  },
});
