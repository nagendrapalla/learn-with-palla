// JavaScript course, Module 19, Lesson 73: Class declarations, constructors and instance fields.
import { lesson, p, warn, pack, code, ex } from "./_kit.js";

export default lesson({
  id: "m19-class-basics",
  n: 73,
  module: 19,
  packTitle: "Module 19: Object-Oriented JavaScript (ES6 Classes)",
  title: "Class declarations, constructors and instance fields",
  subtitle: "class syntax, constructor(), instance fields, getters and setters",
  intro:
    "`class` syntax provides a clean blueprint for creating objects with shared prototype methods, initialized per-instance fields, and strict `new` enforcement.",
  objectives: [
    "Write `class` declarations with `constructor()`, public class fields (`count = 0;`), and methods",
    "Add computed getters/setters on classes",
    "Know that `class` declarations are in the TDZ (not hoisted like `function`) and require `new`",
  ],
  introExtra: [
    pack("m19", "Module 19 practice pack", "Starter functions and Node tests for Module 19."),
  ],
  parts: [
    {
      id: "class-anatomy",
      short: "Class anatomy",
      title: "Constructors, instance fields and methods",
      minutes: 3,
      blocks: [
        p("Methods defined in a `class` body live on `ClassName.prototype` (non-enumerable), while class fields like `created = true;` are initialized directly on each new instance:"),
        code('class Rectangle {\n  unit = "px";\n  constructor(w, h) {\n    this.w = w;\n    this.h = h;\n  }\n  get area() { return this.w * this.h; }\n  describe() { return `${this.w}x${this.h}${this.unit}`; }\n}\nconst r = new Rectangle(4, 5);\nconsole.log(r.area, r.describe(), typeof Rectangle);', "20 4x5px function", { since: "2022", filename: "class-basics.mjs" }),
        warn("Classes must be called with new", "Calling `Rectangle(4, 5)` without `new` throws `TypeError: Class constructor Rectangle cannot be invoked without 'new'`."),
      ],
    },
  ],
  mistakes: [
    { title: "Putting commas between methods inside `class { ... }`", text: "Class bodies do NOT use commas between methods (`SyntaxError`)." },
  ],
  exercises: [
    ex(
      "predict-typeof-class", "predict", "typeof a class",
      "Decide what `typeof Box` and `Object.keys(new Box(1))` print.",
      'class Box {\n  constructor(x) { this.x = x; }\n  getX() { return this.x; }\n}\nconsole.log(typeof Box, Object.keys(new Box(1)).join(","));',
      "function x",
      ["Classes are constructor functions (`\"function\"`), and prototype methods are non-enumerable."],
      'class Box {\n  constructor(x) { this.x = x; }\n  getX() { return this.x; }\n}\nconsole.log(typeof Box, Object.keys(new Box(1)).join(","));',
      "`Object.keys` only sees own enumerable properties (`x`), not `getX` on `Box.prototype`.",
    ),
    ex(
      "predict-field-order", "predict", "Public class field initialization timing",
      "When does a public class field `tag = \"A\"` run relative to `constructor()`?",
      'class Item {\n  tag = "default";\n  constructor(tag) {\n    if (tag) this.tag = tag;\n  }\n}\nconsole.log(new Item().tag, new Item("custom").tag);',
      "default custom",
      ["Public fields initialize *before* the `constructor` body runs."],
      'class Item {\n  tag = "default";\n  constructor(tag) {\n    if (tag) this.tag = tag;\n  }\n}\nconsole.log(new Item().tag, new Item("custom").tag);',
      "Field initializers run at the start of `constructor()`, so constructor code can override them.",
    ),
    ex(
      "fix-missing-new-class", "fix", "Instantiate with new",
      "Calling `User(\"Asha\")` without `new` throws `TypeError`. Add `new` before `User(\"Asha\")`.",
      'class User {\n  constructor(name) { this.name = name; }\n}\nconst u = User("Asha");\nconsole.log(u.name);',
      "Asha",
      ["Write `new User(\"Asha\")`."],
      'class User {\n  constructor(name) { this.name = name; }\n}\nconst u = new User("Asha");\nconsole.log(u.name);',
      "ES6 classes always require `new`.",
      { verify: false, reason: "Starter code throws TypeError on purpose." },
    ),
    ex(
      "complete-class-getter", "complete", "Computed getter on a class",
      "Replace `___` so `circle.diameter` returns `10` for radius `5`.",
      'class Circle {\n  constructor(r) { this.r = r; }\n  ___ diameter() { return this.r * 2; }\n}\nconsole.log(new Circle(5).diameter);',
      "10",
      ["Use the `get` keyword."],
      'class Circle {\n  constructor(r) { this.r = r; }\n  get diameter() { return this.r * 2; }\n}\nconsole.log(new Circle(5).diameter);',
      "`get diameter()` defines a computed getter on `Circle.prototype`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-temperature", "build", "Temperature class with getter/setter",
      "Write `class Temperature` with `constructor(celsius)` setting `this.celsius = celsius`, and `get fahrenheit()` returning `this.celsius * 9 / 5 + 32`.",
      'class Temperature {\n  constructor(c) { this.celsius = c; }\n}\n\nconst t = new Temperature(20);\nconsole.log(t.celsius, t.fahrenheit);',
      "20 68",
      ["Add `get fahrenheit() { return (this.celsius * 9) / 5 + 32; }`."],
      'class Temperature {\n  constructor(celsius) {\n    this.celsius = celsius;\n  }\n  get fahrenheit() {\n    return (this.celsius * 9) / 5 + 32;\n  }\n}\n\nconst t = new Temperature(20);\nconsole.log(t.celsius, t.fahrenheit);',
      "Computed getters keep derived values in sync automatically.",
      {
        starter: 'export class Temperature {\n  constructor(celsius) {\n    this.celsius = celsius;\n  }\n}',
        packCode: 'export class Temperature {\n  constructor(celsius) {\n    this.celsius = celsius;\n  }\n  get fahrenheit() {\n    return (this.celsius * 9) / 5 + 32;\n  }\n}',
        tests: 'const t = new ex.Temperature(20);\nassert.equal(t.celsius, 20);\nassert.equal(t.fahrenheit, 68);',
      },
    ),
    ex(
      "challenge-todo-class", "challenge", "Build a Task class",
      "Write `class Task` with `done = false;`, `constructor(title)` setting `this.title = title`, `toggle()` flipping `this.done` and returning `this`, and `label()` returning `\"[x] title\"` or `\"[ ] title\"`.",
      'class Task {\n  constructor(title) { this.title = title; }\n}\n\nconst t = new Task("Ship");\nconsole.log(t.toggle().label());',
      "[x] Ship",
      ["Add `done = false;`, `toggle() { this.done = !this.done; return this; }`, and `label() { return `[${this.done ? \"x\" : \" \"}] ${this.title}`; }`."],
      'class Task {\n  done = false;\n  constructor(title) {\n    this.title = title;\n  }\n  toggle() {\n    this.done = !this.done;\n    return this;\n  }\n  label() {\n    return `[${this.done ? "x" : " "}] ${this.title}`;\n  }\n}\n\nconst t = new Task("Ship");\nconsole.log(t.toggle().label());',
      "Returning `this` from `toggle()` enables fluent chaining.",
      {
        starter: 'export class Task {\n  constructor(title) { this.title = title; }\n}',
        packCode: 'export class Task {\n  done = false;\n  constructor(title) {\n    this.title = title;\n  }\n  toggle() {\n    this.done = !this.done;\n    return this;\n  }\n  label() {\n    return `[${this.done ? "x" : " "}] ${this.title}`;\n  }\n}',
        tests: 'const t = new ex.Task("Ship");\nassert.equal(t.label(), "[ ] Ship");\nassert.equal(t.toggle().label(), "[x] Ship");',
      },
    ),
  ],
  takeaways: [
    "Class methods live on `ClassName.prototype` (non-enumerable); class fields run per instance before the `constructor` body.",
    "Classes are in the TDZ and throw `TypeError` if called without `new`.",
  ],
  next: { id: "m19-private-and-static", connection: "Next, enforce hard encapsulation with #private fields/methods and static members." },
  references: [
    { title: "MDN: Classes", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes", note: "Constructors, fields, methods and getters." },
  ],
});
