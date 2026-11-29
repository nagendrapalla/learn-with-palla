import { review, q, qs, code } from "./_kit.js";

export default review({
  id: "m28-review",
  module: 28,
  title: "Module 28 review: event-driven todo",
  intro:
    "In Module 28 you learned addEventListener mechanics, target vs currentTarget, capture/target/bubble propagation, event delegation with closest(), CustomEvent, AbortSignal cleanup, and Observer APIs.",
  objectives: [
    "Handle dynamic UI lists cleanly with one delegated listener",
    "Choose appropriately between preventDefault() and stopPropagation()",
    "Use CustomEvent, passive listeners, AbortSignal, and IntersectionObserver",
  ],
  ids: [
    "m28-event-model",
    "m28-bubbling-and-delegation",
    "m28-custom-events",
    "m28-observers",
  ],
  notes: {
    "m28-event-model": "addEventListener, Event properties, target vs currentTarget, function identity.",
    "m28-bubbling-and-delegation": "Capture -> target -> bubble, preventDefault vs stopPropagation, closest().",
    "m28-custom-events": "CustomEvent(detail, bubbles), once/passive/signal options.",
    "m28-observers": "IntersectionObserver lazy loading and MutationObserver microtask batching.",
  },
  project: {
    short:
      "Build an EventTodo controller using a single delegated click listener on a <ul> to toggle or delete todo items without attaching per-item listeners.",
    block: {
      title: "EventTodo",
      description:
        "Handle add, toggle, and delete actions cleanly through event delegation and form submit preventDefault().",
      ...code(
        `const list = document.querySelector("#todos");

list.addEventListener("click", (event) => {
  const item = event.target.closest("li");
  if (!item || !list.contains(item)) return;

  if (event.target.closest("[data-action='delete']")) {
    item.remove();
  } else if (event.target.closest("[data-action='toggle']")) {
    item.classList.toggle("done");
  }
});`,
        undefined,
        { verify: false, reason: "Requires a browser DOM; cannot run in Node.js." }
      ),
    },
  },
  real: {
    lead: "Event delegation and passive/IntersectionObserver patterns keep large interactive tables and infinite feeds fast.",
    helps: [
      "Replace 1,000 row click listeners with 1 delegated table listener",
      "Clean up modal keyboard/pointer listeners in one AbortController.abort()",
      "Lazy-load below-the-fold images and infinite lists with IntersectionObserver",
    ],
    title: "Delegated data grid",
    text: "Data grids with hundreds of editable cells attach a single click/keydown listener on <table> and inspect event.target.closest('td') instead of allocating thousands of closures.",
    takeaway: "Delegate at the nearest stable container, use AbortSignal for cleanup, and prefer Observers over scroll polling.",
    tryIt: [
      "Run the EventTarget + CustomEvent example in Node.js or browser DevTools and verify AbortSignal unsubscribes.",
    ],
  },
  quiz: [
    q(
      "recall",
      "What is the difference between `event.target` and `event.currentTarget`?",
      [
        "They are always identical",
        "`target` is the element where the event originated; `currentTarget` is the element running this listener",
        "`currentTarget` is always `window`",
        "`target` only works in capture phase",
      ],
      1,
      "event.target is the deepest clicked node; event.currentTarget is the element the listener was attached to."
    ),
    q(
      "recall",
      "In what order do DOM event phases occur?",
      [
        "Bubble -> Target -> Capture",
        "Capture -> Target -> Bubble",
        "Target -> Capture -> Bubble",
        "Bubble -> Capture -> Target",
      ],
      1,
      "Events travel top-down (Capture), hit the Target, then travel bottom-up (Bubble)."
    ),
    q(
      "understand",
      "What does `event.preventDefault()` do?",
      [
        "Stops the event from bubbling to parent elements",
        "Cancels the browser's built-in default action (like link navigation or form submit)",
        "Removes the event listener",
        "Stops other listeners on the same element",
      ],
      1,
      "preventDefault() suppresses default browser behaviour while still allowing propagation."
    ),
    q(
      "understand",
      "Why does `btn.removeEventListener('click', () => handle())` fail to remove the listener?",
      [
        "Arrow functions cannot be removed",
        "A new function object is created, which does not match the original listener reference",
        "removeEventListener only works on window",
        "It requires { capture: true } always",
      ],
      1,
      "removeEventListener matches by exact function reference (and capture flag)."
    ),
    q(
      "apply",
      "Why should a delegated click handler use `event.target.closest('button')` instead of `event.target.tagName === 'BUTTON'`?",
      [
        "closest() is faster",
        "Clicking a <span> or <svg> icon inside the <button> sets event.target to that child, not the <button>",
        "tagName is always lowercase",
        "closest() stops propagation",
      ],
      1,
      "closest('button') finds the enclosing <button> even when an inner icon or text span was clicked."
    ),
    q(
      "recall",
      "Which of these events does NOT bubble?",
      ["click", "input", "focus", "keydown"],
      2,
      "focus and blur do not bubble (use focusin/focusout or capture: true)."
    ),
    q(
      "recall",
      "Where is custom data stored on a `new CustomEvent('save', { detail: { id: 7 } })`?",
      ["event.data", "event.payload", "event.detail", "event.meta"],
      2,
      "CustomEvent stores its custom payload on `event.detail`."
    ),
    q(
      "understand",
      "By default, does `new CustomEvent('x')` bubble up the DOM tree?",
      ["Yes", "No, unless `{ bubbles: true }` is passed", "Only in strict mode", "Only on buttons"],
      1,
      "CustomEvent defaults to `bubbles: false`."
    ),
    q(
      "understand",
      "What does `{ passive: true }` tell the browser when passed to `addEventListener('touchstart', fn, { passive: true })`?",
      [
        "Run the listener only once",
        "The listener will not call `preventDefault()`, so scrolling can start immediately without waiting for JS",
        "Run during capture phase",
        "Disable bubbling",
      ],
      1,
      "Passive listeners let the browser compositor scroll immediately without blocking on JS."
    ),
    q(
      "apply",
      "How can you remove five different event listeners at once when a component unmounts?",
      [
        "Call window.clearListeners()",
        "Pass `{ signal: controller.signal }` to each addEventListener and call `controller.abort()`",
        "Call event.stopPropagation()",
        "Set element.onclick = null",
      ],
      1,
      "AbortSignal removes every listener registered with it as soon as controller.abort() runs."
    ),
    q(
      "recall",
      "What does `{ once: true }` do in `addEventListener`?",
      [
        "Runs the listener synchronously",
        "Automatically removes the listener after it executes once",
        "Prevents bubbling",
        "Batches events into one call",
      ],
      1,
      "{ once: true } auto-detaches the listener after its first invocation."
    ),
    q(
      "recall",
      "Which API efficiently detects when an image scrolls near or into the viewport?",
      ["MutationObserver", "IntersectionObserver", "PerformanceObserver", "ResizeObserver"],
      1,
      "IntersectionObserver asynchronously reports viewport/root intersections."
    ),
    q(
      "understand",
      "When do `MutationObserver` callbacks execute?",
      [
        "Synchronously on every append()",
        "As a microtask after the current synchronous DOM edits finish",
        "Every 16ms via setInterval",
        "Only on page unload",
      ],
      1,
      "MutationObserver batches DOM mutations and invokes its callback at the microtask checkpoint."
    ),
    qs(
      "You attach a `{ capture: true }` click listener on `document` and a normal click listener on a `<button>`.",
      "If the `document` listener calls `event.stopPropagation()`, what happens when you click the button?",
      [
        "The button's click listener still runs",
        "The button's click listener never runs because propagation stopped in the capture phase",
        "Only default browser action runs",
        "Throws TypeError",
      ],
      1,
      "Stopping propagation during the capture phase prevents the event from reaching the target or bubbling phase."
    ),
    q(
      "recall",
      "Can `EventTarget` and `CustomEvent` be used outside the DOM (e.g., in Node.js)?",
      ["No, browser-only", "Yes, both are standard globals in modern Node.js and browsers", "Only with a polyfill", "Only in Web Workers"],
      1,
      "EventTarget, Event, and CustomEvent are built-in globals in Node.js as well as browsers."
    ),
  ],
  takeaways: [
    "Use event delegation + closest() for dynamic lists.",
    "Distinguish preventDefault() from stopPropagation() and target from currentTarget.",
    "Use AbortSignal for clean listener teardown and Observers instead of scroll polling.",
  ],
  next: {
    id: "m28-interview",
    title: "Module 28 interview questions",
    why: "Practise answering browser event, delegation, and observer questions.",
  },
});
