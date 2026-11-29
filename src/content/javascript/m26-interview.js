import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m26-interview",
  module: 26,
  title: "Module 26 interview questions",
  about: "tasks vs microtasks, event loop blocking, rAF and debounce/throttle",
  basic: [
    a(
      "What is the difference between debounce and throttle?",
      "basic",
      "Debounce delays calling a function until a quiet period has passed since the last call (great for search inputs). Throttle limits a function to run at most once every N milliseconds during continuous events (great for scroll or resize)."
    ),
    a(
      "When should you use requestAnimationFrame instead of setTimeout?",
      "basic",
      "Use requestAnimationFrame for visual animations and DOM frame updates because it syncs with the browser's display refresh cycle right before layout and paint."
    ),
  ],
  intermediate: [
    a(
      "Implement a basic debounce function.",
      "intermediate",
      "Store a timerId in a closure, clear any pending timer on each call, and schedule a new setTimeout preserving `this` and `...args`.",
      code(
        `function debounce(fn, delay) {
  let id;
  return function (...args) {
    clearTimeout(id);
    id = setTimeout(() => fn.apply(this, args), delay);
  };
}`,
        undefined,
        { verify: false, reason: "Definition-only interview snippet." }
      )
    ),
    a(
      "Why doesn't `await Promise.resolve()` unfreeze a slow UI loop?",
      "intermediate",
      "Because Promise continuations are microtasks, and the event loop drains the entire microtask queue before rendering a frame or processing the next user input macrotask."
    ),
  ],
  advanced: [
    a(
      "How do you keep a heavy main-thread computation from blocking user interaction?",
      "advanced",
      "Either offload pure CPU work to a Web Worker, or split the work into small chunks (<50ms) and yield between chunks with `await scheduler.yield()` (falling back to `setTimeout(r, 0)` or `MessageChannel`)."
    ),
  ],
  takeaways: [
    "Distinguish debounce (quiet window) from throttle (rate cap) clearly.",
    "Explain why microtasks don't yield to paint or input.",
    "Mention 50ms Long Tasks and scheduler.yield() / Web Workers.",
  ],
  next: {
    id: "m27-overview",
    title: "Module 27: DOM Fundamentals",
    why: "Next, enter the browser DOM to select, create, modify, and style elements.",
  },
});
