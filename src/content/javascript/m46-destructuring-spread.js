import { lesson, p, note, warn, code, part, ex, t } from "./_kit.js";

export default lesson({
  id: "m46-destructuring-spread",
  n: 182,
  module: 46,
  title: "Destructuring, default params, rest and spread",
  subtitle: "Array and object destructuring, parameter defaults, ...rest and ...spread.",
  intro:
    "Destructuring, default parameters, rest, and spread work together to make function signatures and data extraction far more concise. These four features appear in virtually every modern function signature and API.",
  objectives: [
    "Destructure arrays and objects in variable declarations, function parameters, and nested structures",
    "Provide default values for parameters and destructured bindings",
    "Use `...rest` to collect remaining elements and `...spread` to expand iterables",
  ],
  parts: [
    part(
      "01",
      "Array and object destructuring",
      3,
      p(
        "Destructuring extracts values from arrays by position or from objects by key name, binding them to local variables in a single statement."
      ),
      code(
        `// Array destructuring
const [first, second, ...rest] = [10, 20, 30, 40];
console.log(first, second, rest);

// Object destructuring with rename
const { name: userName, age = 25 } = { name: 'Ada' };
console.log(userName, age);`,
        `10 20 [ 30, 40 ]\nAda 25`
      ),
      code(
        `// Nested destructuring
const { address: { city, zip = '00000' } } = { address: { city: 'London' } };
console.log(city, zip);

// Swap without temp variable
let a = 1, b = 2;
[a, b] = [b, a];
console.log(a, b);`,
        `London 00000\n2 1`
      )
    ),
    part(
      "02",
      "Default parameters",
      3,
      p(
        "ES2015 allows function parameters to have default values. The default is evaluated when the argument is `undefined` — not when it is `null` or `0`."
      ),
      code(
        `function greet(name = 'stranger', greeting = 'Hello') {
  return \`\${greeting}, \${name}!\`;
}
console.log(greet());
console.log(greet('Ada'));
console.log(greet('Ada', 'Hi'));`,
        `Hello, stranger!\nHello, Ada!\nHi, Ada!`
      ),
      note(
        "null does not trigger defaults",
        "`greet(null)` passes `null` as `name` — the default is NOT used. Only `undefined` (or no argument) triggers the default value."
      )
    ),
    part(
      "03",
      "Rest parameters and spread operator",
      3,
      p(
        "`...rest` in a parameter list collects all remaining arguments into an array. `...spread` in a call or literal expands an iterable into individual elements."
      ),
      code(
        `// Rest: collect remaining args
function sum(first, ...others) {
  return others.reduce((acc, n) => acc + n, first);
}
console.log(sum(1, 2, 3, 4)); // 10

// Spread: expand array into call
const nums = [3, 1, 4, 1, 5];
console.log(Math.max(...nums));

// Spread to clone and merge
const a = { x: 1 };
const b = { y: 2 };
const merged = { ...a, ...b, z: 3 };
console.log(merged);`,
        `10\n5\n{ x: 1, y: 2, z: 3 }`
      )
    ),
    part(
      "04",
      "Destructuring in function parameters",
      2,
      p(
        "Combining destructuring with defaults in function signatures is the modern way to write config-object APIs."
      ),
      code(
        `function connect({ host = 'localhost', port = 5432, ssl = false } = {}) {
  return \`\${ssl ? 'ssl://' : ''}\${host}:\${port}\`;
}
console.log(connect());
console.log(connect({ host: 'db.prod', ssl: true }));`,
        `localhost:5432\nssl://db.prod:5432`
      )
    ),
  ],
  mistakes: [
    {
      title: "Destructuring `null` or `undefined` without a default",
      body: "`const { x } = null` throws `TypeError: Cannot destructure property 'x' of 'null'`. Always provide `= {}` for object parameters: `function f({ x } = {}) {}`.",
    },
    {
      title: "Spread creates a shallow copy",
      body: "`const copy = { ...original }` copies top-level keys only. Nested objects are still shared by reference. Use `structuredClone()` for a deep copy.",
    },
  ],
  exercises: [
    ex(
      "m46-e3",
      "code",
      "Config object with destructured defaults",
      "Write `createServer({ host, port, protocol } = {})` with defaults `host='localhost'`, `port=80`, `protocol='http'`. Return the URL string `protocol://host:port`. Test with no args and `{ host: 'api.dev', port: 443, protocol: 'https' }`.",
      `function createServer({ host, port, protocol } = {}) { /* ... */ }`,
      `http://localhost:80\nhttps://api.dev:443`,
      [
        "Add defaults: `{ host = 'localhost', port = 80, protocol = 'http' } = {}`.",
        "Return `` `${protocol}://${host}:${port}` ``.",
        "Call and log both cases.",
      ],
      `function createServer({ host = 'localhost', port = 80, protocol = 'http' } = {}) {
  return \`\${protocol}://\${host}:\${port}\`;
}
console.log(createServer());
console.log(createServer({ host: 'api.dev', port: 443, protocol: 'https' }));`,
      "The `= {}` outer default means calling with no argument works without TypeError.",
      {
        starter: `function createServer({ host, port, protocol } = {}) {
  // return url with defaults
}`,
        packCode: `export function createServer({ host = 'localhost', port = 80, protocol = 'http' } = {}) {
  return \`\${protocol}://\${host}:\${port}\`;
}`,
        tests: `assert.equal(ex.createServer(), 'http://localhost:80');
assert.equal(ex.createServer({ host: 'api.dev', port: 443, protocol: 'https' }), 'https://api.dev:443');`,
      }
    ),
  ],
  takeaways: [
    "Destructuring extracts array positions or object keys in one statement; nested destructuring works for deeply nested data.",
    "Default parameters only fire on `undefined` — not `null`, `0`, or `''`.",
    "`...rest` gathers remaining arguments into an array; `...spread` expands iterables into call sites or literals.",
  ],
  next: {
    id: "m46-classes-modules",
    title: "Classes and ES modules",
    why: "Next, ES2015 classes and native import/export — the syntax foundation of modern JavaScript projects.",
  },
});
