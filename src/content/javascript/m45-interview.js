import { interview, a } from "./_kit.js";

export default interview({
  id: "m45-interview",
  module: 45,
  title: "Module 45 interview questions",
  about: "pre-ES6 JavaScript patterns, AMD vs CommonJS, and callback-based async",
  basic: [
    a(
      "What is strict mode and what does it prevent?",
      "basic",
      "Adding `'use strict';` at the top of a file or function enables a stricter runtime mode. It prevents accidental global variables (assigning to an undeclared variable throws a ReferenceError), disables the `with` statement, forbids duplicate parameter names, and makes `this` `undefined` in plain function calls instead of pointing to the global object.",
      `'use strict';
function greet(name) {
  // 'this' is undefined here in strict mode
  return 'Hello, ' + name;
}
console.log(greet('Ada')); // Hello, Ada`
    ),
    a(
      "What is an IIFE and why did pre-ES6 code use it?",
      "basic",
      "An IIFE (Immediately Invoked Function Expression) is a function defined and immediately called: `(function(){ ... })()`. Before ES6 modules, every script shared one global scope. An IIFE creates a private function scope, keeping variables out of the global namespace and preventing name collisions between scripts.",
      `var module = (function () {
  var private = 42;
  return { getValue: function () { return private; } };
})();
console.log(module.getValue()); // 42`
    ),
  ],
  intermediate: [
    a(
      "What is the difference between AMD and CommonJS?",
      "intermediate",
      "AMD (Asynchronous Module Definition, used by RequireJS) was designed for browsers where scripts must be loaded asynchronously over HTTP. `define(['dep'], factory)` declares dependencies and loads them non-blocking. CommonJS (`require` / `module.exports`) is synchronous — `require()` blocks until the file is read — which works in Node.js where files are on disk but would freeze a browser. ES6 modules replaced both with a standard native system.",
      `// CommonJS (Node.js)
// const math = require('./math');
// module.exports = { add };

// AMD (browser, RequireJS)
// define(['./math'], function(math) { ... });`
    ),
    a(
      "What is the callback pyramid of doom and how did it motivate Promises?",
      "intermediate",
      "The callback pyramid of doom is the deeply nested code that results from chaining multiple async callback operations: `fetchUser(id, function(err, user){ fetchPosts(user.id, function(err, posts){ ... }) })`. Each level of async adds another indent, error handling must be repeated at every level, and control flow is hard to follow. Promises flatten this into a chain of `.then()` calls, centralise error handling with `.catch()`, and later async/await made it look synchronous.",
      `// callback pyramid
fetchUser(1, function(err, user) {
  fetchPosts(user.id, function(err2, posts) {
    fetchComments(posts[0].id, function(err3, comments) {
      // 3 levels deep
    });
  });
});
// Promise chain
fetchUser(1)
  .then(user => fetchPosts(user.id))
  .then(posts => fetchComments(posts[0].id))
  .catch(handleError);`
    ),
  ],
  advanced: [
    a(
      "How do you migrate a jQuery-based codebase to vanilla JS incrementally without a full rewrite?",
      "advanced",
      "The key is incremental strangling. First, audit which jQuery APIs are used — often it is only selectors, `ajax`, and `on`. Replace `$.ajax` with `fetch`, `$.on` with `addEventListener`, and `$('.cls')` with `querySelectorAll`. Introduce a thin adapter module that wraps the jQuery calls in modern equivalents so the rest of the codebase keeps calling the same interface while you migrate one file at a time. Remove jQuery from the bundle only after all adapters are removed. Each phase is independently deployable and testable.",
      `// Adapter pattern for incremental migration
function $ajax(opts) {
  return fetch(opts.url, { method: opts.method || 'GET' })
    .then(r => r.json())
    .then(opts.success)
    .catch(opts.error);
}
// existing code calls $ajax exactly as before`
    ),
  ],
  takeaways: [
    "Strict mode catches common bugs and is automatic in ES6 modules.",
    "IIFE = private scope via function; AMD = async browser loading; CommonJS = synchronous Node.js.",
    "Callback pyramid motivated Promises; Promises motivated async/await.",
  ],
  next: {
    id: "m46-overview",
    title: "Module 46: ES6 / ECMAScript 2015",
    why: "Now step into 2015 and learn every major ES6 feature that redefined how JavaScript is written.",
  },
});
