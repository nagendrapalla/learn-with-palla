import {
  lesson,
  p,
  note,
  code,
  part,
  ex,
  pack,
} from "./_kit.js";

export default lesson({
  id: "m41-well-known-symbols",
  n: 157,
  module: 41,
  packTitle: "Module 41 practice pack",
  title: "Well-known Symbols and custom overrides",
  subtitle: "Symbol.iterator, asyncIterator, toPrimitive, hasInstance, species, toStringTag and isConcatSpreadable.",
  intro:
    "JavaScript exposes internal language hooks as static properties on `Symbol`. Implementing `[Symbol.toPrimitive]`, `[Symbol.hasInstance]`, `[Symbol.toStringTag]`, or `[Symbol.isConcatSpreadable]` lets your objects customize how operators and built-ins treat them.",
  introExtra: [
    pack("m41", "Metaprogramming", "Well-known Symbols, Reflect receiver forwarding, Proxy traps and reactive store exercises."),
  ],
  objectives: [
    "Control numeric/string coercion with `[Symbol.toPrimitive](hint)`",
    "Customize `Object.prototype.toString.call(obj)` with `[Symbol.toStringTag]`",
    "Override `instanceof` behavior with `static [Symbol.hasInstance](val)`",
  ],
  parts: [
    part(
      "01",
      "Symbol.toPrimitive, toStringTag, and hasInstance",
      3,
      p(
        "`[Symbol.toPrimitive](hint)` receives `'number'`, `'string'`, or `'default'` depending on the operator (`+obj`, `` `${obj}` ``, `obj + 1`). `[Symbol.toStringTag]` customizes `Object.prototype.toString.call(x)` (`'[object Tag]'`)."
      ),
      code(
        `class Amount {
  constructor(value, currency) {
    this.value = value;
    this.currency = currency;
  }
  [Symbol.toPrimitive](hint) {
    return hint === "string" ? \`\${this.value} \${this.currency}\` : this.value;
  }
  get [Symbol.toStringTag]() {
    return "Amount";
  }
}

const price = new Amount(50, "USD");
console.log(+price, \`\${price}\`, Object.prototype.toString.call(price));`,
        `50 50 USD [object Amount]`
      )
    ),
    part(
      "02",
      "Symbol.hasInstance and Symbol.isConcatSpreadable",
      2,
      p(
        "`static [Symbol.hasInstance](instance)` lets a class or object define custom `instanceof` logic. Setting `[Symbol.isConcatSpreadable]: true` on an array-like object makes `arr.concat(obj)` flatten its elements instead of appending the whole object."
      ),
      code(
        `class EvenNumber {
  static [Symbol.hasInstance](val) {
    return typeof val === "number" && val % 2 === 0;
  }
}

console.log(4 instanceof EvenNumber, 5 instanceof EvenNumber);`,
        `true false`
      ),
      note(
        "Built-ins use Well-known Symbols too",
        "Strings implement `[Symbol.match]`, `[Symbol.replace]`, and `[Symbol.split]` hooks on RegExp objects—letting custom matcher objects plug into `str.match(customMatcher)`."
      )
    ),
  ],
  mistakes: [
    {
      title: "Returning an object instead of a primitive from `[Symbol.toPrimitive]`",
      body: "Symbol.toPrimitive MUST return a primitive (number, string, etc.); returning an object throws TypeError.",
    },
    {
      title: "Forgetting that `+` with two operands passes hint `'default'`",
      body: "`obj + 1` passes `hint === 'default'`, whereas `Number(obj)` or `-obj` passes `hint === 'number'`, and template literals pass `'string'`.",
    },
  ],
  exercises: [
    ex(
      "m41-e1",
      "code",
      "Custom Temperature coercion",
      "Write `class Celsius` taking `deg` in its constructor, returning `this.deg` for `'number'`/`'default'` and `` `${this.deg}°C` `` for `'string'` in `[Symbol.toPrimitive](hint)`, plus `[Symbol.toStringTag]` returning `'Celsius'`.",
      `class Celsius {
  // constructor(deg), [Symbol.toPrimitive](hint), get [Symbol.toStringTag]()
}`,
      `25 25°C [object Celsius]`,
      [
        "Check `hint === 'string'` in `[Symbol.toPrimitive](hint)`.",
        "Define `get [Symbol.toStringTag]() { return 'Celsius'; }`.",
      ],
      `export class Celsius {
  constructor(deg) {
    this.deg = deg;
  }
  [Symbol.toPrimitive](hint) {
    return hint === "string" ? \`\${this.deg}°C\` : this.deg;
  }
  get [Symbol.toStringTag]() {
    return "Celsius";
  }
}

const c = new Celsius(25);
console.log(+c, String(c), Object.prototype.toString.call(c));`,
      "Implementing Symbol.toPrimitive and Symbol.toStringTag integrates custom value objects smoothly with JS operators.",
      {
        starter: `export class Celsius {
  // TODO
}`,
        packCode: `export class Celsius {
  constructor(deg) {
    this.deg = deg;
  }
  [Symbol.toPrimitive](hint) {
    return hint === "string" ? \`\${this.deg}°C\` : this.deg;
  }
  get [Symbol.toStringTag]() {
    return "Celsius";
  }
}`,
        tests: `const c = new ex.Celsius(20);
assert.equal(c + 5, 25);
assert.equal(\`\${c}\`, "20°C");
assert.equal(Object.prototype.toString.call(c), "[object Celsius]");`,
      }
    ),
  ],
  takeaways: [
    "`[Symbol.toPrimitive](hint)` unifies numeric and string coercion.",
    "`[Symbol.toStringTag]` customizes `Object.prototype.toString.call()`.",
    "`static [Symbol.hasInstance]` customizes the `instanceof` operator.",
  ],
  next: {
    id: "m41-reflect",
    title: "The Reflect API",
    why: "Next, see how Reflect exposes JavaScript's internal object operations as clean functions.",
  },
});
