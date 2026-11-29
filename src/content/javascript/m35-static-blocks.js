import {
  lesson,
  p,
  note,
  warn,
  code,
  part,
  ex,
  pack,
} from "./_kit.js";

export default lesson({
  id: "m35-static-blocks",
  n: 134,
  module: 35,
  packTitle: "Module 35 practice pack",
  title: "Static blocks, private static and field initializer order",
  subtitle: "Static blocks, private static members and constructor vs field declaration timing.",
  intro:
    "ES2022 added `static { ... }` blocks for complex per-class initialization and private static fields (`static #secret`). At the same time, public/private class fields follow a strict initialization timeline relative to `super()` that can surprise developers.",
  introExtra: [
    pack("m35", "Advanced Classes", "Static blocks, field initialization order and factory vs class exercises."),
  ],
  objectives: [
    "Initialize static state and expose friend access using static blocks",
    "Avoid the `this.#privateStatic` inheritance TypeError",
    "Trace base field -> base constructor -> subclass field -> subclass constructor order",
  ],
  parts: [
    part(
      "01",
      "Static initialization blocks (ES2022)",
      3,
      p(
        "A `static { ... }` block executes **once** when the class declaration is evaluated. Inside it, `this` refers to the class constructor, and it has full access to private `#fields`—even allowing you to export a friend function that reads private internals without exposing them publicly."
      ),
      code(
        `let readSecret;

class Vault {
  #pin;
  static #registry = new Map();

  static {
    this.#registry.set("default", 0);
    readSecret = (vault) => vault.#pin;
  }

  constructor(pin) {
    this.#pin = pin;
    Vault.#registry.set("last", pin); // Use Vault.#registry, NOT this.#registry!
  }

  static getLast() {
    return Vault.#registry.get("last");
  }
}

const v = new Vault(4242);
console.log(readSecret(v), Vault.getLast());`,
        `4242 4242`,
        { since: "ES2022" }
      ),
      warn(
        "Always access private static fields via ClassName.#field, not this.#field",
        "If `class SubVault extends Vault {}` calls `SubVault.getLast()`, `this` inside `getLast()` is `SubVault`, which does NOT have `Vault.#registry`—causing a TypeError if you wrote `this.#registry`!"
      )
    ),
    part(
      "02",
      "Class field initialization order",
      3,
      p(
        "In `class Child extends Parent`, fields initialize in this exact order:\n1. `Parent` instance fields\n2. `Parent` constructor body\n3. `Child` instance fields (right after `super()` returns)\n4. `Child` constructor body\n\nBecause `Parent` constructor runs **before** `Child` fields are initialized, a method overridden by `Child` and called inside `Parent` constructor will see `Child`'s fields as `undefined`!"
      ),
      code(
        `class Base {
  baseField = "1: base field";
  constructor() {
    console.log(this.baseField);
    console.log("2: base constructor");
  }
}

class Child extends Base {
  childField = "3: child field";
  constructor() {
    super();
    console.log(this.childField);
    console.log("4: child constructor");
  }
}

new Child();`,
        `1: base field
2: base constructor
3: child field
4: child constructor`
      ),
      note(
        "Don't call overridable methods from constructors",
        "Calling `this.init()` from a base constructor runs before subclass class fields are even created."
      )
    ),
  ],
  mistakes: [
    {
      title: "Using `this.#staticField` inside an inherited static method",
      body: "SubClass.inheritedStaticMethod() binds `this` to SubClass, which lacks the parent's private static slot. Always reference ParentClass.#staticField directly.",
    },
    {
      title: "Assuming subclass class fields are set before super() returns",
      body: "Subclass fields are installed immediately AFTER super() finishes, before the rest of the subclass constructor body.",
    },
  ],
  exercises: [
    ex(
      "m35-e1",
      "code",
      "Safe static registry with friend accessor",
      "Write `class Session` with a private `#token`, a `static #count = 0`, a `static { ... }` block (or constructor) incrementing `Session.#count`, and `static getCount()` that works safely even on a subclass `class AdminSession extends Session {}`.",
      `class Session {
  // #token, static #count, static getCount() safe on subclasses
}`,
      `2 2`,
      [
        "Reference `Session.#count` (never `this.#count`) in constructor and `static getCount()`.",
      ],
      `export class Session {
  #token;
  static #count = 0;

  constructor(token) {
    this.#token = token;
    Session.#count++;
  }

  get token() {
    return this.#token;
  }

  static getCount() {
    return Session.#count;
  }
}

export class AdminSession extends Session {}

new Session("a");
new AdminSession("b");
console.log(Session.getCount(), AdminSession.getCount());`,
      "Using Session.#count instead of this.#count ensures AdminSession.getCount() never throws a private-field TypeError.",
      {
        starter: `export class Session {
  // TODO
}

export class AdminSession extends Session {}`,
        packCode: `export class Session {
  #token;
  static #count = 0;

  constructor(token) {
    this.#token = token;
    Session.#count++;
  }

  get token() {
    return this.#token;
  }

  static getCount() {
    return Session.#count;
  }
}

export class AdminSession extends Session {}`,
        tests: `const before = ex.Session.getCount();
new ex.Session("t1");
new ex.AdminSession("t2");
assert.equal(ex.Session.getCount(), before + 2);
assert.equal(ex.AdminSession.getCount(), before + 2);`,
      }
    ),
  ],
  takeaways: [
    "static { ... } blocks run once per class and have access to private `#fields`.",
    "Always reference `ClassName.#privateStatic` rather than `this.#privateStatic`.",
    "Base fields -> Base constructor -> Subclass fields -> Subclass constructor.",
  ],
  next: {
    id: "m35-decorators",
    title: "Class decorators and auto-accessors (stage 3)",
    why: "Next, see how standardized Stage 3 decorators wrap classes, methods, and auto-accessor fields.",
  },
});
