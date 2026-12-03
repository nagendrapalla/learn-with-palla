# Complete JavaScript Programming: curriculum outline

<p align="center">
  <strong>Curriculum outline for the javascript course.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/type-outline-0ea5e9?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/course-javascript-7c3aed?style=flat-square" />
</p>

---

The author's outline (52 modules, 4 levels, pure JavaScript / ECMAScript). It is the source for the
course roadmap (`src/data/courses/javascript.json`) and for every module brief. Topics are grouped
into lessons of 3 to 5 topics when a module is written. TypeScript, React, Vue, Angular, CSS
frameworks, Webpack/Vite/Rollup, Node.js server-side APIs (http, net, fs on the server) and backend
frameworks are excluded and belong to separate courses. Browser Web APIs (DOM, Fetch, Web Workers,
localStorage, IndexedDB) and V8 engine behaviour are included.

> **Structural changes from the initial 57-module plan:**
> - "Scope and Execution Context" + "Hoisting and Temporal Dead Zone" → merged into **m15** (highly overlapping; TDZ is a direct consequence of block-scoped hoisting)
> - "JavaScript Engine Internals" + "Execution Context Internals" → merged into **m33** (execution context model is the central engine internal; splitting creates deep redundancy)
> - "Advanced Promise Patterns" + "Advanced Asynchronous Programming" → merged into **m39** (async/await is syntactic sugar for Promises; both cover the same concurrency primitives)
> - "Advanced Closures and Scope" → retitled **m36 "Advanced Scope, Closures and WeakRefs"** and given its own identity distinct from m17 and m15 (adds WeakRef, FinalizationRegistry, closure pitfalls in loops, and memoization)
> - "Metaprogramming" → split off as **m44** with Reflect, Proxy, Symbol, well-known symbols and custom iterables as a focused unit instead of being folded into another module
> - Net result: **52 modules** (from 57), four levels preserved, all user-specified topics retained

---

## 📶 Level 1: Beginner JavaScript
Objective: build strong JavaScript fundamentals and enable learners to write, run and debug standalone JavaScript programs in both the browser console and Node.js independently.

### Module 1: Introduction to JavaScript
What is JavaScript?; History and evolution of JavaScript; JavaScript in the browser vs on the server; How browsers parse and execute scripts; The JavaScript engine overview (V8, SpiderMonkey, JavaScriptCore); ECMAScript, TC39 and the annual release cadence; Installing Node.js and running scripts; Browser DevTools console; Script tags — inline, external and deferred; strict mode declaration and why it matters; Comments; Semicolons and ASI rules; Case sensitivity and naming conventions; Writing and running your first JavaScript program; Common beginner syntax errors

### Module 2: JavaScript Environment and Execution
How the JavaScript runtime works at a high level; The call stack concept; Single-threaded execution model; Synchronous vs asynchronous code (preview); The global object (window vs globalThis); Module scripts vs classic scripts; Node.js vs browser environment differences; Running JavaScript with Node.js (node REPL and script files); Browser DevTools: Console, Sources and Debugger panels; Linting basics with ESLint; Code formatting with Prettier; Editor setup (VS Code); File and project organisation for plain JavaScript

### Module 3: Variables and Data Types
Variable declarations: var, let and const; Naming rules and conventions; Primitive types: undefined, null, boolean, number, bigint, string, symbol; Reference types overview; typeof operator; The number type and IEEE 754 double-precision; NaN and Infinity; BigInt and when to use it; String literals, template literals and escape sequences; Boolean truthy and falsy rules; null vs undefined; Symbol basics; Primitive immutability; Objects as reference values (preview); Dynamic typing and type checking; Variable initialization and default values

### Module 4: Operators and Expressions
Arithmetic operators and integer division behaviour; Unary operators (+, -, ++, --); Assignment and compound assignment; String concatenation with +; Comparison operators (==, ===, !=, !==); Relational operators (<, >, <=, >=); Logical operators (&&, ||, !); Nullish coalescing (??); Optional chaining (?.) preview; Logical assignment (&&=, ||=, ??=); Comma operator; Bitwise operators (&, |, ^, ~, <<, >>); Ternary operator; Operator precedence and associativity; Expressions vs statements; Implicit coercion traps in comparisons

