import { lesson, p, note, warn, code, sh, part, ex, table, t } from "./_kit.js";

export default lesson({
  id: "m46-classes-modules",
  n: 183,
  module: 46,
  title: "Classes and ES modules",
  subtitle: "class syntax, extends, super, import/export and module design goals.",
  intro:
    "ES2015 classes are syntactic sugar over the prototype chain — the same mechanism, cleaner syntax. ES modules (`import`/`export`) are the native module system: static, async-capable, and tree-shakeable by design.",
  objectives: [
    "Define classes with constructors, methods, getters/setters, `static` members, and `extends`/`super`",
    "Use named and default `import`/`export`, re-exports, and dynamic `import()`",
    "Explain how classes map to prototypes and why ES modules are preferred over CommonJS",
  ],
  parts: [
    part(
      "01",
      "ES2015 class syntax",
      3,
      p(
        "The `class` keyword defines a constructor and prototype methods in one block. `extends` sets up the prototype chain; `super()` calls the parent constructor."
      ),
      code(
        `class Animal {
  #name; // private field (ES2022, but widely supported)
  constructor(name) { this.#name = name; }
  get name() { return this.#name; }
  speak() { return \`\${this.#name} makes a sound.\`; }
  static create(name) { return new this(name); }
}

class Dog extends Animal {
  speak() { return \`\${this.name} barks.\`; }
}

const d = Dog.create('Rex');
console.log(d.speak());
console.log(d instanceof Animal);`,
        `Rex barks.\ntrue`
      ),
      note(
        "Classes are prototype sugar",
        "`class Dog extends Animal` sets `Object.getPrototypeOf(Dog.prototype) === Animal.prototype`. The prototype chain is unchanged — classes just express it declaratively."
      )
    ),
    part(
      "02",
      "ES modules: import and export",
      3,
      p(
        "ES modules are file-scoped. Each file explicitly exports what it shares (`export`) and imports what it needs (`import`). They are always in strict mode, and exports are live bindings — not copies."
      ),
      code(
        `// math.mjs
export function add(a, b) { return a + b; }
export function multiply(a, b) { return a * b; }
export default function square(n) { return n * n; }

// main.mjs
// import square, { add, multiply } from './math.mjs';
// console.log(add(2, 3));       // 5
// console.log(square(4));       // 16

// Inline demo without actual files:
const math = (() => {
  function add(a, b) { return a + b; }
  function square(n) { return n * n; }
  return { add, square };
})();
console.log(math.add(2, 3));
console.log(math.square(4));`,
        `5\n16`
      ),
      table(
        ["", "CommonJS", "ES Modules"],
        ["Syntax", "`require` / `module.exports`", "`import` / `export`"],
        ["Loading", "Synchronous", "Async (spec)"],
        ["Exports", "Value copy at require time", "Live bindings"],
        ["Tree-shaking", "No", "Yes"],
        ["Top-level await", "No", "Yes (ES2022)"]
      )
    ),
    part(
      "03",
      "Dynamic import and re-exports",
      2,
      p(
        "`import()` returns a Promise, enabling lazy loading of modules at runtime. Re-exports (`export { x } from './m'`) compose module APIs without importing into the current scope."
      ),
      code(
        `// Dynamic import — loads only when needed
async function loadUtils() {
  // In real code: const { helper } = await import('./utils.mjs');
  // Simulated:
  const utils = await Promise.resolve({ helper: (s) => s.trim() });
  console.log(utils.helper('  hello  '));
}
loadUtils();`,
        `hello`
      )
    ),
  ],
  mistakes: [
    {
      title: "Calling `super()` after `this` access in a subclass constructor",
      body: "In a derived class, `this` is only available after `super()` is called. Accessing `this.name` before `super()` throws `ReferenceError: Must call super constructor in derived class before accessing 'this'`.",
    },
    {
      title: "Circular imports causing `undefined` exports",
      body: "ES module circular imports are allowed but can produce `undefined` values if the imported binding is read before the exporting module has finished executing. Restructure to avoid cycles.",
    },
  ],
  exercises: [
    ex(
      "m46-e4",
      "code",
      "Shape class hierarchy",
      "Create a base class `Shape` with `constructor(color)` and `describe()` returning `'A color shape'`. Extend it as `Circle(color, radius)` overriding `describe()` to return `'A color circle with area X'` (area rounded to 2 decimal places). Create `new Circle('red', 5)` and log `describe()`.",
      `class Shape { /* ... */ }
class Circle extends Shape { /* ... */ }`,
      `A red circle with area 78.54`,
      [
        "In Shape: `this.color = color`; `describe()` returns `` `A ${this.color} shape` ``.",
        "In Circle: call `super(color)`; store `this.radius`.",
        "Circle's `describe()`: `(Math.PI * r * r).toFixed(2)`.",
      ],
      `class Shape {
  constructor(color) { this.color = color; }
  describe() { return \`A \${this.color} shape\`; }
}
class Circle extends Shape {
  constructor(color, radius) {
    super(color);
    this.radius = radius;
  }
  describe() {
    const area = (Math.PI * this.radius * this.radius).toFixed(2);
    return \`A \${this.color} circle with area \${area}\`;
  }
}
const c = new Circle('red', 5);
console.log(c.describe());`,
      "super(color) must come before this.radius — that is a strict requirement in derived class constructors.",
      {
        starter: `class Shape {
  constructor(color) { this.color = color; }
  describe() { return 'A shape'; }
}
class Circle extends Shape {
  constructor(color, radius) {
    super(color);
    this.radius = radius;
  }
  describe() { return 'circle'; }
}`,
        packCode: `export class Shape {
  constructor(color) { this.color = color; }
  describe() { return \`A \${this.color} shape\`; }
}
export class Circle extends Shape {
  constructor(color, radius) { super(color); this.radius = radius; }
  describe() { return \`A \${this.color} circle with area \${(Math.PI*this.radius**2).toFixed(2)}\`; }
}`,
        tests: `const c = new ex.Circle('red', 5);
assert.equal(c.describe(), 'A red circle with area 78.54');
assert.ok(c instanceof ex.Shape);`,
      }
    ),
  ],
  takeaways: [
    "ES2015 classes are syntax sugar — `extends` sets up `[[Prototype]]`, `super()` calls the parent constructor.",
    "ES modules use static `import`/`export`; they are always strict, live-binding, and tree-shakeable.",
    "`import()` enables lazy dynamic loading returning a Promise.",
  ],
  next: {
    id: "m46-promises-symbols",
    title: "Promises, Symbols, iterators and generators",
    why: "Next, the async foundation: ES2015 Promises, Symbol primitives, and the iteration protocol.",
  },
});
