import { review, q, qs, code } from "./_kit.js";

export default review({
  id: "m21-review",
  module: 21,
  title: "Module 21 review: functional data transformer",
  intro:
    "In Module 21 you moved from mutating loops to composable pure functions: immutable updates, pipe and compose, currying and data-last helpers, and recursion.",
  objectives: [
    "Keep core transformations pure and immutable",
    "Compose unary steps cleanly with pipe and data-last curried helpers",
    "Know when recursion is appropriate and how to avoid stack overflows",
  ],
  ids: [
    "m21-purity-immutability",
    "m21-pipelines",
    "m21-currying-and-pointfree",
    "m21-recursion",
  ],
  notes: {
    "m21-purity-immutability": "Deterministic outputs, no side effects, structural sharing.",
    "m21-pipelines": "pipe left-to-right, compose right-to-left, Box functor.",
    "m21-currying-and-pointfree": "Data-last APIs, partial application, avoiding map(parseInt) traps.",
    "m21-recursion": "Base cases, V8 lacking TCO, trampolines for deep linear recursion.",
  },
  project: {
    short:
      "Build a pure DataTransformer pipeline that filters active records, normalizes totals, and summarizes revenue by category without mutating the input array.",
    block: {
      title: "DataTransformer",
      description:
        "Compose filter, map, and reduce helpers with pipe() to summarize active inventory items by category.",
      ...code(
        `const pipe = (...fns) => (x) => fns.reduce((v, f) => f(v), x);
const filter = (pred) => (arr) => arr.filter(pred);
const map = (fn) => (arr) => arr.map(fn);

const groupSumBy = (key, valueKey) => (arr) =>
  arr.reduce((acc, item) => {
    const k = item[key];
    return { ...acc, [k]: (acc[k] ?? 0) + item[valueKey] };
  }, {});

const summarizeActive = pipe(
  filter((item) => item.active),
  map((item) => ({ ...item, total: item.price * item.qty })),
  groupSumBy("category", "total")
);

const inventory = [
  { category: "books", price: 12, qty: 2, active: true },
  { category: "books", price: 20, qty: 1, active: false },
  { category: "music", price: 15, qty: 3, active: true },
];

console.log(summarizeActive(inventory));`,
        `{ books: 24, music: 45 }`
      ),
    },
  },
  real: {
    lead: "Pure reducers and selector pipelines power predictable UI state and analytics.",
    helps: [
      "Time-travel debugging and unit tests without mocks",
      "Memoising derived views safely via referential transparency",
      "Zero accidental cross-component mutation bugs",
    ],
    title: "Immutable state selectors",
    text: "State containers (such as Redux-style reducers) take (state, action) and return a new state object with structural sharing, then feed that state through composed pure selectors.",
    takeaway: "Keep business rules pure; push network calls and DOM updates to the outer shell.",
    tryIt: [
      "Write three small pure functions over an array of numbers and compose them with pipe().",
      "Verify that the original input array is unchanged after running the pipeline.",
    ],
  },
  quiz: [
    q(
      "recall",
      "Which property allows replacing a pure function call with its return value?",
      ["Hoisting", "Referential transparency", "Dynamic dispatch", "Prototype delegation"],
      1,
      "Referential transparency means an expression can be replaced with its evaluated value without changing program behavior."
    ),
    q(
      "understand",
      "What does pipe(f, g, h)(x) evaluate to?",
      ["f(g(h(x)))", "h(g(f(x)))", "f(x) + g(x) + h(x)", "h(f(g(x)))"],
      1,
      "pipe runs functions left-to-right: f(x), then g(...), then h(...)."
    ),
    q(
      "understand",
      "What does compose(f, g)(x) evaluate to?",
      ["g(f(x))", "f(g(x))", "f(x, g(x))", "g(x, f(x))"],
      1,
      "compose runs functions right-to-left: g(x) first, then f(...)."
    ),
    q(
      "recall",
      "Which array method mutates the original array in place?",
      ["map", "toSorted", "sort", "filter"],
      2,
      "sort() mutates the receiver; toSorted() returns a new sorted array."
    ),
    q(
      "analyse",
      "Why does ['10', '10', '10'].map(parseInt) produce [10, NaN, 2]?",
      [
        "parseInt only accepts numbers",
        "map passes (element, index, array), so index becomes the radix",
        "parseInt mutates the array",
        "map reverses elements",
      ],
      1,
      "parseInt(val, radix) receives radix 0, 1, 2 for indices 0, 1, 2."
    ),
    q(
      "understand",
      "Why are curried helpers typically written data-last?",
      [
        "JavaScript requires data last",
        "So configuration can be bound first and the helper plugged into pipe()",
        "To avoid closures",
        "To trigger TCO",
      ],
      1,
      "Data-last lets you write filter(pred) and pass it as a unary step in pipe()."
    ),
    q(
      "recall",
      "What is structural sharing?",
      [
        "Sharing prototype methods across classes",
        "Reusing unchanged nested references when creating an updated copy",
        "Mutating global objects across modules",
        "Using SharedArrayBuffer",
      ],
      1,
      "Unchanged sub-objects keep their existing references while only modified paths get new objects."
    ),
    q(
      "recall",
      "Does V8 (Node.js / Chrome) implement ES6 Proper Tail Calls (TCO)?",
      ["Yes, always", "Yes, in strict mode", "No, V8 does not implement PTC", "Only for arrow functions"],
      2,
      "Only JavaScriptCore (Safari) shipped ES6 PTC; V8 and SpiderMonkey do not."
    ),
    q(
      "understand",
      "What does a trampoline do?",
      [
        "Caches function outputs",
        "Runs returned thunks in a loop to keep call stack depth O(1)",
        "Converts sync functions to Promises",
        "Freezes nested objects",
      ],
      1,
      "A trampoline loops while the returned value is a function, avoiding stack growth."
    ),
    q(
      "recall",
      "What makes an object a functor in JS?",
      [
        "It has a constructor",
        "It implements .map(fn) returning a new container of the same type",
        "It extends Array",
        "It uses Symbol.iterator",
      ],
      1,
      "A functor wraps a value and exposes .map(fn) to transform it into a new wrapped value."
    ),
    q(
      "understand",
      "What is the difference between currying and partial application?",
      [
        "They are identical",
        "Currying turns f(a,b,c) into unary f(a)(b)(c); partial application fixes some arguments now",
        "Partial application only works on arrow functions",
        "Currying mutates the function",
      ],
      1,
      "Currying decomposes arity into single-argument steps; partial application pre-fills a subset of arguments."
    ),
    q(
      "analyse",
      "Why can fn.length be unreliable inside a generic curry(fn)?",
      [
        "fn.length is always 0",
        "Parameters with defaults or ...rest are excluded from fn.length",
        "Arrow functions lack .length",
        "Strict mode hides .length",
      ],
      1,
      "Function.length counts only parameters before the first default or rest parameter."
    ),
    q(
      "recall",
      "Which ES2023 method returns a new array with one index replaced without mutating?",
      ["arr.splice(i, 1, v)", "arr.with(i, v)", "arr.replace(i, v)", "arr.set(i, v)"],
      1,
      "Array.prototype.with(index, value) returns a new copy with that element replaced."
    ),
    qs(
      "You are reviewing a function `formatUser(u)` in a functional codebase.",
      "Which change inside `formatUser(u)` introduces a side effect and breaks purity?",
      [
        "Returning `{ ...u, name: u.name.trim() }`",
        "Computing `u.first + ' ' + u.last`",
        "Writing `u.lastSeen = Date.now()` before returning",
        "Using `u.tags.map((t) => t.toLowerCase())`",
      ],
      2,
      "Mutating u.lastSeen and reading Date.now() both break purity."
    ),
    q(
      "apply",
      "When should you avoid point-free style?",
      [
        "Whenever you use map()",
        "When hiding parameter names hurts readability or passes unwanted extra args like index",
        "In ES modules",
        "With pure functions",
      ],
      1,
      "Clarity beats cleverness; avoid point-free when it obscures intent or leaks extra callback arguments."
    ),
  ],
  takeaways: [
    "Purity + immutability make data flow predictable and easy to test.",
    "pipe and data-last curried functions compose cleanly.",
    "Know V8's stack limits and use loops or trampolines for deep linear recursion.",
  ],
  next: {
    id: "m21-interview",
    title: "Module 21 interview questions",
    why: "Practise concise interview answers on FP concepts in JavaScript.",
  },
});
