// JavaScript course, Module 3, Lesson 10: Variables: var, let and const.
import { lesson, p, ul, t, note, warn, pack, code, ex } from "./_kit.js";

export default lesson({
  id: "m03-variables",
  n: 10,
  module: 3,
  packTitle: "Module 3: Variables and Data Types",
  title: "Variables: var, let and const",
  subtitle: "Declaration, initialization, naming rules, block scope preview and const immutability",
  intro:
    "JavaScript gives you three keywords to declare variables: `const`, `let`, and legacy `var`. Choosing the right one prevents accidental reassignments and subtle scoping bugs.",
  objectives: [
    "Use `const` by default and `let` when a binding must be reassigned",
    "Explain why `const` locks the binding, not the contents of an object or array",
    "Contrast block scope (`let`/`const`) with function scope (`var`)",
  ],
  introExtra: [
    pack("m03", "Module 3 practice pack", "Starter functions and Node tests for Module 3."),
  ],
  parts: [
    {
      id: "const-let-var",
      short: "const, let, var",
      title: "const, let, and why var is legacy",
      minutes: 3,
      blocks: [
        p("Modern JavaScript (ES2015+) uses `const` and `let`, both of which are **block-scoped** (confined to `{ ... }` blocks like `if` or `for`):"),
        ul(
          t("`const`", "Must be initialized when declared and cannot be reassigned (`TypeError` if you try). Use this by default."),
          t("`let`", "Can be declared without an initial value (starts as `undefined`) and can be reassigned later."),
          t("`var`", "Legacy keyword: function-scoped (ignores `{ ... }` blocks like `if` or `for`), allows re-declaration, and hoists as `undefined`. Avoid in new code."),
        ),
        code('const taxRate = 0.08;\nlet count = 1;\ncount += 2;\nconsole.log(taxRate, count);', "0.08 3", { filename: "variables.mjs" }),
      ],
    },
    {
      id: "const-objects",
      short: "const & mutability",
      title: "const locks the binding, not the value inside",
      minutes: 2,
      blocks: [
        p("A common surprise: `const` prevents you from pointing the variable at a *different* value, but if it holds an object or array, you can still mutate its properties or elements."),
        code('const user = { name: "Asha" };\nuser.name = "Ravi";\nconsole.log(user.name);', "Ravi", { filename: "const-mutate.mjs" }),
        warn("Block scope with let vs var", "Inside `if (true) { let a = 1; var b = 2; }`, `a` only exists inside the `{ ... }` block, whereas `b` leaks out to the entire enclosing function or module."),
      ],
    },
  ],
  mistakes: [
    t("Leaving `const` uninitialized", "`const x;` is a `SyntaxError` because a `const` binding must receive a value immediately."),
    t("Assuming `const arr = [1, 2]` makes the array immutable", "`arr.push(3)` succeeds; only `arr = [4]` throws a `TypeError`."),
  ],
  exercises: [
    ex(
      "predict-block-scope", "predict", "Block scope vs function scope",
      "Decide what this script prints before running it.",
      'let x = "outer";\nif (true) {\n  let x = "inner";\n  console.log(x);\n}\nconsole.log(x);',
      "inner\nouter",
      ["`let` creates a separate variable inside the `if` block without overwriting the outer `x`."],
      'let x = "outer";\nif (true) {\n  let x = "inner";\n  console.log(x);\n}\nconsole.log(x);',
      "The inner `let x` shadows the outer `x` only inside the `if` block.",
    ),
    ex(
      "predict-const-array", "predict", "Mutating a const array",
      "Does pushing to a `const` array work?",
      'const tags = ["js"];\ntags.push("es2025");\nconsole.log(tags.length, tags[1]);',
      "2 es2025",
      ["`const` prevents `tags = ...`, not `tags.push(...)`."],
      'const tags = ["js"];\ntags.push("es2025");\nconsole.log(tags.length, tags[1]);',
      "The binding `tags` still points to the same array, whose contents were mutated.",
    ),
    ex(
      "fix-const-reassign", "fix", "Use let for a counter",
      "This script throws `TypeError: Assignment to constant variable`. Fix the declaration so it prints `3`.",
      'const total = 0;\ntotal = total + 3;\nconsole.log(total);',
      "3",
      ["Change `const total` to `let total`."],
      'let total = 0;\ntotal = total + 3;\nconsole.log(total);',
      "Variables that get reassigned must be declared with `let`, not `const`.",
      { verify: false, reason: "Starter code throws TypeError on purpose." },
    ),
    ex(
      "complete-default-init", "complete", "Uninitialized let",
      "What is the value of a `let` variable before it is assigned? Replace `___` so the script prints `true`.",
      'let score;\nconsole.log(score === ___);',
      "true",
      ["Uninitialized `let` variables start as `undefined`."],
      'let score;\nconsole.log(score === undefined);',
      "`let score;` initializes `score` to `undefined`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-swap", "build", "Swap two values",
      "Write `swapPair(a, b)` that returns `[b, a]` using a temporary `let` or destructuring.",
      'function swapPair(a, b) {\n  return [];\n}\n\nconsole.log(swapPair(1, 2).join(","));',
      "2,1",
      ["Return `[b, a]` (or swap `let x = a, y = b; [x, y] = [y, x];`)."],
      'function swapPair(a, b) {\n  let x = a;\n  let y = b;\n  const tmp = x;\n  x = y;\n  y = tmp;\n  return [x, y];\n}\n\nconsole.log(swapPair(1, 2).join(","));',
      "Using a temporary variable or array destructuring `[x, y] = [y, x]` swaps bindings cleanly.",
      {
        starter: 'export function swapPair(a, b) {\n  return [];\n}',
        packCode: 'export function swapPair(a, b) {\n  return [b, a];\n}',
        tests: 'assert.deepEqual(ex.swapPair(1, 2), [2, 1]);\nassert.deepEqual(ex.swapPair("a", "b"), ["b", "a"]);',
      },
    ),
    ex(
      "challenge-safe-update", "challenge", "Update without mutating",
      "Write `withUpdatedName(user, newName)` that returns a *new* object `{ ...user, name: newName }` without mutating `user`.",
      'function withUpdatedName(user, newName) {\n  return user;\n}\n\nconst orig = { name: "Asha", role: "dev" };\nconst next = withUpdatedName(orig, "Ravi");\nconsole.log(orig.name, next.name, next.role);',
      "Asha Ravi dev",
      ["Use object spread: `return { ...user, name: newName };`."],
      'function withUpdatedName(user, newName) {\n  return { ...user, name: newName };\n}\n\nconst orig = { name: "Asha", role: "dev" };\nconst next = withUpdatedName(orig, "Ravi");\nconsole.log(orig.name, next.name, next.role);',
      "Object spread creates a shallow copy with `name` overridden, leaving `orig` untouched.",
      {
        starter: 'export function withUpdatedName(user, newName) {\n  return user;\n}',
        packCode: 'export function withUpdatedName(user, newName) {\n  return { ...user, name: newName };\n}',
        tests: 'const orig = { name: "Asha", role: "dev" };\nconst next = ex.withUpdatedName(orig, "Ravi");\nassert.equal(orig.name, "Asha");\nassert.deepEqual(next, { name: "Ravi", role: "dev" });',
      },
    ),
  ],
  takeaways: [
    "Use `const` by default, `let` only when reassigning, and avoid `var`.",
    "`const` prevents reassigning the variable binding; it does not freeze object or array contents.",
  ],
  next: { id: "m03-primitives", connection: "Next, explore all seven primitive types, typeof, null vs undefined, and truthy/falsy rules." },
  references: [
    { title: "MDN: let", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let", note: "Block-scoped variable declarations." },
    { title: "MDN: const", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const", note: "Constant bindings and object mutability." },
  ],
});
