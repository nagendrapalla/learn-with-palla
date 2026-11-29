import { project, ol, t } from "./_kit.js";

export default project({
  id: "m44-promise-impl",
  n: 169,
  base: 167,
  module: 44,
  title: "Project 2: Custom Promise/A+ implementation",
  subtitle: "States, chaining, microtask scheduling and Promises/A+ spec compliance.",
  intro:
    "Implement your own `MyPromise` class from scratch supporting `pending`/`fulfilled`/`rejected` states, synchronous executor execution, `.then()` chaining with `queueMicrotask`, `.catch()`, and thenable assimilation.",
  uses: "Modules 25 (Promises), 26 (queueMicrotask) and 36 (Promise Internals)",
  objectives: [
    "Enforce single-settlement state transitions (`pending` -> `fulfilled` | `rejected`)",
    "Schedule `.then()` reactions asynchronously via `queueMicrotask`",
    "Assimilate returned `MyPromise` or thenable values in chained `.then()` calls",
  ],
  plan: [
    ol(
      t("State & queues", "Store `#state = 'pending'`, `#value`, and `#handlers = []`."),
      t("Resolution procedure", "If `val` is a `MyPromise` or thenable, adopt its outcome; otherwise settle and flush `#handlers` via `queueMicrotask`."),
      t("Chaining", "Each `.then(onFulfilled, onRejected)` returns a new `MyPromise`.")
    ),
  ],
  project: {
    title: "Custom MyPromise",
    description:
      "Build a microtask-scheduled Promise implementation with chaining and error recovery.",
    solution: {
      code: `class MyPromise {
  #state = "pending";
  #value = undefined;
  #handlers = [];

  constructor(executor) {
    const resolve = (val) => this.#resolve(val);
    const reject = (err) => this.#settle("rejected", err);
    try {
      executor(resolve, reject);
    } catch (err) {
      reject(err);
    }
  }

  #resolve(val) {
    if (this.#state !== "pending") return;
    if (val && (typeof val === "object" || typeof val === "function") && typeof val.then === "function") {
      val.then((v) => this.#resolve(v), (e) => this.#settle("rejected", e));
      return;
    }
    this.#settle("fulfilled", val);
  }

  #settle(state, value) {
    if (this.#state !== "pending") return;
    this.#state = state;
    this.#value = value;
    this.#flush();
  }

  #flush() {
    if (this.#state === "pending") return;
    queueMicrotask(() => {
      while (this.#handlers.length) {
        const { onFulfilled, onRejected, resolve, reject } = this.#handlers.shift();
        const cb = this.#state === "fulfilled" ? onFulfilled : onRejected;
        if (typeof cb !== "function") {
          (this.#state === "fulfilled" ? resolve : reject)(this.#value);
          continue;
        }
        try {
          resolve(cb(this.#value));
        } catch (err) {
          reject(err);
        }
      }
    });
  }

  then(onFulfilled, onRejected) {
    return new MyPromise((resolve, reject) => {
      this.#handlers.push({ onFulfilled, onRejected, resolve, reject });
      this.#flush();
    });
  }

  catch(onRejected) {
    return this.then(undefined, onRejected);
  }
}

const out = await new MyPromise((res) => setTimeout(() => res(10), 5))
  .then((n) => new MyPromise((res) => res(n * 3)))
  .then((n) => { throw new Error(\`fail:\${n}\`); })
  .catch((e) => e.message);

console.log(out);`,
      output: `fail:30`,
      explanation:
        "Using queueMicrotask in #flush() guarantees `.then()` callbacks never run synchronously even when the Promise is already settled.",
    },
  },
  extend: [
    t("Static combinators", "Implement `MyPromise.all(iterable)` and `MyPromise.race(iterable)`."),
    t("Self-resolution guard", "Reject with TypeError if a Promise resolves to itself (`val === this`)."),
  ],
  takeaways: [
    "Promises settle once and always invoke `.then()` handlers in a microtask.",
    "Chaining works because every `.then()` returns a fresh Promise settled by the handler's return or throw.",
  ],
  next: {
    id: "m44-virtual-dom",
    title: "Project 3: Virtual DOM diffing engine",
    why: "Next, implement a lightweight Virtual DOM tree differ and patch list generator.",
  },
});
