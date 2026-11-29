import {
  lesson,
  p,
  note,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m26-debounce-throttle",
  n: 100,
  module: 26,
  title: "Debounce, throttle and async concurrency patterns",
  subtitle: "Debounce and throttle implementations, producer-consumer and MessageChannel.",
  intro:
    "High-frequency events like typing, scrolling, or resizing can fire dozens of times per second. Debouncing and throttling tame that flood—while MessageChannel gives you a zero-clamping macrotask queue when setTimeout(..., 0) isn't fast enough.",
  objectives: [
    "Implement debounce(fn, delay) to wait for a quiet period after the last call",
    "Implement throttle(fn, interval) to cap how often fn executes",
    "Use MessageChannel to schedule a macrotask without 4ms nested setTimeout clamping",
  ],
  parts: [
    part(
      "01",
      "Debounce: wait for silence",
      3,
      p(
        "**Debounce** resets a timer on every call and only invokes `fn` once `delay` milliseconds pass with *no new calls*. Ideal for search-as-you-type or auto-saving."
      ),
      code(
        `function debounce(fn, delay) {
  let timerId;
  return function (...args) {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn.apply(this, args), delay);
  };
}

let calls = 0;
const save = debounce((v) => console.log("Saved:", v, "calls:", ++calls), 15);
save("a");
save("ab");
save("abc");`,
        `Saved: abc calls: 1`
      )
    ),
    part(
      "02",
      "Throttle: cap maximum frequency",
      3,
      p(
        "**Throttle** ensures `fn` runs at most once per `interval` milliseconds, even during continuous events like scrolling or mousemove."
      ),
      code(
        `function throttle(fn, interval) {
  let lastRun = 0;
  return function (...args) {
    const now = Date.now();
    if (now - lastRun >= interval) {
      lastRun = now;
      return fn.apply(this, args);
    }
  };
}

const logMove = throttle((x) => console.log("x =", x), 50);
logMove(10); // runs immediately
logMove(20); // skipped (within 50ms)`,
        `x = 10`
      ),
      note(
        "Trailing throttle",
        "The leading-edge throttle above drops events during the cooldown. Production throttles often also schedule one trailing timer so the very last position is never lost."
      )
    ),
    part(
      "03",
      "MessageChannel for 0ms macrotasks",
      2,
      p(
        "In browsers, nested `setTimeout(..., 0)` calls beyond depth 5 are clamped to at least **4ms**. Posting a message on a `MessageChannel` schedules a macrotask without that 4ms floor (used historically by React's scheduler)."
      ),
      code(
        `const { port1, port2 } = new MessageChannel();
port1.onmessage = (e) => {
  console.log("MessageChannel macrotask:", e.data);
  port1.close();
};
port2.postMessage("tick");`,
        `MessageChannel macrotask: tick`
      )
    ),
  ],
  mistakes: [
    {
      title: "Losing `this` or arguments inside debounce/throttle",
      body: "Use a regular wrapper `function (...args)` and `fn.apply(this, args)` so method-bound debounced handlers keep their receiver.",
    },
    {
      title: "Calling debounce() inside a render/event handler on every event",
      body: "Create the debounced wrapper once outside the handler; recreating it on every keystroke gives each keystroke its own timer and never debounces.",
    },
  ],
  exercises: [
    ex(
      "m26-e3",
      "code",
      "Implement debounce",
      "Write `debounce(fn, delay)` returning a debounced function that cancels any pending call and invokes `fn(...args)` after `delay` ms of inactivity.",
      `function debounce(fn, delay) {
  // your code here
}`,
      `final`,
      [
        "Store `let timerId` in the closure.",
        "Call `clearTimeout(timerId)` and set `timerId = setTimeout(() => fn.apply(this, args), delay)`.",
      ],
      `export function debounce(fn, delay) {
  let timerId;
  return function (...args) {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn.apply(this, args), delay);
  };
}

const log = debounce((msg) => console.log(msg), 10);
log("first");
log("final");`,
      "Each call clears the previous timer, so only the final call within the delay window executes.",
      {
        starter: `export function debounce(fn, delay) {
  // TODO
}`,
        packCode: `export function debounce(fn, delay) {
  let timerId;
  return function (...args) {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn.apply(this, args), delay);
  };
}`,
        tests: `return (async () => {
  const seen = [];
  const d = ex.debounce((x) => seen.push(x), 15);
  d(1);
  d(2);
  d(3);
  await new Promise((r) => setTimeout(r, 35));
  assert.deepEqual(seen, [3]);
})();`,
      }
    ),
  ],
  takeaways: [
    "Debounce waits for a pause in calls; throttle limits calls to at most once per interval.",
    "Preserve `this` and `...args` with `fn.apply(this, args)`.",
    "MessageChannel schedules a macrotask without the 4ms nested setTimeout clamp.",
  ],
  next: {
    id: "m26-review",
    title: "Module 26 review: scheduler utility",
    why: "Combine microtask batching, chunked yielding, and debounce/throttle in a mini project and quiz.",
  },
});
