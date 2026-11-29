import { overview } from "./_kit.js";

export default overview({
  id: "m46-overview",
  module: 46,
  title: "Module 46: ES6 / ECMAScript 2015",
  subtitle: "The ES2015 turning point: all major features that redefined how JavaScript is written.",
  intro:
    "ES2015 — the largest single update in JavaScript's history — added `let`/`const`, arrow functions, classes, template literals, destructuring, Promises, Symbols, generators, Maps, Sets, Proxies, and native modules in one release. Every modern JavaScript style traces back to 2015.",
  fits:
    "Follows Module 45's pre-ES6 survey to explain precisely what each ES2015 feature replaced and why it was designed that way.",
  objectives: [
    "Use all core ES2015 syntax: `let`/`const`, arrow functions, template literals, destructuring, rest/spread, and default params",
    "Write ES2015 classes with `extends`, `super`, and static members, and ES2015 `import`/`export` modules",
    "Apply Promises, Symbols, iterators, generators, Map, Set, WeakMap, WeakSet, Proxy, and Reflect",
  ],
  ids: [
    "m46-syntax-features",
    "m46-destructuring-spread",
    "m46-classes-modules",
    "m46-promises-symbols",
    "m46-collections-proxy",
    "m46-review",
    "m46-interview",
  ],
  notes: {
    "m46-syntax-features": "Block scope, arrow conciseness, template strings and the ES2015 mindset shift.",
    "m46-destructuring-spread": "Array and object destructuring, parameter defaults, ...rest and ...spread.",
    "m46-classes-modules": "class syntax, extends, super, import/export and module design goals.",
    "m46-promises-symbols": "ES2015 Promise, Symbol, iteration protocol and generator functions.",
    "m46-collections-proxy": "New collection types and the first metaprogramming APIs.",
    "m46-review": "ES6Rewrite mini project, real-world case and 15-question quiz.",
    "m46-interview": "Q&A on ES2015 significance and all major features.",
  },
  aside: [
    "ES2015 is fully supported everywhere",
    "Every modern runtime — Node.js 12+, Chrome 51+, Firefox 54+, Safari 10+ — supports 100% of ES2015. You can use all of it without a transpiler in any current environment.",
  ],
  takeaways: [
    "`let`/`const` replaced `var`; arrow functions replaced `function` for inline callbacks.",
    "Classes are syntax sugar over prototypes — the prototype chain still runs the show.",
    "ES2015 modules are static, async-capable, and tree-shakeable — fundamentally different from CommonJS.",
  ],
  next: {
    id: "m46-syntax-features",
    title: "let, const, arrow functions and template literals",
    why: "Start with the syntax changes you use in every line of modern JavaScript.",
  },
});
