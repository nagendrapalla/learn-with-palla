import { overview } from "./_kit.js";

export default overview({
  id: "m28-overview",
  module: 28,
  title: "Module 28: Browser Events",
  subtitle: "addEventListener, event propagation, delegation, CustomEvent, AbortSignal cleanup and Observers.",
  intro:
    "Static DOM trees come alive when users click buttons, submit forms, press keys, and scroll. Browser events dispatch through a three-phase propagation pipeline—and mastering delegation, passive listeners, and Observers keeps event-driven UIs fast and leak-free.",
  fits:
    "Builds directly on Module 27 (DOM Fundamentals) and prepares you for Module 29 (Browser Storage and APIs) and the DOM projects in Module 30.",
  objectives: [
    "Attach and remove listeners with addEventListener and AbortSignal",
    "Distinguish event.target from event.currentTarget across capturing, target, and bubbling phases",
    "Implement event delegation with .closest() to handle dynamic lists with one listener",
    "Create and dispatch CustomEvent instances and configure { once, passive, capture }",
    "Observe element visibility and DOM mutations with IntersectionObserver and MutationObserver",
  ],
  ids: [
    "m28-event-model",
    "m28-bubbling-and-delegation",
    "m28-custom-events",
    "m28-observers",
    "m28-review",
    "m28-interview",
  ],
  notes: {
    "m28-event-model": "addEventListener, removeEventListener, Event properties and target vs currentTarget.",
    "m28-bubbling-and-delegation": "Capture/target/bubble phases, stopPropagation, preventDefault and event delegation.",
    "m28-custom-events": "CustomEvent, dispatchEvent, once, passive listeners and AbortSignal cleanup.",
    "m28-observers": "IntersectionObserver for lazy loading and MutationObserver for DOM changes.",
    "m28-review": "EventTodo mini project, real-world scroll performance case and 15-question quiz.",
    "m28-interview": "Interview Q&A on bubbling, delegation, target vs currentTarget and passive listeners.",
  },
  aside: [
    "Clean up listeners with AbortController",
    "Passing { signal: controller.signal } to addEventListener lets you tear down ten listeners in one controller.abort() call—no need to keep function references around.",
  ],
  takeaways: [
    "event.target is where the event originated; event.currentTarget is where the listener is attached.",
    "Event delegation attaches one listener to a parent and filters with event.target.closest(...).",
    "Use passive: true on touch/wheel listeners when you don't call preventDefault().",
  ],
  next: {
    id: "m28-event-model",
    title: "The event model: addEventListener and the Event object",
    why: "Start with listener registration, Event properties, and target vs currentTarget.",
  },
});
