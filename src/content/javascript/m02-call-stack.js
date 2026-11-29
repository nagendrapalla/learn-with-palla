// JavaScript course, Module 2, Lesson 6: The call stack and synchronous execution.
import { lesson, p, ul, t, note, warn, under, pack, code, ex } from "./_kit.js";

export default lesson({
  id: "m02-call-stack",
  n: 6,
  module: 2,
  packTitle: "Module 2: JavaScript Environment and Execution",
  title: "The call stack and synchronous execution",
  subtitle: "How JS executes one thing at a time, stack frames and stack overflow",
  intro:
    "JavaScript has one call stack, which means it executes one piece of code at a time from top to bottom. Knowing how frames are pushed onto and popped off the stack lets you read any error stack trace in seconds.",
  objectives: [
    "Trace Last-In, First-Out (LIFO) function execution on the call stack",
    "Read a JavaScript error stack trace from top frame to bottom frame",
    "Explain what causes a `RangeError: Maximum call stack size exceeded` (stack overflow)",
  ],
  introExtra: [
    pack("m02", "Module 2 practice pack", "Starter functions and Node tests for Module 2."),
  ],
  parts: [
    {
      id: "lifo",
      short: "The call stack",
      title: "One call stack, Last-In First-Out",
      minutes: 3,
      blocks: [
        p("Whenever you call a function, the engine creates a **stack frame** holding that call's local variables and return address, and pushes it onto the **call stack**. When the function returns, its frame is popped off and execution resumes in the caller."),
        code('function multiply(a, b) {\n  return a * b;\n}\n\nfunction square(n) {\n  return multiply(n, n);\n}\n\nconsole.log(square(4));', "16", { filename: "call-stack.mjs" }),
        ul(
          t("Step 1", "Top-level module frame pushes `square(4)` onto the stack."),
          t("Step 2", "`square(4)` pushes `multiply(4, 4)` onto the stack."),
          t("Step 3", "`multiply` returns `16` and pops; `square` returns `16` and pops; `console.log` prints `16`."),
        ),
      ],
    },
    {
      id: "stack-traces",
      short: "Stack traces",
      title: "Reading stack traces",
      minutes: 2,
      blocks: [
        p("When an error is thrown, `err.stack` captures a snapshot of the call stack from the innermost failing function (top) down to the entry point (bottom)."),
        code('function inner() {\n  throw new Error("boom");\n}\nfunction outer() {\n  inner();\n}\ntry {\n  outer();\n} catch (err) {\n  console.log(err.message);\n  console.log(err.stack.includes("inner") && err.stack.includes("outer"));\n}', "boom\ntrue", { filename: "stack-trace.mjs" }),
      ],
    },
    {
      id: "overflow",
      short: "Stack overflow",
      title: "Stack overflow",
      minutes: 2,
      blocks: [
        p("The call stack has a finite size (typically around 10,000 frames in V8). If a function calls itself endlessly without a base case, the stack fills up and V8 throws `RangeError: Maximum call stack size exceeded`."),
        warn("Infinite recursion", "Always ensure recursive functions make progress toward a base case that returns without recursing."),
        under("Why JavaScript is single-threaded",
          p("Having a single call stack means two functions never interleave mid-line on the same object. You never have to lock an array while iterating it synchronously."),
        ),
      ],
    },
  ],
  mistakes: [
    t("Reading stack traces bottom-to-top only", "The top line of the stack is where the error actually threw; the lines below show who called it."),
    t("Missing a base case in recursion", "Forgetting `if (n <= 0) return;` causes an immediate `RangeError` stack overflow."),
  ],
  exercises: [
    ex(
      "predict-stack-order", "predict", "Trace the call order",
      "Decide what this script prints before running it.",
      'function a() {\n  console.log("enter a");\n  b();\n  console.log("exit a");\n}\nfunction b() {\n  console.log("inside b");\n}\na();',
      "enter a\ninside b\nexit a",
      ["`a` pauses at `b()`, waits for `b` to finish and pop, then prints `exit a`."],
      'function a() {\n  console.log("enter a");\n  b();\n  console.log("exit a");\n}\nfunction b() {\n  console.log("inside b");\n}\na();',
      "LIFO execution means `b` must return before `a` can continue to `console.log(\"exit a\")`.",
    ),
    ex(
      "predict-trace-depth", "predict", "Count the return value",
      "What does `stepOne(5)` print?",
      'function stepTwo(x) {\n  return x + 10;\n}\nfunction stepOne(x) {\n  return stepTwo(x * 2);\n}\nconsole.log(stepOne(5));',
      "20",
      ["`5 * 2` is passed to `stepTwo`, which adds `10`."],
      'function stepTwo(x) {\n  return x + 10;\n}\nfunction stepOne(x) {\n  return stepTwo(x * 2);\n}\nconsole.log(stepOne(5));',
      "`stepOne(5)` calls `stepTwo(10)`, which returns `20`.",
    ),
    ex(
      "fix-infinite-recursion", "fix", "Fix the stack overflow",
      "This `countdown(n)` function overflows the call stack because it never stops. Add a base case so `countdown(3)` prints `3`, `2`, `1`.",
      'function countdown(n) {\n  console.log(n);\n  countdown(n - 1);\n}\ncountdown(3);',
      "3\n2\n1",
      ["Return immediately when `n <= 0` before calling `console.log`."],
      'function countdown(n) {\n  if (n <= 0) return;\n  console.log(n);\n  countdown(n - 1);\n}\ncountdown(3);',
      "Checking `if (n <= 0) return;` terminates recursion cleanly before the stack overflows.",
      { verify: false, reason: "Starter code overflows the stack on purpose." },
    ),
    ex(
      "complete-stack-catch", "complete", "Catch a stack overflow",
      "Replace `___` with the Error class name thrown when the call stack overflows so this prints `caught overflow`.",
      'function recurse() { return recurse(); }\ntry {\n  recurse();\n} catch (err) {\n  if (err instanceof ___) console.log("caught overflow");\n}',
      "caught overflow",
      ["V8 throws a `RangeError` on stack overflow."],
      'function recurse() { return recurse(); }\ntry {\n  recurse();\n} catch (err) {\n  if (err instanceof RangeError) console.log("caught overflow");\n}',
      "Maximum call stack size exceeded is a `RangeError`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-call-log", "build", "Record enter and exit order",
      "Write `traceCall(name, fn)` that returns an array `[\`enter:\${name}\`, fn(), \`exit:\${name}\`]`.",
      'function traceCall(name, fn) {\n  return [];\n}\n\nconsole.log(traceCall("work", () => "done").join(","));',
      "enter:work,done,exit:work",
      ["Call `fn()` in the middle element of the returned array."],
      'function traceCall(name, fn) {\n  return [`enter:${name}`, fn(), `exit:${name}`];\n}\n\nconsole.log(traceCall("work", () => "done").join(","));',
      "The array captures entry, inner execution, and exit in call-stack order.",
      {
        starter: 'export function traceCall(name, fn) {\n  return [];\n}',
        packCode: 'export function traceCall(name, fn) {\n  return [`enter:${name}`, fn(), `exit:${name}`];\n}',
        tests: 'assert.deepEqual(ex.traceCall("job", () => 42), ["enter:job", 42, "exit:job"]);',
      },
    ),
    ex(
      "challenge-sum-to", "challenge", "Recursive sum with base case",
      "Write `sumTo(n)` recursively so `sumTo(4)` returns `10` (`4 + 3 + 2 + 1`) and `sumTo(0)` returns `0`.",
      'function sumTo(n) {\n  return 0;\n}\n\nconsole.log(sumTo(4), sumTo(0));',
      "10 0",
      ["If `n <= 0` return `0`; otherwise return `n + sumTo(n - 1)`."],
      'function sumTo(n) {\n  if (n <= 0) return 0;\n  return n + sumTo(n - 1);\n}\n\nconsole.log(sumTo(4), sumTo(0));',
      "Each frame holds its own `n` until the base case `0` unwinds the stack.",
      {
        starter: 'export function sumTo(n) {\n  return 0;\n}',
        packCode: 'export function sumTo(n) {\n  if (n <= 0) return 0;\n  return n + sumTo(n - 1);\n}',
        tests: 'assert.equal(ex.sumTo(4), 10);\nassert.equal(ex.sumTo(0), 0);\nassert.equal(ex.sumTo(1), 1);',
      },
    ),
  ],
  takeaways: [
    "The call stack executes one frame at a time in Last-In, First-Out (LIFO) order.",
    "Error stack traces list active frames from the throw site at the top to the entry point at the bottom.",
    "Unbounded recursion triggers `RangeError: Maximum call stack size exceeded`.",
  ],
  next: { id: "m02-global-object", connection: "Next, look at the global object, module scope vs script scope, and Node.js globals." },
  references: [
    { title: "MDN: Call stack", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Glossary/Call_stack", note: "Visualizing stack frames and LIFO execution." },
  ],
});
