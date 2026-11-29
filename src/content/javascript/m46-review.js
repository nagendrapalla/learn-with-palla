import { review, q, qs } from "./_kit.js";

export default review({
  id: "m46-review",
  module: 46,
  title: "Module 46 review: ES6 rewrite challenge",
  intro:
    "ES2015 reshaped every layer of JavaScript — from `let`/`const` and arrow functions to classes, native modules, Promises, generators, `Map`/`Set`, and `Proxy`.",
  objectives: [
    "Choose the right ES2015 feature to replace verbose ES5 idioms",
    "Distinguish ES modules from CommonJS and classes from raw prototypes",
    "Apply Promises, Symbols, generators, collections, and Proxies accurately",
  ],
  ids: [
    "m46-syntax-features",
    "m46-destructuring-spread",
    "m46-classes-modules",
    "m46-promises-symbols",
    "m46-collections-proxy",
  ],
  notes: {
    "m46-syntax-features": "let/const, arrow functions, template literals and tagged templates.",
    "m46-destructuring-spread": "Array/object destructuring, defaults, ...rest and ...spread.",
    "m46-classes-modules": "class, extends, super, static import/export and dynamic import().",
    "m46-promises-symbols": "Promises, Symbols, Symbol.iterator and function* generators.",
    "m46-collections-proxy": "Map, Set, WeakMap, WeakSet, Proxy and Reflect.",
  },
  project: {
    short: "ES6Rewrite",
    block: {
      title: "ES6Rewrite",
      description:
        "Modernise an ES5 registry helper into an ES2015 `Registry` class backed by a `Map`, using destructured options with defaults, `Symbol.iterator` for iteration, and a `Set` of unique tags.",
      solution: {
        code: `class Registry {
  #items = new Map();

  add({ id, tags = [], value } = {}) {
    this.#items.set(id, { id, tags: new Set(tags), value });
  }

  get(id) {
    return this.#items.get(id);
  }

  *[Symbol.iterator]() {
    for (const entry of this.#items.values()) {
      yield entry;
    }
  }
}

const reg = new Registry();
reg.add({ id: 'u1', tags: ['js', 'es6', 'js'], value: 'Ada' });
reg.add({ id: 'u2', value: 'Grace' });

for (const { id, tags, value } of reg) {
  console.log(\`\${id}: \${value} [\${[...tags].join(',')}]\`);
}`,
        output: `u1: Ada [js,es6]\nu2: Grace []`,
      },
    },
  },
  real: {
    lead: "ES2015 is the baseline dialect of modern web and Node.js engineering.",
    helps: [
      "Static `import`/`export` enables bundlers to tree-shake unused library code",
      "Arrow functions and destructuring cut callback and config-handling boilerplate in half",
      "`Map`, `Set`, and `WeakMap` prevent prototype-key bugs and memory leaks",
    ],
    title: "Tree-shaking an internal UI library",
    text:
      "A frontend team converted their internal component utilities from CommonJS (`module.exports = { ... }`) to ES2015 named exports (`export function formatDate...`). Because ES module imports are statically analysable, their bundler dropped 60% of unused helpers from the client bundle automatically.",
    takeaway:
      "ES2015 features aren't just prettier syntax — static modules and native collections enable real performance and correctness wins.",
    tryIt: [
      "Replace `var` with `const`/`let` in one legacy module",
      "Convert a plain-object lookup table to a `Map`",
      "Replace `arguments` array-slicing with `...rest` parameters",
    ],
  },
  quiz: [
    q("basic", "What is the scope of `let` and `const`?", ["Block `{}` scope", "Function scope", "Global scope only", "Module-only scope"], 0, "Both `let` and `const` are scoped to the nearest enclosing `{}` block."),
    q("basic", "How do arrow functions determine `this`?", ["Lexically from the surrounding scope", "From the call site", "Always `undefined`", "Always the global object"], 0, "Arrow functions do not bind their own `this`; they inherit `this` from the enclosing lexical scope."),
    q("basic", "When does a default parameter value take effect?", ["When the argument is `undefined` or omitted", "When the argument is `null` or `undefined`", "When the argument is falsy", "Only when zero arguments are passed"], 0, "Default parameters only trigger for `undefined` — passing `null`, `0`, or `''` uses that value."),
    q("basic", "Which keyword calls the parent class constructor inside a subclass?", ["`super()`", "`parent()`", "`base()`", "`extends()`"], 0, "`super()` invokes the parent constructor and must be called before using `this` in a subclass."),
    q("basic", "Which method removes duplicates cleanly using ES2015?", ["`[...new Set(arr)]`", "`Array.unique(arr)`", "`new Map(arr)`", "`Object.unique(arr)`"], 0, "A `Set` stores only unique values; spreading it back into an array deduplicates items."),
    q("intermediate", "Why can't you use `Object.keys()` to list Symbol properties?", ["`Object.keys()` only returns enumerable string keys", "Symbols are deleted after assignment", "Symbols are stored in a separate WeakMap", "Only `for...in` sees Symbols"], 0, "Symbol-keyed properties are excluded from `Object.keys()` and `for...in` by design; use `Object.getOwnPropertySymbols()`."),
    q("intermediate", "What does `Reflect.set(target, prop, value, receiver)` return?", ["A boolean indicating whether the assignment succeeded", "The assigned `value`", "The `target` object", "`undefined`"], 0, "`Reflect.set` returns a boolean matching the strict-mode expectation of a `Proxy` `set` trap."),
    q("intermediate", "What happens when you call a generator function `gen()`?", ["It returns a paused generator iterator without running the body yet", "It runs immediately to the first `return`", "It returns a Promise", "It executes all `yield`s into an array"], 0, "Calling `function*` returns an iterator; the body executes only as `.next()` is called."),
    q("intermediate", "Why do ES modules enable tree-shaking better than CommonJS?", ["ES module `import`/`export` structure is static at parse time", "ES modules compress better with gzip", "CommonJS files cannot be minified", "ES modules run in a separate thread"], 0, "Static `import`/`export` declarations let bundlers trace unused exports without executing code."),
    q("intermediate", "Why does `WeakMap` have no `.size` or `.keys()`?", ["Keys are held weakly and can be garbage-collected at any time", "WeakMap is deprecated", "WeakMap only stores strings", "To make WeakMap faster than Map"], 0, "Exposing `.size` or `.keys()` would expose non-deterministic garbage collection timing."),
    qs(
      "You write `const { port = 3000 } = config;` and `config` is `null`.",
      "What happens at runtime?",
      ["Throws a `TypeError` because `null` cannot be destructured", "`port` becomes `3000`", "`port` becomes `null`", "`port` becomes `undefined`"],
      0,
      "Defaults on properties only apply when the property is `undefined`, not when the whole object is `null`."
    ),
    qs(
      "A team replaces `var` with `const` on `const cfg = { debug: false };` and then runs `cfg.debug = true;`.",
      "What happens?",
      ["`cfg.debug` becomes `true` — `const` locks the binding, not object properties", "Throws a `TypeError`", "Fails silently in sloppy mode", "Creates a new `cfg` object"],
      0,
      "`const` prevents reassigning `cfg = ...`, not mutating properties inside the referenced object."
    ),
    q("advanced", "What is a live binding in ES modules?", ["An imported variable reflects subsequent updates made by the exporting module", "A variable synced across browser tabs", "A WebSocket-backed export", "A mutable copy created at import time"], 0, "ES module imports are read-only views onto the exporting module's binding, unlike CommonJS value copies."),
    q("advanced", "What does `receiver` represent in `Proxy` `get(target, prop, receiver)`?", ["The object on which the property lookup was originally performed (often the proxy itself)", "The parent prototype", "Always `target`", "The calling function"], 0, "Passing `receiver` to `Reflect.get` ensures getters on `target` see the proxy as `this`."),
    q("advanced", "Which ES2015 feature lets `for...of` iterate any custom object?", ["Implementing `[Symbol.iterator]()` returning `{ next() }`", "Adding a `.length` property", "Extending `Array`", "Calling `Object.entries()`"], 0, "Any object with `[Symbol.iterator]()` conforming to the iterator protocol is iterable by `for...of` and `...` spread."),
  ],
  takeaways: [
    "ES2015 unified syntax (`let`/`const`, arrows, classes, modules) and standard collections (`Map`, `Set`, `WeakMap`).",
    "Promises, Symbols, and generators laid the groundwork for modern async and iteration patterns.",
    "Static ES modules and `Proxy`/`Reflect` enabled modern tooling and reactive libraries.",
  ],
  next: {
    id: "m46-interview",
    title: "Module 46 interview questions",
    why: "Practise answering classic ES2015 interview questions concisely.",
  },
});
