// JavaScript course, Module 8 interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m08-interview",
  module: 8,
  title: "Module 8 interview questions",
  about: "function declarations vs expressions, hoisting, arrow functions and callbacks",
  basic: [
    a("What is the difference between a function declaration and a function expression?", "basic", [
      "A function declaration (`function f() {}`) is hoisted completely and can be called before its line in the file. A function expression (`const f = function() {}`) is assigned when execution reaches that line.",
    ]),
    a("What is a higher-order function?", "basic", [
      "A function that takes one or more functions as arguments (callbacks) or returns a function as its result.",
    ]),
    a("What is a pure function?", "basic", [
      "A function that always returns the same output for the same inputs and produces no observable side effects (no mutating arguments, global state, or I/O).",
    ]),
    a("Why must a recursive function have a base case?", "basic", [
      "Without a base case (and progress toward it), the function calls itself indefinitely until the call stack overflows with `RangeError`.",
    ]),
  ],
  intermediate: [
    a("When does a default parameter value activate in JavaScript?", "intermediate", [
      "Only when the argument is omitted or explicitly `undefined`. Passing `null`, `0`, `false`, or `\"\"` does NOT trigger the default.",
    ], code('const f = (x = 5) => x;\nconsole.log(f(undefined), f(null));', "5 null")),
    a("How do rest parameters (`...args`) differ from the legacy `arguments` object?", "intermediate", [
      "`...args` is a real `Array` containing only the remaining arguments and works in arrow functions. `arguments` is an array-like object unavailable in arrow functions.",
    ]),
    a("Why does `const make = x => { id: x }` return `undefined`?", "intermediate", [
      "Curly braces after `=>` are parsed as a function block, and `id:` is parsed as a label! Wrap the object literal in parentheses: `x => ({ id: x })`.",
    ]),
    a("What is an IIFE and why was it historically popular?", "intermediate", [
      "An Immediately Invoked Function Expression (`(() => { ... })()`) runs as soon as it is defined. Before ES6 block scope and ES modules, it was the primary way to create private scope without polluting globals.",
    ]),
    a("What happens if you pass `fn()` instead of `fn` as a callback?", "intermediate", [
      "`fn()` executes immediately and passes its return value instead of the function itself, usually causing a `TypeError` when the outer function tries to call it.",
    ]),
  ],
  advanced: [
    a("How does a named function expression (`const f = function g() {}`) behave?", "advanced", [
      "The name `g` is bound only inside the function's own body (useful for recursion and stack-trace labels), not in the enclosing scope.",
    ]),
    a("Can default parameter expressions reference earlier parameters?", "advanced", [
      "Yes! Default expressions evaluate left-to-right at call time, so `function rect(w, h = w)` sets `h` equal to `w` when `h` is omitted.",
    ]),
    a("Why shouldn't you rely on Tail Call Optimization (TCO) for deep recursion in Node.js or Chrome?", "advanced", [
      "Although ES2015 specified Proper Tail Calls, V8 and SpiderMonkey never shipped it (only JavaScriptCore/Safari did), so deep recursion still risks `RangeError` stack overflow.",
    ]),
    a("Why does separating pure functions from side effects simplify unit testing?", "advanced", [
      "Pure functions require no mocks, timers, or DOM setup—you simply call `fn(input)` and assert the return value.",
    ]),
  ],
  takeaways: [
    "Know hoisting differences, `=> ({ ... })`, `undefined`-only defaults, `...rest`, and V8's lack of TCO.",
  ],
  next: { id: "m09-overview", connection: "Continue to Module 9 to master JavaScript arrays, map/filter/reduce, spread, and destructuring." },
});