### Module 5: Type Conversion and Type Coercion
Explicit conversion: Number(), String(), Boolean(), parseInt(), parseFloat(); toString() and valueOf(); JSON.stringify() / JSON.parse() overview; Implicit coercion rules: abstract equality and abstract relational comparison algorithms; Addition coercion (+); Boolean coercion in conditions; String template coercion; Object-to-primitive conversion (ToPrimitive, [Symbol.toPrimitive]); The Abstract Equality Comparison Table; Coercion pitfalls and defensive patterns; type-of-driven safe conversion; Why === is preferred; When == is intentional

### Module 6: Conditional Statements
if, else if, else; Nested conditions; switch statement and fall-through; switch with strict equality; Ternary expressions in assignments; Short-circuit evaluation for conditionals (&&, ||); Nullish coalescing (??) for default values; Optional chaining (?.) for safe property access; Conditional patterns and readable code; Defensive coding and guard clauses; Early return pattern

### Module 7: Loops and Iteration
for loop; while loop; do-while loop; for-of loop (iterables preview); for-in loop and its pitfalls; break and continue; Labeled statements; Nested loops and performance; Array.forEach() overview; Iterating strings, arrays and objects; Loop control patterns; Avoiding infinite loops; Loop-based algorithms (search, reverse, sum)

### Module 8: Functions Fundamentals
Function declarations vs function expressions; Hoisting of declarations vs expressions; Arrow functions and concise body; Default parameter values; Rest parameters (...args); The arguments object; Returning values and implicit undefined; Function scope; Pure functions and side effects; Callback functions; Higher-order functions introduction; Immediately Invoked Function Expressions (IIFE); Named function expressions; Recursive functions; Stack overflow and base cases; First-class functions in JavaScript

### Module 9: Arrays
Creating arrays and array literals; Accessing and mutating elements; Array length property; Sparse arrays and holes; Mutating methods: push, pop, shift, unshift, splice, sort, reverse, fill, copyWithin; Non-mutating methods: slice, concat, join, indexOf, lastIndexOf, includes, flat, flatMap; Iteration methods: forEach, map, filter, reduce, reduceRight, find, findIndex, findLast, some, every, entries, keys, values; Array.from() and Array.of(); Spread syntax with arrays; Destructuring assignment; Multidimensional arrays; Sorting with comparators; Array algorithm patterns

### Module 10: Objects Fundamentals
Object literals and property shorthand; Computed property names; Property access: dot notation vs bracket notation; Adding, updating and deleting properties; Property enumeration: for-in, Object.keys(), Object.values(), Object.entries(); Nested objects; Object spread and Object.assign(); Object destructuring; Property descriptors overview (enumerable, writable, configurable); Shorthand methods; Getter and setter accessors; this inside methods (preview); JSON.stringify / JSON.parse; Serialization gotchas (functions, undefined, circular references); Comparing objects and reference semantics

### Module 11: Strings and Numbers
String indexing, length and character access (charAt, at()); String search: indexOf, lastIndexOf, includes, startsWith, endsWith, search, match, matchAll; String manipulation: slice, substring, split, trim, trimStart, trimEnd, padStart, padEnd, repeat, replace, replaceAll; Template literals and tagged templates; String.raw; String comparison and locale; Number representation limits (Number.MAX_SAFE_INTEGER); Number utility methods: toFixed, toPrecision, toString(radix), Number.isFinite, Number.isNaN, Number.isInteger, Number.isSafeInteger; Math object: floor, ceil, round, abs, pow, sqrt, log, random, min, max, trunc, sign, hypot; BigInt arithmetic and coercion rules; Numeric separators; Internationalization preview (Intl.NumberFormat)

### Module 12: JavaScript Error Handling
Error types: SyntaxError, TypeError, ReferenceError, RangeError, URIError, EvalError; The Error object: message, name, stack; try / catch / finally; Throwing errors with throw; Creating custom error classes extending Error; Re-throwing errors; Error propagation; Nested try-catch; finally guarantees; Handling asynchronous errors (preview); Error handling patterns and best practices; Defensive programming with error boundaries; Fail-fast vs fail-safe strategies

