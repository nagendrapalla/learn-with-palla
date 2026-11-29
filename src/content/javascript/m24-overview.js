import { overview } from "./_kit.js";

export default overview({
  id: "m24-overview",
  module: 24,
  title: "Module 24: ES6 Modules",
  subtitle: "Static import/export, dynamic import(), live bindings, circular dependencies and import maps.",
  intro:
    "ECMAScript Modules (ESM) are JavaScript's official, standardized file-level module system—supported natively in both browsers and Node.js. Modules give every file its own scope, strict mode by default, explicit dependencies, and static structure for tree shaking.",
  fits:
    "Bridges core language features (Modules 14–23) with asynchronous loading and browser/Node project architecture (Modules 25–30).",
  objectives: [
    "Use named exports, default exports, aliases, namespace imports and barrel re-exports",
    "Load modules lazily with dynamic import() and top-level await",
    "Explain ESM's parse/link/evaluate phases, live bindings and circular dependency behavior",
    "Configure browser import maps and understand ESM vs CommonJS differences",
  ],
  ids: [
    "m24-syntax",
    "m24-dynamic-and-phases",
    "m24-import-maps-and-patterns",
    "m24-review",
    "m24-interview",
  ],
  notes: {
    "m24-syntax": "Named vs default exports, aliases, namespace imports and re-export barrels.",
    "m24-dynamic-and-phases": "Dynamic import(), top-level await, parse/link/evaluate phases and live bindings.",
    "m24-import-maps-and-patterns": "Browser import maps, module singleton caching, ESM/CJS interop and tree shaking.",
    "m24-review": "UtilLibrary mini project, real-world architecture case and 15-question quiz.",
    "m24-interview": "Interview Q&A on ESM live bindings, circular deps, dynamic import and tree shaking.",
  },
  aside: [
    "Always strict, always scoped",
    "Top-level variables inside an ES module are private to that module unless explicitly exported—never leaked onto globalThis.",
  ],
  takeaways: [
    "ESM imports are live read-only bindings, not value copies.",
    "Static import/export enables build tools to tree-shake unused exports.",
    "Dynamic import(specifier) returns a Promise and enables code splitting.",
  ],
  next: {
    id: "m24-syntax",
    title: "Named exports, default exports and re-exports",
    why: "Start with the core ESM syntax and how to organize exports cleanly.",
  },
});
