// JavaScript course, Module 19, Lesson 75: Inheritance: extends and super.
import { lesson, p, warn, code, ex } from "./_kit.js";

export default lesson({
  id: "m19-extends-and-super",
  n: 75,
  module: 19,
  title: "Inheritance: extends and super",
  subtitle: "Extending classes, super() in constructors and methods, overriding and instanceof",
  intro:
    "`class Child extends Parent` wires `Child.prototype`'s `[[Prototype]]` to `Parent.prototype` (and `Child`'s `[[Prototype]]` to `Parent` so static methods inherit too!). Inside a derived constructor, you **must** call `super(...)` before touching `this`.",
  objectives: [
    "Extend a base class with `extends` and initialize parent state via `super(...)`",
    "Override parent methods and call `super.method()` to reuse parent behaviour",
    "Explain why touching `this` before `super()` throws `ReferenceError`",
  ],
  parts: [
    {
      id: "extends-super",
      short: "extends & super",
      title: "Subclassing with extends and super",
      minutes: 3,
      blocks: [
        p("In a derived class (`extends`), JavaScript allocates `this` inside `Parent`'s constructor—so accessing `this` before `super(...)` runs throws `ReferenceError: Must call super constructor in derived class before accessing 'this'`."),
        code('class Animal {\n  constructor(name) { this.name = name; }\n  speak() { return `${this.name} makes a sound`; }\n}\nclass Dog extends Animal {\n  constructor(name, breed) {\n    super(name);\n    this.breed = breed;\n  }\n  speak() { return `${super.speak()} (woof!)`; }\n}\nconst d = new Dog("Rex", "Lab");\nconsole.log(d.speak(), d instanceof Animal, d instanceof Dog);', "Rex makes a sound (woof!) true true", { filename: "extends-super.mjs" }),
        warn("Private #fields are NOT inherited directly", "Subclasses cannot read `this.#secret` defined on `Parent`—only `Parent`'s own methods can access `Parent`'s `#secret`."),
      ],
    },
  ],
  mistakes: [
    { title: "Using `this` before `super()` in a subclass constructor", text: "Throws `ReferenceError`! Always call `super(...)` first in a derived `constructor`." },
  ],
  exercises: [
    ex(
      "predict-super-method", "predict", "Overriding and calling super.method()",
      "Decide what this script prints before running it.",
      'class Base { tag() { return "Base"; } }\nclass Sub extends Base {\n  tag() { return `${super.tag()}->Sub`; }\n}\nconsole.log(new Sub().tag());',
      "Base->Sub",
      ["`super.tag()` calls `Base.prototype.tag` with `this` bound to the `Sub` instance."],
      'class Base { tag() { return "Base"; } }\nclass Sub extends Base {\n  tag() { return `${super.tag()}->Sub`; }\n}\nconsole.log(new Sub().tag());',
      "`super.method()` lets subclasses extend parent behaviour instead of rewriting it.",
    ),
    ex(
      "predict-static-inherit", "predict", "Static methods also inherit via extends",
      "Does `Sub` inherit `Base.create()`?",
      'class Base { static kind() { return "base"; } }\nclass Sub extends Base {}\nconsole.log(Sub.kind());',
      "base",
      ["`extends` links `Object.getPrototypeOf(Sub) === Base`, so static methods inherit too."],
      'class Base { static kind() { return "base"; } }\nclass Sub extends Base {}\nconsole.log(Sub.kind());',
      "Static inheritance is a built-in bonus of ES6 `extends`.",
    ),
    ex(
      "fix-super-before-this", "fix", "Call super() before accessing this",
      "`new Admin(\"Asha\")` throws `ReferenceError` because `this.role = \"admin\"` runs before `super(name)`. Move `super(name);` first.",
      'class User { constructor(name) { this.name = name; } }\nclass Admin extends User {\n  constructor(name) {\n    this.role = "admin";\n    super(name);\n  }\n}\nconsole.log(new Admin("Asha").name);',
      "Asha",
      ["Put `super(name);` before `this.role = \"admin\";`."],
      'class User { constructor(name) { this.name = name; } }\nclass Admin extends User {\n  constructor(name) {\n    super(name);\n    this.role = "admin";\n  }\n}\nconsole.log(new Admin("Asha").name);',
      "`super(...)` must execute before `this` is referenced in a derived constructor.",
      { verify: false, reason: "Starter code throws ReferenceError on purpose." },
    ),
    ex(
      "complete-extends-error", "complete", "Extend built-in Error",
      "Replace `___` so `TimeoutError` inherits from `Error`.",
      'class TimeoutError ___ Error {\n  constructor(ms) { super(`Timed out after ${ms}ms`); this.name = "TimeoutError"; }\n}\nconsole.log(new TimeoutError(500) instanceof Error);',
      "true",
      ["Use the `extends` keyword."],
      'class TimeoutError extends Error {\n  constructor(ms) { super(`Timed out after ${ms}ms`); this.name = "TimeoutError"; }\n}\nconsole.log(new TimeoutError(500) instanceof Error);',
      "`extends Error` works cleanly with built-in classes like `Error` and `Array`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-shape-subclass", "build", "Extend Shape with Rectangle",
      "Write `class Shape { constructor(color) { this.color = color; } }` and `class Rectangle extends Shape` adding `w`, `h`, and `area() { return this.w * this.h; }`.",
      'class Shape {\n  constructor(color) { this.color = color; }\n}\nclass Rectangle extends Shape {\n  constructor(color, w, h) { super(color); }\n}\n\nconst r = new Rectangle("red", 3, 4);\nconsole.log(r.color, r.area(), r instanceof Shape);',
      "red 12 true",
      ["Set `this.w = w; this.h = h;` after `super(color);` and add `area() { return this.w * this.h; }`."],
      'class Shape {\n  constructor(color) { this.color = color; }\n}\nclass Rectangle extends Shape {\n  constructor(color, w, h) {\n    super(color);\n    this.w = w;\n    this.h = h;\n  }\n  area() { return this.w * this.h; }\n}\n\nconst r = new Rectangle("red", 3, 4);\nconsole.log(r.color, r.area(), r instanceof Shape);',
      "`super(color)` initializes `this.color` on the `Rectangle` instance.",
      {
        starter: 'export class Shape {\n  constructor(color) { this.color = color; }\n}\nexport class Rectangle extends Shape {\n  constructor(color, w, h) { super(color); }\n}',
        packCode: 'export class Shape {\n  constructor(color) { this.color = color; }\n}\nexport class Rectangle extends Shape {\n  constructor(color, w, h) {\n    super(color);\n    this.w = w;\n    this.h = h;\n  }\n  area() { return this.w * this.h; }\n}',
        tests: 'const r = new ex.Rectangle("red", 3, 4);\nassert.equal(r.color, "red");\nassert.equal(r.area(), 12);\nassert.equal(r instanceof ex.Shape, true);',
      },
    ),
    ex(
      "challenge-override-super", "challenge", "Override describe() using super",
      "Write `class Logger { format(msg) { return msg; } }` and `class TimestampLogger extends Logger` whose `format(msg)` returns `\"[TS] \" + super.format(msg)`.",
      'class Logger { format(msg) { return msg; } }\nclass TimestampLogger extends Logger {}\n\nconsole.log(new TimestampLogger().format("boot"));',
      "[TS] boot",
      ["Override `format(msg) { return `[TS] ${super.format(msg)}`; }`."],
      'class Logger { format(msg) { return msg; } }\nclass TimestampLogger extends Logger {\n  format(msg) { return `[TS] ${super.format(msg)}`; }\n}\n\nconsole.log(new TimestampLogger().format("boot"));',
      "Delegating to `super.format(msg)` composes parent formatting with subclass prefixes.",
      {
        starter: 'export class Logger { format(msg) { return msg; } }\nexport class TimestampLogger extends Logger {}',
        packCode: 'export class Logger { format(msg) { return msg; } }\nexport class TimestampLogger extends Logger {\n  format(msg) { return `[TS] ${super.format(msg)}`; }\n}',
        tests: 'assert.equal(new ex.TimestampLogger().format("boot"), "[TS] boot");',
      },
    ),
  ],
  takeaways: [
    "Always call `super(...)` before accessing `this` in a derived class constructor.",
    "`extends` sets up both prototype inheritance (`Child.prototype`) and static inheritance (`Child` -> `Parent`).",
  ],
  next: { id: "m19-mixins-and-factories", connection: "Next, finish Module 19 with class-expression mixins and comparing classes vs factory functions." },
  references: [
    { title: "MDN: extends", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/extends", note: "Subclassing and super()." },
  ],
});