### Module 13: Beginner JavaScript Projects
Projects: Interactive tip calculator; Number guessing game with score tracking; Student grade book; Contact manager (array of objects); To-do list (create/read/update/delete in memory); Expense tracker with category summary; Text-based word-count analyzer; Rock-paper-scissors with statistics

Beginner completion criteria: declare variables with let and const; use all primitive types safely; write and call functions using declarations, expressions and arrow functions; apply loops, conditionals and array/object operations; convert between types explicitly; throw and catch errors with custom error classes; organise logic into small, focused functions; build standalone in-memory programs without libraries.

---

## 📶 Level 2: Intermediate JavaScript
Objective: develop professional JavaScript engineering skills by mastering scope, closures, the prototype system, asynchronous programming, the DOM and modern ES6+ features.

### Module 14: Advanced Functions
Closures and the closure lifecycle; Closure use-cases: counters, partial application, module pattern; Memoization with closures; Currying and function composition; Partial application with bind(); compose() and pipe() utilities; Function purity and side-effect isolation; Referential transparency; Variadic functions; Overloading by argument count; Chaining APIs; Functions returning functions; Closures vs classes for encapsulation; Callback hell and why it matters

### Module 15: Scope, Hoisting and the Temporal Dead Zone
Lexical scoping and scope chain lookup; Global scope, function scope and block scope; var hoisting and declaration-before-initialization; let and const hoisting and the Temporal Dead Zone; The TDZ error at runtime; Module scope; The scope of class bodies; The with statement and why it is forbidden; eval() and scope; Dynamic scope simulation; Named function expression scope; Variable shadowing; Block scope in loops (let vs var index capture); Practical TDZ gotchas and debugging

### Module 16: Closures
Closure definition and mechanics; Lexical environment references and lifetime; Creating private state with closures; Closure and garbage collection (reference retention); Module pattern with closures; Revealing module pattern; Closures in loops — the classic trap; Fix with let and with IIFE; Factory functions vs class-based encapsulation; Closure memory leaks; Partial application and currying with closures; Closures in async code and event listeners; Closure-based observable pattern

### Module 17: The this Keyword
this in global context (strict vs sloppy); this in object methods; this in constructors (new binding); Explicit binding: call(), apply(), bind(); Arrow functions and lexical this; this in callbacks and event handlers; this in class methods; this inside prototype methods; Method shorthand vs arrow method; Losing this context; Hard binding patterns; Dynamic vs static this; this in nested functions; Debugging this binding

### Module 18: Prototypes and Inheritance
JavaScript's prototype chain; [[Prototype]] vs .prototype property; Object.getPrototypeOf and Object.setPrototypeOf; Object.create(); Prototype chain lookup for properties and methods; Property shadowing; Prototypal inheritance patterns; Constructor functions and new; The prototype property on constructor functions; instanceof and Object.prototype.isPrototypeOf; hasOwnProperty vs in operator; Prototype pollution risks; Mixin patterns; The Object.prototype chain terminus; Delegation vs classical inheritance; Connecting constructor functions to prototypes

