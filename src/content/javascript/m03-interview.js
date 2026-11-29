// JavaScript course, Module 3 interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m03-interview",
  module: 3,
  title: "Module 3 interview questions",
  about: "variables, primitive types, typeof, null vs undefined and references",
  basic: [
    a("What is the difference between `var`, `let`, and `const`?", "basic", [
      "`var` is function-scoped and allows re-declaration. `let` and `const` are block-scoped. `const` requires immediate initialization and forbids reassigning the binding, whereas `let` can be reassigned.",
    ]),
    a("What are the seven primitive types in JavaScript?", "basic", [
      "`undefined`, `null`, `boolean`, `number`, `bigint`, `string`, and `symbol`. Everything else (plain objects, arrays, functions, `Map`, `Set`) is an object.",
    ]),
    a("What is the difference between `null` and `undefined`?", "basic", [
      "`undefined` usually means a value was not provided or a variable was declared without an initializer. `null` is an explicit assignment representing an intentional absence of a value.",
    ]),
    a("Why does `const arr = [1, 2]; arr.push(3);` succeed?", "basic", [
      "`const` prevents reassigning the variable `arr` to a different value, not mutating the contents of the array it references.",
    ]),
  ],
  intermediate: [
    a("Why does `typeof null` return `\"object\"`, and how should you check for `null`?", "intermediate", [
      "It is a historical bug from the very first JavaScript implementation in 1995 that cannot be changed without breaking existing websites. Always check `value === null` explicitly.",
    ]),
    a("Why is `0.1 + 0.2 === 0.3` `false` in JavaScript?", "intermediate", [
      "JavaScript numbers are 64-bit IEEE 754 binary floating-point values, and `0.1` and `0.2` have infinite repeating binary representations, producing `0.30000000000000004`. For exact money math, work in integer cents or compare with a small tolerance.",
    ]),
    a("How do `Number.isNaN(x)` and global `isNaN(x)` differ?", "intermediate", [
      "Global `isNaN(\"hello\")` coerces `\"hello\"` to `NaN` first and returns `true`. `Number.isNaN(\"hello\")` does no coercion and returns `true` only when the value is actually the `NaN` number.",
    ], code('console.log(isNaN("hello"), Number.isNaN("hello"));', "true false")),
    a("What is `BigInt` and when would you use it?", "intermediate", [
      "`BigInt` (`123n`) represents arbitrarily large integers without losing precision above `Number.MAX_SAFE_INTEGER` ($2^{53} - 1$). It is useful for 64-bit IDs, timestamps in nanoseconds, and cryptography.",
    ]),
    a("What is the difference between copying a primitive and copying an object?", "intermediate", [
      "Primitives are copied by value so changing the copy never affects the original. Objects are assigned by reference so two variables alias the same object in memory.",
    ]),
  ],
  advanced: [
    a("Name all falsy values in JavaScript.", "advanced", [
      "`false`, `0`, `-0`, `0n`, `\"\"`, `null`, `undefined`, and `NaN` (plus `document.all` in browsers). Every other value—including `\"0\"`, `[]`, and `{}`—is truthy.",
    ]),
    a("Why does `{ ...obj }` not protect nested objects from mutation?", "advanced", [
      "Spread creates a shallow copy: top-level properties are copied, but nested object properties still copy references to the same inner objects. Use `structuredClone(obj)` when you need a deep clone.",
    ]),
    a("How does `Array.isArray(x)` beat `x instanceof Array`?", "advanced", [
      "`instanceof Array` can fail for arrays created in a different realm (like an `<iframe>`), whereas `Array.isArray(x)` checks the internal exotic array slot reliably across realms.",
    ]),
    a("Why can changing a variable's type repeatedly hurt performance in V8?", "advanced", [
      "V8's JIT compiler optimises functions based on observed types and object shapes. Feeding mixed types into the same variable or property forces polymorphic or megamorphic inline caches and deoptimisations.",
    ]),
  ],
  takeaways: [
    "Be ready to explain `typeof null`, `NaN !== NaN`, shallow vs deep copy, and all 7 primitives cleanly.",
  ],
  next: { id: "m04-overview", connection: "Continue to Module 4 to master JavaScript operators, short-circuiting, ?? and ?.." },
});
