// JavaScript course, Module 20, Lesson 78: Object.freeze, seal and preventExtensions.
import { lesson, p, table, warn, code, ex } from "./_kit.js";

export default lesson({
  id: "m20-freeze-seal",
  n: 78,
  module: 20,
  title: "Object.freeze, seal and preventExtensions",
  subtitle: "Locking objects at different levels and when each is appropriate",
  intro:
    "JavaScript offers three progressive levels of object locking: `Object.preventExtensions`, `Object.seal`, and `Object.freeze`. All three are **shallow**, so nested objects still need recursive freezing if you want true deep immutability.",
  objectives: [
    "Compare `preventExtensions` (no new keys), `seal` (no add/delete), and `freeze` (no add/delete/write)",
    "Verify lock status with `Object.isExtensible`, `Object.isSealed`, and `Object.isFrozen`",
    "Implement `deepFreeze(obj)` recursively",
  ],
  parts: [
    {
      id: "lock-levels",
      short: "Lock levels",
      title: "preventExtensions, seal and freeze",
      minutes: 3,
      blocks: [
        table(
          ["Method", "Add new keys?", "Delete keys?", "Modify values?"],
          ["`Object.preventExtensions(o)`", "No", "Yes", "Yes"],
          ["`Object.seal(o)`", "No", "No", "Yes"],
          ["`Object.freeze(o)`", "No", "No", "No (read-only)"],
        ),
        code('const cfg = Object.freeze({ env: "prod", nested: { port: 80 } });\ncfg.nested.port = 90; // Still works because freeze is shallow!\nconsole.log(Object.isFrozen(cfg), cfg.nested.port);', "true 90", { filename: "freeze-shallow.mjs" }),
        warn("Strict mode throws on frozen writes", "Assigning `cfg.env = \"dev\"` or `sealedObj.newKey = 1` throws `TypeError` in strict mode and ES modules."),
      ],
    },
  ],
  mistakes: [
    { title: "Assuming `Object.freeze(obj)` freezes nested objects", text: "`Object.freeze` is shallow—call `deepFreeze(obj)` recursively to freeze nested objects and arrays." },
  ],
  exercises: [
    ex(
      "predict-seal-modify", "predict", "Modifying values on a sealed object",
      "Decide what `Object.seal` allows.",
      'const obj = Object.seal({ count: 1 });\nobj.count = 5;\nconsole.log(Object.isSealed(obj), obj.count);',
      "true 5",
      ["`Object.seal` forbids adding/deleting properties, but existing writable values can still be updated."],
      'const obj = Object.seal({ count: 1 });\nobj.count = 5;\nconsole.log(Object.isSealed(obj), obj.count);',
      "Use `Object.freeze` when values must be read-only too.",
    ),
    ex(
      "predict-freeze-array", "predict", "Freezing an array",
      "Does `Object.freeze` work on arrays too?",
      'const arr = Object.freeze([1, 2]);\ntry { arr.push(3); } catch (e) { console.log(e.name, arr.length); }',
      "TypeError 2",
      ["Arrays are objects; freezing an array blocks `push`, `pop`, and index assignment."],
      'const arr = Object.freeze([1, 2]);\ntry { arr.push(3); } catch (e) { console.log(e.name, arr.length); }',
      "`Object.freeze([1, 2])` makes the array and its `length` read-only.",
    ),
    ex(
      "fix-frozen-write", "fix", "Update a frozen config via copy instead of mutating",
      "`cfg.port = 9090` throws `TypeError` because `cfg` is frozen. Create a new object `{ ...cfg, port: 9090 }` instead.",
      'const cfg = Object.freeze({ host: "localhost", port: 3000 });\ncfg.port = 9090;\nconsole.log(cfg.port);',
      "9090",
      ["Create `const updated = { ...cfg, port: 9090 };` and log `updated.port`."],
      'const cfg = Object.freeze({ host: "localhost", port: 3000 });\nconst updated = { ...cfg, port: 9090 };\nconsole.log(updated.port);',
      "Frozen objects enforce immutable updates via spread.",
      { verify: false, reason: "Starter code throws TypeError on purpose." },
    ),
    ex(
      "complete-isfrozen", "complete", "Check freeze status",
      "Replace `___` so it prints `true` for a frozen object.",
      'const o = Object.freeze({ ok: true });\nconsole.log(Object.___(o));',
      "true",
      ["Use `Object.isFrozen(o)`."],
      'const o = Object.freeze({ ok: true });\nconsole.log(Object.isFrozen(o));',
      "`Object.isFrozen(o)` checks if `o` is non-extensible and all own properties are non-configurable and non-writable.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-deep-freeze", "build", "Implement deepFreeze(obj)",
      "Write `deepFreeze(obj)` that freezes `obj` and recursively freezes every non-null object/array property value, returning `obj`.",
      'function deepFreeze(obj) {\n  return obj;\n}\n\nconst nested = deepFreeze({ a: { b: 1 } });\nconsole.log(Object.isFrozen(nested), Object.isFrozen(nested.a));',
      "true true",
      ["Loop `for (const v of Object.values(obj))` and if `v !== null && typeof v === \"object\" && !Object.isFrozen(v)` call `deepFreeze(v)`, then `return Object.freeze(obj);`."],
      'function deepFreeze(obj) {\n  if (obj === null || typeof obj !== "object") return obj;\n  Object.freeze(obj);\n  for (const val of Object.values(obj)) {\n    if (val !== null && typeof val === "object" && !Object.isFrozen(val)) {\n      deepFreeze(val);\n    }\n  }\n  return obj;\n}\n\nconst nested = deepFreeze({ a: { b: 1 } });\nconsole.log(Object.isFrozen(nested), Object.isFrozen(nested.a));',
      "Freezing `obj` before recursing and checking `!Object.isFrozen(val)` also prevents infinite recursion on cycles!",
      {
        starter: 'export function deepFreeze(obj) {\n  return obj;\n}',
        packCode: 'export function deepFreeze(obj) {\n  if (obj === null || typeof obj !== "object") return obj;\n  Object.freeze(obj);\n  for (const val of Object.values(obj)) {\n    if (val !== null && typeof val === "object" && !Object.isFrozen(val)) {\n      deepFreeze(val);\n    }\n  }\n  return obj;\n}',
        tests: 'const n = ex.deepFreeze({ a: { b: [1, 2] } });\nassert.equal(Object.isFrozen(n), true);\nassert.equal(Object.isFrozen(n.a), true);\nassert.equal(Object.isFrozen(n.a.b), true);',
      },
    ),
    ex(
      "challenge-enum-object", "challenge", "Build a frozen enum helper",
      "Write `createEnum(...names)` returning a frozen `Object.create(null)` mapping each name to `Symbol(name)`.",
      'function createEnum(...names) {\n  return {};\n}\n\nconst Color = createEnum("RED", "BLUE");\nconsole.log(typeof Color.RED, Object.isFrozen(Color), Color.RED !== Color.BLUE);',
      "symbol true true",
      ["Create `const e = Object.create(null); for (const n of names) e[n] = Symbol(n); return Object.freeze(e);`."],
      'function createEnum(...names) {\n  const e = Object.create(null);\n  for (const n of names) e[n] = Symbol(n);\n  return Object.freeze(e);\n}\n\nconst Color = createEnum("RED", "BLUE");\nconsole.log(typeof Color.RED, Object.isFrozen(Color), Color.RED !== Color.BLUE);',
      "A frozen null-prototype enum of `Symbol`s gives unique, immutable enum constants.",
      {
        starter: 'export function createEnum(...names) {\n  return {};\n}',
        packCode: 'export function createEnum(...names) {\n  const e = Object.create(null);\n  for (const n of names) e[n] = Symbol(n);\n  return Object.freeze(e);\n}',
        tests: 'const Color = ex.createEnum("RED", "BLUE");\nassert.equal(typeof Color.RED, "symbol");\nassert.equal(Object.isFrozen(Color), true);\nassert.notEqual(Color.RED, Color.BLUE);',
      },
    ),
  ],
  takeaways: [
    "`preventExtensions` blocks adding keys; `seal` blocks adding/deleting; `freeze` blocks adding/deleting/writing.",
    "Always freeze `obj` before recursing and guard `!Object.isFrozen(val)` in `deepFreeze`.",
  ],
  next: { id: "m20-typed-arrays", connection: "Next, work with binary buffers using ArrayBuffer, TypedArrays, and DataView." },
  references: [
    { title: "MDN: Object.freeze()", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze", note: "Shallow freezing and strict-mode errors." },
  ],
});
