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
  id: "m26-tasks-and-microtasks",
  n: 98,
  module: 26,
  packTitle: "Module 26 practice pack",
  title: "Tasks, microtasks and rendering frames",
  subtitle: "Macrotask vs microtask queue, queueMicrotask, MutationObserver, rAF ordering.",
  intro:
    "In a browser, each turn of the event loop picks at most one macrotask, drains the entire microtask checkpoint, and—when the display refresh interval arrives—runs requestAnimationFrame callbacks right before style, layout, and paint.",
  introExtra: [
    pack("m26", "Event Loop and Concurrency", "Task/microtask scheduling, chunked yielding, debounce and throttle exercises."),
  ],
  objectives: [
    "Explain the exact order of task, microtasks, requestAnimationFrame, and paint",
    "Use queueMicrotask for lightweight deferred batching",
    "Know why MutationObserver callbacks run as microtasks",
  ],
  parts: [
    part(
      "01",
      "The browser event loop turn",
      3,
      p(
        "Each browser event-loop turn follows a strict sequence:\n1. Pick **one** macrotask (event handler, timer, network callback) and run it to completion.\n2. Drain **all** microtasks (`Promise.then`, `queueMicrotask`, `MutationObserver`)—including new microtasks queued during draining.\n3. If it's time for a new frame (~16.6ms on 60Hz), run `requestAnimationFrame` callbacks, recalculate styles/layout, and paint."
      ),
      code(
        `// Browser rendering order demonstration
requestAnimationFrame(() => console.log("3: before paint (rAF)"));
setTimeout(() => console.log("4: next macrotask"), 0);
queueMicrotask(() => console.log("2: microtask checkpoint"));
console.log("1: synchronous script");`,
        undefined,
        { verify: false, reason: "Uses browser requestAnimationFrame; cannot run in Node.js." }
      )
    ),
    part(
      "02",
      "Batching updates with queueMicrotask",
      3,
      p(
        "`queueMicrotask(fn)` schedules `fn` in the microtask queue without allocating a Promise—ideal for coalescing multiple synchronous property writes into one flush before the browser paints or any timer runs."
      ),
      code(
        `function createBatcher(onFlush) {
  let pending = [];
  let scheduled = false;
  return (item) => {
    pending.push(item);
    if (!scheduled) {
      scheduled = true;
      queueMicrotask(() => {
        const batch = pending;
        pending = [];
        scheduled = false;
        onFlush(batch);
      });
    }
  };
}

const push = createBatcher((items) => console.log("Flushed:", items));
push("a");
push("b");
push("c");`,
        `Flushed: [ 'a', 'b', 'c' ]`
      ),
      note(
        "MutationObserver timing",
        "DOM MutationObserver callbacks also run at the microtask checkpoint so the browser can batch dozens of DOM edits into a single observer notification before painting."
      ),
      warn(
        "Do not animate with setTimeout",
        "Use requestAnimationFrame for visual animations so updates align with the display refresh rate instead of drifting against 4ms timer clamping."
      )
    ),
  ],
  mistakes: [
    {
      title: "Updating DOM styles twice in one task expecting two paints",
      body: "The browser only paints after the current task and microtasks complete, so only the final DOM state is rendered unless you yield across frames.",
    },
    {
      title: "Assuming rAF always runs before setTimeout(0)",
      body: "Depending on when the frame vsync aligns, a 0ms timer can sometimes fire before or after the next rAF callback.",
    },
  ],
  exercises: [
    ex(
      "m26-e1",
      "code",
      "Microtask state batcher",
      "Write `createMicroBatcher(onFlush)` that collects values passed to the returned `enqueue(val)` function during the same synchronous turn and invokes `onFlush(batch)` once per microtask checkpoint with all queued items.",
      `function createMicroBatcher(onFlush) {
  // return enqueue(val)
}`,
      `[ 1, 2, 3 ]`,
      [
        "Keep `let queue = []` and `let scheduled = false`.",
        "Inside `enqueue(val)`, push `val` and if `!scheduled`, set `scheduled = true` and call `queueMicrotask(...)` to reset and flush.",
      ],
      `export function createMicroBatcher(onFlush) {
  let queue = [];
  let scheduled = false;
  return (val) => {
    queue.push(val);
    if (!scheduled) {
      scheduled = true;
      queueMicrotask(() => {
        const batch = queue;
        queue = [];
        scheduled = false;
        onFlush(batch);
      });
    }
  };
}

const enqueue = createMicroBatcher((b) => console.log(b));
enqueue(1);
enqueue(2);
enqueue(3);`,
      "All synchronous enqueue() calls append to queue, and a single queueMicrotask flushes them together before any macrotask.",
      {
        starter: `export function createMicroBatcher(onFlush) {
  // TODO
}`,
        packCode: `export function createMicroBatcher(onFlush) {
  let queue = [];
  let scheduled = false;
  return (val) => {
    queue.push(val);
    if (!scheduled) {
      scheduled = true;
      queueMicrotask(() => {
        const batch = queue;
        queue = [];
        scheduled = false;
        onFlush(batch);
      });
    }
  };
}`,
        tests: `return (async () => {
  const flushes = [];
  const enqueue = ex.createMicroBatcher((b) => flushes.push(b));
  enqueue("a");
  enqueue("b");
  await Promise.resolve();
  enqueue("c");
  await Promise.resolve();
  assert.deepEqual(flushes, [["a", "b"], ["c"]]);
})();`,
      }
    ),
  ],
  takeaways: [
    "One macrotask -> drain all microtasks -> rAF + layout + paint (if frame due).",
    "queueMicrotask batches synchronous writes cleanly without Promise overhead.",
    "MutationObserver runs as a microtask; animations belong in requestAnimationFrame.",
  ],
  next: {
    id: "m26-blocking-and-longtask",
    title: "Blocking the event loop and long-task detection",
    why: "Next, see how long synchronous tasks freeze the UI and how to yield cooperatively.",
  },
});
