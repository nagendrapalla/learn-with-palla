import { lesson, p, note, warn, code, part, ex, pack, table, ol, t } from "./_kit.js";

export default lesson({
  id: "m45-es3-es5",
  n: 178,
  module: 45,
  packTitle: "Module 45 practice pack",
  title: "ES3 and ES5: the foundation JavaScript ran on",
  subtitle: "1999–2009 baseline, ES5 strict mode, Object.create and new built-in methods.",
  intro:
    "ECMAScript 3 (1999) established the syntax most developers still recognise — functions, closures, prototype chains, and the `typeof` operator. ES5 (2009) added strict mode, getter/setter descriptors, `Object.create`, and a family of array iteration methods that are still ubiquitous today.",
  introExtra: [
    pack("m45", "JavaScript Before ES6", "ES5 patterns, IIFE modules, CommonJS, callback async and compat exercises."),
  ],
  objectives: [
    "Explain what ES3 established and what ES5 added",
    "Enable and benefit from strict mode",
    "Use `Object.create`, `Object.defineProperty`, and ES5 array methods",
  ],
  parts: [
    part(
      "01",
      "ECMAScript 3 — the lingua franca",
      3,
      p(
        "ES3 (December 1999) is the version every browser ran for a decade. It introduced regular expressions, `try/catch`, `typeof`, and prototype-based inheritance — the core language still present today."
      ),
      table(
        ["Feature", "Added in", "What it enabled"],
        ["Prototype chain", "ES1", "Shared methods via `[[Prototype]]`"],
        ["Closures / `var`", "ES1", "Function-scoped lexical capture"],
        ["Regular expressions", "ES3", "`/pattern/flags` literals and `RegExp`"],
        ["`try / catch / finally`", "ES3", "Structured error handling"],
        ["`typeof` / `instanceof`", "ES3", "Runtime type inspection"],
        ["Automatic Semicolon Insertion (ASI)", "ES3", "Semicolons inferred from newlines"]
      ),
      code(
        `// ES3 — var, closure, prototype
function Counter(start) {
  var count = start;          // var: function-scoped, hoisted
  this.increment = function () { count++; };
  this.value = function () { return count; };
}
var c = new Counter(0);
c.increment();
c.increment();
console.log(c.value());`,
        `2`
      ),
      note(
        "The 10-year gap",
        "ES4 was abandoned due to disagreements. ES5 arrived in 2009 — a full decade after ES3. The browser compatibility chaos of that era is why IE6 quirks still appear in legacy codebases."
      )
    ),
    part(
      "02",
      "ES5 strict mode",
      3,
      p(
        "Adding `'use strict';` at the top of a file or function enables a stricter parsing and runtime behaviour that catches common bugs and disables unsafe features."
      ),
      table(
        ["Strict mode catches", "Error type"],
        ["Undeclared variable `x = 1`", "`ReferenceError`"],
        ["`delete` a variable", "`SyntaxError`"],
        ["Duplicate parameter names", "`SyntaxError`"],
        ["`this` is `undefined` in sloppy functions", "Prevents accidental global pollution"],
        ["`with` statement", "`SyntaxError`"]
      ),
      code(
        `'use strict';
function add(a, b) {
  // undeclared variable would throw ReferenceError in strict mode
  return a + b;
}
console.log(add(3, 4));`,
        `7`
      ),
      warn(
        "Strict mode is per-script or per-function",
        "In ES5 you had to add `'use strict'` to every file or top-level function. ES6 modules are always strict — that's one reason modules were so desirable."
      )
    ),
    part(
      "03",
      "Object.create and property descriptors",
      3,
      p(
        "ES5 gave us `Object.create(proto)` to set the `[[Prototype]]` explicitly without `new`, and `Object.defineProperty` to control enumerability, writability, and configurability."
      ),
      code(
        `'use strict';
var animal = {
  describe: function () { return 'I am ' + this.name; }
};
var dog = Object.create(animal);
dog.name = 'Rex';
console.log(dog.describe());

// Non-writable property via defineProperty
var obj = {};
Object.defineProperty(obj, 'PI', { value: 3.14159, writable: false, enumerable: true });
console.log(obj.PI);`,
        `I am Rex\n3.14159`
      )
    ),
    part(
      "04",
      "ES5 array methods",
      3,
      p(
        "ES5 added `forEach`, `map`, `filter`, `reduce`, `some`, `every`, `indexOf`, and `Array.isArray` — the iteration API that replaced manual `for` loops."
      ),
      code(
        `var numbers = [1, 2, 3, 4, 5];
var evens = numbers.filter(function (n) { return n % 2 === 0; });
var doubled = evens.map(function (n) { return n * 2; });
var sum = doubled.reduce(function (acc, n) { return acc + n; }, 0);
console.log(evens);
console.log(sum);`,
        `[ 2, 4 ]\n12`
      ),
      note(
        "Older than you think",
        "These methods have been in every browser since 2010. The habit of installing `lodash` for `_.map` and `_.filter` was often unnecessary by 2012 — legacy instinct outlived the need."
      )
    ),
  ],
  mistakes: [
    {
      title: "`var` hoisting surprises",
      body: "`var` declarations are hoisted to function scope. A `var` inside a `for` loop leaks out — a classic pre-ES6 bug that `let` fixes.",
    },
    {
      title: "Forgetting that strict mode changes `this`",
      body: "In sloppy mode a plain function call sets `this` to the global object. Strict mode makes `this` `undefined`. Pre-ES6 code that relied on global `this` breaks in strict contexts.",
    },
  ],
  exercises: [
    ex(
      "m45-e1",
      "code",
      "Object.create inheritance",
      "Create a `vehicle` prototype object with a `describe()` method returning `'Vehicle: ' + this.type`. Create a `car` object via `Object.create(vehicle)`, set `car.type = 'Car'`, and log the result.",
      `var vehicle = { describe: function () { /* ... */ } };
var car = Object.create(vehicle);`,
      `Vehicle: Car`,
      [
        "Set `describe` to return `'Vehicle: ' + this.type`.",
        "After `Object.create(vehicle)`, assign `car.type = 'Car'`.",
        "Call `console.log(car.describe())`.",
      ],
      `var vehicle = {
  describe: function () { return 'Vehicle: ' + this.type; }
};
var car = Object.create(vehicle);
car.type = 'Car';
console.log(car.describe());`,
      "Object.create sets the [[Prototype]] of car to vehicle, so describe() finds this.type on the car instance.",
      {
        starter: `var vehicle = {
  describe: function () { /* return 'Vehicle: ' + this.type */ }
};
var car = Object.create(vehicle);
// set car.type and log car.describe()`,
        packCode: `export function makeVehicle() {
  var vehicle = { describe: function () { return 'Vehicle: ' + this.type; } };
  var car = Object.create(vehicle);
  car.type = 'Car';
  return car;
}`,
        tests: `assert.equal(ex.makeVehicle().describe(), 'Vehicle: Car');`,
      }
    ),
    ex(
      "m45-e2",
      "code",
      "ES5 array pipeline",
      "Given `[1,2,3,4,5,6]`, use `filter` to keep odd numbers, `map` to square them, and `reduce` to sum them. Log the total.",
      `var nums = [1, 2, 3, 4, 5, 6];`,
      `35`,
      [
        "Filter: `nums.filter(function(n){ return n%2!==0; })` → `[1,3,5]`.",
        "Map: `.map(function(n){ return n*n; })` → `[1,9,25]`.",
        "Reduce: `.reduce(function(a,n){ return a+n; }, 0)` → `35`.",
      ],
      `var nums = [1, 2, 3, 4, 5, 6];
var total = nums
  .filter(function (n) { return n % 2 !== 0; })
  .map(function (n) { return n * n; })
  .reduce(function (acc, n) { return acc + n; }, 0);
console.log(total);`,
      "Chaining filter → map → reduce is an ES5 functional pipeline — no arrow functions needed.",
      {
        starter: `var nums = [1, 2, 3, 4, 5, 6];
// filter odds, square them, sum
var total = 0;
console.log(total);`,
        packCode: `export function oddSquareSum(nums) {
  return nums
    .filter(function (n) { return n % 2 !== 0; })
    .map(function (n) { return n * n; })
    .reduce(function (acc, n) { return acc + n; }, 0);
}`,
        tests: `assert.equal(ex.oddSquareSum([1,2,3,4,5,6]), 35);
assert.equal(ex.oddSquareSum([2,4,6]), 0);`,
      }
    ),
  ],
  takeaways: [
    "ES3 (1999) established closures, `var`, prototype chains, and `try/catch`.",
    "ES5 (2009) added strict mode, `Object.create`, `Object.defineProperty`, and array iteration methods.",
    "Understanding ES5 patterns is essential for reading legacy code and senior JavaScript interviews.",
  ],
  next: {
    id: "m45-pre-module-and-async",
    title: "Pre-module patterns, AMD, CommonJS and callback async",
    why: "Next, see how developers solved the lack of native modules — with IIFEs, RequireJS, and CommonJS.",
  },
});
