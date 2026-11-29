// JavaScript course, Module 15 interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m15-interview",
  module: 15,
  title: "Module 15 interview questions",
  about: "lexical scope, hoisting and the Temporal Dead Zone",
  basic: [
    a("What is lexical scope in JavaScript?", "basic", [
      "Lexical (static) scope means a function's access to outer variables is determined by where the function is *defined* in source code, not where it is *called*.",
    ]),
    a("What is the difference between `var` hoisting and `let`/`const` hoisting?", "basic", [
      "Both are hoisted during the creation phase, but `var` is initialized to `undefined` right away, whereas `let` and `const` remain uninitialized in the Temporal Dead Zone (TDZ) until their declaration line runs.",
    ]),
    a("What is the Temporal Dead Zone (TDZ)?", "basic", [
      "The span from the start of a block until a `let`, `const`, or `class` declaration executes. Reading or assigning the variable in the TDZ throws a `ReferenceError`.",
    ]),
    a("Why is `with` disallowed in strict mode and ES modules?", "basic", [
      "`with (obj)` inserts `obj` dynamically into the scope chain at runtime, making it impossible to tell statically what an identifier refers to and preventing engine optimizations.",
    ]),
  ],
  intermediate: [
    a("Why does `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0)` print `3, 3, 3` instead of `0, 1, 2`?", "intermediate", [
      "`var i` is scoped to the enclosing function/module, so all three callbacks share the same `i` (which reaches `3` when the loop ends). Using `let i` creates a fresh binding per iteration, printing `0, 1, 2`.",
    ], code('for (let i = 0; i < 3; i++) setTimeout(() => console.log(i), 0);', "0\n1\n2")),
    a("Does `typeof x` throw if `let x` is declared later in the same block?", "intermediate", [
      "Yes! `typeof` only returns `\"undefined\"` for *undeclared* variables. When `let x` is in the same block, `x` is in its TDZ and `typeof x` throws `ReferenceError`.",
    ]),
    a("Why does `fn(); var fn = function() {};` throw `TypeError` instead of `ReferenceError`?", "intermediate", [
      "`var fn` hoists and initializes `fn` to `undefined`, so calling `fn()` tries to invoke `undefined` as a function (`TypeError: fn is not a function`).",
    ]),
    a("How do default parameters interact with the TDZ?", "intermediate", [
      "Parameters evaluate left-to-right in their own scope, so `function f(a = b, b = 1) {}` throws `ReferenceError` when `a` is omitted because `b` is still in its TDZ.",
    ]),
    a("How does variable shadowing work?", "intermediate", [
      "Declaring a variable with the same name in an inner block or function creates a separate binding that hides the outer variable inside that inner scope without modifying it.",
    ]),
  ],
  advanced: [
    a("What is the difference between direct `eval(code)` and indirect `(0, eval)(code)`?", "advanced", [
      "Direct `eval` runs in the caller's local scope (preventing V8 from optimizing local variables). Indirect `eval` runs in the global scope and cannot read or modify local bindings.",
    ]),
    a("Are `class` declarations hoisted?", "advanced", [
      "Yes, like `let` and `const`, `class` declarations are hoisted into the TDZ—so `new MyClass()` before `class MyClass {}` throws `ReferenceError`.",
    ]),
    a("What happens if `if (false) { var x = 1; }` appears in a function?", "advanced", [
      "`var x` still hoists to the function scope as `undefined` even though the `if (false)` branch never runs.",
    ]),
    a("Why are `eval()` and `new Function()` often blocked in production web apps?", "advanced", [
      "They allow arbitrary code execution (XSS risk if any user input reaches them) and are blocked by strict Content Security Policy (`script-src 'self'`) headers.",
    ]),
  ],
  takeaways: [
    "Know `var` vs `let`/`const` TDZ, `typeof` in TDZ, default parameter TDZ, and direct vs indirect `eval`.",
  ],
  next: { id: "m16-overview", connection: "Continue to Module 16 to dive deeper into Closures, the Module Pattern, and memory lifetime." },
});
