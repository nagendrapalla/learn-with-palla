import { interview, a } from "./_kit.js";

export default interview({
  id: "m42-interview",
  module: 42,
  title: "Module 42 interview questions",
  about: "GoF patterns in JavaScript, event-driven architecture and DI",
  basic: [
    a(
      "How do you implement the Singleton and Strategy patterns idiomatically in JavaScript?",
      "basic",
      "For a Singleton, simply export a shared instance or frozen config from an ES module (the module loader caches it once per URL). For Strategy, use an object or Map mapping strategy names to functions instead of verbose abstract classes."
    ),
    a(
      "What is the difference between Adapter and Facade?",
      "basic",
      "An Adapter converts an incompatible interface into the shape your code expects (e.g., wrapping a legacy API). A Facade provides a simplified high-level interface over a complex multi-step subsystem."
    ),
  ],
  intermediate: [
    a(
      "How does the Command pattern enable undo/redo?",
      "intermediate",
      "Each action is encapsulated as `{ execute(), undo() }`. Executing a command pushes it onto an `undoStack` (and clears `redoStack`); undoing pops from `undoStack`, calls `cmd.undo()`, and pushes it onto `redoStack`."
    ),
    a(
      "How do you do Dependency Injection in plain JavaScript without a framework?",
      "intermediate",
      "Pass dependencies as a destructured options object with production defaults—for example `createService({ fetch = globalThis.fetch, now = Date.now })`. Unit tests simply pass fake functions without global monkey-patching."
    ),
  ],
  advanced: [
    a(
      "How does a middleware plugin pipeline (`use(fn)` + `next()`) work?",
      "advanced",
      "Plugins are stored in an ordered array. Calling `run(ctx)` creates a recursive `dispatch(i)` function that invokes `plugins[i](ctx, () => dispatch(i + 1))`. Each plugin can run logic before `await next()`, short-circuit by not calling `next()`, and run post-processing after `await next()` returns."
    ),
  ],
  takeaways: [
    "Show how first-class functions and ES modules simplify GoF patterns in JS.",
    "Distinguish Adapter vs Facade and Strategy vs State.",
    "Explain parameter-based DI and middleware dispatch clearly.",
  ],
  next: {
    id: "m43-overview",
    title: "Module 43: Testing and Debugging",
    why: "Next, write fast dependency-free tests with `node:test`, mock timers/functions, and debug in DevTools.",
  },
});
