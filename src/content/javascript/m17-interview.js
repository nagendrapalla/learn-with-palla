// JavaScript course, Module 17 interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m17-interview",
  module: 17,
  title: "Module 17 interview questions",
  about: "the this keyword, binding rules, call/apply/bind and arrow functions",
  basic: [
    a("What are the four rules that determine `this` in a regular function?", "basic", [
      "In precedence order: (1) `new` binding (`new Fn()`), (2) explicit binding (`call`, `apply`, `bind`), (3) implicit binding (`obj.fn()`), and (4) default binding (`undefined` in strict mode, `globalThis` in sloppy mode).",
    ]),
    a("What is the difference between `call`, `apply`, and `bind`?", "basic", [
      "`call(thisArg, a, b)` and `apply(thisArg, [a, b])` invoke the function immediately with `this` set to `thisArg`. `bind(thisArg, ...args)` returns a new permanently bound function without calling it immediately.",
    ]),
    a("How does `this` behave inside an arrow function?", "basic", [
      "Arrow functions have no own `this` binding—they inherit `this` lexically from the enclosing scope where they were created.",
    ]),
    a("Why shouldn't you use an arrow function as an object method?", "basic", [
      "Because an arrow function inherits `this` from the surrounding scope (often module-level `undefined`), not the object itself.",
    ]),
  ],
  intermediate: [
    a("Why does `const fn = obj.method; fn();` lose `this`?", "intermediate", [
      "Because `this` in a regular function is determined at the call site. Calling `fn()` without `obj.` drops implicit binding and falls back to default binding (`undefined` in strict mode).",
    ], code('const obj = { x: 1, get() { return this?.x; } };\nconst g = obj.get;\nconsole.log(obj.get(), g());', "1 undefined")),
    a("Can you change an arrow function's `this` using `call`, `apply`, or `bind`?", "intermediate", [
      "No. `call`, `apply`, and `bind` ignore the `thisArg` on arrow functions (though `bind` can still partially apply arguments).",
    ]),
    a("What happens if you call `.bind(b)` on a function already created with `fn.bind(a)`?", "intermediate", [
      "`a` wins. Once a function is hard-bound with `bind`, its `this` cannot be overridden by another `bind`, `call`, or `apply`.",
    ]),
    a("How do you fix `element.addEventListener(\"click\", obj.onClick)` when `onClick` uses `this`?", "intermediate", [
      "Pass `obj.onClick.bind(obj)`, wrap it in `() => obj.onClick()`, or define `onClick` as an arrow class field on `obj`'s class.",
    ]),
    a("In `a.b.c()`, what is `this` inside `c`?", "intermediate", [
      "`a.b`—implicit binding always uses only the immediate object before the dot.",
    ]),
  ],
  advanced: [
    a("Does `new` override `fn.bind(obj)`?", "advanced", [
      "Yes! `new BoundFn()` creates a fresh instance and binds `this` to it, taking precedence over the `obj` passed to `bind` (while still keeping any partially applied arguments from `bind`).",
    ]),
    a("What is the memory trade-off of using arrow class fields (`onClick = () => ...`) on every method?", "advanced", [
      "Arrow class fields create a separate closure per instance, whereas regular class methods live once on `Class.prototype` and are shared across all instances. Only use arrow fields for methods actually passed as detached callbacks.",
    ]),
    a("Why does `this` equal `undefined` in strict mode vs `globalThis` in sloppy mode for plain `fn()`?", "advanced", [
      "ES5 strict mode changed default binding to `undefined` so accidentally forgetting `new` on a constructor throws immediately instead of silently mutating global variables.",
    ]),
    a("How would you polyfill `Function.prototype.bind` in a few lines?", "advanced", [
      "Return `(...later) => fn.apply(thisArg, [...preset, ...later])` (and for full spec compliance with `new`, check `new.target`).",
    ]),
  ],
  takeaways: [
    "Know precedence (`new` > explicit > implicit > default), `call`/`apply`/`bind`, and why arrow methods vs arrow callbacks differ.",
  ],
  next: { id: "m18-overview", connection: "Continue to Module 18 to master Prototypes, [[Prototype]], Object.create, and Inheritance." },
});
