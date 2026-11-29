// JavaScript course, Module 18, Lesson 71: Constructor functions and new.
import { lesson, p, ol, t, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m18-constructor-functions",
  n: 71,
  module: 18,
  title: "Constructor functions and new",
  subtitle: "new binding, .prototype property, instanceof and hasOwnProperty",
  intro:
    "Before ES6 `class` syntax existed, JavaScript simulated classes using **constructor functions** called with `new`. Knowing what `new Fn(...)` actually does explains how `class` works under the hood.",
  objectives: [
    "Trace all four steps the `new` operator performs",
    "Attach shared methods to `Fn.prototype` instead of inside the constructor body",
    "Explain how `obj instanceof Fn` checks `Fn.prototype` along `obj`'s `[[Prototype]]` chain",
  ],
  parts: [
    {
      id: "what-new-does",
      short: "What new does",
      title: "The four steps of new Fn(...args)",
      minutes: 3,
      blocks: [
        p("Calling `new User(\"Asha\")` runs four exact steps:"),
        ol(
          t("1. Create object", "Creates a brand-new empty object."),
          t("2. Link prototype", "Sets the new object's `[[Prototype]]` to `User.prototype`."),
          t("3. Bind this & run", "Calls `User(\"Asha\")` with `this` bound to the new object."),
          t("4. Return", "Returns the new object automatically (unless `User` explicitly returns a non-null object)."),
        ),
        code('function User(name) {\n  this.name = name;\n}\nUser.prototype.greet = function () {\n  return `Hi, ${this.name}`;\n};\nconst u = new User("Asha");\nconsole.log(u.greet(), u instanceof User, Object.getPrototypeOf(u) === User.prototype);', "Hi, Asha true true", { filename: "constructor-fn.mjs" }),
        note("Why return primitives in constructors is ignored", "If a constructor explicitly does `return 42;` or `return \"x\";`, `new` ignores it and still returns `this`. Only returning an object replaces `this`."),
      ],
    },
  ],
  mistakes: [
    { title: "Forgetting `new` when calling a constructor function", text: "In strict mode, calling `User(\"Asha\")` without `new` leaves `this` as `undefined` and throws `TypeError`. ES6 `class` enforces `new` automatically." },
  ],
  exercises: [
    ex(
      "predict-ctor-return", "predict", "Constructor returning a primitive vs object",
      "Decide what `new A().x` and `new B().x` print.",
      'function A() { this.x = 1; return 99; }\nfunction B() { this.x = 1; return { x: 2 }; }\nconsole.log(new A().x, new B().x);',
      "1 2",
      ["Returning primitive `99` is ignored by `new`; returning an object `{ x: 2 }` replaces `this`."],
      'function A() { this.x = 1; return 99; }\nfunction B() { this.x = 1; return { x: 2 }; }\nconsole.log(new A().x, new B().x);',
      "`new` only overrides `this` when the constructor explicitly returns an object.",
    ),
    ex(
      "predict-instanceof", "predict", "How instanceof checks the chain",
      "What does `u instanceof User` check?",
      'function User(name) { this.name = name; }\nconst u = new User("Asha");\nconsole.log(u instanceof User, u instanceof Object);',
      "true true",
      ["`instanceof` checks if `Fn.prototype` appears anywhere in `u`'s `[[Prototype]]` chain."],
      'function User(name) { this.name = name; }\nconst u = new User("Asha");\nconsole.log(u instanceof User, u instanceof Object);',
      "Both `User.prototype` and `Object.prototype` are on `u`'s prototype chain.",
    ),
    ex(
      "fix-missing-new", "fix", "Guard a constructor against missing new",
      "Calling `Point(1, 2)` without `new` throws `TypeError` in strict mode. Add `if (!new.target) return new Point(x, y);` at the top.",
      'function Point(x, y) {\n  this.x = x;\n  this.y = y;\n}\nconst p = Point(3, 4);\nconsole.log(p.x, p.y);',
      "3 4",
      ["Check `if (!new.target) return new Point(x, y);`."],
      'function Point(x, y) {\n  if (!new.target) return new Point(x, y);\n  this.x = x;\n  this.y = y;\n}\nconst p = Point(3, 4);\nconsole.log(p.x, p.y);',
      "`new.target` is `undefined` when called without `new`, letting you auto-instantiate or throw.",
      { verify: false, reason: "Starter code throws TypeError in strict mode." },
    ),
    ex(
      "complete-proto-method", "complete", "Attach method to prototype",
      "Replace `___` so all `Box` instances share one `volume` method on `Box.prototype`.",
      'function Box(w, h) { this.w = w; this.h = h; }\nBox.___.area = function () { return this.w * this.h; };\nconsole.log(new Box(3, 5).area());',
      "15",
      ["Attach to `Box.prototype`."],
      'function Box(w, h) { this.w = w; this.h = h; }\nBox.prototype.area = function () { return this.w * this.h; };\nconsole.log(new Box(3, 5).area());',
      "Methods on `Box.prototype` are shared across all instances.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-ctor-counter", "build", "Constructor function with prototype methods",
      "Write constructor `function Stepper(start = 0)` with `this.value = start`, and `Stepper.prototype.next = function () { return ++this.value; }`.",
      'function Stepper(start = 0) {\n  this.value = start;\n}\n\nconst s = new Stepper(10);\nconsole.log(s.next(), s instanceof Stepper);',
      "11 true",
      ["Define `Stepper.prototype.next = function () { return ++this.value; };`."],
      'function Stepper(start = 0) {\n  this.value = start;\n}\nStepper.prototype.next = function () {\n  return ++this.value;\n};\n\nconst s = new Stepper(10);\nconsole.log(s.next(), s instanceof Stepper);',
      "Every `new Stepper()` shares `Stepper.prototype.next`.",
      {
        starter: 'export function Stepper(start = 0) {\n  this.value = start;\n}',
        packCode: 'export function Stepper(start = 0) {\n  this.value = start;\n}\nStepper.prototype.next = function () {\n  return ++this.value;\n};',
        tests: 'const s = new ex.Stepper(10);\nassert.equal(s.next(), 11);\nassert.equal(s instanceof ex.Stepper, true);',
      },
    ),
    ex(
      "challenge-my-new", "challenge", "Simulate the new operator",
      "Write `createInstance(Ctor, ...args)` that replicates `new Ctor(...args)`: creates `obj = Object.create(Ctor.prototype)`, calls `const res = Ctor.apply(obj, args)`, and returns `res` if `res !== null && (typeof res === \"object\" || typeof res === \"function\")`, else `obj`.",
      'function createInstance(Ctor, ...args) {\n  return {};\n}\n\nfunction Tag(v) { this.v = v; }\nconst t = createInstance(Tag, 42);\nconsole.log(t.v, t instanceof Tag);',
      "42 true",
      ["Follow the 4 steps of `new`: `Object.create(Ctor.prototype)`, `Ctor.apply(obj, args)`, and check if `res` is an object/function."],
      'function createInstance(Ctor, ...args) {\n  const obj = Object.create(Ctor.prototype);\n  const res = Ctor.apply(obj, args);\n  return res !== null && (typeof res === "object" || typeof res === "function") ? res : obj;\n}\n\nfunction Tag(v) { this.v = v; }\nconst t = createInstance(Tag, 42);\nconsole.log(t.v, t instanceof Tag);',
      "This 3-line helper implements the exact runtime mechanics of JavaScript's `new` operator.",
      {
        starter: 'export function createInstance(Ctor, ...args) {\n  return {};\n}',
        packCode: 'export function createInstance(Ctor, ...args) {\n  const obj = Object.create(Ctor.prototype);\n  const res = Ctor.apply(obj, args);\n  return res !== null && (typeof res === "object" || typeof res === "function") ? res : obj;\n}',
        tests: 'function Tag(v) { this.v = v; }\nconst t = ex.createInstance(Tag, 42);\nassert.equal(t.v, 42);\nassert.equal(t instanceof Tag, true);',
      },
    ),
  ],
  takeaways: [
    "`new Fn(...args)` creates an object linked to `Fn.prototype`, runs `Fn` with `this` bound to it, and returns it (unless `Fn` returns an object).",
    "`instanceof` walks `[[Prototype]]` looking for `Fn.prototype`.",
  ],
  next: { id: "m18-mixin-and-pollution", connection: "Next, finish Module 18 with mixin patterns and prototype pollution defences." },
  references: [
    { title: "MDN: new operator", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new", note: "Step-by-step behaviour of new." },
  ],
});
