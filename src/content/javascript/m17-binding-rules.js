// JavaScript course, Module 17, Lesson 66: The four this binding rules.
import { lesson, p, ol, t, warn, pack, code, ex } from "./_kit.js";

export default lesson({
  id: "m17-binding-rules",
  n: 66,
  module: 17,
  packTitle: "Module 17: The this Keyword",
  title: "The four this binding rules",
  subtitle: "Default, implicit, new and explicit binding — and which wins",
  intro:
    "Unlike lexically scoped variables, `this` inside a regular `function` depends on **how the function is called**. Four simple rules—checked in a strict precedence order—predict `this` every time.",
  objectives: [
    "Identify default binding (`undefined` in strict mode, `globalThis` in sloppy mode)",
    "Identify implicit binding (`obj.method()` sets `this` to `obj`) and detached-method loss",
    "Rank precedence: `new` > explicit (`call`/`apply`/`bind`) > implicit (`obj.fn()`) > default (`fn()`)",
  ],
  introExtra: [
    pack("m17", "Module 17 practice pack", "Starter functions and Node tests for Module 17."),
  ],
  parts: [
    {
      id: "four-rules",
      short: "The four rules",
      title: "Four call-site rules in precedence order",
      minutes: 3,
      blocks: [
        ol(
          t("1. `new` binding", "`new Fn()` creates a fresh object and binds `this` to it."),
          t("2. Explicit binding", "`fn.call(obj, ...)`, `fn.apply(obj, [...])`, or `fn.bind(obj)` forces `this` to `obj`."),
          t("3. Implicit binding", "`obj.method()` binds `this` to the object immediately before the dot (`obj`)."),
          t("4. Default binding", "Plain `fn()` binds `this` to `undefined` in strict mode (and ES modules), or `globalThis` in sloppy mode."),
        ),
        code('const user = {\n  name: "Asha",\n  greet() { return `Hi, ${this?.name}`; },\n};\nconst detached = user.greet;\nconsole.log(user.greet(), "|", detached());', "Hi, Asha | Hi, undefined", { filename: "four-rules.mjs" }),
        warn("Implicit loss on assignment", "`const fn = obj.method; fn();` drops `obj` from the call site, falling back to default binding (`undefined`)!"),
      ],
    },
  ],
  mistakes: [
    { title: "Thinking `this` in `user.greet` is permanently tied to `user`", text: "Detaching `const g = user.greet; g();` loses `this` unless you bind it or wrap it in an arrow function." },
  ],
  exercises: [
    ex(
      "predict-implicit-chain", "predict", "Immediate object before the dot wins",
      "Decide what `outer.inner.who()` prints.",
      'function who() { return this.label; }\nconst outer = { label: "OUT", inner: { label: "IN", who } };\nconsole.log(outer.inner.who());',
      "IN",
      ["Implicit binding uses only the immediate receiver (`outer.inner`), not `outer`."],
      'function who() { return this.label; }\nconst outer = { label: "OUT", inner: { label: "IN", who } };\nconsole.log(outer.inner.who());',
      "`outer.inner` is immediately to the left of `.who()`, so `this` is `outer.inner`.",
    ),
    ex(
      "predict-new-vs-bind", "predict", "new beats bind()",
      "What does `new BoundCtor(\"Ravi\")` set `name` to?",
      'function Person(name) { this.name = name; }\nconst fixed = { name: "OLD" };\nconst BoundPerson = Person.bind(fixed);\nconst p = new BoundPerson("Ravi");\nconsole.log(p.name, fixed.name);',
      "Ravi OLD",
      ["`new` has higher precedence than `bind`, creating a fresh `p` instead of mutating `fixed`."],
      'function Person(name) { this.name = name; }\nconst fixed = { name: "OLD" };\nconst BoundPerson = Person.bind(fixed);\nconst p = new BoundPerson("Ravi");\nconsole.log(p.name, fixed.name);',
      "`new` overrides `bind()`'s `this` argument.",
    ),
    ex(
      "fix-detached-method", "fix", "Fix detached method losing this",
      "`callFn(counter.inc)` throws `TypeError` because `this` is `undefined`. Pass `counter.inc.bind(counter)` so it prints `1`.",
      'const counter = { n: 0, inc() { return ++this.n; } };\nfunction callFn(fn) { return fn(); }\nconsole.log(callFn(counter.inc));',
      "1",
      ["Use `counter.inc.bind(counter)`."],
      'const counter = { n: 0, inc() { return ++this.n; } };\nfunction callFn(fn) { return fn(); }\nconsole.log(callFn(counter.inc.bind(counter)));',
      "`bind(counter)` locks `this` to `counter` regardless of how `fn` is invoked later.",
      { verify: false, reason: "Starter code throws TypeError on purpose." },
    ),
    ex(
      "complete-call-rule", "complete", "Explicit binding with call()",
      "Replace `___` so `describe.call(item)` prints `\"Book: $12\"`.",
      'function describe() {\n  return `${this.title}: $${this.price}`;\n}\nconst item = { title: "Book", price: 12 };\nconsole.log(describe.___(item));',
      "Book: $12",
      ["Use `.call(item)`."],
      'function describe() {\n  return `${this.title}: $${this.price}`;\n}\nconst item = { title: "Book", price: 12 };\nconsole.log(describe.call(item));',
      "`.call(item)` invokes `describe` with `this` set to `item`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-invoke-on", "build", "Invoke a method on a target",
      "Write `invokeOn(fn, target, ...args)` that calls `fn.apply(target, args)` and returns the result.",
      'function invokeOn(fn, target, ...args) {\n  return null;\n}\n\nfunction greet(p) { return `${p}, ${this.name}`; }\nconsole.log(invokeOn(greet, { name: "Asha" }, "Hi"));',
      "Hi, Asha",
      ["Return `fn.apply(target, args)` (or `fn.call(target, ...args)`)."],
      'function invokeOn(fn, target, ...args) {\n  return fn.apply(target, args);\n}\n\nfunction greet(p) { return `${p}, ${this.name}`; }\nconsole.log(invokeOn(greet, { name: "Asha" }, "Hi"));',
      "`fn.apply(target, args)` forwards `target` as `this` and `args` as positional arguments.",
      {
        starter: 'export function invokeOn(fn, target, ...args) {\n  return null;\n}',
        packCode: 'export function invokeOn(fn, target, ...args) {\n  return fn.apply(target, args);\n}',
        tests: 'function greet(p) { return `${p}, ${this.name}`; }\nassert.equal(ex.invokeOn(greet, { name: "Asha" }, "Hi"), "Hi, Asha");',
      },
    ),
    ex(
      "challenge-safe-bind-all", "challenge", "Bind all own methods on an object",
      "Write `bindMethods(obj)` that mutates and returns `obj` with every own function property bound to `obj` (`obj[k] = obj[k].bind(obj)`).",
      'function bindMethods(obj) {\n  return obj;\n}\n\nconst box = bindMethods({ x: 5, getX() { return this.x; } });\nconst { getX } = box;\nconsole.log(getX());',
      "5",
      ["Loop `for (const k of Object.keys(obj))` and if `typeof obj[k] === \"function\"`, set `obj[k] = obj[k].bind(obj);`."],
      'function bindMethods(obj) {\n  for (const k of Object.keys(obj)) {\n    if (typeof obj[k] === "function") {\n      obj[k] = obj[k].bind(obj);\n    }\n  }\n  return obj;\n}\n\nconst box = bindMethods({ x: 5, getX() { return this.x; } });\nconst { getX } = box;\nconsole.log(getX());',
      "Binding every method once lets callers destructure `{ getX } = box` safely.",
      {
        starter: 'export function bindMethods(obj) {\n  return obj;\n}',
        packCode: 'export function bindMethods(obj) {\n  for (const k of Object.keys(obj)) {\n    if (typeof obj[k] === "function") {\n      obj[k] = obj[k].bind(obj);\n    }\n  }\n  return obj;\n}',
        tests: 'const box = ex.bindMethods({ x: 5, getX() { return this.x; } });\nconst { getX } = box;\nassert.equal(getX(), 5);',
      },
    ),
  ],
  takeaways: [
    "`this` precedence: `new` > explicit (`call`/`apply`/`bind`) > implicit (`obj.fn()`) > default (`undefined` in strict mode).",
    "Detaching `obj.method` into a variable loses implicit `this`.",
  ],
  next: { id: "m17-call-apply-bind", connection: "Next, compare call(), apply(), and bind() in depth." },
  references: [
    { title: "MDN: this", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this", note: "How this is determined at runtime." },
  ],
});
