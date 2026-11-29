import { review, p, q, qs } from "./_kit.js";

export default review({
  id: "m45-review",
  module: 45,
  title: "Module 45 review: ES5 patterns modernised",
  intro:
    "Before ES2015, JavaScript developers relied on `var`, IIFEs, AMD, CommonJS, callbacks, and jQuery. This review cements those patterns and contrasts them with their modern equivalents.",
  objectives: [
    "Recall the ES3/ES5 feature timeline and strict mode rules",
    "Explain IIFE, AMD, and CommonJS module patterns from memory",
    "Describe the callback pyramid of doom and polyfilling strategies",
  ],
  ids: ["m45-es3-es5", "m45-pre-module-and-async", "m45-jquery-and-compat"],
  notes: {
    "m45-es3-es5": "Strict mode, Object.create, defineProperty and ES5 array methods.",
    "m45-pre-module-and-async": "IIFE pattern, AMD define(), CommonJS require() and callback nesting.",
    "m45-jquery-and-compat": "jQuery history, feature detection, polyfilling and IE11.",
  },
  project: {
    short: "ES5Moderniser",
    block: {
      title: "ES5Moderniser",
      description:
        "Write a pure-ES5 module (IIFE style) that accepts an array of callback-style tasks and runs them in sequence, collecting results into an array. Then re-implement the same logic using Promises to demonstrate the improvement.",
      solution: {
        code: `'use strict';

// ES5 IIFE module
var TaskRunner = (function () {
  function runSequential(tasks, done) {
    var results = [];
    var i = 0;
    function next(err) {
      if (err || i >= tasks.length) return done(err, results);
      tasks[i++](function (err2, result) {
        if (!err2) results.push(result);
        next(err2);
      });
    }
    next(null);
  }
  return { runSequential: runSequential };
})();

// Simulated async tasks (synchronous for demo)
var tasks = [
  function (cb) { cb(null, 'alpha'); },
  function (cb) { cb(null, 'beta'); },
  function (cb) { cb(null, 'gamma'); },
];

TaskRunner.runSequential(tasks, function (err, results) {
  console.log(results.join(', '));
});`,
        output: `alpha, beta, gamma`,
      },
    },
  },
  real: {
    lead: "Pre-ES6 patterns remain live in millions of lines of production code.",
    helps: [
      "Reading and debugging legacy jQuery plugins requires knowing the IIFE module pattern",
      "Node.js build tools (Grunt, older Gulp configs) use CommonJS require() throughout",
      "Understanding callback-async is mandatory for working with older Node.js core APIs like `fs.readFile`",
    ],
    title: "Migrating a jQuery plugin to vanilla ES2022",
    text:
      "A team maintained a jQuery datepicker plugin (ES5 IIFE, callback events). They migrated it in three phases: (1) extract the IIFE into a CommonJS module for testability, (2) replace DOM manipulation with native `querySelectorAll` and `addEventListener`, (3) convert callbacks to a Promise-based API. Each phase was independently deployable, reducing risk.",
    takeaway:
      "Pre-ES6 patterns can be modernised incrementally — you don't need a full rewrite.",
    tryIt: [
      "Pick one utility function from your codebase that uses `var` and callback style",
      "Rewrite it with `const`/`let`, arrow functions, and Promise returns",
      "Compare the line count and readability before and after",
    ],
  },
  quiz: [
    q("basic", "Which year did ECMAScript 5 ship?", ["2009", "1999", "2015", "2005"], 0, "ES5 shipped in December 2009, ten years after ES3 (1999)."),
    q("basic", "What does `'use strict';` prevent?", ["Accidental globals, duplicate params, `with`", "Arrow functions", "Prototype mutation", "Async callbacks"], 0, "Strict mode prevents undeclared variables becoming globals, duplicate parameter names, and the `with` statement."),
    q("basic", "What does `Object.create(proto)` return?", ["A new object with [[Prototype]] set to `proto`", "A copy of `proto`", "A frozen version of `proto`", "An array of proto's keys"], 0, "Object.create sets [[Prototype]] of the new object without calling a constructor."),
    q("basic", "Which ES5 array method returns a new array of transformed elements?", ["`map`", "`forEach`", "`reduce`", "`every`"], 0, "map returns a new array of the same length with each element transformed by the callback."),
    q("basic", "What does an IIFE stand for?", ["Immediately Invoked Function Expression", "Internal Interface Factory Expression", "Iterable Input Function Entry", "Implicit Invocation For Execution"], 0, "IIFE = Immediately Invoked Function Expression — a function defined and called at the same time."),
    q("basic", "What is the main purpose of the IIFE module pattern?", ["Create private scope to hide implementation details", "Speed up function execution", "Replace prototype inheritance", "Enable async loading"], 0, "An IIFE wraps code in a function scope, keeping variables private from the global scope."),
    q("intermediate", "What is the difference between AMD and CommonJS?", ["AMD is async (browser); CommonJS is sync (Node.js)", "AMD is for Node; CommonJS is for browsers", "They are identical, just different syntax", "AMD runs faster than CommonJS"], 0, "AMD's define() is designed for async browser loading; CommonJS require() is synchronous and was built for Node.js."),
    q("intermediate", "In CommonJS, if you do `module.exports = fn` and also `exports.name = 'x'`, what is exported?", ["`fn` — the `exports.name` assignment is lost", "`{ name: 'x' }` — module.exports is ignored", "Both, merged together", "An error is thrown"], 0, "Assigning a new value to module.exports breaks the exports reference; subsequent exports.x assignments are lost."),
    q("intermediate", "What is the error-first callback convention?", ["First argument is an error (or null); second is the result", "First argument is result; last is error handler", "The callback returns an Error object on failure", "throw is used instead of a callback argument"], 0, "Node.js standardised function(err, result) — if err is non-null, something went wrong; check it before using result."),
    q("intermediate", "Which technique is more robust: browser sniffing or feature detection?", ["Feature detection", "Browser sniffing", "Both are equally robust", "Neither — always polyfill everything"], 0, "Feature detection tests whether the API exists; browser sniffing relies on User-Agent strings which can be spoofed or change."),
    qs(
      "A codebase uses `$.ajax({url, success: fn, error: fn})` for all HTTP calls. jQuery is the only reason it is included.",
      "What is the best modernisation approach?",
      ["Replace `$.ajax` with `fetch()` and remove the jQuery dependency", "Keep jQuery — it has better browser support than fetch", "Rewrite in TypeScript first, then remove jQuery", "Add Axios alongside jQuery"],
      0,
      "fetch() is supported by all modern browsers and does everything $.ajax does. Removing jQuery saves ~30 KB minified+gzip."
    ),
    qs(
      "You have `Array.prototype.flatMap` polyfilled manually. A new team member asks why.",
      "What is the best explanation?",
      ["It was added for browsers that lacked native flatMap — a feature-detect-first polyfill", "It overrides native flatMap to fix a bug", "It's needed for Node.js compatibility", "It's a performance optimisation"],
      0,
      "Manual polyfills guard with `if (!Array.prototype.flatMap)` and add the missing method only where absent."
    ),
    q("advanced", "What was the main reason ES4 was never released?", ["Disagreements between browser vendors about scope of changes", "Security vulnerabilities", "Lack of interest from developers", "W3C blocked the release"], 0, "ES4 was abandoned in 2008 due to deep disagreements between Microsoft/Opera (smaller changes) and Mozilla/Adobe (larger overhaul). ES5 was a compromise."),
    q("advanced", "Why did polyfill.io serve different bundles to different browsers?", ["It inspected the User-Agent header to determine which APIs were missing", "It ran feature detection in the browser first, then fetched polyfills", "It served the full polyfill bundle to everyone", "It used CSS to conditionally load scripts"], 0, "polyfill.io reads the request's User-Agent on the CDN server and returns only polyfills for missing APIs in that browser version."),
    q("advanced", "What is the 'revealing module pattern' as distinct from the basic IIFE module?", ["It defines all helpers privately and returns references to selected ones", "It exposes all private variables through getters", "It uses `Object.defineProperty` to control access", "It is simply an IIFE that returns a class"], 0, "The revealing module pattern keeps all logic private and explicitly reveals only the chosen public API in the return object, making the public surface very clear."),
  ],
  takeaways: [
    "ES3 and ES5 established the patterns every JavaScript developer read for a decade.",
    "IIFE, AMD, and CommonJS each solved the absent-modules problem in different environments.",
    "Feature detection and polyfilling replaced browser sniffing as the professional standard.",
  ],
  next: {
    id: "m45-interview",
    title: "Module 45 interview questions",
    why: "Practise explaining pre-ES6 patterns aloud before moving to ES2015.",
  },
});
