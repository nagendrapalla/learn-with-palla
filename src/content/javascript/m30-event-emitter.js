import { project, ol, t } from "./_kit.js";

export default project({
  id: "m30-event-emitter",
  n: 118,
  base: 111,
  module: 30,
  title: "Project 7: Modular event-emitter library",
  subtitle: "ES modules, closures and the observer pattern.",
  intro:
    "Build a lightweight EventEmitter class backed by a Map of event names to Sets of listeners. Support on(), once(), off() (plus returning an unsubscribe function from on()), and emit(), safely handling listeners that unsubscribe themselves during emit().",
  uses: "Modules 16 (Closures), 19 (Classes) and 20 (Map & Set)",
  objectives: [
    "Store listeners in Map<string, Set<Function>> for O(1) add and remove",
    "Support once() by wrapping the listener and removing it before invoking",
    "Iterate over a snapshot `[...listeners]` during emit() so self-removal is safe",
  ],
  plan: [
    ol(
      t("Registry", "Use `this.#events = new Map()` where each value is a `Set` of listener functions."),
      t("on / off", "Return an unsubscribe `() => this.off(event, fn)` from `on()` for ergonomic cleanup."),
      t("once & emit", "Wrap `once` listeners and snapshot `[...set]` inside `emit()` before calling listeners.")
    ),
  ],
  project: {
    title: "Modular EventEmitter",
    description:
      "Implement on, once, off, and emit with safe snapshot iteration and unsubscribe functions.",
    solution: {
      code: `class EventEmitter {
  #events = new Map();

  on(event, listener) {
    if (!this.#events.has(event)) {
      this.#events.set(event, new Set());
    }
    this.#events.get(event).add(listener);
    return () => this.off(event, listener);
  }

  once(event, listener) {
    const wrapper = (...args) => {
      this.off(event, wrapper);
      listener(...args);
    };
    return this.on(event, wrapper);
  }

  off(event, listener) {
    const set = this.#events.get(event);
    if (!set) return;
    set.delete(listener);
    if (set.size === 0) this.#events.delete(event);
  }

  emit(event, ...args) {
    const set = this.#events.get(event);
    if (!set) return false;
    for (const listener of [...set]) {
      listener(...args);
    }
    return true;
  }
}

const bus = new EventEmitter();
const offLog = bus.on("data", (x) => console.log("on:", x));
bus.once("data", (x) => console.log("once:", x));

bus.emit("data", 1);
bus.emit("data", 2);
offLog();
console.log("after off:", bus.emit("data", 3));`,
      output: `on: 1
once: 1
on: 2
after off: false`,
      explanation:
        "Using a Set prevents duplicate registration of the same function, returning an unsubscribe callback simplifies cleanup, and [...set] snapshots listeners safely.",
    },
  },
  extend: [
    t("AbortSignal support", "Accept `{ signal }` in `on(event, fn, { signal })` to auto-unsubscribe on abort."),
    t("Wildcard listeners", "Support `on('*', fn)` to log every emitted event name and payload."),
  ],
  takeaways: [
    "Map + Set is the cleanest backing structure for an EventEmitter.",
    "Always snapshot listeners or remove `once` wrappers before calling the listener.",
  ],
  next: {
    id: "m30-util-library",
    title: "Project 8: ES module utility library with unit tests",
    why: "Finish Level 2 by building a pure ES module utility library and verifying it with node:assert/strict.",
  },
});
