import { lesson, p, note, warn, code, part, ex, pack, table, t } from "./_kit.js";

export default lesson({
  id: "m46-syntax-features",
  n: 181,
  module: 46,
  packTitle: "Module 46 practice pack",
  title: "let, const, arrow functions and template literals",
  subtitle: "Block scope, arrow conciseness, template strings and the ES2015 mindset shift.",
  intro:
    "Three syntax changes in ES2015 immediately changed how JavaScript looked: `let` and `const` replaced `var` with block scoping, arrow functions replaced verbose `function` expressions for callbacks, and template literals replaced string concatenation with embedded expressions.",
  introExtra: [
    pack("m46", "ES6 / ECMAScript 2015", "Block scope, classes, modules, Promises, Symbols and ES2015 collection exercises."),
  ],
  objectives: [
    "Explain the difference between `var`, `let`, and `const` and choose the right one",
    "Write arrow functions and understand how they handle `this` differently",
    "Use template literals for multi-line strings and embedded expressions",
  ],
  parts: [
    part(
      "01",
      "let and const vs var",
      3,
      p(
        "`var` is function-scoped and hoisted. `let` and `const` are block-scoped and not accessible before their declaration (Temporal Dead Zone). `const` additionally requires an initialiser and prevents rebinding the variable."
      ),
      table(
        ["", "`var`", "`let`", "`const`"],
        ["Scope", "Function", "Block `{}`", "Block `{}`"],
        ["Hoisted", "Yes (undefined)", "Yes (TDZ)", "Yes (TDZ)"],
        ["Rebindable", "Yes", "Yes", "No"],
        ["Re-declarable", "Yes", "No", "No"]
      ),
      code(
        `{
  let x = 10;
  const y = 20;
  x = 15; // ok
  // y = 25; // TypeError: Assignment to constant variable
  console.log(x + y);
}
// console.log(x); // ReferenceError — x is block-scoped

for (let i = 0; i < 3; i++) {
  // each iteration gets its own binding of i
}
console.log('done');`,
        `35\ndone`
      )
    ),
    part(
      "02",
      "Arrow functions",
      3,
      p(
        "Arrow functions are concise function expressions. Crucially, they do not have their own `this` — they capture `this` from the surrounding lexical scope, solving the `self = this` antipattern."
      ),
      code(
        `const double = n => n * 2;
const add = (a, b) => a + b;
const greet = name => \`Hello, \${name}!\`;

console.log(double(5));
console.log(add(3, 4));
console.log(greet('Ada'));`,
        `10\n7\nHello, Ada!`
      ),
      code(
        `// Arrow functions capture outer 'this'
function Timer() {
  this.seconds = 0;
  // Without arrow function, 'this' inside setInterval would be undefined/global
  // setTimeout is simulated here with a direct call for Node demo
  const tick = () => { this.seconds++; };
  tick(); tick(); tick();
  console.log(this.seconds);
}
new Timer();`,
        `3`
      ),
      warn(
        "No arrow functions as methods",
        "Arrow functions do not have their own `this`. Never use an arrow as an object method if you need `this.name` — use a regular function or class method instead."
      )
    ),
    part(
      "03",
      "Template literals",
      3,
      p(
        "Template literals use backticks `` ` `` and allow embedded expressions with `${expr}`, multi-line strings, and tagged templates for custom processing."
      ),
      code(
        `const name = 'World';
const year = 2015;
const msg = \`Hello, \${name}!
ES\${year} shipped template literals.\`;
console.log(msg);`,
        `Hello, World!\nES2015 shipped template literals.`
      ),
      code(
        `// Tagged template: custom processing of template parts
function highlight(strings, ...values) {
  return strings.reduce((acc, str, i) =>
    acc + str + (values[i] !== undefined ? \`[\${values[i]}]\` : ''), '');
}
const a = 42, b = 'answer';
console.log(highlight\`The \${b} is \${a}\`);`,
        `The [answer] is [42]`
      )
    ),
  ],
  mistakes: [
    {
      title: "Using `const` for objects and expecting immutability",
      body: "`const` prevents rebinding the variable, not mutation of the object. `const obj = {}; obj.x = 1;` works fine. Use `Object.freeze()` for shallow immutability.",
    },
    {
      title: "Arrow function as a constructor",
      body: "Arrow functions cannot be called with `new` — they throw `TypeError: X is not a constructor`. Use a regular `function` or `class` for constructors.",
    },
  ],
  exercises: [
    ex(
      "m46-e1",
      "code",
      "Block scope and const",
      "Declare a `const` array `seasons = ['spring','summer','autumn','winter']`. Use a `for...of` loop with `const` to log each season capitalised (first letter uppercase).",
      `const seasons = ['spring', 'summer', 'autumn', 'winter'];`,
      `Spring\nSummer\nAutumn\nWinter`,
      [
        "Use `for (const s of seasons) { ... }`.",
        "Capitalise: `s[0].toUpperCase() + s.slice(1)`.",
      ],
      `const seasons = ['spring', 'summer', 'autumn', 'winter'];
for (const s of seasons) {
  console.log(s[0].toUpperCase() + s.slice(1));
}`,
      "const in a for...of gives each iteration its own block-scoped binding — no mutation needed.",
      {
        starter: `const seasons = ['spring', 'summer', 'autumn', 'winter'];
// for...of with const`,
        packCode: `export function capitalisedSeasons(arr) {
  return arr.map(s => s[0].toUpperCase() + s.slice(1));
}`,
        tests: `assert.deepEqual(ex.capitalisedSeasons(['spring','summer']), ['Spring','Summer']);`,
      }
    ),
    ex(
      "m46-e2",
      "code",
      "Tagged template for SQL escaping",
      "Write a tagged template `safe` that replaces each interpolated value with `?` and collects the values in an array. Return `{ sql, values }`. Test with `` safe`SELECT * FROM users WHERE id = ${42} AND role = ${'admin'}` ``.",
      `function safe(strings, ...vals) { /* ... */ }`,
      `SELECT * FROM users WHERE id = ? AND role = ?\n42,admin`,
      [
        "Build sql: `strings.reduce((acc, str, i) => acc + str + (i < vals.length ? '?' : ''), '')`.",
        "Return `{ sql, values: vals }` and log `result.sql` and `result.values`.",
      ],
      `function safe(strings, ...vals) {
  const sql = strings.reduce((acc, str, i) => acc + str + (i < vals.length ? '?' : ''), '');
  return { sql, values: vals };
}
const result = safe\`SELECT * FROM users WHERE id = \${42} AND role = \${'admin'}\`;
console.log(result.sql);
console.log(result.values.join(','));`,
      "Tagged templates receive the raw string parts and interpolated values separately — perfect for SQL parameter binding.",
      {
        starter: `function safe(strings, ...vals) {
  // build sql with ? placeholders and collect values
}`,
        packCode: `export function safe(strings, ...vals) {
  const sql = strings.reduce((acc, str, i) => acc + str + (i < vals.length ? '?' : ''), '');
  return { sql, values: vals };
}`,
        tests: `const r = ex.safe\`WHERE id = \${1} AND name = \${'Ada'}\`;
assert.equal(r.sql, 'WHERE id = ? AND name = ?');
assert.deepEqual(r.values, [1, 'Ada']);`,
      }
    ),
  ],
  takeaways: [
    "`let` and `const` are block-scoped; prefer `const` by default and `let` only when rebinding is needed.",
    "Arrow functions capture outer `this` lexically — use regular functions only where own `this` is needed.",
    "Template literals enable multi-line strings, embedded expressions, and tagged template processing.",
  ],
  next: {
    id: "m46-destructuring-spread",
    title: "Destructuring, default params, rest and spread",
    why: "Next, unpack arrays and objects elegantly and use rest/spread for variadic APIs.",
  },
});
