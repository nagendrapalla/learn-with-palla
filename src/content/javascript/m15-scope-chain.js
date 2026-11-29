// JavaScript course, Module 15, Lesson 59: Lexical scope, scope chain and shadowing.
import { lesson, p, note, pack, code, ex } from "./_kit.js";

export default lesson({
  id: "m15-scope-chain",
  n: 59,
  module: 15,
  packTitle: "Module 15: Scope, Hoisting and the Temporal Dead Zone",
  title: "Lexical scope, scope chain and shadowing",
  subtitle: "Global, function and block scope; scope chain lookup and variable shadowing",
  intro:
    "JavaScript is **lexically scoped**: where a function is *defined* in the source file determines which outer variables it can see, regardless of where it is later *called*.",
  objectives: [
    "Trace identifier lookup outward along the lexical scope chain",
    "Predict lexical vs dynamic scope on functions passed into other functions",
    "Understand variable shadowing and when it hides an outer binding",
  ],
  introExtra: [
    pack("m15", "Module 15 practice pack", "Starter functions and Node tests for Module 15."),
  ],
  parts: [
    {
      id: "lexical-scope",
      short: "Lexical scope",
      title: "Where you write it, not where you call it",
      minutes: 3,
      blocks: [
        p("When a function reads a variable `x` that isn't declared locally, the engine walks outward through the scopes where the function was **written** (its lexical parent chain), never through the caller's local variables:"),
        code('const label = "module";\nfunction readLabel() {\n  return label;\n}\nfunction caller() {\n  const label = "caller";\n  return readLabel();\n}\nconsole.log(caller());', "module", { filename: "lexical-scope.mjs" }),
      ],
    },
    {
      id: "shadowing",
      short: "Shadowing",
      title: "Variable shadowing",
      minutes: 2,
      blocks: [
        p("Declaring a local variable with the same name as an outer variable **shadows** the outer variable inside that inner scope without modifying it:"),
        code('const x = 10;\n{\n  const x = 20;\n  console.log("inner:", x);\n}\nconsole.log("outer:", x);', "inner: 20\nouter: 10", { filename: "shadowing.mjs" }),
        note("Shadowing pitfall", "Shadowing a parameter or outer variable with the same name makes the outer variable unreachable inside that block—ESLint's `no-shadow` rule can flag this."),
      ],
    },
  ],
  mistakes: [
    { title: "Assuming a called function can read the caller's local `const`", text: "Because JS is lexically scoped, `readLabel()` only sees variables from where `readLabel` was defined." },
  ],
  exercises: [
    ex(
      "predict-lexical-caller", "predict", "Lexical scope ignores caller's locals",
      "Decide what this script prints before running it.",
      'const rate = 0.1;\nfunction getRate() { return rate; }\nfunction compute() {\n  const rate = 0.5;\n  return getRate();\n}\nconsole.log(compute());',
      "0.1",
      ["`getRate` was defined at module level where `rate` is `0.1`."],
      'const rate = 0.1;\nfunction getRate() { return rate; }\nfunction compute() {\n  const rate = 0.5;\n  return getRate();\n}\nconsole.log(compute());',
      "Lexical scope resolves `rate` where `getRate` was written (`0.1`), not where it was called (`0.5`).",
    ),
    ex(
      "predict-nested-shadow", "predict", "Shadowing across nested blocks",
      "What does `outer()` print?",
      'function outer() {\n  const a = 1;\n  { const a = 2; console.log(a); }\n  console.log(a);\n}\nouter();',
      "2\n1",
      ["The inner `{ ... }` block has its own `const a = 2`."],
      'function outer() {\n  const a = 1;\n  { const a = 2; console.log(a); }\n  console.log(a);\n}\nouter();',
      "Block-scoped `const` inside `{ ... }` shadows `a` only for that block.",
    ),
    ex(
      "fix-accidental-shadow", "fix", "Fix accidental parameter shadowing",
      "`setMode` declares `let mode = \"auto\"` inside `if`, shadowing the outer `mode` so the outer `mode` never updates! Remove `let` on the inner line so it updates the outer `mode`.",
      'let mode = "manual";\nfunction enableAuto() {\n  if (true) {\n    let mode = "auto";\n  }\n}\nenableAuto();\nconsole.log(mode);',
      "auto",
      ["Change `let mode = \"auto\";` to `mode = \"auto\";`."],
      'let mode = "manual";\nfunction enableAuto() {\n  if (true) {\n    mode = "auto";\n  }\n}\nenableAuto();\nconsole.log(mode);',
      "Without `let`, assigning `mode = \"auto\"` walks the scope chain and updates the outer `mode`.",
    ),
    ex(
      "complete-scope-lookup", "complete", "Lexical parent lookup",
      "Replace `___` so `inner()` returns `prefix + name` from its enclosing scope.",
      'function makeGreeter(prefix) {\n  return function (name) {\n    return `${___} ${name}`;\n  };\n}\nconsole.log(makeGreeter("Hello")("Asha"));',
      "Hello Asha",
      ["Reference `prefix` from the outer `makeGreeter` scope."],
      'function makeGreeter(prefix) {\n  return function (name) {\n    return `${prefix} ${name}`;\n  };\n}\nconsole.log(makeGreeter("Hello")("Asha"));',
      "The inner function walks one step up the lexical scope chain to `prefix`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-make-tagger", "build", "Lexical prefix tagger",
      "Write `makeTagger(tag)` returning `(msg) => \"[\" + tag + \"] \" + msg`.",
      'function makeTagger(tag) {\n  return (msg) => msg;\n}\n\nconst warn = makeTagger("WARN");\nconsole.log(warn("disk full"));',
      "[WARN] disk full",
      ["Return `(msg) => `[${tag}] ${msg}``."],
      'function makeTagger(tag) {\n  return (msg) => `[${tag}] ${msg}`;\n}\n\nconst warn = makeTagger("WARN");\nconsole.log(warn("disk full"));',
      "The returned arrow function resolves `tag` lexically from `makeTagger`.",
      {
        starter: 'export function makeTagger(tag) {\n  return (msg) => msg;\n}',
        packCode: 'export function makeTagger(tag) {\n  return (msg) => `[${tag}] ${msg}`;\n}',
        tests: 'assert.equal(ex.makeTagger("WARN")("disk full"), "[WARN] disk full");\nassert.equal(ex.makeTagger("INFO")("ok"), "[INFO] ok");',
      },
    ),
    ex(
      "challenge-scoped-stack", "challenge", "Simulate a lexical scope chain lookup",
      "Write `lookup(scopes, name)` where `scopes` is an array of plain objects from innermost `[0]` to outermost `[n-1]`, returning the value from the first scope where `Object.hasOwn(scope, name)`, or `undefined`.",
      'function lookup(scopes, name) {\n  return undefined;\n}\n\nconsole.log(lookup([{ b: 2 }, { a: 1, b: 99 }], "a"), lookup([{ b: 2 }, { a: 1, b: 99 }], "b"));',
      "1 2",
      ["Loop `for (const s of scopes)` and `if (Object.hasOwn(s, name)) return s[name];`."],
      'function lookup(scopes, name) {\n  for (const s of scopes) {\n    if (Object.hasOwn(s, name)) return s[name];\n  }\n  return undefined;\n}\n\nconsole.log(lookup([{ b: 2 }, { a: 1, b: 99 }], "a"), lookup([{ b: 2 }, { a: 1, b: 99 }], "b"));',
      "This models exactly how JS walks from innermost environment record outward and why shadowing stops at the first match.",
      {
        starter: 'export function lookup(scopes, name) {\n  return undefined;\n}',
        packCode: 'export function lookup(scopes, name) {\n  for (const s of scopes) {\n    if (Object.hasOwn(s, name)) return s[name];\n  }\n  return undefined;\n}',
        tests: 'assert.equal(ex.lookup([{ b: 2 }, { a: 1, b: 99 }], "a"), 1);\nassert.equal(ex.lookup([{ b: 2 }, { a: 1, b: 99 }], "b"), 2);\nassert.equal(ex.lookup([{}], "z"), undefined);',
      },
    ),
  ],
  takeaways: [
    "Lexical scope is fixed where a function is written, not where it is called.",
    "Inner declarations shadow outer bindings of the same name without mutating them.",
  ],
  next: { id: "m15-hoisting", connection: "Next, look at how var and function declarations hoist during the creation phase." },
  references: [
    { title: "MDN: Scope", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Glossary/Scope", note: "Lexical scope and closures." },
  ],
});
