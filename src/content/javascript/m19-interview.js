// JavaScript course, Module 19 interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m19-interview",
  module: 19,
  title: "Module 19 interview questions",
  about: "ES6 classes, #private fields, static members, extends and super",
  basic: [
    a("What is an ES6 `class` under the hood in JavaScript?", "basic", [
      "Syntactic sugar over JavaScript's prototype-based constructor functions—with added guarantees: strict mode by default, `new` enforcement, non-enumerable methods, `super`, and `#private` slots.",
    ]),
    a("What is the difference between an instance method and a `static` method?", "basic", [
      "Instance methods live on `Class.prototype` and operate on an instance (`this`). Static methods live on the `Class` constructor itself (`Class.helper()`) and are used for factories or utilities.",
    ]),
    a("Why must `super(...)` be called before using `this` in a subclass constructor?", "basic", [
      "In ES6 `extends`, the parent constructor is responsible for allocating and initializing the `this` object, so `this` does not exist in the derived constructor until `super()` returns.",
    ]),
    a("How do `#private` fields differ from `_underscore` properties?", "basic", [
      "`_prop` is just a naming convention and remains publicly readable/writable. `#prop` is enforced by the JavaScript engine—accessing it outside the class body is a `SyntaxError`.",
    ]),
  ],
  intermediate: [
    a("Can a subclass access a parent class's `#private` field directly?", "intermediate", [
      "No. `#private` fields are lexically scoped strictly to the class body where they are declared. Subclasses must use public getters/methods exposed by the parent.",
    ]),
    a("How do you check if an arbitrary object is a genuine instance of a class using private fields?", "intermediate", [
      "Use the ES2022 ergonomic brand check `#field in obj` inside a static method—it checks for the private slot without throwing and cannot be spoofed by `Object.create`.",
    ], code('class Box {\n  #v = 1;\n  static isBox(o) { return o !== null && typeof o === "object" && #v in o; }\n}\nconsole.log(Box.isBox(new Box()), Box.isBox({}));', "true false")),
    a("Are `class` declarations hoisted?", "intermediate", [
      "Yes, like `let` and `const`, they are hoisted into the Temporal Dead Zone—referencing a class before its declaration throws `ReferenceError`.",
    ]),
    a("Does `extends` inherit `static` methods as well as instance methods?", "intermediate", [
      "Yes! `class Child extends Parent` sets `Object.getPrototypeOf(Child) === Parent`, so `Child.staticMethod()` delegates to `Parent`.",
    ]),
    a("How do class-expression mixins work?", "intermediate", [
      "A function `(Base) => class extends Base { ... }` dynamically creates a subclass extending `Base`, letting you stack multiple behaviours (`WithA(WithB(Base))`) while preserving `instanceof`.",
    ]),
  ],
  advanced: [
    a("In what order do parent/child constructors and public class fields execute?", "advanced", [
      "`Parent` fields run -> `Parent` constructor body runs (`super()` finishes) -> `Child` fields run -> `Child` constructor body runs.",
    ]),
    a("What is `[[HomeObject]]` and why does `super.method()` need it?", "advanced", [
      "Methods created in a `class` or object literal store a hidden `[[HomeObject]]` pointing to the object/prototype where they were defined. `super.method()` looks up `Object.getPrototypeOf([[HomeObject]])` so multi-level inheritance chains don't infinite-loop.",
    ]),
    a("Why does `JSON.stringify(new User())` omit `#private` fields?", "advanced", [
      "`#private` fields are internal slots, not own enumerable string properties. Define a `toJSON()` method on the class if you want controlled serialization.",
    ]),
    a("When should you prefer a factory function over a `class`?", "advanced", [
      "When you don't need `instanceof` or thousands of instances, and want `this`-free methods that can be destructured or passed directly as callbacks without `.bind(this)`.",
    ]),
  ],
  takeaways: [
    "Know `super()` before `this`, `#private` scope & `#in` brand checks, static inheritance, and field initialization order.",
  ],
  next: { id: "m20-overview", connection: "Continue to Module 20 to master Advanced Arrays and Objects (structuredClone, freeze/seal, TypedArrays, Symbols)." },
});
