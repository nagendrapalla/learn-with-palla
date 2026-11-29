import {
  lesson,
  p,
  note,
  warn,
  analogy,
  code,
  part,
  ex,
  pack,
} from "./_kit.js";

export default lesson({
  id: "m25-event-loop",
  n: 93,
  module: 25,
  packTitle: "Module 25 practice pack",
  title: "The event loop, call stack and queues",
  subtitle: "Task queue, microtask queue, setTimeout vs Promise resolution order.",
  intro:
    "To master asynchronous JavaScript, you must know what runs now, what runs right after the current function finishes (microtasks), and what waits for a later turn of the event loop (macrotasks).",
  introExtra: [
    analogy(
      "Think of a chef (call stack) finishing the current order, immediately clearing urgent sticky notes on the counter (microtasks) before picking up the next ticket from the main rail (macrotasks)."
    ),
    pack("m25", "Asynchronous JavaScript", "Event loop ordering, Promises, combinators and async/await exercises."),
  ],
  objectives: [
    "Trace execution order across synchronous code, Promise.then microtasks, and setTimeout tasks",
    "Explain why setTimeout(fn, 0) never interrupts synchronous code",
    "Use queueMicrotask when you intentionally need microtask timing",
  ],
  parts: [
    part(
      "01",
      "Call stack, microtasks, and macrotasks",
      3,
      p(
        "The **call stack** executes synchronous JavaScript to completion (run-to-completion). When the stack empties, the engine drains the entire **microtask queue** (`Promise.then`, `queueMicrotask`, `await` continuations) before taking one **macrotask** (`setTimeout`, I/O, UI events)."
      ),
      code(
        `console.log("1: sync start");

setTimeout(() => console.log("4: timeout (macrotask)"), 0);

Promise.resolve().then(() => console.log("3: promise (microtask)"));

console.log("2: sync end");`,
        `1: sync start
2: sync end
3: promise (microtask)
4: timeout (macrotask)`
      ),
      note(
        "Draining microtasks completely",
        "If a microtask queues another microtask, that new microtask ALSO runs before the next setTimeout. Never schedule an infinite chain of microtasks—it will starve timers and rendering."
      )
    ),
    part(
      "02",
      "Nested microtasks vs timers",
      2,
      p(
        "Even `setTimeout(..., 0)` waits until all synchronous code and all microtasks from that turn finish."
      ),
      code(
        `setTimeout(() => console.log("T1"), 0);

Promise.resolve().then(() => {
  console.log("M1");
  Promise.resolve().then(() => console.log("M2"));
});

queueMicrotask(() => console.log("M3"));`,
        `M1
M3
M2
T1`
      ),
      warn(
        "Timers are minimum delays, not exact guarantees",
        "setTimeout(fn, 10) means 'at least 10ms, once the call stack and microtasks are clear'—a slow synchronous loop delays every timer."
      )
    ),
  ],
  mistakes: [
    {
      title: "Assuming setTimeout(fn, 0) runs before Promise.then",
      body: "Promise reactions live in the microtask queue, which always drains completely before the next macrotask.",
    },
    {
      title: "Starving the event loop with recursive microtasks",
      body: "An infinite queueMicrotask loop blocks timers and I/O forever, unlike recursive setTimeout.",
    },
  ],
  exercises: [
    ex(
      "m25-e1",
      "code",
      "Order event-loop events",
      "Write `collectOrder()` returning a Promise that resolves to an array recording `'sync'`, `'micro'`, and `'macro'` in the exact order they execute.",
      `async function collectOrder() {
  // push 'sync', 'micro' via queueMicrotask, 'macro' via setTimeout(..., 0)
}`,
      `[ 'sync', 'micro', 'macro' ]`,
      [
        "Create `const log = [];` and wrap the timer completion in `new Promise((resolve) => ...)`.",
        "Schedule `setTimeout(() => { log.push('macro'); resolve(log); }, 0)`, `queueMicrotask(() => log.push('micro'))`, and push `'sync'` synchronously.",
      ],
      `export function collectOrder() {
  const log = [];
  return new Promise((resolve) => {
    setTimeout(() => {
      log.push("macro");
      resolve(log);
    }, 0);
    queueMicrotask(() => log.push("micro"));
    log.push("sync");
  });
}

console.log(await collectOrder());`,
      "Synchronous code pushes 'sync' first, queueMicrotask runs next before the timer, and setTimeout runs last and resolves.",
      {
        starter: `export function collectOrder() {
  // TODO: return a Promise resolving to ['sync', 'micro', 'macro']
}`,
        packCode: `export function collectOrder() {
  const log = [];
  return new Promise((resolve) => {
    setTimeout(() => {
      log.push("macro");
      resolve(log);
    }, 0);
    queueMicrotask(() => log.push("micro"));
    log.push("sync");
  });
}`,
        tests: `return (async () => {
  assert.deepEqual(await ex.collectOrder(), ["sync", "micro", "macro"]);
})();`,
      }
    ),
  ],
  takeaways: [
    "Synchronous code runs to completion on the call stack.",
    "The microtask queue drains completely before each macrotask.",
    "Never spin infinitely in microtasks; use macrotasks if yielding to the host.",
  ],
  next: {
    id: "m25-promises",
    title: "Promises: creation, states and chaining",
    why: "Next, master Promise states, executor rules, chaining, and error propagation.",
  },
});
