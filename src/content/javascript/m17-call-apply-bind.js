// JavaScript course, Module 17, Lesson 67: call(), apply() and bind().
import { lesson, p, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m17-call-apply-bind",
  n: 67,
  module: 17,
  title: "call(), apply() and bind()",
  subtitle: "Explicit binding, partial application with bind and hard-binding patterns",
  intro:
    "Every JavaScript function inherits `.call()`, `.apply()`, and `.bind()` from `Function.prototype`. `call` and `apply` invoke the function immediately with a chosen `this`, whereas `bind` returns a new hard-bound function for later.",
  objectives: [
    "Choose between `fn.call(thisArg, a, b)` and `fn.apply(thisArg, [a, b])` (or `fn.call(thisArg, ...args)`)",
    "Use `fn.bind(thisArg, ...presetArgs)` for hard `this` binding and partial application",
    "Explain why double-binding (`fn.bind(a).bind(b)`) keeps `a`",
  ],
  parts: [
    {
      id: "call-apply-bind",
      short: "call, apply, bind",
      title: "Comparing call, apply and bind",
      minutes: 3,
      blocks: [
        p("Think of **C**all = **C**omma-separated args (`fn.call(obj, 1, 2)`), **A**pply = **A**rray of args (`fn.apply(obj, [1, 2])`), and **B**ind = returns a **B**ound function for later. With ES6 spread (`...args`), `fn.call(obj, ...args)` often replaces `apply`."),
        code('function intro(greeting, punct) {\n  return `${greeting}, ${this.name}${punct}`;\n}\nconst asha = { name: "Asha" };\nconsole.log(intro.call(asha, "Hi", "!"));\nconsole.log(intro.apply(asha, ["Hello", "."]));\nconst hiAsha = intro.bind(asha, "Hey");\nconsole.log(hiAsha("?"));', "Hi, Asha!\nHello, Asha.\nHey, Asha?", { filename: "call-apply-bind.mjs" }),
        note("First bind wins", "Once `fn.bind(a)` creates a hard-bound function, calling `.bind(b)` or `.call(b)` on it still keeps `this` as `a` (only `new` can override `bind`)."),
      ],
    },
  ],
  mistakes: [
    { title: "Expecting `fn.bind(obj)` to call `fn` immediately", text: "`bind` returns a *new function*; you must invoke it (or pass it as a callback)." },
  ],
  exercises: [
    ex(
      "predict-double-bind", "predict", "Double bind() keeps the first target",
      "Decide what `fn.bind({ x: 1 }).bind({ x: 2 })()` prints.",
      'function getX() { return this.x; }\nconst bound = getX.bind({ x: 1 }).bind({ x: 2 });\nconsole.log(bound());',
      "1",
      ["The first `.bind({ x: 1 })` permanently locks `this` for `bound`."],
      'function getX() { return this.x; }\nconst bound = getX.bind({ x: 1 }).bind({ x: 2 });\nconsole.log(bound());',
      "Subsequent `.bind` or `.call` calls cannot override an already-bound function.",
    ),
    ex(
      "predict-partial-bind", "predict", "Partial application with bind(null, ...)",
      "What does `double(7)` print?",
      'const mul = (a, b) => a * b;\nconst double = mul.bind(null, 2);\nconsole.log(double(7));',
      "14",
      ["`mul.bind(null, 2)` pre-fills `a = 2` and leaves `b` for later."],
      'const mul = (a, b) => a * b;\nconst double = mul.bind(null, 2);\nconsole.log(double(7));',
      "`bind` supports partial application by pre-filling leading arguments.",
    ),
    ex(
      "fix-bind-invoke", "fix", "Invoke the bound function",
      "`greet.bind(user)` returns a function, not a string! Call it with `(\"Hi\")` so it prints `\"Hi Asha\"`.",
      'function greet(word) { return `${word} ${this.name}`; }\nconst user = { name: "Asha" };\nconsole.log(greet.bind(user));',
      "Hi Asha",
      ["Either use `greet.call(user, \"Hi\")` or `greet.bind(user)(\"Hi\")`."],
      'function greet(word) { return `${word} ${this.name}`; }\nconst user = { name: "Asha" };\nconsole.log(greet.bind(user)("Hi"));',
      "`bind` returns a new function; `call` invokes immediately.",
    ),
    ex(
      "complete-apply", "complete", "Borrow Math.max with apply",
      "Replace `___` so `Math.max.apply(null, nums)` prints `9`.",
      'const nums = [3, 9, 2];\nconsole.log(Math.max.___(null, nums));',
      "9",
      ["Use `apply`."],
      'const nums = [3, 9, 2];\nconsole.log(Math.max.apply(null, nums));',
      "Before ES6 spread `Math.max(...nums)`, `Math.max.apply(null, nums)` was the standard idiom.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-borrow-slice", "build", "Borrow Array.prototype.slice on array-like",
      "Write `toArray(arrayLike)` using `Array.prototype.slice.call(arrayLike)`.",
      'function toArray(arrayLike) {\n  return [];\n}\n\nconsole.log(Array.isArray(toArray({ 0: "a", 1: "b", length: 2 })), toArray({ 0: "a", 1: "b", length: 2 }).join(","));',
      "true a,b",
      ["Return `Array.prototype.slice.call(arrayLike)`."],
      'function toArray(arrayLike) {\n  return Array.prototype.slice.call(arrayLike);\n}\n\nconsole.log(Array.isArray(toArray({ 0: "a", 1: "b", length: 2 })), toArray({ 0: "a", 1: "b", length: 2 }).join(","));',
      "Method borrowing with `.call` works on any `{ length }` array-like object.",
      {
        starter: 'export function toArray(arrayLike) {\n  return [];\n}',
        packCode: 'export function toArray(arrayLike) {\n  return Array.prototype.slice.call(arrayLike);\n}',
        tests: 'assert.deepEqual(ex.toArray({ 0: "a", 1: "b", length: 2 }), ["a", "b"]);',
      },
    ),
    ex(
      "challenge-my-bind", "challenge", "Implement simpleBind(fn, thisArg, ...preset)",
      "Write `simpleBind(fn, thisArg, ...preset)` returning `(...rest) => fn.apply(thisArg, [...preset, ...rest])`.",
      'function simpleBind(fn, thisArg, ...preset) {\n  return fn;\n}\n\nfunction add(a, b) { return this.base + a + b; }\nconst bound = simpleBind(add, { base: 100 }, 5);\nconsole.log(bound(7));',
      "112",
      ["Return `(...rest) => fn.apply(thisArg, [...preset, ...rest])`."],
      'function simpleBind(fn, thisArg, ...preset) {\n  return (...rest) => fn.apply(thisArg, [...preset, ...rest]);\n}\n\nfunction add(a, b) { return this.base + a + b; }\nconst bound = simpleBind(add, { base: 100 }, 5);\nconsole.log(bound(7));',
      "Combining `apply` with rest/spread implements `Function.prototype.bind` in one line.",
      {
        starter: 'export function simpleBind(fn, thisArg, ...preset) {\n  return fn;\n}',
        packCode: 'export function simpleBind(fn, thisArg, ...preset) {\n  return (...rest) => fn.apply(thisArg, [...preset, ...rest]);\n}',
        tests: 'function add(a, b) { return this.base + a + b; }\nconst bound = ex.simpleBind(add, { base: 100 }, 5);\nassert.equal(bound(7), 112);',
      },
    ),
  ],
  takeaways: [
    "`call` takes comma-separated args; `apply` takes an args array; `bind` returns a permanently bound function.",
    "First `.bind(target)` wins against subsequent `.bind`/`.call`/`.apply`.",
  ],
  next: { id: "m17-arrow-and-class", connection: "Next, see how arrow functions capture lexical this and how class methods handle this." },
  references: [
    { title: "MDN: Function.prototype.bind()", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind", note: "Hard binding and partial application." },
  ],
});
