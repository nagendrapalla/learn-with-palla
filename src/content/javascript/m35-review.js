import { review, q, qs, code } from "./_kit.js";

export default review({
  id: "m35-review",
  module: 35,
  title: "Module 35 review: decorated validator",
  intro:
    "In Module 35 you covered ES2022 static blocks, the `this.#staticField` inheritance trap, field initialization order relative to `super()`, Stage 3 decorators, and class vs factory tradeoffs.",
  objectives: [
    "Use static blocks and `ClassName.#static` safely",
    "Avoid calling overridable methods before subclass fields initialize",
    "Apply Stage 3 `(value, context)` decorators and choose classes vs factories appropriately",
  ],
  ids: [
    "m35-static-blocks",
    "m35-decorators",
    "m35-class-vs-factory",
  ],
  notes: {
    "m35-static-blocks": "static { ... }, ClassName.#static vs this.#static, field init order.",
    "m35-decorators": "Stage 3 (value, context), accessor fields, non-arrow method wrappers.",
    "m35-class-vs-factory": "Prototype sharing vs closure `this`-safety and composition.",
  },
  project: {
    short:
      "Build a DecoratedValidator class using a static block for rule registration and a Stage-3-style method decorator wrapper that enforces non-empty string inputs.",
    block: {
      title: "DecoratedValidator",
      description:
        "Combine a static block registry with a `(fn, context)` decorator wrapper.",
      ...code(
        `function requireNonEmpty(fn, context) {
  return function (val) {
    if (typeof val !== "string" || val.trim() === "") {
      throw new TypeError(\`\${String(context.name)} requires non-empty string\`);
    }
    return fn.call(this, val.trim());
  };
}

class UsernameValidator {
  static #minLen;
  static {
    UsernameValidator.#minLen = 3;
  }
  validate(raw) {
    return raw.length >= UsernameValidator.#minLen;
  }
}

UsernameValidator.prototype.validate = requireNonEmpty(
  UsernameValidator.prototype.validate,
  { kind: "method", name: "validate" }
);

const v = new UsernameValidator();
console.log(v.validate("  ada  "), v.validate("ab"));`,
        `true false`
      ),
    },
  },
  real: {
    lead: "Understanding field initialization order and `this.#static` saves hours of subtle inheritance bugs in TypeScript/JavaScript codebases.",
    helps: [
      "Prevent subclass fields from reading `undefined` when base constructors invoke virtual methods",
      "Keep static registries safe across subclasses using `BaseClass.#field`",
      "Choose closure factories for React/service hooks to eliminate `.bind(this)` boilerplate",
    ],
    title: "Safe base class initialization",
    text: "Never call an overridable hook like `this.onInit()` inside a base `constructor()`—require callers to use an explicit factory or static `create()` method instead.",
    takeaway: "Use `ClassName.#static`, keep constructors side-effect-light, and pick factories when `this` isn't needed.",
    tryIt: [
      "Log field initialization order in a two-level `class Child extends Parent` snippet in Node.",
    ],
  },
  quiz: [
    q(
      "recall",
      "When does a `static { ... }` block execute?",
      [
        "Every time `new MyClass()` is called",
        "Once, when the class definition is evaluated",
        "Only when a static method is called",
        "After the first instance is garbage collected",
      ],
      1,
      "Static initialization blocks run once during class evaluation."
    ),
    q(
      "analyse",
      "Why can `SubClass.getSecret()` throw TypeError if `BaseClass.getSecret()` reads `this.#secret`?",
      [
        "Static methods cannot be inherited",
        "`this` inside `SubClass.getSecret()` is `SubClass`, which does not have `BaseClass`'s private static `#secret` slot",
        "Private fields are writable",
        "Strict mode forbids static fields",
      ],
      1,
      "Private static fields belong only to the declaring class—always access them as `BaseClass.#secret`."
    ),
    q(
      "understand",
      "In `class Child extends Parent`, when are `Child`'s class fields (`x = 1`) initialized?",
      [
        "Before `Parent`'s constructor runs",
        "Immediately after `super()` returns, before the rest of `Child`'s constructor body",
        "After `Child`'s constructor finishes",
        "At parse time",
      ],
      1,
      "Parent fields -> Parent constructor -> Child fields (on `super()` return) -> Child constructor body."
    ),
    q(
      "recall",
      "What arguments does a TC39 Stage 3 decorator function receive?",
      [
        "(target, propertyKey, descriptor)",
        "(value, context)",
        "(instance, args)",
        "(prototype, name)",
      ],
      1,
      "Stage 3 decorators receive `(value, context)`."
    ),
    q(
      "understand",
      "What does the Stage 3 `accessor count = 0;` keyword inside a class create?",
      [
        "A public plain property only",
        "A private backing storage slot plus default getter and setter methods",
        "A static constant",
        "A Symbol",
      ],
      1,
      "`accessor` auto-accessors generate a private slot + get/set pair so decorators can wrap them."
    ),
    q(
      "apply",
      "Why must a method decorator return a `function (...args)` rather than an arrow function `(...args) =>`?",
      [
        "Arrow functions cannot take rest parameters",
        "Arrow functions bind `this` lexically instead of to the instance calling the method",
        "Arrow functions are slower",
        "Decorators reject arrow functions with SyntaxError",
      ],
      1,
      "A regular function preserves dynamic `this` binding to the receiver instance."
    ),
    q(
      "understand",
      "When creating 100,000 small Point objects, why is an ES `class` usually more memory-efficient than a closure factory?",
      [
        "Classes skip garbage collection",
        "Class methods live once on `Point.prototype` instead of allocating fresh closures per instance",
        "Factories cannot store numbers",
        "Classes use TypedArrays automatically",
      ],
      1,
      "Prototype methods are shared across all instances."
    ),
    q(
      "apply",
      "When does a closure-based factory function beat an ES `class`?",
      [
        "When you need `instanceof` checks",
        "For service/controller objects whose methods are frequently destructured or passed as callbacks without `.bind(this)`",
        "When subclassing `Error`",
        "When creating 1 million math vectors",
      ],
      1,
      "Closure factories don't use `this`, so destructured methods never lose their receiver."
    ),
    q(
      "recall",
      "Inside `static { ... }`, what can you access that external functions cannot?",
      [
        "Private `#fields` of instances and static private `#fields` of that class",
        "Local variables of callers",
        "Deleted properties",
        "Only public properties",
      ],
      0,
      "Static blocks share the class's private scope, enabling 'friend' accessors."
    ),
    q(
      "understand",
      "Why is calling `this.setup()` inside a base `constructor()` risky when subclasses override `setup()`?",
      [
        "Methods are undefined in constructors",
        "Subclass class fields have NOT been initialized yet while `Parent`'s constructor is still running",
        "`super()` throws",
        "It creates an infinite loop",
      ],
      1,
      "Overridden methods running during `super()` observe uninitialized (`undefined`) subclass fields."
    ),
    q(
      "recall",
      "In `const Foo = class Bar { ... }`, where is the identifier `Bar` visible?",
      [
        "Globally",
        "Only inside the class body itself",
        "Throughout the entire module",
        "Nowhere",
      ],
      1,
      "Named class expressions bind their inner name strictly within the class body."
    ),
    q(
      "recall",
      "Which property on Stage 3 decorator `context` lets you run setup code once per instance or per class initialization?",
      ["context.onInit", "context.addInitializer", "context.hook", "context.after"],
      1,
      "context.addInitializer registers callbacks run during class/instance initialization."
    ),
    q(
      "understand",
      "Can an ES class have more than one `static { ... }` block?",
      [
        "No, at most one",
        "Yes—multiple static blocks run in top-to-bottom source order interleaved with static field initializers",
        "Only in subclasses",
        "Only in TypeScript",
      ],
      1,
      "Multiple static blocks and static fields execute sequentially in declaration order."
    ),
    qs(
      "You write `class Parent { static #id = 1; static getId() { return this.#id; } }` and `class Child extends Parent {}`.",
      "What happens when you call `Child.getId()`?",
      [
        "Returns 1",
        "Returns undefined",
        "Throws TypeError: Cannot read private member #id from an object whose class did not declare it",
        "Returns NaN",
      ],
      2,
      "`this` is `Child`, which lacks `Parent.#id`. Writing `Parent.#id` fixes it."
    ),
    q(
      "recall",
      "Which mechanism gives hard runtime privacy in a factory function vs an ES class?",
      [
        "WeakMap in both",
        "Lexical closure variables in factories; `#private` fields in classes",
        "Symbol keys in both",
        "Object.freeze in both",
      ],
      1,
      "Both lexical closures and `#private` class fields cannot be accessed from outside."
    ),
  ],
  takeaways: [
    "Use `ClassName.#privateStatic` inside static methods, never `this.#privateStatic`.",
    "Respect `super()` field initialization order and Stage 3 `(value, context)` decorators.",
    "Pick classes for shared prototypes / `instanceof`; pick factories for `this`-free services.",
  ],
  next: {
    id: "m35-interview",
    title: "Module 35 interview questions",
    why: "Practise answering static block, decorator, and class vs factory interview questions.",
  },
});
