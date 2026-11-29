import { lesson, p, note, warn, code, sh, part, ex, table, t, ol } from "./_kit.js";

export default lesson({
  id: "m45-pre-module-and-async",
  n: 179,
  module: 45,
  title: "Pre-module patterns, AMD, CommonJS and callback async",
  subtitle: "IIFE namespacing, RequireJS, Node CommonJS, callback pyramid and Deferred objects.",
  intro:
    "Before ES6 modules, every JavaScript file shared a single global scope. Developers invented the IIFE module pattern to fake private scope, AMD (RequireJS) for browser async loading, and CommonJS for Node. Asynchronous work meant nested callbacks — a pattern so painful it drove the design of Promises.",
  objectives: [
    "Write IIFE module pattern with private state and a returned public API",
    "Read AMD `define()` and CommonJS `require()`/`module.exports` syntax",
    "Identify callback pyramid of doom and explain how it motivated Promises",
  ],
  parts: [
    part(
      "01",
      "The IIFE module pattern",
      3,
      p(
        "An Immediately Invoked Function Expression (IIFE) wraps code in a function that calls itself, creating a private scope. The returned object is the public API."
      ),
      code(
        `var Counter = (function () {
  var count = 0;        // private — invisible outside the IIFE

  return {
    increment: function () { count++; },
    decrement: function () { count--; },
    value: function () { return count; },
  };
})();

Counter.increment();
Counter.increment();
Counter.decrement();
console.log(Counter.value());
console.log(typeof count); // count is not accessible outside`,
        `1\nundefined`
      ),
      note(
        "Revealing module pattern",
        "A variation defines all helpers privately and 'reveals' only selected references: `return { increment, value }`. It prevents accidental public access while keeping the same IIFE structure."
      )
    ),
    part(
      "02",
      "AMD and RequireJS",
      3,
      p(
        "AMD (Asynchronous Module Definition) solved async loading in the browser. `define(['dep'], function(dep){ ... })` declares dependencies; RequireJS loaded them before invoking the factory."
      ),
      code(
        `// math.js (AMD module)
// define(id?, [deps], factory)
// define(['exports'], function (exports) {
//   exports.add = function (a, b) { return a + b; };
// });

// main.js
// require(['math'], function (math) {
//   console.log(math.add(2, 3));
// });

// Simulated: same logic without RequireJS runtime
var mathModule = (function () {
  function add(a, b) { return a + b; }
  return { add };
})();
console.log(mathModule.add(2, 3));`,
        `5`
      ),
      note(
        "AMD is still alive",
        "RequireJS is still used in legacy enterprise codebases. Webpack and Rollup both started life solving the same problem AMD tried to fix."
      )
    ),
    part(
      "03",
      "CommonJS — Node's module system",
      3,
      p(
        "Node.js adopted CommonJS from day one. `require()` is synchronous, `module.exports` is the exported value, and `exports` is a shorthand reference to `module.exports`."
      ),
      code(
        `// --- math.cjs (illustrative) ---
// module.exports = { add: (a, b) => a + b };
//
// --- app.cjs ---
// const math = require('./math.cjs');
// console.log(math.add(2, 3));

// Inline simulation of the CommonJS pattern
function requireMath() {
  var module = { exports: {} };
  module.exports.add = function (a, b) { return a + b; };
  return module.exports;
}
var math = requireMath();
console.log(math.add(7, 5));`,
        `12`
      ),
      warn(
        "CommonJS vs ES modules",
        "`require()` is synchronous and cannot be used at the top level of an ES module file. Node.js supports both but they don't mix freely — you cannot `require()` an ESM file."
      )
    ),
    part(
      "04",
      "Callback async and the pyramid of doom",
      3,
      p(
        "Before Promises, async operations used callbacks: `fs.readFile(path, function(err, data){ ... })`. Chaining several async calls produced deeply nested code known as the callback pyramid of doom."
      ),
      code(
        `// Simulated callback-style async (synchronous for demonstration)
function fetchUser(id, cb) {
  setTimeout(function () { cb(null, { id, name: 'Ada' }); }, 0);
}
function fetchPosts(userId, cb) {
  setTimeout(function () { cb(null, ['Post A', 'Post B']); }, 0);
}

fetchUser(1, function (err, user) {
  if (err) return console.error(err);
  fetchPosts(user.id, function (err2, posts) {
    if (err2) return console.error(err2);
    console.log(user.name, posts.length + ' posts');
  });
});`,
        `Ada 2 posts`
      ),
      note(
        "Error-first callbacks",
        "Node.js standardised `function(err, result)` — if `err` is non-null something went wrong. Every callback must check `if (err) return handleError(err);` before using `result`."
      )
    ),
  ],
  mistakes: [
    {
      title: "Forgetting to pass `this` into IIFEs",
      body: "Inside an IIFE, `this` is the global object (or `undefined` in strict mode). If you need the outer `this`, assign it: `var self = this;` before the IIFE.",
    },
    {
      title: "Mixing `exports` and `module.exports`",
      body: "If you do `module.exports = function() {}` and also `exports.name = ...`, the `exports` assignment is lost because `module.exports` now points to a different object.",
    },
  ],
  exercises: [
    ex(
      "m45-e3",
      "code",
      "IIFE counter module",
      "Create an IIFE that returns a counter object with `add(n)` and `total()` methods. `add(n)` accumulates `n` into a private variable. Call `add(10)`, `add(5)`, `add(3)`, then log `total()`.",
      `var counter = (function () {
  /* private state */
  return {
    add: function (n) { /* ... */ },
    total: function () { /* ... */ },
  };
})();`,
      `18`,
      [
        "Declare `var sum = 0;` inside the IIFE.",
        "`add(n)` does `sum += n`; `total()` returns `sum`.",
      ],
      `var counter = (function () {
  var sum = 0;
  return {
    add: function (n) { sum += n; },
    total: function () { return sum; },
  };
})();
counter.add(10);
counter.add(5);
counter.add(3);
console.log(counter.total());`,
      "The IIFE's closure keeps `sum` private; only the returned API can reach it.",
      {
        starter: `var counter = (function () {
  var sum = 0;
  return {
    add: function (n) { /* sum += n */ },
    total: function () { return 0; },
  };
})();`,
        packCode: `export function makeCounter() {
  var sum = 0;
  return {
    add: function (n) { sum += n; },
    total: function () { return sum; },
  };
}`,
        tests: `var c = ex.makeCounter(); c.add(10); c.add(5); c.add(3);
assert.equal(c.total(), 18);`,
      }
    ),
  ],
  takeaways: [
    "IIFEs create private scope and a public API — the essential pre-ES6 module pattern.",
    "AMD (`define`) solved async browser loading; CommonJS (`require`) is Node's synchronous module system.",
    "Callback nesting motivates Promises: each level of nesting in callbacks is one `.then()` chain link.",
  ],
  next: {
    id: "m45-jquery-and-compat",
    title: "jQuery as abstraction, polyfilling and feature detection",
    why: "See how jQuery bridged browser inconsistencies and what modern feature detection replaced it with.",
  },
});
