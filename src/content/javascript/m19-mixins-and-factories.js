// JavaScript course, Module 19, Lesson 76: Mixins and classes vs factory functions.
import { lesson, p, pair, code, ex } from "./_kit.js";

export default lesson({
  id: "m19-mixins-and-factories",
  n: 76,
  module: 19,
  title: "Mixins and classes vs factory functions",
  subtitle: "Class expression mixins, composition pattern and when factories beat classes",
  intro:
    "Because a class can `extends` only one parent, **class-expression mixins** (`const WithLog = (Base) => class extends Base { ... }`) let you stack reusable capabilities cleanly—while composition and factory functions often beat deep inheritance hierarchies.",
  objectives: [
    "Write a class-expression mixin `(Base) => class extends Base { ... }`",
    "Favor composition over deep `extends` chains",
    "Choose between `class` (many instances, `instanceof`, `#private`) and factory functions (no `new`, callback-safe)",
  ],
  parts: [
    {
      id: "class-mixins",
      short: "Mixins & factories",
      title: "Class-expression mixins and composition",
      minutes: 3,
      blocks: [
        p("A class-expression mixin is a function that takes a `Base` class and returns a subclass extending it:"),
        code('const WithTag = (Base) => class extends Base {\n  tag() { return `[${this.name}]`; }\n};\nclass BaseUser { constructor(name) { this.name = name; } }\nclass TaggedUser extends WithTag(BaseUser) {}\nconsole.log(new TaggedUser("Asha").tag());', "[Asha]", { filename: "class-mixin.mjs" }),
        pair(
          "When ES6 class shines",
          ["Creating thousands of instances (shared prototype methods)", "Need `instanceof` or `#private` fields"],
          "When factory functions shine",
          ["No `new` keyword needed", "Methods passed as callbacks without `this` binding issues"],
        ),
      ],
    },
  ],
  mistakes: [
    { title: "Building 4- or 5-level `extends` inheritance trees", text: "Deep inheritance couples subclasses tightly to parent internals; prefer 1–2 levels of `extends` or composition." },
  ],
  exercises: [
    ex(
      "predict-mixin-chain", "predict", "Stacking two class mixins",
      "Decide what this script prints before running it.",
      'const A = (B) => class extends B { a() { return "A"; } };\nconst C = (B) => class extends B { c() { return "C"; } };\nclass Base {}\nclass Combined extends C(A(Base)) {}\nconst x = new Combined();\nconsole.log(x.a(), x.c(), x instanceof Base);',
      "A C true",
      ["`C(A(Base))` builds a clean prototype chain `Combined -> C -> A -> Base`."],
      'const A = (B) => class extends B { a() { return "A"; } };\nconst C = (B) => class extends B { c() { return "C"; } };\nclass Base {}\nclass Combined extends C(A(Base)) {}\nconst x = new Combined();\nconsole.log(x.a(), x.c(), x instanceof Base);',
      "Class-expression mixins preserve `instanceof Base` while adding methods cleanly.",
    ),
    ex(
      "predict-composition", "predict", "Composition over inheritance",
      "What does `car.start()` print when `Car` holds an `engine` object?",
      'class Engine { start() { return "vroom"; } }\nclass Car {\n  constructor(engine = new Engine()) { this.engine = engine; }\n  start() { return `Car: ${this.engine.start()}`; }\n}\nconsole.log(new Car().start());',
      "Car: vroom",
      ["`Car` delegates `start()` to `this.engine` instead of extending `Engine`."],
      'class Engine { start() { return "vroom"; } }\nclass Car {\n  constructor(engine = new Engine()) { this.engine = engine; }\n  start() { return `Car: ${this.engine.start()}`; }\n}\nconsole.log(new Car().start());',
      "Composition (“has-a”) makes dependencies easy to swap in tests.",
    ),
    ex(
      "fix-mixin-return", "fix", "Extend Base inside a mixin",
      "`WithId` returns `class { ... }` without `extends Base`, so `Base`'s properties are lost! Add `extends Base`.",
      'const WithId = (Base) => class {\n  id() { return 1; }\n};\nclass Item { constructor(name) { this.name = name; } }\nclass Tagged extends WithId(Item) {}\nconsole.log(new Tagged("Pen").name, new Tagged("Pen").id());',
      "Pen 1",
      ["Write `class extends Base`."],
      'const WithId = (Base) => class extends Base {\n  id() { return 1; }\n};\nclass Item { constructor(name) { this.name = name; } }\nclass Tagged extends WithId(Item) {}\nconsole.log(new Tagged("Pen").name, new Tagged("Pen").id());',
      "Without `extends Base`, the mixin breaks the prototype chain to `Item`.",
    ),
    ex(
      "complete-factory", "complete", "Factory function without new",
      "Replace `___` so `createPoint(3, 4).sum()` returns `7` without `new` or `this`.",
      'function createPoint(x, y) {\n  return { x, y, sum: () => ___ + y };\n}\nconsole.log(createPoint(3, 4).sum());',
      "7",
      ["Close over `x`."],
      'function createPoint(x, y) {\n  return { x, y, sum: () => x + y };\n}\nconsole.log(createPoint(3, 4).sum());',
      "Factory functions rely on lexical closure variables instead of `this`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-timestamp-mixin", "build", "Build a Timestamped class mixin",
      "Write `WithLabel = (Base) => class extends Base { label() { return `[${this.name}]`; } }`.",
      'const WithLabel = (Base) => Base;\n\nclass Doc { constructor(name) { this.name = name; } }\nclass LabeledDoc extends WithLabel(Doc) {}\nconsole.log(new LabeledDoc("Spec").label());',
      "[Spec]",
      ["Return `class extends Base { label() { return `[${this.name}]`; } }`."],
      'const WithLabel = (Base) => class extends Base {\n  label() { return `[${this.name}]`; }\n};\n\nclass Doc { constructor(name) { this.name = name; } }\nclass LabeledDoc extends WithLabel(Doc) {}\nconsole.log(new LabeledDoc("Spec").label());',
      "`WithLabel` can wrap any class that provides `this.name`.",
      {
        starter: 'export const WithLabel = (Base) => Base;',
        packCode: 'export const WithLabel = (Base) => class extends Base {\n  label() { return `[${this.name}]`; }\n};',
        tests: 'class Doc { constructor(name) { this.name = name; } }\nclass LabeledDoc extends ex.WithLabel(Doc) {}\nassert.equal(new LabeledDoc("Spec").label(), "[Spec]");\nassert.equal(new LabeledDoc("Spec") instanceof Doc, true);',
      },
    ),
    ex(
      "challenge-composed-notifier", "challenge", "Composition with dependency injection",
      "Write `class Notifier` taking `sender` in `constructor(sender)` and having `notify(user, msg)` return `this.sender.send(user, msg)`.",
      'class Notifier {\n  notify(user, msg) { return ""; }\n}\n\nconst n = new Notifier({ send: (u, m) => `${u}:${m}` });\nconsole.log(n.notify("asha", "hi"));',
      "asha:hi",
      ["Save `this.sender = sender;` in `constructor(sender)` and call `this.sender.send(user, msg)` in `notify`."],
      'class Notifier {\n  constructor(sender) {\n    this.sender = sender;\n  }\n  notify(user, msg) {\n    return this.sender.send(user, msg);\n  }\n}\n\nconst n = new Notifier({ send: (u, m) => `${u}:${m}` });\nconsole.log(n.notify("asha", "hi"));',
      "Injecting `sender` via composition makes `Notifier` trivial to test with a fake sender.",
      {
        starter: 'export class Notifier {\n  notify(user, msg) { return ""; }\n}',
        packCode: 'export class Notifier {\n  constructor(sender) {\n    this.sender = sender;\n  }\n  notify(user, msg) {\n    return this.sender.send(user, msg);\n  }\n}',
        tests: 'const n = new ex.Notifier({ send: (u, m) => `${u}:${m}` });\nassert.equal(n.notify("asha", "hi"), "asha:hi");',
      },
    ),
  ],
  takeaways: [
    "Class-expression mixins `(Base) => class extends Base { ... }` add shared methods without breaking `instanceof`.",
    "Favor shallow inheritance and composition over deep `extends` chains.",
  ],
  next: { id: "m19-review", connection: "Review Module 19 with the BankAccount mini project and 15-question quiz." },
  references: [
    { title: "MDN: Classes — Mix-ins", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/extends#mix-ins", note: "Subclass factories." },
  ],
});