### Module 19: Object-Oriented JavaScript (ES6 Classes)
class declarations and class expressions; constructor(); Instance fields; Private class fields (#); Static methods and static fields; Getters and setters in classes; Extending classes with extends; super() in constructors and methods; Method overriding; Private methods; Abstract class simulation; instanceof with inheritance; Object.getOwnPropertyDescriptors; Property enumeration in class instances; Mixins with class expressions; Class expression patterns; When to use classes vs factory functions

### Module 20: Advanced Arrays and Objects
Array.from() with map function; Array groupBy (Object.groupBy, Map.groupBy); Flat and flatMap; at() and findLast(); Sorting stability; Typed arrays overview (Int8Array, Float64Array, ArrayBuffer); Structured clone and serialization; Shallow vs deep copy (structuredClone, JSON round-trip, spread); Object.freeze() and Object.seal(); Object.create(null) for safe maps; Property descriptors: defineProperty, getOwnPropertyDescriptor; Symbols as property keys; Object.getOwnPropertySymbols; Non-enumerable properties; Object.fromEntries; Computed destructuring and default values; Nested destructuring

### Module 21: Functional Programming
Immutability and pure functions; Array method pipelines; Functor pattern (map on arrays); Monadic chaining with flatMap; Currying; Point-free style; Function composition patterns; Transducer concept; Ramda-style data-last vs data-first APIs; Recursion as an alternative to loops; Tail call optimization (TCO) status in JS; Persistent data structure simulation; Lenses for immutable updates; Avoiding shared mutable state; Declarative vs imperative JavaScript

### Module 22: JavaScript Iterators
The iteration protocol: iterable and iterator interfaces; Symbol.iterator; Custom iterables; Making objects iterable; for-of with custom iterables; Spread and destructuring with iterables; Array.from() with iterables; Infinite iterables; Lazy sequences; Chaining iterables with Iterable helpers (Array.from / Generator); WeakRef and FinalizationRegistry (preview); Iterator helpers proposal (take, drop, map, filter, flatMap — ES2025); The Iterator base class

### Module 23: Generators
Generator function syntax (function*); yield and yield*; Generator lifecycle (value, done); Two-directional communication via next(value); Generator as iterator; Infinite generators; Lazy data pipelines with generators; Generator-based async (thunks and before async/await); Delegating generators with yield*; Return and throw in generators; Generators for state machines; Cooperative multitasking with generators; Combining generators with iterators; Practical generator patterns

### Module 24: ES6 Modules
ES module system design goals; import and export syntax; Named exports and imports; Default exports; Re-exporting; Dynamic import(); Circular dependency resolution (live bindings vs CommonJS copies); Module scope and strict mode; Top-level await; Import maps; Module loading phases (parse, link, evaluate); Tree shaking concept; Module caching; Interoperability with CommonJS (ESM/CJS interop); Module design patterns; Barrel files and namespace imports; Structuring a multi-module JavaScript project

### Module 25: Asynchronous JavaScript — Callbacks, Promises and async/await
The event loop model; Call stack, task queue and microtask queue; Callbacks and callback hell; Promise creation: new Promise(executor); Promise states (pending, fulfilled, rejected); then(), catch(), finally(); Promise chaining; Error propagation in chains; Promise.all(), Promise.race(), Promise.any(), Promise.allSettled(); async function declarations; await expressions; Error handling with try/catch in async; Sequential vs parallel async operations; Top-level await; The async iteration protocol; Common async patterns; Async stack traces; AbortController for cancellation

### Module 26: Event Loop and Concurrency
Deep dive into the HTML event loop specification; Rendering frames and requestAnimationFrame; Tasks (macrotasks) vs microtasks; MutationObserver microtasks; queueMicrotask(); MessageChannel for inter-task communication; setTimeout and setInterval resolution; The node.js event loop (libuv phases overview); Blocking the event loop; Long-task detection; PerformanceObserver and longtask entries; Cooperative yielding with scheduler.yield() (ES2025); The scheduler.postTask() API; Concurrency patterns: producer-consumer, debounce, throttle

### Module 27: DOM Fundamentals
The Document Object Model tree; Nodes, Elements and their types; Selecting elements: getElementById, querySelector, querySelectorAll, getElementsByTagName, getElementsByClassName; Traversing: parentElement, children, firstElementChild, lastElementChild, nextElementSibling, previousElementSibling; Creating and inserting nodes: createElement, createTextNode, appendChild, insertBefore, insertAdjacentHTML, prepend, append, after, before, replaceWith; Removing nodes; Modifying content: textContent, innerHTML; Attributes: getAttribute, setAttribute, removeAttribute, hasAttribute, dataset; CSS classes: classList (add, remove, toggle, contains, replace); Style manipulation; Element dimensions and position (getBoundingClientRect)

### Module 28: Browser Events
Event-driven programming model; addEventListener and removeEventListener; The Event object; Event types: click, input, change, submit, focus, blur, keydown, keyup, mouseover, mouseleave, scroll, resize, load, DOMContentLoaded; Event bubbling and capturing; stopPropagation and stopImmediatePropagation; Event delegation pattern; preventDefault(); Custom events (CustomEvent and dispatchEvent); Pointer events; Touch events; Passive event listeners; Once option; The abort signal option; Form validation events and the Constraint Validation API; Intersection Observer; Mutation Observer

### Module 29: Browser Storage and APIs
localStorage and sessionStorage; Cookies: document.cookie, attributes (SameSite, Secure, HttpOnly); IndexedDB overview; Cache API overview; Clipboard API; Fetch API: Request, Response, Headers; Fetch options: method, body, headers, mode, credentials, signal; Reading response: json(), text(), blob(), arrayBuffer(); fetch() error handling (network vs HTTP errors); Streams overview (ReadableStream); URL and URLSearchParams; FormData; Blob and File; FileReader; History API: pushState, replaceState, popstate; Location API; The Web Share API; Detecting online/offline state

### Module 30: Intermediate JavaScript Projects
Projects: DOM to-do app with persistence (localStorage); Weather dashboard (Fetch + DOM); Infinite scroll image gallery; Debounced live-search UI; Drag-and-drop task board; Custom Promise-based async queue; Modular event-emitter library; ES module utility library with unit tests

Intermediate completion criteria: explain scope chains, closures and the TDZ; use prototypes and ES6 classes correctly; apply call/apply/bind and understand all this bindings; write and consume Promises and async/await; build event-driven DOM UIs with delegation; persist data with localStorage; structure projects with ES modules; apply functional programming patterns; implement custom iterables and generators.

---

## 📶 Level 3: Advanced JavaScript
Objective: master JavaScript engine internals, memory management, the prototype system at depth, advanced concurrency, Web Workers, performance engineering, security, testing and software design patterns.

### Module 31: JavaScript Engine Internals and Execution Context
V8 architecture: parser, AST, Ignition interpreter, TurboFan JIT; Bytecode generation and inspection; The hidden class (shape/map) optimisation; Inline caches (ICs) and polymorphic dispatch; JIT compilation pipeline: optimistic compilation and deoptimisation; OSR (on-stack replacement); Execution contexts: global, function and eval; The execution context stack (call stack); Lexical environments and variable environments; Scope and environment record types; Realm concept; The [[Environment]] slot; Closures and environment record lifetime; Activation records vs closures in V8; SpiderMonkey and JavaScriptCore comparison notes; Turboshaft and Maglev (V8 2024+)

### Module 32: Memory Management
JavaScript heap structure; Object allocation and garbage collection eligibility; Mark-and-sweep algorithm; Generational GC (young/old space) in V8; Orinoco incremental and concurrent GC; Major vs minor GC pauses; Weak references: WeakRef and FinalizationRegistry; WeakMap and WeakSet for cache-safe maps; Memory leak patterns: detached DOM nodes, forgotten event listeners, closure-retained references, global accumulation; Detecting leaks with Chrome DevTools Memory tab (heap snapshots, allocation timelines); Object retention chains; SharedArrayBuffer and Atomics memory model; Memory limits in browsers; Large-data optimisation strategies

### Module 33: Advanced Closures, Scope and WeakRefs
Closure internals in V8 (context objects); Closure deoptimisation triggers; Closures in performance-critical loops; The eval() performance penalty; Dynamic scope via with (and why it's banned); Module-level closures vs function-level closures; Private state across multiple closures; Partial application library patterns; Closure-based dependency injection; WeakRef + FinalizationRegistry cleanup patterns; Safe caching with WeakMap + WeakRef; Memory-conscious observable implementations; Advanced memoization with WeakMap; Closure and async: capturing async state safely

### Module 34: Advanced Prototypes and Objects
Prototype chain performance and hidden class stability; Modifying prototypes at runtime (why it deoptimises); Object.create() patterns and prototype-less objects; Property descriptor flags: writable, enumerable, configurable, get/set; Non-configurable and non-writable traps; Object.freeze, Object.seal and Object.preventExtensions; Prototype chain walking algorithms; Mixins, composition and trait patterns; Property access mechanisms: [[Get]], [[Set]], [[HasProperty]]; Constructor property pitfall; Species pattern (Symbol.species); Array subclassing; TypedArray hierarchy; Brand checking with private fields (#field in obj)

### Module 35: Advanced Classes
Static blocks; Private class fields and private methods; Private static members; Class fields initializer order; Mixins using class expressions; Abstract base class enforcement; Brand checking with private fields; Ergonomic checks (#field in obj); Class decorators (stage 3); Auto-accessors; Class expression vs class declaration scoping; Class reopening and monkey-patching risks; Prototype manipulation after class definition; Comparison: class syntax vs factory-function patterns; Best practices for class hierarchies

### Module 36: Advanced Promise Patterns and Async Engineering
Promise internals: microtask queue scheduling; Unhandled rejection tracking; Custom thenable objects; Promise.withResolvers(); Async iteration: for-await-of, Symbol.asyncIterator; Async generators (async function*); The async dispose pattern (using await); Explicit Resource Management (Symbol.dispose, Symbol.asyncDispose); AsyncDisposableStack; Cancellation with AbortController and AbortSignal; Propagating AbortSignal through fetch chains; Timeout with AbortSignal.timeout(); Retry with exponential backoff; Semaphore and rate-limiting patterns; Coordinating parallel async workflows; Async error aggregation with AggregateError

### Module 37: Web Workers and Parallel Execution
Dedicated Worker and SharedWorker; Worker lifecycle; Posting messages: postMessage and onmessage; Structured clone algorithm (what can and cannot be transferred); Transferable objects: ArrayBuffer, MessagePort, OffscreenCanvas; SharedArrayBuffer and cross-origin isolation (COOP/COEP); Atomics: wait, notify, compareExchange, add; Lock-free data structure patterns; Service Workers: install, activate, fetch events; Cache-first and network-first strategies; Background Sync and Push API overview; Worker module support; Comlink library concept; When to use workers vs scheduling APIs; Benchmarking worker overhead

### Module 38: JavaScript Performance
Performance measurement: performance.now(), Performance API, User Timing marks and measures; PerformanceObserver; Rendering pipeline: style, layout, paint, composite; requestAnimationFrame for animations; Avoiding layout thrash (read-then-write pattern); will-change and GPU layers; JavaScript profiling in Chrome DevTools (flame chart, bottom-up, call tree); Identifying long tasks; Code splitting concept; Lazy loading; Tree shaking and dead-code elimination; String optimisation; Array method chain performance; Object shape stability; Avoiding deoptimisation triggers; Memory allocation rate and GC pressure

### Module 39: JavaScript Security
Common web security vulnerabilities: XSS, CSRF, Prototype pollution, Clickjacking; XSS vectors: innerHTML, eval(), setTimeout with string; Safe DOM APIs: textContent, createTextNode; Content Security Policy (CSP); Trusted Types API; Prototype pollution exploits and defences (Object.freeze, null-prototype objects); CORS and same-origin policy; Secure cookie attributes; Subresource Integrity (SRI); The eval() family (new Function, setTimeout string, setInterval string); Sanitisation libraries; Dependency supply-chain security; npm audit concepts; Secure use of localStorage vs cookies; Cryptography in the browser: SubtleCrypto API (hashing, signing, encryption)

### Module 40: Advanced Language Features
Destructuring: nested, default, alias, computed keys, rest in destructuring; Tagged template literals; Template literal types (compile-time vs runtime); Advanced regex: named captures, lookbehind, dotAll, Unicode mode (/u, /v), indices flag (/d); String.raw and tag functions; Nullish coalescing assignment; Logical OR assignment; Optional chaining in complex expressions; Comma operator; void operator; delete operator semantics; in operator with private fields; Pipeline operator (proposal status); Pattern matching proposal overview; JavaScript spec reading basics (ECMA-262); The abstract operations and specification types

### Module 41: Metaprogramming — Proxy, Reflect and Symbols
Well-known Symbols: Symbol.iterator, Symbol.asyncIterator, Symbol.toPrimitive, Symbol.hasInstance, Symbol.species, Symbol.toStringTag, Symbol.isConcatSpreadable; Custom well-known symbol overrides; Reflect API and why it mirrors [[internal]] methods; Reflect.apply, Reflect.construct, Reflect.defineProperty, Reflect.ownKeys; Proxy traps: get, set, has, deleteProperty, apply, construct, defineProperty, getPrototypeOf, setPrototypeOf, ownKeys, getOwnPropertyDescriptor; Revocable Proxies; Transparent Proxy pattern; Validation proxy; Auto-memoisation proxy; Observable proxy for reactive data; Proxy performance overhead; Limitations: private fields, built-in exotic objects

### Module 42: JavaScript Design Patterns and Architecture
Creational: Factory, Singleton, Builder, Object Pool; Structural: Adapter, Decorator, Facade, Flyweight, Proxy; Behavioural: Observer, Mediator, Command, Strategy, Iterator, State, Chain of Responsibility, Template Method; Module pattern and revealing module; MVC, MVP and MVVM concepts in vanilla JS; Component-based design without frameworks; Event-driven architecture; Pub/sub pattern; Reactive pattern basics; Layered architecture (UI, service, data); Domain-driven design basics; Dependency injection in plain JavaScript; Composition over inheritance in practice; Feature flags; Plugin architecture

### Module 43: Testing and Debugging
Test-driven development workflow; Unit testing JavaScript with Node's built-in test runner (node:test); assert module; Describing test suites and subtests; Test lifecycle hooks; Mocking and stubbing; Spying on function calls; Testing async code; Code coverage with --experimental-test-coverage; Browser testing concepts (Playwright, Puppeteer overview); E2E testing concepts; Snapshot testing; Integration testing patterns; Debugging in Chrome DevTools: Sources panel, breakpoints, watches, call stack, scope; Conditional and logpoints; async stack traces; Performance panel overview; Network panel overview; Debugging workers; Testing best practices and test pyramid

### Module 44: Advanced JavaScript Projects
Projects: Reactive state management library (Proxy-based); Custom Promise/A+ implementation; Virtual DOM diffing engine; Observable stream library (async generators); In-memory key-value store with TTL; Browser-based markdown renderer (no frameworks); Web Worker image processing pipeline; Plugin-extensible event system; Secure password manager UI (SubtleCrypto); Lazy-loaded module registry

Advanced completion criteria: explain V8 compilation pipeline, hidden classes and deoptimisation; reason about the GC heap, detect memory leaks and prevent them; understand all Proxy traps and use Reflect correctly; write, optimise and profile event-loop-friendly code; build concurrent applications with Web Workers, SharedArrayBuffer and Atomics; apply security hardening (CSP, Trusted Types, prototype freeze); use advanced regex features and all well-known Symbols; write tests with node:test and debug with DevTools.

---

## 📶 Level 4: JavaScript and ECMAScript Evolution
Objective: understand how JavaScript evolved, read the ECMAScript specification, navigate the TC39 process, and reason about cross-browser compatibility and migration strategies.

### Module 45: JavaScript Before ES6
The pre-ES6 JavaScript landscape; ES3 (1999) and ES5 (2009) as the foundation; var-only scoping and hoisting; Function constructors and prototype-based OOP; Object.create() polyfill history; The module problem: script-tag ordering, namespacing, IIFE modules, AMD (RequireJS), CommonJS (Node.js); Callback-based async and pyramid of doom; Deferred objects (jQuery); Promises/A+ community spec; Pre-ES6 class simulation patterns; Transpilation with Babel concept; Polyfilling; Feature detection; jQuery as an abstraction layer; Legacy IE considerations; How pre-ES6 code still runs today

### Module 46: ES6 / ECMAScript 2015
let and const; Arrow functions; Template literals; Destructuring (arrays and objects); Default parameters; Rest and spread; Classes; Modules (import/export); Promises; Symbols; Iterators and the iteration protocol; Generators; Map, Set, WeakMap, WeakSet; Proxy and Reflect; Computed property names; Property shorthand; Method shorthand; for-of loop; New built-in methods (Array.from, Object.assign, String.includes, etc.); Binary and octal literals; Tail call optimisation (spec); The significance of ES2015 as a turning point in JavaScript

### Module 47: ECMAScript 2016–2018
ES2016: Array.prototype.includes; Exponentiation operator (**); ES2017: async/await; Object.entries, Object.values; String.padStart, String.padEnd; SharedArrayBuffer and Atomics (initial, then removed and re-added); Object.getOwnPropertyDescriptors; Trailing commas in function parameters; ES2018: Asynchronous iteration (for-await-of); Async generators; Object rest/spread properties; Promise.finally(); Named capture groups in regex; Lookbehind assertions; dotAll flag (/s); Unicode property escapes in regex; The significance of async/await in ES2017

### Module 48: ECMAScript 2019–2020
ES2019: Array.flat and Array.flatMap; Object.fromEntries; String.trimStart and String.trimEnd; Optional catch binding; Symbol.description; Array.prototype.sort stability guaranteed; JSON superset; Function.prototype.toString revision; Well-formed JSON.stringify; ES2020: Nullish coalescing (??); Optional chaining (?.); BigInt; Promise.allSettled; globalThis; String.matchAll; Dynamic import(); for-in order guaranteed; Numeric separators preview

### Module 49: ECMAScript 2021–2022
ES2021: Logical assignment operators (&&=, ||=, ??=); Numeric separators; String.prototype.replaceAll; Promise.any; AggregateError; WeakRef; FinalizationRegistry; ES2022: at() method on Array, String and TypedArray; Object.hasOwn; Error cause (.cause); Array.prototype.findLast and findLastIndex; Top-level await; Class static blocks; Private class fields (#); Private methods; Ergonomic brand checks (#field in obj); RegExp match indices (/d flag); The significance of private class fields in ES2022

### Module 50: ECMAScript 2023–2024
ES2023: Array groupBy moved to Object.groupBy and Map.groupBy; Array.prototype.toSorted, toReversed, toSpliced, with; findLast and findLastIndex (finalised); Symbols as WeakMap keys; Change array by copy pattern; ES2024: Promise.withResolvers; Object.groupBy and Map.groupBy finalized; ArrayBuffer transfer; Well-formed Unicode strings (isWellFormed, toWellFormed); Atomics.waitAsync; RegExp /v flag (set notation and string properties); Temporal proposal status; Iterator helpers proposal status; Decorator proposal (stage 3)

### Module 51: ECMAScript 2025 and Later
ES2025: Iterator helpers (take, drop, map, filter, flatMap, reduce, some, every, find, Iterator.from); Explicit Resource Management (using, await using, Symbol.dispose); Duplicate named capture groups in regex; Import attributes (import with { type: "json" }); Deferred module imports; scheduler.yield(); JSON Modules; New Set methods (intersection, union, difference, symmetricDifference, isSubsetOf, isSupersetOf); Pattern matching proposal (stage 2); Type annotations proposal (stage 1); Signals proposal; Temporal (stage 3); Pipeline operator (stage 2); Record and Tuple (stage 2 — immutable primitives)

### Module 52: ECMAScript Specification, TC39 and Compatibility
Reading ECMA-262: abstract operations, internal slots, [[Notation]]; The TC39 process: Stage 0 to Stage 4; How to read a TC39 proposal; Following proposals on the TC39 GitHub; Specification compliance vs engine behaviour; Browser compatibility: Can I Use, MDN browser-compat-data; Polyfilling strategies: core-js, polyfill.io; Transpilation vs polyfilling; Babel configuration basics; Feature detection patterns; browserslist and targets; JavaScript compatibility and migration strategies; Dealing with engine-specific behaviour; Why spec reading matters for library authors; JavaScript governance and future directions

---

## Course completion projects
Interactive DOM calculator; Modular contact manager (ES modules); Async weather dashboard (Fetch); Custom Promise implementation; Reactive state library (Proxy); In-memory key-value store with TTL; Web Worker image pipeline; Secure password manager UI (SubtleCrypto).
