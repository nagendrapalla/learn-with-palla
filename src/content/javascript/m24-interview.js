import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m24-interview",
  module: 24,
  title: "Module 24 interview questions",
  about: "ESM syntax, live bindings, dynamic import and circular dependencies",
  basic: [
    a(
      "What is the difference between named exports and default exports?",
      "basic",
      "A module can have multiple named exports imported with exact names in braces (`import { a } from './m.js'`), and at most one default export imported without braces using any local name (`import x from './m.js'`)."
    ),
    a(
      "Why are ES module imports called 'live bindings'?",
      "basic",
      "An ESM import is a read-only view onto the exporting module's variable slot, not a copy. If the exporter updates `export let count`, all importers immediately see the new value, though importers cannot reassign it."
    ),
  ],
  intermediate: [
    a(
      "How does dynamic import() differ from static import?",
      "intermediate",
      "Static `import` must be at top level and is resolved before execution begins. Dynamic `import(specifier)` can appear inside conditionals or functions and returns a Promise resolving to the module namespace object—enabling lazy loading and code splitting.",
      code(
        `const mod = await import("data:text/javascript,export const ok = true;");
console.log(mod.ok);`,
        `true`
      )
    ),
    a(
      "How does ESM differ from CommonJS?",
      "intermediate",
      "ESM uses static `import`/`export` with async loading, live bindings, top-level await, and tree shaking. CommonJS uses synchronous `require()`/`module.exports` with copied values at require time."
    ),
  ],
  advanced: [
    a(
      "How does ESM handle circular dependencies without infinite loops?",
      "advanced",
      "ESM separates Linking from Evaluation. During Link, all export slots are allocated and wired before any code runs, and each module is marked evaluated once. However, reading an uninitialized `let`/`const` export during a cycle throws a TDZ ReferenceError, whereas hoisted `function` exports are already available."
    ),
  ],
  takeaways: [
    "Highlight live bindings vs CommonJS copies.",
    "Know the Parse -> Link -> Evaluate phases.",
    "Explain why static ESM enables tree shaking.",
  ],
  next: {
    id: "m25-overview",
    title: "Module 25: Asynchronous JavaScript",
    why: "Next, dive into the event loop, Promises, combinators, async/await and AbortController.",
  },
});
