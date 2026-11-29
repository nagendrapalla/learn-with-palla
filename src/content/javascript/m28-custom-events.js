import {
  lesson,
  p,
  note,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m28-custom-events",
  n: 106,
  module: 28,
  title: "Custom events, passive listeners and options",
  subtitle: "CustomEvent, dispatchEvent, once, passive and AbortSignal listener cleanup.",
  intro:
    "Beyond built-in mouse and keyboard events, components can communicate through CustomEvent, optimize scrolling with passive listeners, and manage listener lifetimes declaratively with { once: true } and AbortSignal.",
  objectives: [
    "Create and dispatch CustomEvent with a structured detail payload",
    "Configure addEventListener options: once, passive, capture, and signal",
    "Tear down groups of event listeners cleanly with AbortController",
  ],
  parts: [
    part(
      "01",
      "Dispatching CustomEvent",
      3,
      p(
        "`new CustomEvent(type, { detail, bubbles: true, cancelable: true })` lets any DOM element (or `EventTarget` in both browsers and Node.js!) emit domain events with typed `detail` data."
      ),
      code(
        `// EventTarget + CustomEvent work in both browsers and Node 24!
const bus = new EventTarget();

bus.addEventListener("cart:add", (event) => {
  console.log("Added:", event.detail.sku, "qty:", event.detail.qty);
});

bus.dispatchEvent(new CustomEvent("cart:add", {
  detail: { sku: "BK-42", qty: 2 },
}));`,
        `Added: BK-42 qty: 2`
      ),
      note(
        "bubbles defaults to false",
        "Remember to pass { bubbles: true } to CustomEvent if parent DOM elements should receive it via bubbling/delegation."
      )
    ),
    part(
      "02",
      "Listener options: once, passive, and signal",
      3,
      p(
        "The third argument to `addEventListener` accepts an options object:\n- `{ once: true }`: auto-removes the listener after its first invocation.\n- `{ passive: true }`: promises the browser you will **never** call `event.preventDefault()`, allowing smooth off-thread touch/wheel scrolling without waiting for JS.\n- `{ signal: controller.signal }`: automatically removes the listener when `controller.abort()` is called."
      ),
      code(
        `const controller = new AbortController();
const emitter = new EventTarget();

emitter.addEventListener("ping", () => console.log("pong"), {
  signal: controller.signal,
});

emitter.dispatchEvent(new Event("ping")); // logs pong
controller.abort();
emitter.dispatchEvent(new Event("ping")); // listener removed, nothing logged`,
        `pong`
      )
    ),
  ],
  mistakes: [
    {
      title: "Calling event.preventDefault() inside a passive listener",
      body: "In passive listeners (including default touchstart/wheel on window/document in modern browsers), preventDefault() is ignored and logs a console warning.",
    },
    {
      title: "Forgetting bubbles: true on CustomEvent",
      body: "CustomEvent does not bubble by default, so delegated ancestor listeners won't see it unless bubbles: true is set.",
    },
  ],
  exercises: [
    ex(
      "m28-e3",
      "code",
      "EventTarget pub-sub with AbortSignal",
      "Write `createNotifier()` returning `{ on(type, fn, signal), emit(type, detail) }` backed by `EventTarget` and `CustomEvent`, so listeners receive `event.detail` and stop firing once `signal` aborts.",
      `function createNotifier() {
  // backed by EventTarget + CustomEvent
}`,
      `saved: doc1`,
      [
        "Create `const target = new EventTarget()`.",
        "In `on(type, fn, signal)`, call `target.addEventListener(type, (e) => fn(e.detail), { signal })`.",
      ],
      `export function createNotifier() {
  const target = new EventTarget();
  return {
    on(type, fn, signal) {
      target.addEventListener(type, (e) => fn(e.detail), { signal });
    },
    emit(type, detail) {
      target.dispatchEvent(new CustomEvent(type, { detail }));
    },
  };
}

const bus = createNotifier();
const ac = new AbortController();
bus.on("save", (id) => console.log("saved:", id), ac.signal);
bus.emit("save", "doc1");
ac.abort();
bus.emit("save", "doc2");`,
      "Wrapping EventTarget gives you standard browser/Node event dispatch with automatic AbortSignal unsubscription.",
      {
        starter: `export function createNotifier() {
  // TODO
}`,
        packCode: `export function createNotifier() {
  const target = new EventTarget();
  return {
    on(type, fn, signal) {
      target.addEventListener(type, (e) => fn(e.detail), { signal });
    },
    emit(type, detail) {
      target.dispatchEvent(new CustomEvent(type, { detail }));
    },
  };
}`,
        tests: `const bus = ex.createNotifier();
const ac = new AbortController();
const seen = [];
bus.on("msg", (d) => seen.push(d), ac.signal);
bus.emit("msg", 1);
ac.abort();
bus.emit("msg", 2);
assert.deepEqual(seen, [1]);`,
      }
    ),
  ],
  takeaways: [
    "CustomEvent carries structured payloads on event.detail (set bubbles: true if needed).",
    "Use { passive: true } on scroll/touch listeners that don't preventDefault().",
    "Use { signal: controller.signal } to unsubscribe multiple listeners in one abort() call.",
  ],
  next: {
    id: "m28-observers",
    title: "IntersectionObserver and MutationObserver",
    why: "Next, react to viewport visibility and DOM tree mutations without expensive scroll polling.",
  },
});
