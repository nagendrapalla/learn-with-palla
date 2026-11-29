// JavaScript course, Module 8 review.
import { review, q, qs } from "./_kit.js";

export default review({
  id: "m08-review",
  module: 8,
  title: "Module 8 review: functions and calculator",
  intro:
    "Review function declarations vs expressions, hoisting, arrow functions, default and rest parameters, callbacks, pure functions, and recursion.",
  objectives: [
    "Predict hoisting behaviour for declarations vs `const` function expressions",
    "Write concise arrow functions, default params, and `...rest` parameters",
    "Build higher-order functions, pure helpers, and recursive functions",
  ],
  ids: [
    "m08-declarations-expressions",
    "m08-arrow-and-parameters",
    "m08-first-class-and-callbacks",
    "m08-scope-and-recursion",
  ],
  notes: [
    "Declarations hoist with body; const expressions stay in TDZ; IIFE.",
    "Arrow syntax, ({ obj }) return, default = only on undefined, ...rest.",
    "First-class functions, callbacks and functions returning functions.",
    "Pure functions without side effects and recursion with base cases.",
  ],
  project: {
    short: "FunctionCalc dispatch",
    block: {
      title: "FunctionCalc Dispatch",
      goal: "Build a pure `calc(op, ...nums)` dispatcher using a `Map` of operation functions (`add`, `mul`, `avg`) so `calc(\"add\", 1, 2, 3)` returns `6`.",
      requirements: [
        "Store operation functions in a `Map`",
        "Use rest parameters `...nums`",
        "Return `null` for unknown operations or empty `nums`",
      ],
      steps: [
        "Create `OPS = new Map([[\"add\", ...], [\"mul\", ...], [\"avg\", ...]])`.",
        "Implement `calc(op, ...nums)`.",
      ],
      starter: 'function calc(op, ...nums) {\n  return null;\n}\nconsole.log(calc("add", 1, 2, 3), calc("mul", 2, 3, 4));',
      stretch: [
        "Add `\"min\"` and `\"max\"` operations.",
      ],
      solution: {
        code: 'const OPS = new Map([\n  ["add", (nums) => nums.reduce((a, b) => a + b, 0)],\n  ["mul", (nums) => nums.reduce((a, b) => a * b, 1)],\n  ["avg", (nums) => nums.reduce((a, b) => a + b, 0) / nums.length],\n]);\nfunction calc(op, ...nums) {\n  const fn = OPS.get(op);\n  if (!fn || nums.length === 0) return null;\n  return fn(nums);\n}\nconsole.log(calc("add", 1, 2, 3), calc("mul", 2, 3, 4), calc("avg", 10, 20));',
        output: "6 24 15",
        explanation: "First-class functions stored in a `Map` keep `calc` extensible without a long `switch`.",
      },
    },
  },
  real: {
    lead: "Pure functions and higher-order callbacks are the building blocks of testable JavaScript libraries and UI event handlers.",
    helps: [
      "Pure functions need zero mocking—pass inputs, assert output.",
      "Returning `([ ...arr ])` instead of mutating prevents subtle state-sharing bugs.",
    ],
    title: "Why `Array.sort()` in-place mutation caused subtle UI bugs",
    text: "Calling `items.sort(...)` inside a helper mutates the caller's array in place, which breaks components or caches that compare array references. Using `[...items].sort(...)` or ES2023 `items.toSorted(...)` keeps the helper pure.",
    takeaway: "Never mutate array/object arguments unless the function's explicit job is in-place mutation.",
    tryIt: [
      "Write a pure `compose(f, g)` helper and test it in Node.js.",
    ],
  },
  quiz: [
    q("basic", "Which function form can be called BEFORE the line where it is defined?", ["const fn = () => {}", "const fn = function() {}", "function fn() {}", "All of them"], 2, "Function declarations hoist both their name and body."),
    q("basic", "What does a function return if it finishes without executing a `return` statement?", ["null", "0", "undefined", "false"], 2, "Functions with no `return` value implicitly return `undefined`."),
    q("basic", "Which syntax correctly returns an object `{ x: 1 }` from a concise arrow function?", ["() => { x: 1 }", "() => ({ x: 1 })", "() => [ x: 1 ]", "() => return { x: 1 }"], 1, "Parentheses tell JS `{ x: 1 }` is an object literal, not a function block."),
    q("basic", "What type is the `...rest` parameter inside a function?", ["Arguments object", "Plain object", "Real Array", "Set"], 2, "Rest parameters always collect remaining arguments into a real `Array`."),
    q("basic", "What is a callback function?", ["A function that calls itself", "A function passed as an argument to another function to be invoked later", "A function with no parameters", "An IIFE"], 1, "Passing functions as arguments is the foundation of callbacks."),
    q("intermediate", "In `function f(x = 10) { return x; }`, what does `f(null)` return?", ["10", "null", "undefined", "Throws TypeError"], 1, "Default parameters only trigger when the argument is `undefined` (or omitted), NOT `null`."),
    q("intermediate", "Do arrow functions have their own `arguments` object?", ["Yes", "No", "Only in strict mode", "Only with rest params"], 1, "Arrow functions do not have an `arguments` binding; use `...args` instead."),
    q("intermediate", "What happens if you pass `fn()` instead of `fn` to `setTimeout(fn(), 100)`?", ["fn runs after 100ms", "fn runs immediately, and its return value is passed to setTimeout", "Throws SyntaxError", "Nothing runs"], 1, "`fn()` invokes `fn` right away instead of passing the function reference."),
    q("intermediate", "Which two conditions make a function 'pure'?", ["Short and fast", "Deterministic for same inputs AND no side effects", "Uses arrow syntax AND const", "Takes no arguments"], 1, "Pure functions depend only on their arguments and do not mutate external state."),
    q("intermediate", "What happens when a recursive function lacks a base case?", ["Returns undefined", "Throws RangeError: Maximum call stack size exceeded", "Returns null", "Converts to a loop automatically"], 1, "Infinite recursion fills the call stack and throws `RangeError`."),
    q("advanced", "Where must a rest parameter `...args` appear in a parameter list?", ["First", "Anywhere", "Last", "Only in arrow functions"], 2, "The rest parameter must always be the final parameter."),
    q("advanced", "What is the internal name in `const f = function myName() {};` useful for?", ["Calling `myName()` from outside the function", "Self-recursion and clearer stack traces without relying on the outer variable `f`", "Making `f` mutable", "Exporting two names"], 1, "`myName` is scoped only inside the function body itself."),
    qs("You write `const add = (a) => (b) => a + b;` and call `add(3)(4)`.", "What does it return?", ["7", "NaN", "undefined", "Throws TypeError"], 0, "`add(3)` returns `(b) => 3 + b`, and calling that with `4` returns `7`."),
    qs("A helper writes `function addItem(arr, x) { arr.push(x); return arr; }`.", "Is `addItem` pure?", ["Yes, because it returns arr", "No, because it mutates the caller's `arr` in place (a side effect)", "Only if arr is const", "Yes, in strict mode"], 1, "Mutating an argument is a side effect; returning `[...arr, x]` makes it pure."),
    q("advanced", "Does V8 perform guaranteed Tail Call Optimization (TCO) on recursive functions?", ["Yes, always", "No — deep recursion (100k+ frames) still risks stack overflow in V8/Node.js", "Only for arrow functions", "Only in strict mode"], 1, "Only JavaScriptCore (Safari) implements ES6 Proper Tail Calls; use loops for huge depths."),
  ],
  takeaways: [
    "Declarations hoist, arrows use `({ ... })` for object returns, defaults trigger only on `undefined`, and pure functions never mutate inputs.",
  ],
  next: { id: "m08-interview", connection: "Practise explaining functions, hoisting, and callbacks out loud in the Module 8 interview Q&A." },
});
