import { overview } from "./_kit.js";

export default overview({
  id: "m30-overview",
  module: 30,
  title: "Module 30: Intermediate JavaScript Projects",
  subtitle: "Eight DOM, async, and modular projects applying every Level 2 skill.",
  intro:
    "Level 2 introduced closures, `this`, prototypes, classes, functional pipelines, iterators, generators, ES modules, Promises, the event loop, the DOM, browser events, and Web APIs. These eight projects tie them together into complete interactive and library-grade builds.",
  fits:
    "Capstone practice for Level 2 (Modules 14–29) before moving into Level 3 (Engine Internals, Memory, Workers, Performance and Security).",
  objectives: [
    "Build interactive browser apps using safe DOM updates, event delegation, and localStorage",
    "Combine fetch(), AbortController, IntersectionObserver, and debounce in real UI flows",
    "Design reusable Promise queues, EventEmitters, and tested ES module utility libraries",
  ],
  ids: [
    "m30-todo-app",
    "m30-weather-dashboard",
    "m30-infinite-scroll",
    "m30-live-search",
    "m30-task-board",
    "m30-async-queue",
    "m30-event-emitter",
    "m30-util-library",
  ],
  notes: {
    "m30-todo-app": "DOM manipulation, DocumentFragment, event delegation and localStorage.",
    "m30-weather-dashboard": "Fetch API, response.ok checks, AbortSignal.timeout and safe DOM rendering.",
    "m30-infinite-scroll": "IntersectionObserver sentinel, pagination state and dynamic card insertion.",
    "m30-live-search": "Debounce, AbortController request cancellation and keyboard navigation.",
    "m30-task-board": "Drag-and-drop / pointer events, dataset state and localStorage persistence.",
    "m30-async-queue": "Promises, bounded concurrency control and FIFO task scheduling.",
    "m30-event-emitter": "Closures, Map/Set listener registries and once/off/emit semantics.",
    "m30-util-library": "Pure ES module helpers verified with node:assert/strict.",
  },
  aside: [
    "Plan before coding",
    "Each project page gives you a step-by-step plan and sample solution—sketch your own implementation first before opening the sample.",
  ],
  takeaways: [
    "Combine event delegation, textContent, and localStorage for fast, XSS-safe DOM apps.",
    "Always pair live async UI queries with AbortController and debouncing.",
    "Projects 6–8 run directly in Node.js so you can verify logic and tests from the terminal.",
  ],
  next: {
    id: "m30-todo-app",
    title: "Project 1: DOM to-do app with localStorage persistence",
    why: "Start with a clean, delegated, XSS-safe to-do app persisted in localStorage.",
  },
});
