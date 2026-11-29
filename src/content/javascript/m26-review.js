import { review, q, qs, code } from "./_kit.js";

export default review({
  id: "m26-review",
  module: 26,
  title: "Module 26 review: scheduler utility",
  intro:
    "In Module 26 you studied browser event loop frame scheduling, long-task detection (>50ms), cooperative chunking, and rate-limiting with debounce and throttle.",
  objectives: [
    "Reason accurately about macrotasks, microtasks, and requestAnimationFrame",
    "Keep main-thread turns under 50ms by chunking heavy work",
    "Write and choose between debounce and throttle",
  ],
  ids: [
    "m26-tasks-and-microtasks",
    "m26-blocking-and-longtask",
    "m26-debounce-throttle",
  ],
  notes: {
    "m26-tasks-and-microtasks": "1 macrotask -> drain microtasks -> rAF + paint; queueMicrotask batching.",
    "m26-blocking-and-longtask": "50ms long tasks, PerformanceObserver, scheduler.yield() & chunking.",
    "m26-debounce-throttle": "Debounce vs throttle, preserving `this`, MessageChannel.",
  },
  project: {
    short:
      "Build a small cooperative Scheduler helper that batches microtask notifications and chunks CPU work without starving the event loop.",
    block: {
      title: "Scheduler",
      description:
        "Combine chunked async processing with a microtask batcher to keep main-thread turns short.",
      ...code(
        `async function runChunked(items, size, fn) {
  const out = [];
  for (let i = 0; i < items.length; i += size) {
    for (const x of items.slice(i, i + size)) out.push(fn(x));
    if (i + size < items.length) {
      await new Promise((r) => setTimeout(r, 0));
    }
  }
  return out;
}

console.log(await runChunked([1, 2, 3, 4, 5], 2, (x) => x * x));`,
        `[ 1, 4, 9, 16, 25 ]`
      ),
    },
  },
  real: {
    lead: "Responsive web apps depend on keeping Interaction to Next Paint (INP) low via chunking, debouncing, and rAF.",
    helps: [
      "Debounce search inputs so APIs aren't hit on every keystroke",
      "Throttle scroll/resize listeners to avoid layout thrashing",
      "Yield during large client-side filtering or CSV parsing",
    ],
    title: "Keeping INP under 200ms",
    text: "Splitting a 180ms synchronous sort/filter into 30ms chunks with scheduler.yield() lets the browser paint the button's active state and respond to clicks immediately.",
    takeaway: "Use microtasks for same-turn batching, macrotasks/scheduler.yield to let the browser breathe.",
    tryIt: [
      "Open Chrome DevTools Performance tab on any web page and look for red triangles marking Long Tasks (>50ms).",
    ],
  },
  quiz: [
    q(
      "recall",
      "In the browser event loop, what duration defines a Long Task?",
      ["16.6ms or more", "50ms or more", "100ms or more", "1000ms or more"],
      1,
      "Tasks taking 50ms or longer on the main thread are reported as Long Tasks."
    ),
    q(
      "understand",
      "Which queue do MutationObserver callbacks run in?",
      ["Macrotask queue", "Microtask queue", "Animation frame queue", "Idle queue"],
      1,
      "MutationObserver callbacks run at the microtask checkpoint before rendering."
    ),
    q(
      "understand",
      "Does `await Promise.resolve()` inside a heavy loop allow the browser to paint a frame?",
      [
        "Yes, immediately",
        "No, microtasks drain before rendering",
        "Only in Chrome",
        "Only inside async functions",
      ],
      1,
      "Microtasks execute before style/layout/paint; you must yield to a macrotask or scheduler.yield()."
    ),
    q(
      "apply",
      "Which pattern should you use for a search input that should only fetch 300ms after the user stops typing?",
      ["Throttle", "Debounce", "queueMicrotask", "requestAnimationFrame"],
      1,
      "Debounce resets its timer on each keystroke and fires after 300ms of silence."
    ),
    q(
      "apply",
      "Which pattern should you use to update a scroll progress bar at most once every 100ms while scrolling?",
      ["Debounce", "Throttle", "MutationObserver", "Promise.race"],
      1,
      "Throttle caps execution to at most once per interval during continuous activity."
    ),
    q(
      "recall",
      "When does `requestAnimationFrame` run in a browser frame?",
      [
        "After paint",
        "Before style, layout, and paint for that frame",
        "Inside the microtask queue",
        "Only when idle",
      ],
      1,
      "rAF callbacks run right before the browser computes layout and paints the frame."
    ),
    q(
      "recall",
      "What minimum delay does HTML apply to nested `setTimeout(..., 0)` calls after nesting depth > 5?",
      ["0ms", "1ms", "4ms", "16ms"],
      2,
      "Browsers clamp deeply nested setTimeout calls to at least 4ms."
    ),
    q(
      "understand",
      "Why did React's scheduler use `MessageChannel` instead of `setTimeout(fn, 0)`?",
      [
        "MessageChannel runs on a Web Worker",
        "MessageChannel schedules a macrotask without the 4ms nested timer clamp",
        "MessageChannel is synchronous",
        "setTimeout cannot pass functions",
      ],
      1,
      "MessageChannel posts a macrotask without the 4ms nesting floor."
    ),
    q(
      "recall",
      "What does `scheduler.yield()` return?",
      ["undefined", "A Promise that resolves after yielding to higher-priority main-thread work", "A timer ID", "A Worker"],
      1,
      "scheduler.yield() returns a Promise letting you `await scheduler.yield()` cleanly."
    ),
    q(
      "understand",
      "Why does `queueMicrotask(fn)` exist alongside `Promise.resolve().then(fn)`?",
      [
        "queueMicrotask schedules a macrotask",
        "queueMicrotask queues a microtask directly without creating a Promise object",
        "queueMicrotask runs synchronously",
        "queueMicrotask survives page unload",
      ],
      1,
      "queueMicrotask is the direct, allocation-free standard API for queuing a microtask."
    ),
    q(
      "analyse",
      "Why should a debounced function call `fn.apply(this, args)` inside `setTimeout`?",
      [
        "To make it run faster",
        "To preserve the caller's `this` context and arguments",
        "To cancel the timer",
        "To avoid closures",
      ],
      1,
      "Preserving `this` ensures debounced object/DOM methods still see the right receiver."
    ),
    q(
      "recall",
      "Which browser API lets you measure Long Tasks in real user monitoring?",
      ["MutationObserver", "IntersectionObserver", "PerformanceObserver", "ResizeObserver"],
      2,
      "PerformanceObserver observing `{ type: 'longtask', buffered: true }` reports >=50ms tasks."
    ),
    q(
      "understand",
      "What happens if you create `debounce(handler, 300)` INSIDE an `input` event listener callback?",
      [
        "It debounces properly",
        "It creates a fresh timer on every keystroke and never cancels previous ones",
        "It throws TypeError",
        "It turns into throttle",
      ],
      1,
      "Each event creates a new closure with its own `timerId`, defeating debouncing."
    ),
    qs(
      "In a browser, you change `box.style.width = '100px'` and then immediately `box.style.width = '200px'` in the same function.",
      "How many times does the browser paint `box`?",
      [
        "Twice (100px then 200px)",
        "Once at 200px, after the task and microtasks finish",
        "Zero times",
        "Three times",
      ],
      1,
      "Rendering happens after the current task and microtask checkpoint complete."
    ),
    q(
      "apply",
      "You have 50,000 items to process on the main thread. What is the best yielding strategy?",
      [
        "Yield with setTimeout(0) on every single item",
        "Process chunks of ~500 items and yield between chunks",
        "Use queueMicrotask between items",
        "Run synchronously in one loop",
      ],
      1,
      "Chunking balances UI responsiveness against timer overhead."
    ),
  ],
  takeaways: [
    "Keep main-thread tasks under 50ms to avoid Long Tasks and jank.",
    "Use macrotasks or scheduler.yield()—not Promise.resolve()—to yield to paint/input.",
    "Debounce waits for silence; throttle enforces a maximum rate.",
  ],
  next: {
    id: "m26-interview",
    title: "Module 26 interview questions",
    why: "Practise explaining rendering frames, long tasks, and debounce vs throttle.",
  },
});
