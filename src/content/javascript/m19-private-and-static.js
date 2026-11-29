// JavaScript course, Module 19, Lesson 74: Private fields, private methods and static members.
import { lesson, p, warn, code, ex } from "./_kit.js";

export default lesson({
  id: "m19-private-and-static",
  n: 74,
  module: 19,
  title: "Private fields, private methods and static members",
  subtitle: "#field syntax, private methods, static fields and static methods",
  intro:
    "ES2022 introduced true language-enforced privacy using the `#` prefix (`#balance`, `#validate()`). Unlike `_balance` naming conventions, `#` fields cannot be read or mutated from outside the class—even via `Object.keys` or `Reflect`!",
  objectives: [
    "Declare and access `#private` fields and `#privateMethod()` inside a class",
    "Use `static` fields and `static` factory/utility methods on the class constructor itself",
    "Check whether an object is an instance with `#field in obj` (ergonomic brand check)",
  ],
  parts: [
    {
      id: "private-static",
      short: "#private & static",
      title: "#private encapsulation and static members",
      minutes: 3,
      blocks: [
        p("Private fields must be declared upfront in the class body (`#balance = 0;`). `static` members belong to the class itself (`User.createGuest()`), not to instances:"),
        code('class Wallet {\n  static currency = "USD";\n  #cents = 0;\n  constructor(cents = 0) { this.#cents = cents; }\n  deposit(c) { this.#cents += c; }\n  get balance() { return `${Wallet.currency} ${(this.#cents / 100).toFixed(2)}`; }\n  static fromDollars(d) { return new Wallet(Math.round(d * 100)); }\n}\nconst w = Wallet.fromDollars(12.5);\nw.deposit(250);\nconsole.log(w.balance, Object.keys(w).length);', "USD 15.00 0", { since: "2022", filename: "private-static.mjs" }),
        warn("Accessing #private outside throws SyntaxError", "Writing `w.#cents` outside `class Wallet` is a **parse-time `SyntaxError`**, not just `undefined`."),
      ],
    },
  ],
  mistakes: [
    { title: "Using `this.#x` inside a class without declaring `#x` in the class body", text: "Unlike public properties, `#x` must be declared inside `class { #x; ... }` first." },
  ],
  exercises: [
    ex(
      "predict-private-keys", "predict", "Private fields are invisible to Object.keys",
      "Decide what `Object.keys(new Secret(42))` prints.",
      'class Secret {\n  #val;\n  constructor(v) { this.#val = v; }\n  read() { return this.#val; }\n}\nconst s = new Secret(42);\nconsole.log(Object.keys(s).length, s.read());',
      "0 42",
      ["`#val` is not a string property on `s`, so `Object.keys(s)` is empty."],
      'class Secret {\n  #val;\n  constructor(v) { this.#val = v; }\n  read() { return this.#val; }\n}\nconst s = new Secret(42);\nconsole.log(Object.keys(s).length, s.read());',
      "`#private` fields are stored in internal private slots invisible to `Object.keys` and `JSON.stringify`.",
    ),
    ex(
      "predict-brand-check", "predict", "Ergonomic brand check (#field in obj)",
      "What does `Token.isToken(obj)` print?",
      'class Token {\n  #id = 1;\n  static isToken(obj) { return obj !== null && typeof obj === "object" && #id in obj; }\n}\nconsole.log(Token.isToken(new Token()), Token.isToken({}));',
      "true false",
      ["`#id in obj` (ES2022) safely checks whether `obj` has the `#id` private field."],
      'class Token {\n  #id = 1;\n  static isToken(obj) { return obj !== null && typeof obj === "object" && #id in obj; }\n}\nconsole.log(Token.isToken(new Token()), Token.isToken({}));',
      "`#field in obj` is an exact, unforgeable brand check.",
    ),
    ex(
      "fix-declare-private", "fix", "Declare #count before using it",
      "Assigning `this.#count = 0` without declaring `#count;` in the class body throws a `SyntaxError`. Add `#count;` at the top of the class.",
      'class Counter {\n  constructor() { this.#count = 0; }\n  inc() { return ++this.#count; }\n}\nconsole.log(new Counter().inc());',
      "1",
      ["Add `#count;` inside `class Counter {`."],
      'class Counter {\n  #count;\n  constructor() { this.#count = 0; }\n  inc() { return ++this.#count; }\n}\nconsole.log(new Counter().inc());',
      "All `#private` fields must be declared in the class body.",
      { verify: false, reason: "Starter code has a deliberate SyntaxError." },
    ),
    ex(
      "complete-static-factory", "complete", "Static factory method",
      "Replace `___` so `User.guest()` returns `new User(\"Guest\")`.",
      'class User {\n  constructor(name) { this.name = name; }\n  ___ guest() { return new User("Guest"); }\n}\nconsole.log(User.guest().name);',
      "Guest",
      ["Use the `static` keyword."],
      'class User {\n  constructor(name) { this.name = name; }\n  static guest() { return new User("Guest"); }\n}\nconsole.log(User.guest().name);',
      "`static` attaches `guest` to `User` itself rather than `User.prototype`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-id-sequence", "build", "Static counter + private ID",
      "Write `class Item` with `static #nextId = 1;`, private `#id`, `constructor(name)` assigning `this.#id = Item.#nextId++` and `this.name = name`, and `get id() { return this.#id; }`.",
      'class Item {\n  constructor(name) { this.name = name; }\n}\n\nconst a = new Item("x");\nconst b = new Item("y");\nconsole.log(a.id, b.id);',
      "1 2",
      ["Declare `static #nextId = 1;` and `#id;` inside `class Item`."],
      'class Item {\n  static #nextId = 1;\n  #id;\n  constructor(name) {\n    this.#id = Item.#nextId++;\n    this.name = name;\n  }\n  get id() {\n    return this.#id;\n  }\n}\n\nconst a = new Item("x");\nconst b = new Item("y");\nconsole.log(a.id, b.id);',
      "Combining `static #nextId` with instance `#id` creates an unforgeable auto-incrementing ID.",
      {
        starter: 'export class Item {\n  constructor(name) { this.name = name; }\n}',
        packCode: 'export class Item {\n  static #nextId = 1;\n  #id;\n  constructor(name) {\n    this.#id = Item.#nextId++;\n    this.name = name;\n  }\n  get id() {\n    return this.#id;\n  }\n}',
        tests: 'const a = new ex.Item("x");\nconst b = new ex.Item("y");\nassert.equal(b.id - a.id, 1);',
      },
    ),
    ex(
      "challenge-safe-bank", "challenge", "Encapsulated BankAccount with private validation",
      "Write `class BankAccount` with `#balance = 0;`, `#requirePos(n)` throwing `RangeError` if `n <= 0`, `deposit(n)`, `withdraw(n)` (throwing `RangeError` if `n > this.#balance`), and `get balance()`.",
      'class BankAccount {\n  get balance() { return 0; }\n}\n\nconst acc = new BankAccount();\nacc.deposit(100);\nacc.withdraw(30);\nconsole.log(acc.balance);',
      "70",
      ["Use `#requirePos(n) { if (n <= 0) throw new RangeError(\"Positive amount required\"); }`."],
      'class BankAccount {\n  #balance = 0;\n  #requirePos(n) {\n    if (n <= 0) throw new RangeError("Positive amount required");\n  }\n  deposit(n) {\n    this.#requirePos(n);\n    this.#balance += n;\n  }\n  withdraw(n) {\n    this.#requirePos(n);\n    if (n > this.#balance) throw new RangeError("Insufficient funds");\n    this.#balance -= n;\n  }\n  get balance() {\n    return this.#balance;\n  }\n}\n\nconst acc = new BankAccount();\nacc.deposit(100);\nacc.withdraw(30);\nconsole.log(acc.balance);',
      "Private methods like `#requirePos` keep validation internal without polluting the public API.",
      {
        starter: 'export class BankAccount {\n  get balance() { return 0; }\n}',
        packCode: 'export class BankAccount {\n  #balance = 0;\n  #requirePos(n) {\n    if (n <= 0) throw new RangeError("Positive amount required");\n  }\n  deposit(n) {\n    this.#requirePos(n);\n    this.#balance += n;\n  }\n  withdraw(n) {\n    this.#requirePos(n);\n    if (n > this.#balance) throw new RangeError("Insufficient funds");\n    this.#balance -= n;\n  }\n  get balance() {\n    return this.#balance;\n  }\n}',
        tests: 'const acc = new ex.BankAccount();\nacc.deposit(100);\nacc.withdraw(30);\nassert.equal(acc.balance, 70);\nassert.throws(() => acc.withdraw(100), RangeError);\nassert.throws(() => acc.deposit(-5), RangeError);',
      },
    ),
  ],
  takeaways: [
    "`#field` and `#method()` enforce true language-level privacy (invisible to `Object.keys`, `Reflect`, and subclasses).",
    "`static` attaches properties and methods to the class constructor itself.",
  ],
  next: { id: "m19-extends-and-super", connection: "Next, inherit and override behaviour with extends and super." },
  references: [
    { title: "MDN: Private properties", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_properties", note: "ES2022 private fields, methods and #in brand checks." },
  ],
});
