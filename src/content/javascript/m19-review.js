// JavaScript course, Module 19 review.
import { review, q, qs } from "./_kit.js";

export default review({
  id: "m19-review",
  module: 19,
  title: "Module 19 review: bank account hierarchy",
  intro:
    "Review ES6 `class` syntax, constructors, instance fields, `#private` fields and methods, `static` members, `extends`/`super`, mixins, and composition.",
  objectives: [
    "Encapsulate state with `#private` fields and validate via setters/methods",
    "Extend classes with `extends` and `super(...)`",
    "Choose cleanly between classes, mixins, and factory functions",
  ],
  ids: [
    "m19-class-basics",
    "m19-private-and-static",
    "m19-extends-and-super",
    "m19-mixins-and-factories",
  ],
  notes: [
    "class declarations, constructor(), instance fields and getters.",
    "#private fields/methods, #in brand checks and static members.",
    "extends, super() before this and super.method() overrides.",
    "Class-expression mixins and composition vs factory functions.",
  ],
  project: {
    short: "BankAccount hierarchy",
    block: {
      title: "BankAccount Hierarchy",
      goal: "Build `class Account` with `#balance`, `deposit(n)`, `withdraw(n)`, and `get balance()`, then `class SavingsAccount extends Account` adding `interestRate` and `applyInterest()`.",
      requirements: [
        "Store `#balance` privately in `Account`",
        "Call `super(initial)` in `SavingsAccount` before setting `this.interestRate`",
      ],
      steps: [
        "Implement `Account` with `#balance = 0;`.",
        "Implement `SavingsAccount extends Account` calling `this.deposit(...)` in `applyInterest()`.",
      ],
      starter: 'class Account {}\nclass SavingsAccount extends Account {}\nconsole.log(typeof Account);',
      stretch: [
        "Add a `static isAccount(obj)` brand check using `#balance in obj`.",
      ],
      solution: {
        code: 'class Account {\n  #balance = 0;\n  constructor(initial = 0) { if (initial > 0) this.#balance = initial; }\n  deposit(n) { if (n <= 0) throw new RangeError("Must be > 0"); this.#balance += n; }\n  get balance() { return this.#balance; }\n}\nclass SavingsAccount extends Account {\n  constructor(initial, rate) { super(initial); this.rate = rate; }\n  applyInterest() { this.deposit(Math.round(this.balance * this.rate)); }\n}\nconst s = new SavingsAccount(1000, 0.05);\ns.applyInterest();\nconsole.log(s.balance);',
        output: "1050",
        explanation: "`SavingsAccount` interacts with `#balance` cleanly through `Account`'s public `balance` getter and `deposit()` method.",
      },
    },
  },
  real: {
    lead: "ES2022 `#private` fields give library authors genuine encapsulation so internal refactoring never breaks downstream callers.",
    helps: [
      "Private `#fields` cannot be monkey-patched or accidentally serialized by `JSON.stringify`.",
      "`#field in obj` provides an unforgeable `isInstance` check even across iframes/realms.",
    ],
    title: "Why `_internal` conventions weren't enough for library authors",
    text: "Before `#private` fields, libraries prefixed internal fields with `_cache` or `_state`, yet callers still accessed or mutated them—making any internal rename a breaking change. Real `#private` fields make internal state invisible outside the class body.",
    takeaway: "Use `#private` fields for true internal invariants and keep `extends` shallow.",
    tryIt: [
      "Check `Object.keys(new Account(100))` in Node.js to confirm `#balance` is completely hidden.",
    ],
  },
  quiz: [
    q("basic", "What does `typeof MyClass` evaluate to?", ["\"class\"", "\"object\"", "\"function\"", "\"prototype\""], 2, "ES6 classes are constructor functions under the hood."),
    q("basic", "What happens if you call a `class` constructor without `new`?", ["Works like a factory", "Throws TypeError", "Returns undefined", "Mutates globalThis"], 1, "Classes enforce `new` and throw `TypeError` if called as a regular function."),
    q("basic", "Where do regular methods defined inside `class Foo { bar() {} }` live?", ["Directly on every instance", "On `Foo.prototype` (non-enumerable)", "On `Foo` (static)", "On `Object.prototype`"], 1, "Prototype methods are shared on `Foo.prototype`."),
    q("basic", "What does `#secret` inside a class provide?", ["A naming convention only", "Hard language-enforced privacy—inaccessible outside the class body", "Read-only public access", "Automatic JSON serialization"], 1, "Accessing `#secret` outside its declaring class is a `SyntaxError`."),
    q("basic", "In a `class Child extends Parent` constructor, when must `super(...)` be called?", ["At the end", "Before any access to `this`", "Only if Parent has arguments", "Never"], 1, "Touching `this` before `super()` throws `ReferenceError`."),
    q("intermediate", "Can a subclass `Child extends Parent` directly read `this.#secret` declared in `Parent`?", ["Yes", "No — `#private` fields are strictly private to the declaring class body", "Only in static methods", "Only with super.#secret"], 1, "Subclasses must use `Parent`'s public/protected methods or getters."),
    q("intermediate", "What does `static create()` attach `create` to?", ["Every instance", "`ClassName.prototype`", "The `ClassName` constructor itself", "globalThis"], 2, "Static methods live on the class constructor, not on instances."),
    q("intermediate", "Does `class Sub extends Base` inherit `Base`'s static methods?", ["No", "Yes — `Object.getPrototypeOf(Sub) === Base`", "Only if re-declared", "Only in Node.js"], 1, "`extends` links both prototypes and constructor prototypes."),
    q("intermediate", "What does `#id in obj` check (ES2022)?", ["Whether \"#id\" is a string key", "Whether `obj` was constructed with the class declaring `#id` (brand check)", "Whether obj is frozen", "Whether id is enumerable"], 1, "Ergonomic brand checks verify private slot presence without throwing."),
    q("intermediate", "Are `class` declarations hoisted like `function` declarations?", ["Yes, usable before their line", "They are hoisted into the Temporal Dead Zone—using them before their line throws `ReferenceError`", "Not hoisted at all", "Only static members hoist"], 1, "Classes behave like `let`/`const` with respect to the TDZ."),
    q("advanced", "When do public class fields (`x = 1;`) initialize in a subclass `extends Parent`?", ["Before `super()`", "Right after `super()` returns and before the rest of `Child`'s constructor body", "After Child's constructor finishes", "On first property read"], 1, "`super()` creates `this`, then `Child`'s field initializers run before the remaining constructor statements."),
    q("advanced", "Why does `class` body code never need `\"use strict\";`?", ["Classes ignore strict mode", "All code inside a `class` declaration or expression is automatically in strict mode", "Only methods are strict", "Only in .mjs"], 1, "ES2015 specifies strict mode for all class bodies."),
    qs("You write `class Box { #v = 1; }` and run `JSON.stringify(new Box())`.", "What does it return?", ["{\"#v\":1}", "{\"v\":1}", "\"{}\"", "Throws TypeError"], 2, "`#private` fields are not enumerable string properties, so `JSON.stringify` outputs `\"{}\"`."),
    qs("A mixin `const M = (Base) => class extends Base { ... };` is applied via `class X extends M(Y) {}`.", "What is `new X() instanceof Y`?", ["false", "true", "undefined", "Throws TypeError"], 1, "`Y.prototype` remains on `X`'s prototype chain."),
    q("advanced", "Why does `super.foo()` inside an overridden method work even if `this` is a grandchild instance?", ["super is dynamic", "`super` uses the method's `[[HomeObject]]` to look up `Parent.prototype.foo`, while keeping `this` bound to the grandchild instance", "super copies Parent methods", "super uses bind()"], 1, "`[[HomeObject]]` lets `super.foo()` step up cleanly from the defining class's prototype."),
  ],
  takeaways: [
    "`class` gives strict-mode prototype inheritance, `#private` slots, `static` helpers, and `super`.",
  ],
  next: { id: "m19-interview", connection: "Practise explaining ES6 classes, #private, and super out loud in the Module 19 interview Q&A." },
});
