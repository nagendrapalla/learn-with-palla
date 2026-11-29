import { lesson, p, note, warn, code, part, ex } from "./_kit.js";

export default lesson({
  id: "m49-es2022-class",
  n: 193,
  module: 49,
  title: "ES2022 class features: private fields, static blocks and ergonomic brand checks",
  subtitle: "#field syntax, private methods, static blocks and #field in obj check.",
  intro:
    "ES2022 made class fields, `#private` fields and methods, `static` fields, `static {}` initialisation blocks, and `#field in obj` brand checks part of the official ECMAScript standard.",
  objectives: [
    "Declare public and `#private` instance/static fields and private methods",
    "Use `static { ... }` blocks for complex static class initialisation",
    "Check true instance branding safely using `#field in obj`",
  ],
  parts: [
    part(
      "01",
      "Public and #private fields and methods",
      4,
      p(
        "Class fields can be declared directly in the class body without `this.x = ...` inside `constructor()`. Prefixing a field or method with `#` makes it genuinely private — inaccessible from outside the class body or subclasses."
      ),
      code(
        `class Wallet {
  #balance = 0;

  constructor(initial = 0) {
    this.#balance = initial;
  }

  #validate(amount) {
    if (amount <= 0) throw new RangeError('Amount must be positive');
  }

  deposit(amount) {
    this.#validate(amount);
    this.#balance += amount;
  }

  get balance() {
    return this.#balance;
  }
}

const w = new Wallet(50);
w.deposit(25);
console.log(w.balance);`,
        `75`
      )
    ),
    part(
      "02",
      "Static initialization blocks and #field in obj",
      3,
      p(
        "A `static { ... }` block runs once when the class is evaluated and can access private static fields. `#field in obj` tests whether `obj` actually has that private field (an unforgeable brand check)."
      ),
      code(
        `class Token {
  static #registry = new Set();
  static defaultExpiry;
  #secret;

  static {
    this.defaultExpiry = 3600;
  }

  constructor(secret) {
    this.#secret = secret;
    Token.#registry.add(this);
  }

  static isToken(obj) {
    return #secret in obj;
  }
}

const t = new Token('abc');
console.log(Token.defaultExpiry, Token.isToken(t), Token.isToken({}));`,
        `3600 true false`
      )
    ),
  ],
  mistakes: [
    {
      title: "Accessing `this['#field']` dynamically",
      body: "Private `#` identifiers are lexical and not string property keys. `this['#balance']` looks up a public property literally named `'#balance'`, not the private field `#balance`.",
    },
  ],
  exercises: [
    ex(
      "m49-e2",
      "code",
      "Private counter with brand check",
      "Create class `Counter` with `#count = 0`, `inc()` incrementing `#count`, `value()` returning `#count`, and `static isCounter(x)` returning `#count in x`. Test `c.inc(); c.inc();` and `Counter.isCounter(c)` / `Counter.isCounter({})`.",
      `class Counter { /* ... */ }`,
      `2 true false`,
      [
        "Declare `#count = 0;` inside `class Counter`.",
        "In `static isCounter(x)`, return `#count in x;`.",
      ],
      `class Counter {
  #count = 0;
  inc() { this.#count++; }
  value() { return this.#count; }
  static isCounter(x) { return #count in x; }
}
const c = new Counter();
c.inc();
c.inc();
console.log(c.value(), Counter.isCounter(c), Counter.isCounter({}));`,
      "#count in x provides an unforgeable runtime brand check that cannot be spoofed by plain objects.",
      {
        starter: `class Counter {
  #count = 0;
  // inc, value, static isCounter
}`,
        packCode: `export class Counter {
  #count = 0;
  inc() { this.#count++; }
  value() { return this.#count; }
  static isCounter(x) { return #count in x; }
}`,
        tests: `const c = new ex.Counter(); c.inc(); c.inc();
assert.equal(c.value(), 2);
assert.equal(ex.Counter.isCounter(c), true);
assert.equal(ex.Counter.isCounter({}), false);`,
      }
    ),
  ],
  takeaways: [
    "`#field` and `#method()` enforce true runtime encapsulation — unlike TypeScript's compile-time `private`.",
    "`static {}` blocks handle multi-statement static setup with access to private static fields.",
    "`#field in obj` performs an unforgeable brand check without `try/catch`.",
  ],
  next: {
    id: "m49-es2022-other",
    title: "ES2022: at(), Object.hasOwn, Error cause, top-level await and /d flag",
    why: "Next, cover the rest of ES2022: negative indexing, safe hasOwn checks, Error.cause, and top-level await.",
  },
});
