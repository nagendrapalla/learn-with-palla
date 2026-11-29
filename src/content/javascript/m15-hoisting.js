// JavaScript course, Module 15, Lesson 60: var hoisting and function declaration hoisting.
import { lesson, p, warn, code, ex } from "./_kit.js";

export default lesson({
  id: "m15-hoisting",
  n: 60,
  module: 15,
  title: "var hoisting and function declaration hoisting",
  subtitle: "What hoisting really does, declaration vs initialization and common traps",
  intro:
    "Before executing a single line of a script or function, the JavaScript engine scans the scope in a **creation phase** and registers declarations. That is why `var` reads as `undefined` before its line and function declarations work above their definition.",
  objectives: [
    "Explain the two phases of execution: creation (binding registration) and execution (assignment)",
    "Predict `var` hoisting (`undefined`) vs `var fn = function() {}` (`TypeError` if called early)",
    "Explain why `var` inside an `if` block leaks to the enclosing function or module",
  ],
  parts: [
    {
      id: "creation-execution",
      short: "Creation vs execution",
      title: "How hoisting works in two phases",
      minutes: 3,
      blocks: [
        p("In the **creation phase**, the engine allocates bindings: `function` declarations are bound **with their function body**, whereas `var` declarations are bound and initialized to **`undefined`**. Only the declaration moves—assignments (`= ...`) stay in place for the **execution phase**:"),
        code('console.log(x);\nvar x = 5;\nconsole.log(x);\n\nconsole.log(say());\nfunction say() { return "hi"; }', "undefined\n5\nhi", { filename: "var-hoist.mjs" }),
        warn("var fn = function() {} trap", "If you write `fn(); var fn = () => {};`, `fn` is hoisted as `undefined`—so calling `fn()` throws `TypeError: fn is not a function`!"),
      ],
    },
  ],
  mistakes: [
    { title: "Using `var` inside `if` or `for` blocks", text: "`var` ignores `{ ... }` blocks and leaks into the whole enclosing function or module." },
  ],
  exercises: [
    ex(
      "predict-var-hoist", "predict", "var reads as undefined before its line",
      "Decide what this script prints before running it.",
      'function test() {\n  console.log(a);\n  var a = 10;\n  console.log(a);\n}\ntest();',
      "undefined\n10",
      ["`var a` is hoisted to the top of `test()` as `undefined`; `a = 10` runs later."],
      'function test() {\n  console.log(a);\n  var a = 10;\n  console.log(a);\n}\ntest();',
      "`var` declarations are initialized to `undefined` during the creation phase.",
    ),
    ex(
      "predict-var-shadow-hoist", "predict", "Local var shadows outer variable immediately",
      "What does `show()` print?",
      'const msg = "outer";\nfunction show() {\n  console.log(msg);\n  var msg = "inner";\n}\nshow();',
      "undefined",
      ["Because `var msg` is hoisted to the top of `show()`, `console.log(msg)` sees the local `msg` (`undefined`), not `\"outer\"`!"],
      'const msg = "outer";\nfunction show() {\n  console.log(msg);\n  var msg = "inner";\n}\nshow();',
      "This classic hoisting trap is another reason to use `const`/`let` instead of `var`.",
    ),
    ex(
      "fix-var-fn-expr", "fix", "Fix TypeError on hoisted var expression",
      "Calling `greet()` before `var greet = function() ...` throws `TypeError: greet is not a function`. Convert it to a function declaration `function greet() ...`.",
      'console.log(greet());\nvar greet = function () {\n  return "hello";\n};',
      "hello",
      ["Write `function greet() { return \"hello\"; }`."],
      'console.log(greet());\nfunction greet() {\n  return "hello";\n}',
      "Function declarations hoist with their body; `var` expressions hoist as `undefined`.",
      { verify: false, reason: "Starter code throws TypeError on purpose." },
    ),
    ex(
      "complete-hoist-order", "complete", "Function declaration wins before assignment",
      "Replace `___` with what `typeof val` prints inside `demo()` when `function val() {}` and `var val = 1;` share a function scope.",
      'function demo() {\n  console.log(typeof val);\n  var val = 1;\n  function val() {}\n}\ndemo();\n// Expected output: "___"',
      "function",
      ["Function declarations hoist ahead of `var` bindings, while `val = 1` has not run yet."],
      'function demo() {\n  console.log(typeof val);\n  var val = 1;\n  function val() {}\n}\ndemo();',
      "At the `console.log` line, `val` is the hoisted function, so `typeof val` is `\"function\"`.",
      { verify: false, reason: "Comment-only placeholder in starter." },
    ),
    ex(
      "build-hoist-safe", "build", "Replace var loop leak with let",
      "Write `collectSquares(n)` using `let` so it returns `[0, 1, 4, ..., (n-1)^2]` without leaking loop variables.",
      'function collectSquares(n) {\n  return [];\n}\n\nconsole.log(collectSquares(4).join(","));',
      "0,1,4,9",
      ["Use `for (let i = 0; i < n; i++) out.push(i * i);`."],
      'function collectSquares(n) {\n  const out = [];\n  for (let i = 0; i < n; i++) out.push(i * i);\n  return out;\n}\n\nconsole.log(collectSquares(4).join(","));',
      "`let` keeps `i` scoped strictly to the `for` loop.",
      {
        starter: 'export function collectSquares(n) {\n  return [];\n}',
        packCode: 'export function collectSquares(n) {\n  const out = [];\n  for (let i = 0; i < n; i++) out.push(i * i);\n  return out;\n}',
        tests: 'assert.deepEqual(ex.collectSquares(4), [0, 1, 4, 9]);\nassert.deepEqual(ex.collectSquares(0), []);',
      },
    ),
    ex(
      "challenge-var-vs-let-closures", "challenge", "Capture loop index per iteration",
      "Write `makeIndexGetters(count)` returning an array of `count` functions where `getters[i]()` returns `i`.",
      'function makeIndexGetters(count) {\n  return [];\n}\n\nconst fns = makeIndexGetters(3);\nconsole.log(fns.map((f) => f()).join(","));',
      "0,1,2",
      ["Use `for (let i = 0; i < count; i++) fns.push(() => i);`."],
      'function makeIndexGetters(count) {\n  const fns = [];\n  for (let i = 0; i < count; i++) {\n    fns.push(() => i);\n  }\n  return fns;\n}\n\nconst fns = makeIndexGetters(3);\nconsole.log(fns.map((f) => f()).join(","));',
      "Using `let` creates a fresh `i` binding per iteration, whereas `var` would make every function return `3`!",
      {
        starter: 'export function makeIndexGetters(count) {\n  return [];\n}',
        packCode: 'export function makeIndexGetters(count) {\n  const fns = [];\n  for (let i = 0; i < count; i++) {\n    fns.push(() => i);\n  }\n  return fns;\n}',
        tests: 'const fns = ex.makeIndexGetters(3);\nassert.deepEqual(fns.map((f) => f()), [0, 1, 2]);',
      },
    ),
  ],
  takeaways: [
    "`var` hoists and initializes to `undefined`; `function` declarations hoist with their body.",
    "Assignments stay in place; `let`/`const` avoid `var`'s block-leaking and loop-sharing traps.",
  ],
  next: { id: "m15-tdz", connection: "Next, dive into the Temporal Dead Zone (TDZ) for let and const." },
  references: [
    { title: "MDN: Hoisting", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Glossary/Hoisting", note: "Hoisting of var, function, let and const." },
  ],
});
