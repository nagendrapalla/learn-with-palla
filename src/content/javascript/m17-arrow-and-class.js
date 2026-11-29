// JavaScript course, Module 17, Lesson 68: Arrow functions and class method this.
import { lesson, p, warn, code, ex } from "./_kit.js";

export default lesson({
  id: "m17-arrow-and-class",
  n: 68,
  module: 17,
  title: "Arrow functions and class method this",
  subtitle: "Lexical this in arrows, this in class bodies and losing this in callbacks",
  intro:
    "Arrow functions do NOT have their own `this` binding—instead they capture `this` lexically from the enclosing scope, making them ideal for callbacks inside methods, and risky as top-level object methods.",
  objectives: [
    "Use arrow functions inside methods/classes to preserve outer `this` in callbacks",
    "Explain why `{ name: \"A\", greet: () => this.name }` breaks (`this` is outer module `undefined`!)",
    "Know that `call`/`apply`/`bind` cannot change an arrow function's `this`",
  ],
  parts: [
    {
      id: "lexical-this",
      short: "Lexical this",
      title: "Arrow functions inherit this lexically",
      minutes: 3,
      blocks: [
        p("Inside a method `prefixAll(items)`, a regular `items.map(function (x) { return this.prefix + x; })` would lose `this` (`undefined`). An arrow function `(x) => this.prefix + x` inherits `this` from `prefixAll`:"),
        code('const formatter = {\n  prefix: "#",\n  formatAll(items) {\n    return items.map((x) => `${this.prefix}${x}`);\n  },\n};\nconsole.log(formatter.formatAll([1, 2]).join(","));', "#1,#2", { filename: "arrow-callback-this.mjs" }),
        warn("Never use arrows as object methods", "On `{ name: \"A\", greet: () => this?.name }`, the enclosing scope is the module (where `this` is `undefined`), NOT the object! Use method shorthand `greet() { ... }` instead."),
      ],
    },
  ],
  mistakes: [
    { title: "Defining an object method as an arrow function", text: "`const user = { name: \"A\", say: () => this.name };` fails because `this` is inherited from the outer module (`undefined`), not `user`." },
  ],
  exercises: [
    ex(
      "predict-arrow-object-method", "predict", "Arrow function as object method",
      "Decide what `user.say()` prints when `say` is an arrow function.",
      'const user = {\n  name: "Asha",\n  say: () => this?.name ?? "no-this",\n};\nconsole.log(user.say());',
      "no-this",
      ["The arrow function inherits module-level `this` (`undefined`), not `user`."],
      'const user = {\n  name: "Asha",\n  say: () => this?.name ?? "no-this",\n};\nconsole.log(user.say());',
      "Use regular method shorthand `say() { return this.name; }` on object literals.",
    ),
    ex(
      "predict-arrow-ignores-call", "predict", "call() cannot rebind an arrow function",
      "What does `arrow.call({ x: 99 })` print?",
      'const arrow = () => this?.x ?? "lexical";\nconsole.log(arrow.call({ x: 99 }));',
      "lexical",
      ["Arrow functions ignore the `thisArg` passed to `call`, `apply`, and `bind`."],
      'const arrow = () => this?.x ?? "lexical";\nconsole.log(arrow.call({ x: 99 }));',
      "An arrow function's `this` is permanently bound to its enclosing lexical scope.",
    ),
    ex(
      "fix-method-shorthand", "fix", "Fix arrow method on object",
      "`timer.label()` returns `undefined` because `label` is an arrow function. Change it to method shorthand `label() { ... }`.",
      'const timer = {\n  ms: 250,\n  label: () => `${this.ms}ms`,\n};\nconsole.log(timer.label());',
      "250ms",
      ["Replace `label: () =>` with `label() { return ...; }`."],
      'const timer = {\n  ms: 250,\n  label() { return `${this.ms}ms`; },\n};\nconsole.log(timer.label());',
      "Method shorthand binds `this` implicitly to `timer` when called as `timer.label()`.",
      { verify: false, reason: "Starter code throws TypeError on this.ms." },
    ),
    ex(
      "complete-class-arrow-field", "complete", "Auto-bound arrow class field",
      "Replace `___` so detaching `const { getId } = new Widget(7); getId()` still returns `7`.",
      'class Widget {\n  constructor(id) { this.id = id; }\n  getId = ___ => this.id;\n}\nconst { getId } = new Widget(7);\nconsole.log(getId());',
      "7",
      ["Use `()` for a zero-argument arrow class field."],
      'class Widget {\n  constructor(id) { this.id = id; }\n  getId = () => this.id;\n}\nconst { getId } = new Widget(7);\nconsole.log(getId());',
      "Arrow class fields capture the newly constructed instance `this` per instance.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-prefix-mapper", "build", "Method using arrow callback",
      "Write `createTagList(prefix)` returning an object `{ prefix, format(items) }` where `format` uses `.map((x) => `${this.prefix}:${x}`)`.",
      'function createTagList(prefix) {\n  return { prefix, format: () => [] };\n}\n\nconsole.log(createTagList("v1").format(["a", "b"]).join(","));',
      "v1:a,v1:b",
      ["Use `format(items) { return items.map((x) => `${this.prefix}:${x}`); }`."],
      'function createTagList(prefix) {\n  return {\n    prefix,\n    format(items) {\n      return items.map((x) => `${this.prefix}:${x}`);\n    },\n  };\n}\n\nconsole.log(createTagList("v1").format(["a", "b"]).join(","));',
      "The regular method `format` gets `this` from the object, and the inner arrow inherits it.",
      {
        starter: 'export function createTagList(prefix) {\n  return { prefix, format: () => [] };\n}',
        packCode: 'export function createTagList(prefix) {\n  return {\n    prefix,\n    format(items) {\n      return items.map((x) => `${this.prefix}:${x}`);\n    },\n  };\n}',
        tests: 'assert.deepEqual(ex.createTagList("v1").format(["a", "b"]), ["v1:a", "v1:b"]);',
      },
    ),
    ex(
      "challenge-class-bound", "challenge", "Class with detached callback method",
      "Write `class Counter` with `count = 0`, an arrow class field `inc = () => ++this.count`, and `get value() { return this.count; }`.",
      'class Counter {\n  count = 0;\n}\n\nconst c = new Counter();\nconst { inc } = c;\ninc(); inc();\nconsole.log(c.value);',
      "2",
      ["Define `inc = () => ++this.count;` and `get value() { return this.count; }`."],
      'class Counter {\n  count = 0;\n  inc = () => ++this.count;\n  get value() { return this.count; }\n}\n\nconst c = new Counter();\nconst { inc } = c;\ninc(); inc();\nconsole.log(c.value);',
      "Arrow class fields stay bound to their instance even when destructured or passed to `addEventListener`.",
      {
        starter: 'export class Counter {\n  count = 0;\n}',
        packCode: 'export class Counter {\n  count = 0;\n  inc = () => ++this.count;\n  get value() { return this.count; }\n}',
        tests: 'const c = new ex.Counter();\nconst { inc } = c;\ninc(); inc();\nassert.equal(c.value, 2);',
      },
    ),
  ],
  takeaways: [
    "Arrow functions inherit `this` lexically from their enclosing scope and ignore `call`/`apply`/`bind`.",
    "Use method shorthand (`fn() {}`) on objects, and arrow callbacks inside methods.",
  ],
  next: { id: "m17-review", connection: "Review Module 17 with the BindingDetective mini project and 15-question quiz." },
  references: [
    { title: "MDN: Arrow functions and this", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions#cannot_be_used_as_methods", note: "Lexical this behaviour." },
  ],
});
