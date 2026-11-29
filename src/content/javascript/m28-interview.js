import { interview, a } from "./_kit.js";

export default interview({
  id: "m28-interview",
  module: 28,
  title: "Module 28 interview questions",
  about: "bubbling, delegation, custom events and passive listeners",
  basic: [
    a(
      "What is the difference between event.target and event.currentTarget?",
      "basic",
      "event.target is the deepest DOM element where the event originated (e.g., a <span> inside a <button>). event.currentTarget is the element whose listener is currently executing (e.g., the <button> or delegated <ul>)."
    ),
    a(
      "What is the difference between preventDefault() and stopPropagation()?",
      "basic",
      "preventDefault() cancels the browser's built-in default behaviour (like following a link or submitting a form) while letting the event continue propagating. stopPropagation() stops the event from travelling to further ancestors while leaving default behaviour intact."
    ),
  ],
  intermediate: [
    a(
      "How does event delegation work and why is it useful?",
      "intermediate",
      "Instead of attaching listeners to every child item, you attach one listener to a stable parent container and rely on event bubbling. Inside the handler, you check `event.target.closest(selector)`—which uses less memory and automatically works for dynamically added children."
    ),
    a(
      "Why do passive event listeners improve scroll performance?",
      "intermediate",
      "Normally the browser must wait for touchstart/wheel JS handlers to finish before scrolling in case they call preventDefault(). Passing `{ passive: true }` guarantees preventDefault() won't be called, letting the compositor thread scroll immediately."
    ),
  ],
  advanced: [
    a(
      "How do you cleanly unsubscribe many DOM listeners at once without keeping function references?",
      "advanced",
      "Create an `AbortController`, pass `{ signal: controller.signal }` in the options object of every `addEventListener` call, and call `controller.abort()` during cleanup/unmount to remove all of them in one call."
    ),
  ],
  takeaways: [
    "Always mention closest() when explaining event delegation.",
    "Distinguish target vs currentTarget and preventDefault vs stopPropagation.",
    "Know AbortSignal for listener cleanup and IntersectionObserver for lazy loading.",
  ],
  next: {
    id: "m29-overview",
    title: "Module 29: Browser Storage and APIs",
    why: "Next, persist client data with Web Storage, fetch remote JSON, and work with URLs and History.",
  },
});
