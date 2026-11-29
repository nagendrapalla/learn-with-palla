import {
  lesson,
  p,
  note,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m34-species-and-brand",
  n: 133,
  module: 34,
  title: "Symbol.species, TypedArray hierarchy and brand checks",
  subtitle: "Species pattern, Array subclassing, TypedArray chain and #field in obj check.",
  intro:
    "Built-in collections like Array, Map, and TypedArray have internal slots and subclassing rules. Symbol.species lets a subclass control what constructor methods like .map() or .slice() return, while ES2022's `#field in obj` lets you perform an exact, unspoofable brand check.",
  objectives: [
    "Use static get [Symbol.species]() on Array/Promise subclasses",
    "Understand TypedArray's shared %TypedArray%.prototype hierarchy",
    "Perform unspoofable brand checks with `#field in obj`",
  ],
  parts: [
    part(
      "01",
      "Subclassing built-ins and Symbol.species",
      3,
      p(
        "When you subclass `Array` (`class List extends Array`), calling `list.map(...)` or `list.filter(...)` normally returns another `List`. If you want derived methods to return a plain `Array` instead, define `static get [Symbol.species]() { return Array; }`."
      ),
      code(
        `class NamedArray extends Array {
  static get [Symbol.species]() {
    return Array;
  }
}

const na = new NamedArray(1, 2, 3);
const mapped = na.map((x) => x * 10);
console.log(na instanceof NamedArray, mapped instanceof NamedArray, Array.isArray(mapped));`,
        `true false true`
      )
    ),
    part(
      "02",
      "TypedArray hierarchy and #brand checks",
      3,
      p(
        "Every TypedArray (`Uint8Array`, `Float64Array`, `Int32Array`, etc.) inherits common methods (`.map`, `.subarray`, `.set`) from a hidden shared `%TypedArray%.prototype` (`Object.getPrototypeOf(Uint8Array.prototype)`)."
      ),
      p(
        "Meanwhile, checking `#secret in obj` (ES2022) verifies whether `obj` truly has that class's private internal field—immune to `Object.create()` or spoofed properties!"
      ),
      code(
        `class Token {
  #id;
  constructor(id) {
    this.#id = id;
  }
  static isToken(obj) {
    return obj !== null && typeof obj === "object" && #id in obj;
  }
}

const real = new Token("abc");
const fake = Object.create(Token.prototype);
console.log(Token.isToken(real), Token.isToken(fake));`,
        `true false`
      ),
      note(
        "Why #field in obj beats instanceof",
        "Object.create(Token.prototype) passes `fake instanceof Token`, yet lacks the #id private slot (causing #id access to throw TypeError). `#id in obj` returns false cleanly without throwing."
      )
    ),
  ],
  mistakes: [
    {
      title: "Relying on `instanceof` to guarantee private fields exist",
      body: "Object.create(MyClass.prototype) passes `instanceof MyClass` without running the constructor or initializing `#private` fields. Use `#field in obj`.",
    },
    {
      title: "Passing a primitive to `#field in val`",
      body: "`#field in null` or `#field in 42` throws TypeError (`in` requires an object). Guard with `typeof obj === 'object' && obj !== null` first.",
    },
  ],
  exercises: [
    ex(
      "m34-e3",
      "code",
      "Brand-checked Money class",
      "Write `class Money` with private `#cents` and a static `Money.isMoney(val)` method using `#cents in val` (guarded against non-objects/null) plus `add(other)` that throws `TypeError` if `!Money.isMoney(other)`.",
      `class Money {
  // #cents, static isMoney(val), add(other)
}`,
      `true false 150`,
      [
        "In `static isMoney(val)`, return `(typeof val === 'object' && val !== null) && #cents in val`.",
        "In `add(other)`, check `if (!Money.isMoney(other)) throw new TypeError('Expected Money')`.",
      ],
      `export class Money {
  #cents;
  constructor(cents) {
    this.#cents = cents;
  }
  get cents() {
    return this.#cents;
  }
  static isMoney(val) {
    return typeof val === "object" && val !== null && #cents in val;
  }
  add(other) {
    if (!Money.isMoney(other)) throw new TypeError("Expected Money");
    return new Money(this.#cents + other.#cents);
  }
}

const a = new Money(100);
const b = new Money(50);
const fake = Object.create(Money.prototype);
console.log(Money.isMoney(a), Money.isMoney(fake), a.add(b).cents);`,
      "#cents in val verifies the genuine private slot created by the Money constructor, rejecting Object.create spoofs.",
      {
        starter: `export class Money {
  // TODO
}`,
        packCode: `export class Money {
  #cents;
  constructor(cents) {
    this.#cents = cents;
  }
  get cents() {
    return this.#cents;
  }
  static isMoney(val) {
    return typeof val === "object" && val !== null && #cents in val;
  }
  add(other) {
    if (!Money.isMoney(other)) throw new TypeError("Expected Money");
    return new Money(this.#cents + other.#cents);
  }
}`,
        tests: `const m1 = new ex.Money(100);
const m2 = new ex.Money(250);
const fake = Object.create(ex.Money.prototype);
assert.equal(ex.Money.isMoney(m1), true);
assert.equal(ex.Money.isMoney(fake), false);
assert.equal(ex.Money.isMoney(null), false);
assert.equal(m1.add(m2).cents, 350);
assert.throws(() => m1.add(fake), TypeError);`,
      }
    ),
  ],
  takeaways: [
    "static get [Symbol.species]() controls which constructor derived methods like .map() instantiate.",
    "All TypedArrays share a common %TypedArray%.prototype ancestor.",
    "`#field in obj` (with an object/non-null guard) provides an unspoofable brand check.",
  ],
  next: {
    id: "m34-review",
    title: "Module 34 review: brand-safe collection",
    why: "Consolidate prototype performance, descriptors, Symbol.species, and brand checks with a mini project and quiz.",
  },
});
