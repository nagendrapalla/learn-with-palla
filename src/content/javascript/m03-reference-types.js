// JavaScript course, Module 3, Lesson 13: Reference types and dynamic typing.
import { lesson, p, ul, t, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m03-reference-types",
  n: 13,
  module: 3,
  title: "Reference types and dynamic typing",
  subtitle: "Objects as references, how typeof works, type checking patterns",
  intro:
    "Primitives are copied by value, whereas objects, arrays, and functions are passed and assigned by reference. Understanding this distinction explains why mutating one variable sometimes changes another.",
  objectives: [
    "Contrast copying a primitive vs aliasing an object reference",
    "Explain why `{ a: 1 } === { a: 1 }` is `false`",
    "Explain dynamic typing and write clean runtime type guards",
  ],
  parts: [
    {
      id: "value-vs-reference",
      short: "Value vs reference",
      title: "Primitive copy vs object reference",
      minutes: 3,
      blocks: [
        p("When you assign `let b = a` for a primitive (like `42` or `\"hi\"`), `b` gets its own independent copy. When you assign `let b = a` for an object or array, both `a` and `b` hold a **reference** pointing to the exact same object in memory."),
        code('let a = 10;\nlet b = a;\nb = 99;\nconsole.log("primitives:", a, b);\n\nconst obj1 = { count: 1 };\nconst obj2 = obj1;\nobj2.count = 99;\nconsole.log("objects:", obj1.count, obj2.count);\nconsole.log("same ref:", obj1 === obj2, { x: 1 } === { x: 1 });', "primitives: 10 99\nobjects: 99 99\nsame ref: true false", { filename: "ref-vs-value.mjs" }),
        note("Comparing objects", "`===` compares object **identity** (whether two references point to the same object in memory), not their contents."),
      ],
    },
    {
      id: "dynamic-typing",
      short: "Dynamic typing",
      title: "Dynamic typing and defensive checks",
      minutes: 2,
      blocks: [
        p("JavaScript is **dynamically typed**: variables do not have fixed types; values do. A `let` variable can hold a string at one moment and a number the next—though keeping each variable to one consistent type makes code much easier to read and faster for V8 to optimise."),
        code('let val = "hello";\nconsole.log(typeof val);\nval = 42;\nconsole.log(typeof val);', "string\nnumber", { filename: "dynamic.mjs" }),
      ],
    },
  ],
  mistakes: [
    t("Expecting `const copy = original` to clone an object", "It only copies the reference. Use `{ ...original }` for a shallow copy or `structuredClone(original)` for a deep copy."),
    t("Comparing two distinct objects with `===`", "`{ a: 1 } === { a: 1 }` is `false` because they are two separate objects in memory."),
  ],
  exercises: [
    ex(
      "predict-alias", "predict", "Object aliasing",
      "Decide what this script prints before running it.",
      'const x = [1, 2];\nconst y = x;\ny.push(3);\nconsole.log(x.length, y.length, x === y);',
      "3 3 true",
      ["`x` and `y` reference the same array."],
      'const x = [1, 2];\nconst y = x;\ny.push(3);\nconsole.log(x.length, y.length, x === y);',
      "Both `x` and `y` point to the same array in memory, so `push` is visible through both.",
    ),
    ex(
      "predict-object-identity", "predict", "Two objects with identical fields",
      "What does `{ id: 1 } === { id: 1 }` print?",
      'const a = { id: 1 };\nconst b = { id: 1 };\nconsole.log(a === b, a.id === b.id);',
      "false true",
      ["`a` and `b` are different object instances, while `a.id` and `b.id` are equal primitive numbers."],
      'const a = { id: 1 };\nconst b = { id: 1 };\nconsole.log(a === b, a.id === b.id);',
      "`===` checks reference identity on objects, and value equality on primitives.",
    ),
    ex(
      "fix-shallow-clone", "fix", "Stop mutating the original object",
      "`settings` gets mutated when `custom` is updated. Clone `settings` with `{ ...settings }` so `settings.theme` stays `\"light\"`.",
      'const settings = { theme: "light" };\nconst custom = settings;\ncustom.theme = "dark";\nconsole.log(settings.theme, custom.theme);',
      "light dark",
      ["Change `const custom = settings;` to `const custom = { ...settings };`."],
      'const settings = { theme: "light" };\nconst custom = { ...settings };\ncustom.theme = "dark";\nconsole.log(settings.theme, custom.theme);',
      "Object spread creates a new object instead of aliasing `settings`.",
    ),
    ex(
      "complete-type-guard", "complete", "Guard a function argument",
      "Replace `___` so `doubleIfNumber(x)` returns `x * 2` when `x` is a finite number and `null` otherwise.",
      'function doubleIfNumber(x) {\n  if (typeof x !== "number" || Number.___(x)) return null;\n  return x * 2;\n}\nconsole.log(doubleIfNumber(5), doubleIfNumber("5"), doubleIfNumber(NaN));',
      "10 null null",
      ["Use `Number.isNaN(x)`."],
      'function doubleIfNumber(x) {\n  if (typeof x !== "number" || Number.isNaN(x)) return null;\n  return x * 2;\n}\nconsole.log(doubleIfNumber(5), doubleIfNumber("5"), doubleIfNumber(NaN));',
      "`typeof NaN` is `\"number\"`, so guarding `Number.isNaN(x)` prevents `NaN * 2`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-clone-array", "build", "Copy an array safely",
      "Write `appendCopy(arr, item)` that returns a new array with `item` at the end without mutating `arr`.",
      'function appendCopy(arr, item) {\n  return arr;\n}\n\nconst a = [1, 2];\nconst b = appendCopy(a, 3);\nconsole.log(a.length, b.length);',
      "2 3",
      ["Return `[...arr, item]`."],
      'function appendCopy(arr, item) {\n  return [...arr, item];\n}\n\nconst a = [1, 2];\nconst b = appendCopy(a, 3);\nconsole.log(a.length, b.length);',
      "Array spread `[...arr, item]` creates a fresh array leaving `arr` unchanged.",
      {
        starter: 'export function appendCopy(arr, item) {\n  return arr;\n}',
        packCode: 'export function appendCopy(arr, item) {\n  return [...arr, item];\n}',
        tests: 'const a = [1, 2];\nconst b = ex.appendCopy(a, 3);\nassert.deepEqual(a, [1, 2]);\nassert.deepEqual(b, [1, 2, 3]);',
      },
    ),
    ex(
      "challenge-same-keys", "challenge", "Shallow object equality",
      "Write `shallowEqual(a, b)` that returns `true` if `a` and `b` have the exact same own keys and `===` values.",
      'function shallowEqual(a, b) {\n  return false;\n}\n\nconsole.log(shallowEqual({ x: 1, y: 2 }, { x: 1, y: 2 }), shallowEqual({ x: 1 }, { x: 2 }));',
      "true false",
      ["Compare `Object.keys(a)` length with `Object.keys(b)` length, then check `Object.hasOwn(b, k) && a[k] === b[k]` for every key."],
      'function shallowEqual(a, b) {\n  if (a === b) return true;\n  const keysA = Object.keys(a);\n  const keysB = Object.keys(b);\n  if (keysA.length !== keysB.length) return false;\n  return keysA.every((k) => Object.hasOwn(b, k) && a[k] === b[k]);\n}\n\nconsole.log(shallowEqual({ x: 1, y: 2 }, { x: 1, y: 2 }), shallowEqual({ x: 1 }, { x: 2 }));',
      "Comparing own keys and values lets you test structural equality on flat objects.",
      {
        starter: 'export function shallowEqual(a, b) {\n  return false;\n}',
        packCode: 'export function shallowEqual(a, b) {\n  if (a === b) return true;\n  const keysA = Object.keys(a);\n  const keysB = Object.keys(b);\n  if (keysA.length !== keysB.length) return false;\n  return keysA.every((k) => Object.hasOwn(b, k) && a[k] === b[k]);\n}',
        tests: 'assert.equal(ex.shallowEqual({ x: 1, y: 2 }, { x: 1, y: 2 }), true);\nassert.equal(ex.shallowEqual({ x: 1 }, { x: 1, y: 2 }), false);\nassert.equal(ex.shallowEqual({ x: 1 }, { x: 2 }), false);',
      },
    ),
  ],
  takeaways: [
    "Primitives are copied by value; objects, arrays and functions are assigned by reference.",
    "`===` tests reference identity for objects, not structural equality.",
  ],
  next: { id: "m03-review", connection: "Review Module 3 with the TypeDetective mini project and 15-question quiz." },
  references: [
    { title: "MDN: Equality comparisons and sameness", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness", note: "Value vs reference comparison." },
  ],
});
