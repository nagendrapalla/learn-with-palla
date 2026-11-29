// JavaScript course, Module 15 review.
import { review, q, qs } from "./_kit.js";

export default review({
  id: "m15-review",
  module: 15,
  title: "Module 15 review: scope detective",
  intro:
    "Review lexical scope, variable shadowing, `var`/function hoisting, the Temporal Dead Zone (`let`/`const`), and why `eval` and `with` are avoided.",
  objectives: [
    "Trace lexical scope chains accurately",
    "Predict `var` vs `function` vs `let`/`const` hoisting behaviour",
    "Avoid TDZ, `var` loop-capture, and `eval` pitfalls",
  ],
  ids: [
    "m15-scope-chain",
    "m15-hoisting",
    "m15-tdz",
    "m15-eval-and-with",
  ],
  notes: [
    "Lexical scope (static), scope chain lookup and shadowing.",
    "var hoisting (undefined) vs function declaration hoisting.",
    "Temporal Dead Zone for let/const, loop let capture and default param TDZ.",
    "Why with is banned and why eval hurts security and optimisation.",
  ],
  project: {
    short: "ScopeDetective resolver",
    block: {
      title: "ScopeDetective Resolver",
      goal: "Build a tiny lexical scope simulator `createScope(parent = null)` with `.define(name, val)`, `.get(name)`, and `.set(name, val)` that walks parent scopes until found or throws `ReferenceError`.",
      requirements: [
        "`define(name, val)` sets `name` in the current scope",
        "`get(name)` and `set(name, val)` walk outward along `parent`",
        "Throw `ReferenceError` if `name` is not found in any scope",
      ],
      steps: [
        "Use a `Map` per scope frame with a `parent` link.",
        "Walk `let cur = this; while (cur) { ... cur = cur.parent; }`.",
      ],
      starter: 'function createScope(parent = null) {\n  return { define() {}, get() {}, set() {} };\n}\nconst root = createScope();\nroot.define("x", 10);\nconst child = createScope(root);\nconsole.log(child.get("x"));',
      stretch: [
        "Support TDZ (`uninitialized` sentinel symbol) that throws `ReferenceError` on `get` before `set`.",
      ],
      solution: {
        code: 'function createScope(parent = null) {\n  const bindings = new Map();\n  return {\n    define(name, val) { bindings.set(name, val); },\n    findOwner(name) {\n      let cur = this;\n      while (cur) {\n        if (cur._has(name)) return cur;\n        cur = cur._parent;\n      }\n      throw new ReferenceError(`${name} is not defined`);\n    },\n    _has: (name) => bindings.has(name),\n    _get: (name) => bindings.get(name),\n    _set: (name, val) => bindings.set(name, val),\n    _parent: parent,\n    get(name) { return this.findOwner(name)._get(name); },\n    set(name, val) { this.findOwner(name)._set(name, val); },\n  };\n}\nconst root = createScope();\nroot.define("x", 10);\nconst child = createScope(root);\nchild.set("x", 42);\nconsole.log(root.get("x"), child.get("x"));',
        output: "42 42",
        explanation: "Walking `parent` pointers mirrors how JavaScript engines resolve identifiers along the lexical scope chain.",
      },
    },
  },
  real: {
    lead: "Understanding TDZ and lexical scope prevents both subtle React/callback bugs and `eval`-based security vulnerabilities.",
    helps: [
      "Replacing `var` with `const`/`let` eliminates block leaks and loop-index closure bugs.",
      "Content Security Policy (CSP) blocks `eval()` by default in hardened web apps.",
    ],
    title: "Why CSP blocks `eval()` in production browsers",
    text: "Modern web applications send `Content-Security-Policy: script-src 'self'` headers, which disable `eval()` and `new Function()` at the browser level to stop XSS payloads. Writing code with `JSON.parse` and `Map` dispatch ensures your app works cleanly under strict CSP.",
    takeaway: "Use `const`/`let`, keep declarations above usage, and never rely on `eval` or `with`.",
    tryIt: [
      "Test `for (var i = 0; i < 3; i++)` vs `for (let i = 0; i < 3; i++)` with `setTimeout` in Node.js.",
    ],
  },
  quiz: [
    q("basic", "What determines a function's outer scope in JavaScript?", ["Where it is called", "Where it is written/defined in source code (lexical scope)", "The order of imports", "Strict mode"], 1, "JavaScript uses lexical (static) scoping."),
    q("basic", "What value does a `var` variable hold if read before its `var` line in the same function?", ["Throws ReferenceError", "null", "undefined", "0"], 2, "`var` hoists and initializes to `undefined`."),
    q("basic", "What happens if you read a `let` or `const` variable before its declaration line in the same block?", ["Returns undefined", "Throws ReferenceError (TDZ)", "Reads outer variable", "Returns null"], 1, "Accessing `let`/`const` in the Temporal Dead Zone throws `ReferenceError`."),
    q("basic", "Which statement is forbidden in strict mode and ES modules?", ["switch", "with", "do-while", "debugger"], 1, "`with` is a `SyntaxError` in strict mode and ES modules."),
    q("basic", "Can a `function` declaration be called before its line in the same scope?", ["No", "Yes — function declarations hoist with their body", "Only in sloppy mode", "Only with var"], 1, "Function declarations are fully hoisted."),
    q("intermediate", "In `const x = 1; { console.log(x); const x = 2; }`, what happens?", ["Prints 1", "Prints 2", "Prints undefined", "Throws ReferenceError"], 3, "The inner `const x` is hoisted for the block, putting `x` in the TDZ before `const x = 2`."),
    q("intermediate", "What does `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0);` print?", ["0 1 2", "3 3 3", "0 0 0", "ReferenceError"], 1, "`var i` creates one shared `i`, which is `3` by the time the timers run."),
    q("intermediate", "What does `for (let i = 0; i < 3; i++) setTimeout(() => console.log(i), 0);` print?", ["3 3 3", "0 1 2", "undefined", "ReferenceError"], 1, "`let` creates a fresh binding per iteration."),
    q("intermediate", "Why does `function f(a = b, b = 1) {}` throw `ReferenceError` when called as `f()`?", ["b is global", "`b` is still in its TDZ when `a = b` evaluates left-to-right", "Default params cannot reference params", "SyntaxError"], 1, "Parameters are evaluated left-to-right."),
    q("intermediate", "Why does `typeof x` throw `ReferenceError` if `let x` appears later in the same block?", ["typeof always throws", "`x` is NOT undeclared—it is in the TDZ", "let disables typeof", "Only in Node.js"], 1, "`typeof` is only safe for *undeclared* variables, not TDZ variables."),
    q("advanced", "How does indirect eval `(0, eval)(code)` differ from direct `eval(code)`?", ["Indirect eval is faster and runs in global scope, not local scope", "Indirect eval is banned", "Direct eval is async", "No difference"], 0, "Indirect eval executes in global scope and cannot access local variables."),
    q("advanced", "In `let a = 1; function f() { return a; } function g() { let a = 2; return f(); }`, what does `g()` return?", ["2", "1", "undefined", "ReferenceError"], 1, "Lexical scope binds `f` to the outer `a = 1`, ignoring `g`'s local `a = 2`."),
    qs("You write `fn(); var fn = () => 42;`.", "What error is thrown?", ["ReferenceError", "TypeError: fn is not a function", "SyntaxError", "RangeError"], 1, "`var fn` hoists as `undefined`, and calling `undefined()` throws `TypeError`."),
    qs("A function writes `if (false) { var secret = 1; } console.log(secret);`.", "What does it print?", ["Throws ReferenceError", "undefined", "1", "null"], 1, "`var secret` still hoists to the function/module scope even inside `if (false)`."),
    q("advanced", "Why does direct `eval()` hurt V8 JIT performance in the enclosing function?", ["It clears the heap", "V8 cannot prove which local variables `eval` might read or modify, disabling scope/register optimizations", "It switches to SpiderMonkey", "It forces GC"], 1, "Dynamic scope inspection via direct `eval` blocks static compiler optimizations."),
  ],
  takeaways: [
    "Lexical scope is static; `let`/`const` have a TDZ; `for (let ...)` binds per iteration; avoid `with` and `eval`.",
  ],
  next: { id: "m15-interview", connection: "Practise explaining scope, hoisting, and the TDZ out loud in the Module 15 interview Q&A." },
});
