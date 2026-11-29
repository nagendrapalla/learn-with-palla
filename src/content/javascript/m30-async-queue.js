import { project, ol, t } from "./_kit.js";

export default project({
  id: "m30-async-queue",
  n: 117,
  base: 111,
  module: 30,
  title: "Project 6: Custom Promise-based async queue",
  subtitle: "Promises, concurrency control and queue data structure.",
  intro:
    "Build an AsyncQueue class that caps how many async tasks run at the same time (for example, concurrency = 2), queues excess tasks in FIFO order, resolves or rejects each caller's Promise individually, and provides an onIdle() Promise.",
  uses: "Modules 19 (Classes) and 25 (Promises & Promise.withResolvers)",
  objectives: [
    "Track active worker count vs waiting FIFO queue",
    "Return an individual Promise from add(taskFn) for each enqueued task",
    "Resolve onIdle() only when both the queue and active tasks are empty",
  ],
  plan: [
    ol(
      t("Class state", "Store `concurrency`, `running = 0`, `queue = []`, and `idleResolvers = []`."),
      t("enqueue()", "Use Promise.withResolvers() so add(fn) returns a Promise settled when fn() finishes."),
      t("pump()", "While `running < concurrency && queue.length > 0`, dequeue and run the next task in a finally block.")
    ),
  ],
  project: {
    title: "Promise-based AsyncQueue",
    description:
      "Limit concurrent async executions while preserving per-task Promise resolution and rejection.",
    solution: {
      code: `class AsyncQueue {
  #concurrency;
  #running = 0;
  #queue = [];
  #idleWaiters = [];

  constructor(concurrency = 2) {
    if (concurrency < 1) throw new RangeError("concurrency must be >= 1");
    this.#concurrency = concurrency;
  }

  add(taskFn) {
    const { promise, resolve, reject } = Promise.withResolvers();
    this.#queue.push({ taskFn, resolve, reject });
    this.#drain();
    return promise;
  }

  onIdle() {
    if (this.#running === 0 && this.#queue.length === 0) {
      return Promise.resolve();
    }
    const { promise, resolve } = Promise.withResolvers();
    this.#idleWaiters.push(resolve);
    return promise;
  }

  #drain() {
    while (this.#running < this.#concurrency && this.#queue.length > 0) {
      const { taskFn, resolve, reject } = this.#queue.shift();
      this.#running++;
      Promise.resolve()
        .then(taskFn)
        .then(resolve, reject)
        .finally(() => {
          this.#running--;
          this.#drain();
          if (this.#running === 0 && this.#queue.length === 0) {
            while (this.#idleWaiters.length) this.#idleWaiters.shift()();
          }
        });
    }
  }
}

const q = new AsyncQueue(2);
let active = 0;
let peak = 0;
const makeTask = (id, ms) => () => new Promise((r) => {
  active++;
  peak = Math.max(peak, active);
  setTimeout(() => { active--; r(id); }, ms);
});

const results = await Promise.all([
  q.add(makeTask("A", 15)),
  q.add(makeTask("B", 10)),
  q.add(makeTask("C", 5)),
]);
await q.onIdle();
console.log("results:", results, "peak concurrency:", peak);`,
      output: `results: [ 'A', 'B', 'C' ] peak concurrency: 2`,
      explanation:
        "Promise.withResolvers() lets add() return a dedicated Promise per task, while #drain() ensures at most #concurrency tasks run simultaneously.",
    },
  },
  extend: [
    t("Priority queue", "Accept `{ priority }` in add(fn, opts) so higher-priority jobs jump ahead of lower-priority ones."),
    t("Task timeout", "Add an optional per-task timeout using AbortSignal.timeout()."),
  ],
  takeaways: [
    "Private fields (#running, #queue) encapsulate queue invariants cleanly.",
    "Always decrement #running and call #drain() inside .finally() so rejected tasks never stall the queue.",
  ],
  next: {
    id: "m30-event-emitter",
    title: "Project 7: Modular event-emitter library",
    why: "Next, build a clean EventEmitter supporting on, once, off, and emit.",
  },
});
