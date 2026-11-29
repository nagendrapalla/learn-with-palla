import {
  lesson,
  p,
  note,
  warn,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m26-blocking-and-longtask",
  n: 99,
  module: 26,
  title: "Blocking the event loop and long-task detection",
  subtitle: "Long tasks, PerformanceObserver longtask, scheduler.yield and postTask.",
  intro:
    "Because JavaScript is single-threaded on the main thread, any synchronous loop or JSON parse taking longer than 50ms blocks clicks, typing, scrolling, and animations. Breaking work into small chunks and yielding back to the event loop keeps apps responsive.",
  objectives: [
    "Explain what a 50ms Long Task is and detect them with PerformanceObserver",
    "Yield between heavy work chunks using scheduler.yield() or setTimeout(0)",
    "Know why Promise.resolve() does NOT yield to rendering or user input",
  ],
  parts: [
    part(
      "01",
      "Why microtasks don't unblock the UI",
      2,
      p(
        "A common misconception is writing `await Promise.resolve()` inside a heavy loop hoping to let the browser paint. Because microtasks drain **before** rendering and **before** the next input macrotask, `await Promise.resolve()` never yields to the browser!"
      ),
      warn(
        "Yielding requires a macrotask (or scheduler.yield)",
        "To let the browser handle user input or paint a frame, yield via `await scheduler.yield()` (where supported) or `await new Promise((r) => setTimeout(r, 0))`."
      )
    ),
    part(
      "02",
      "Detecting long tasks with PerformanceObserver",
      2,
      p(
        "Browsers define any main-thread task taking **50ms or more** as a Long Task (affecting Interaction to Next Paint / INP). You can monitor them in production with `PerformanceObserver`."
      ),
      code(
        `const observer = new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    console.log("Long task:", Math.round(entry.duration), "ms");
  }
});
observer.observe({ type: "longtask", buffered: true });`,
        undefined,
        { verify: false, reason: "Uses browser PerformanceObserver 'longtask' entry type." }
      )
    ),
    part(
      "03",
      "Chunking heavy loops cooperatively",
      3,
      p(
        "When processing thousands of items on the main thread (and a Web Worker isn't appropriate because you need DOM access), process a fixed chunk size (e.g., 50 items) and yield to a macrotask between chunks."
      ),
      code(
        `const yieldToHost = () =>
  typeof globalThis.scheduler?.yield === "function"
    ? globalThis.scheduler.yield()
    : new Promise((resolve) => setTimeout(resolve, 0));

async function processInChunks(items, chunkSize, fn) {
  const results = [];
  for (let i = 0; i < items.length; i += chunkSize) {
    const slice = items.slice(i, i + chunkSize);
    for (const item of slice) results.push(fn(item));
    if (i + chunkSize < items.length) await yieldToHost();
  }
  return results;
}

console.log(await processInChunks([1, 2, 3, 4, 5], 2, (n) => n * 10));`,
        `[ 10, 20, 30, 40, 50 ]`
      ),
      note(
        "scheduler.postTask & scheduler.yield",
        "Modern Chromium browsers provide `scheduler.postTask(fn, { priority: 'background' })` for prioritized scheduling and `scheduler.yield()` to yield to high-priority input without losing your place behind unrelated timers."
      )
    ),
  ],
  mistakes: [
    {
      title: "Yielding with await Promise.resolve() inside a CPU loop",
      body: "Microtasks execute before paint and input events, so the main thread remains completely frozen until the entire loop finishes.",
    },
    {
      title: "Yielding on every single iteration of a 100,000-item loop",
      body: "100,000 setTimeout(0) calls add ~400 seconds of timer clamping overhead. Batch 100–500 items per chunk before yielding.",
    },
  ],
  exercises: [
    ex(
      "m26-e2",
      "code",
      "Chunked async processor",
      "Write `async function chunkedMap(items, chunkSize, fn)` that applies `fn` in batches of `chunkSize`, yielding with `setTimeout(resolve, 0)` between batches, and returns all mapped results.",
      `async function chunkedMap(items, chunkSize, fn) {
  // process in chunks, yielding between chunks
}`,
      `[ 2, 4, 6, 8 ]`,
      [
        "Loop `for (let i = 0; i < items.length; i += chunkSize)`.",
        "After each chunk (if more remain), `await new Promise((r) => setTimeout(r, 0))`.",
      ],
      `export async function chunkedMap(items, chunkSize, fn) {
  const out = [];
  for (let i = 0; i < items.length; i += chunkSize) {
    const end = Math.min(i + chunkSize, items.length);
    for (let j = i; j < end; j++) out.push(fn(items[j]));
    if (end < items.length) {
      await new Promise((r) => setTimeout(r, 0));
    }
  }
  return out;
}

console.log(await chunkedMap([1, 2, 3, 4], 2, (n) => n * 2));`,
      "Processing chunkSize items per macrotask keeps main-thread turns short while avoiding per-item timer overhead.",
      {
        starter: `export async function chunkedMap(items, chunkSize, fn) {
  // TODO
}`,
        packCode: `export async function chunkedMap(items, chunkSize, fn) {
  const out = [];
  for (let i = 0; i < items.length; i += chunkSize) {
    const end = Math.min(i + chunkSize, items.length);
    for (let j = i; j < end; j++) out.push(fn(items[j]));
    if (end < items.length) {
      await new Promise((r) => setTimeout(r, 0));
    }
  }
  return out;
}`,
        tests: `return (async () => {
  const res = await ex.chunkedMap([1, 2, 3, 4, 5], 2, (n) => n + 10);
  assert.deepEqual(res, [11, 12, 13, 14, 15]);
})();`,
      }
    ),
  ],
  takeaways: [
    "Tasks >= 50ms are Long Tasks that degrade input responsiveness (INP).",
    "Microtasks do NOT yield to rendering or user input; macrotasks or scheduler.yield() do.",
    "Batch work into chunks before yielding to avoid excessive timer overhead.",
  ],
  next: {
    id: "m26-debounce-throttle",
    title: "Debounce, throttle and async concurrency patterns",
    why: "Next, implement debounce, throttle, and MessageChannel scheduling from scratch.",
  },
});
