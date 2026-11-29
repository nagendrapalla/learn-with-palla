// JavaScript course, Module 7 interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m07-interview",
  module: 7,
  title: "Module 7 interview questions",
  about: "loops, for...of vs for...in, forEach and loop control",
  basic: [
    a("What is the difference between `while` and `do-while`?", "basic", [
      "`while` checks the condition before running the body (so it may run 0 times). `do-while` runs the body first and then checks the condition (so it always runs at least once).",
    ]),
    a("What is the difference between `break` and `continue`?", "basic", [
      "`break` terminates the innermost loop immediately. `continue` skips the rest of the current iteration and jumps to the next iteration.",
    ]),
    a("What is the difference between `for...of` and `for...in`?", "basic", [
      "`for...of` iterates **values** of any iterable (`Array`, `String`, `Map`, `Set`). `for...in` iterates enumerable string **keys** of an object, including inherited prototype keys.",
    ]),
    a("Can you use `for...of` directly on a plain object `{ a: 1 }`?", "basic", [
      "No, plain objects are not iterable and throw a `TypeError`. Use `Object.keys(obj)`, `Object.values(obj)`, or `Object.entries(obj)` with `for...of`.",
    ]),
  ],
  intermediate: [
    a("Why should you avoid `for...in` on arrays?", "intermediate", [
      "`for...in` yields string indices (`\"0\"`), visits extra non-index properties on the array or its prototype, and skips sparse holes unpredictably. Use `for...of` or a standard `for` loop instead.",
    ]),
    a("Why can't you `break` or `return` out of `Array.prototype.forEach()`?", "intermediate", [
      "`forEach` invokes a callback function for every element and ignores its return value. `return` inside the callback only acts like `continue` for that single element. Use `for...of` or `.find()` / `.some()` when you need early exit.",
    ], code('for (const n of [1, 2, 3]) {\n  if (n === 2) break;\n  console.log(n);\n}', "1")),
    a("How do you get both the index and element in a `for...of` loop?", "intermediate", [
      "Iterate `arr.entries()` and destructure `[index, value]`: `for (const [i, val] of arr.entries())`.",
    ]),
    a("How do you exit an outer loop from inside a nested inner loop?", "intermediate", [
      "Either attach a label (`outer: for (...)`) and call `break outer;`, or—usually cleaner—extract the nested loops into a helper function and `return` directly.",
    ]),
    a("How does `for...of` behave differently from `for (let i = 0; i < str.length; i++)` on emojis?", "intermediate", [
      "Indexing `str[i]` reads 16-bit UTF-16 code units, splitting surrogate-pair emojis like `\"🚀\"` in half. `for...of` iterates full Unicode code points (`\"🚀\"` in 1 step).",
    ]),
  ],
  advanced: [
    a("Why does `for (let i = 0; i < 3; i++)` create a fresh `i` binding per iteration for closures, whereas `var` does not?", "advanced", [
      "ECMAScript specifies that `let` in a `for` loop header creates a fresh lexical environment binding for each iteration, so closures created inside the loop capture each iteration's own `i` rather than sharing one `i`.",
    ]),
    a("Why does `items.forEach(async (item) => ...)` not wait between iterations?", "advanced", [
      "`forEach` runs the callback synchronously in a tight loop and does not `await` the Promises returned by the callback. Use `for (const item of items) { await ...; }` for sequential async work.",
    ]),
    a("What happens to `Object.entries(obj)` if `obj` has Symbol keys or non-enumerable properties?", "advanced", [
      "`Object.entries(obj)` returns only own, enumerable, string-keyed properties. Use `Reflect.ownKeys(obj)` or `Object.getOwnPropertySymbols(obj)` when you need Symbols or non-enumerable keys.",
    ]),
    a("Why can `while (i < n)` with `continue` hang where `for (let i = 0; i < n; i++)` does not?", "advanced", [
      "In a `for` loop, `continue` still executes the update expression (`i++`). In a `while` loop, `continue` jumps straight to the condition check, skipping any `i++` placed later in the body.",
    ]),
  ],
  takeaways: [
    "Know `for...of` vs `for...in`, `forEach` limitations, Unicode code-point iteration, and `let` loop-iteration bindings.",
  ],
  next: { id: "m08-overview", connection: "Continue to Module 8 to master JavaScript functions, hoisting, arrows, and recursion." },
});
