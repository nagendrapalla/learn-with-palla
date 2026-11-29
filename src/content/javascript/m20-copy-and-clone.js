// JavaScript course, Module 20, Lesson 77: Shallow copy, deep clone and structuredClone.
import { lesson, p, table, warn, pack, code, ex } from "./_kit.js";

export default lesson({
  id: "m20-copy-and-clone",
  n: 77,
  module: 20,
  packTitle: "Module 20: Advanced Arrays and Objects",
  title: "Shallow copy, deep clone and structuredClone",
  subtitle: "Spread vs Object.assign, JSON round-trip pitfalls and structuredClone",
  intro:
    "Object spread `{ ...obj }` and `Array.from(arr)` only copy one level deep. When you need an independent deep copy—preserving `Date`, `Map`, `Set`, and circular references—use built-in `structuredClone(value)`.",
  objectives: [
    "Identify when shallow copies still share nested object references",
    "Compare `JSON.parse(JSON.stringify(x))` vs `structuredClone(x)`",
    "Know what `structuredClone` cannot clone (functions, DOM nodes, Symbols)",
  ],
  introExtra: [
    pack("m20", "Module 20 practice pack", "Starter functions and Node tests for Module 20."),
  ],
  parts: [
    {
      id: "clone-comparison",
      short: "Shallow vs deep",
      title: "Shallow copy vs structuredClone",
      minutes: 3,
      blocks: [
        table(
          ["Method", "Depth", "Preserves Date/Map/Set?", "Handles cycles?"],
          ["`{ ...obj }` / `[...arr]`", "Shallow (1 level)", "Shares nested refs", "N/A"],
          ["`JSON.parse(JSON.stringify(x))`", "Deep", "No (drops/stringifies)", "No (throws)"],
          ["`structuredClone(x)`", "Deep", "Yes!", "Yes!"],
        ),
        code('const orig = { when: new Date("2026-01-01T00:00:00Z"), tags: new Set(["js"]) };\nconst copy = structuredClone(orig);\ncopy.tags.add("es2025");\nconsole.log(copy.when instanceof Date, orig.tags.size, copy.tags.size);', "true 1 2", { since: "2022", filename: "structured-clone.mjs" }),
        warn("What structuredClone rejects", "`structuredClone` throws `DataCloneError` (DOMException) if the value contains functions or Symbols."),
      ],
    },
  ],
  mistakes: [
    { title: "Using `{ ...obj }` expecting nested arrays/objects to be cloned", text: "Spread only copies top-level properties; nested objects remain shared references." },
  ],
  exercises: [
    ex(
      "predict-shallow-nest", "predict", "Shallow copy shares nested objects",
      "Decide what `orig.meta.count` prints.",
      'const orig = { meta: { count: 1 } };\nconst copy = { ...orig };\ncopy.meta.count = 99;\nconsole.log(orig.meta.count);',
      "99",
      ["`{ ...orig }` copies the reference to `meta`, not `meta` itself."],
      'const orig = { meta: { count: 1 } };\nconst copy = { ...orig };\ncopy.meta.count = 99;\nconsole.log(orig.meta.count);',
      "Both `orig.meta` and `copy.meta` point to the same nested object.",
    ),
    ex(
      "predict-structured-cycle", "predict", "structuredClone handles circular references",
      "What does `structuredClone` do on a self-referencing object?",
      'const node = { name: "root" };\nnode.self = node;\nconst cloned = structuredClone(node);\nconsole.log(cloned !== node, cloned.self === cloned);',
      "true true",
      ["`structuredClone` preserves circular references in the cloned graph."],
      'const node = { name: "root" };\nnode.self = node;\nconst cloned = structuredClone(node);\nconsole.log(cloned !== node, cloned.self === cloned);',
      "`cloned.self` points to `cloned`, not `node`.",
    ),
    ex(
      "fix-deep-clone", "fix", "Replace shallow spread with structuredClone",
      "`cloneState` mutates `state.items` because spread is shallow. Replace `{ ...state }` with `structuredClone(state)`.",
      'const state = { items: [1, 2] };\nconst next = { ...state };\nnext.items.push(3);\nconsole.log(state.items.length, next.items.length);',
      "2 3",
      ["Use `structuredClone(state)`."],
      'const state = { items: [1, 2] };\nconst next = structuredClone(state);\nnext.items.push(3);\nconsole.log(state.items.length, next.items.length);',
      "`structuredClone` deep-copies `items` so `state.items` stays at length `2`.",
    ),
    ex(
      "complete-structured-clone", "complete", "Clone a Map deeply",
      "Replace `___` so `clonedMap` is an independent `Map` copy.",
      'const m = new Map([["a", [1, 2]]]);\nconst clonedMap = ___(m);\nclonedMap.get("a").push(3);\nconsole.log(m.get("a").length, clonedMap.get("a").length);',
      "2 3",
      ["Call `structuredClone(m)`."],
      'const m = new Map([["a", [1, 2]]]);\nconst clonedMap = structuredClone(m);\nclonedMap.get("a").push(3);\nconsole.log(m.get("a").length, clonedMap.get("a").length);',
      "`structuredClone` clones `Map`s and their nested arrays deeply.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-deep-update", "build", "Pure nested update with structuredClone",
      "Write `withNested(obj, fn)` that deep-clones `obj` with `structuredClone`, passes the clone to `fn(draft)`, and returns `draft`.",
      'function withNested(obj, fn) {\n  return obj;\n}\n\nconst a = { user: { tags: ["js"] } };\nconst b = withNested(a, (d) => d.user.tags.push("node"));\nconsole.log(a.user.tags.length, b.user.tags.length);',
      "1 2",
      ["Create `const draft = structuredClone(obj); fn(draft); return draft;`."],
      'function withNested(obj, fn) {\n  const draft = structuredClone(obj);\n  fn(draft);\n  return draft;\n}\n\nconst a = { user: { tags: ["js"] } };\nconst b = withNested(a, (d) => d.user.tags.push("node"));\nconsole.log(a.user.tags.length, b.user.tags.length);',
      "Mutating a `structuredClone` draft is a clean, ergonomic pattern for nested immutable updates.",
      {
        starter: 'export function withNested(obj, fn) {\n  return obj;\n}',
        packCode: 'export function withNested(obj, fn) {\n  const draft = structuredClone(obj);\n  fn(draft);\n  return draft;\n}',
        tests: 'const a = { user: { tags: ["js"] } };\nconst b = ex.withNested(a, (d) => d.user.tags.push("node"));\nassert.deepEqual(a.user.tags, ["js"]);\nassert.deepEqual(b.user.tags, ["js", "node"]);',
      },
    ),
    ex(
      "challenge-safe-clone", "challenge", "Clone with fallback for functions",
      "Write `isCloneable(val)` returning `true` if `structuredClone(val)` succeeds without throwing, and `false` if it throws.",
      'function isCloneable(val) {\n  return false;\n}\n\nconsole.log(isCloneable({ a: new Date() }), isCloneable({ fn: () => {} }));',
      "true false",
      ["Wrap `structuredClone(val)` in `try { structuredClone(val); return true; } catch { return false; }`."],
      'function isCloneable(val) {\n  try {\n    structuredClone(val);\n    return true;\n  } catch {\n    return false;\n  }\n}\n\nconsole.log(isCloneable({ a: new Date() }), isCloneable({ fn: () => {} }));',
      "Testing cloneability catches non-transferable values like functions or Symbols cleanly.",
      {
        starter: 'export function isCloneable(val) {\n  return false;\n}',
        packCode: 'export function isCloneable(val) {\n  try {\n    structuredClone(val);\n    return true;\n  } catch {\n    return false;\n  }\n}',
        tests: 'assert.equal(ex.isCloneable({ a: new Date() }), true);\nassert.equal(ex.isCloneable({ fn: () => {} }), false);',
      },
    ),
  ],
  takeaways: [
    "Use `structuredClone(val)` for deep copies (handles `Date`, `Map`, `Set`, `TypedArray`, and cycles).",
    "Functions and Symbols cannot be cloned by `structuredClone`.",
  ],
  next: { id: "m20-freeze-seal", connection: "Next, lock down objects with Object.freeze, Object.seal, and Object.preventExtensions." },
  references: [
    { title: "MDN: structuredClone()", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone", note: "Supported types and limitations." },
  ],
});
