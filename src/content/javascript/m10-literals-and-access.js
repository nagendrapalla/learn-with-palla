// JavaScript course, Module 10, Lesson 36: Object literals, property access and mutation.
import { lesson, p, note, pack, code, ex } from "./_kit.js";

export default lesson({
  id: "m10-literals-and-access",
  n: 36,
  module: 10,
  packTitle: "Module 10: Objects Fundamentals",
  title: "Object literals, property access and mutation",
  subtitle: "Shorthand, computed keys, dot vs bracket notation, adding and deleting properties",
  intro:
    "Object literals let you group named properties and methods in `{ ... }`. Knowing when to use dot notation (`obj.key`) vs bracket notation (`obj[key]`) and computed property names (`{ [key]: value }`) is essential for dynamic keys.",
  objectives: [
    "Write property shorthand (`{ name, age }`), shorthand methods, and computed keys (`{ [k]: v }`)",
    "Choose bracket notation (`obj[expr]`) for dynamic or non-identifier keys",
    "Compare `delete obj.prop` with setting `undefined`",
  ],
  introExtra: [
    pack("m10", "Module 10 practice pack", "Starter functions and Node tests for Module 10."),
  ],
  parts: [
    {
      id: "literals-access",
      short: "Literals & access",
      title: "Shorthand, computed keys and dot vs bracket",
      minutes: 3,
      blocks: [
        p("Dot notation (`user.name`) requires a fixed valid identifier. Bracket notation (`user[field]` or `user[\"first-name\"]`) evaluates any expression as a string (or Symbol) key—and `[expr]` inside `{ ... }` creates a **computed property name**:"),
        code('const key = "role";\nconst name = "Asha";\nconst user = { name, [key]: "admin", "team-id": 7 };\nconsole.log(user.name, user[key], user["team-id"]);', "Asha admin 7", { filename: "object-literals.mjs" }),
      ],
    },
    {
      id: "mutate-delete",
      short: "Adding & deleting",
      title: "Updating and deleting properties",
      minutes: 2,
      blocks: [
        p("Assigning `obj.x = 1` adds or updates a property. `delete obj.x` removes the key completely so `Object.hasOwn(obj, \"x\")` becomes `false` (whereas `obj.x = undefined` keeps the key with value `undefined`)."),
        code('const item = { a: 1, b: 2 };\ndelete item.a;\nitem.c = undefined;\nconsole.log(Object.hasOwn(item, "a"), Object.hasOwn(item, "c"));', "false true", { filename: "delete-vs-undef.mjs" }),
        note("Performance tip", "In hot loops, deleting properties changes an object's V8 hidden class; creating a new object without that key or using a `Map` for frequent add/delete is cleaner and faster."),
      ],
    },
  ],
  mistakes: [
    { title: "Writing `obj.key` when `key` is a variable", text: "`obj.key` looks up the literal property `\"key\"`, NOT the variable `key`'s value! Use `obj[key]`." },
  ],
  exercises: [
    ex(
      "predict-dot-vs-bracket", "predict", "Dot vs bracket with a variable",
      "Decide what this script prints before running it.",
      'const prop = "city";\nconst place = { prop: "wrong", city: "Pune" };\nconsole.log(place.prop, place[prop]);',
      "wrong Pune",
      ["`place.prop` reads literal `\"prop\"`; `place[prop]` evaluates `prop` to `\"city\"`."],
      'const prop = "city";\nconst place = { prop: "wrong", city: "Pune" };\nconsole.log(place.prop, place[prop]);',
      "Dot notation always uses the literal identifier; bracket notation evaluates the expression inside `[...]`.",
    ),
    ex(
      "predict-computed-key", "predict", "Computed property name",
      "What key does `{ [prefix + \"_id\"]: 9 }` create?",
      'const prefix = "user";\nconst obj = { [prefix + "_id"]: 9 };\nconsole.log(JSON.stringify(obj));',
      '{"user_id":9}',
      ["`[prefix + \"_id\"]` evaluates to `\"user_id\"`."],
      'const prefix = "user";\nconst obj = { [prefix + "_id"]: 9 };\nconsole.log(JSON.stringify(obj));',
      "Computed keys `[expr]` evaluate any expression when creating the object literal.",
    ),
    ex(
      "fix-dynamic-read", "fix", "Fix dynamic property lookup",
      "`getProp({ score: 99 }, \"score\")` returns `undefined` because `obj.key` looks up `\"key\"`. Change `obj.key` to `obj[key]`.",
      'function getProp(obj, key) {\n  return obj.key;\n}\nconsole.log(getProp({ score: 99 }, "score"));',
      "99",
      ["Use `obj[key]`."],
      'function getProp(obj, key) {\n  return obj[key];\n}\nconsole.log(getProp({ score: 99 }, "score"));',
      "Dynamic property names always require bracket notation `obj[key]`.",
    ),
    ex(
      "complete-shorthand", "complete", "Property shorthand",
      "Replace `___` so `makePoint(x, y)` returns `{ x, y }` using shorthand.",
      'function makePoint(x, y) {\n  return { ___ };\n}\nconsole.log(JSON.stringify(makePoint(3, 4)));',
      '{"x":3,"y":4}',
      ["Write `x, y` inside `{ ... }`."],
      'function makePoint(x, y) {\n  return { x, y };\n}\nconsole.log(JSON.stringify(makePoint(3, 4)));',
      "`{ x, y }` is shorthand for `{ x: x, y: y }`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-pair-object", "build", "Build a dynamic key-value object",
      "Write `pairToObject(key, value)` using computed property syntax `{ [key]: value }`.",
      'function pairToObject(key, value) {\n  return {};\n}\n\nconsole.log(JSON.stringify(pairToObject("status", 200)));',
      '{"status":200}',
      ["Return `{ [key]: value }`."],
      'function pairToObject(key, value) {\n  return { [key]: value };\n}\n\nconsole.log(JSON.stringify(pairToObject("status", 200)));',
      "Computed property `{ [key]: value }` sets the dynamic key in one expression.",
      {
        starter: 'export function pairToObject(key, value) {\n  return {};\n}',
        packCode: 'export function pairToObject(key, value) {\n  return { [key]: value };\n}',
        tests: 'assert.deepEqual(ex.pairToObject("status", 200), { status: 200 });\nassert.deepEqual(ex.pairToObject("a-b", 1), { "a-b": 1 });',
      },
    ),
    ex(
      "challenge-omit-key", "challenge", "Return a copy without a key",
      "Write `omitKey(obj, keyToRemove)` returning a new object with all own properties of `obj` except `keyToRemove`, without mutating `obj`.",
      'function omitKey(obj, keyToRemove) {\n  return obj;\n}\n\nconst orig = { a: 1, b: 2, c: 3 };\nconsole.log(JSON.stringify(omitKey(orig, "b")), orig.b);',
      '{"a":1,"c":3} 2',
      ["Use `const copy = { ...obj }; delete copy[keyToRemove]; return copy;` (or `Object.fromEntries` + `filter`)."],
      'function omitKey(obj, keyToRemove) {\n  const copy = { ...obj };\n  delete copy[keyToRemove];\n  return copy;\n}\n\nconst orig = { a: 1, b: 2, c: 3 };\nconsole.log(JSON.stringify(omitKey(orig, "b")), orig.b);',
      "Deleting from a shallow copy removes the key cleanly while leaving `orig` untouched.",
      {
        starter: 'export function omitKey(obj, keyToRemove) {\n  return obj;\n}',
        packCode: 'export function omitKey(obj, keyToRemove) {\n  const copy = { ...obj };\n  delete copy[keyToRemove];\n  return copy;\n}',
        tests: 'const orig = { a: 1, b: 2, c: 3 };\nassert.deepEqual(ex.omitKey(orig, "b"), { a: 1, c: 3 });\nassert.equal(orig.b, 2);',
      },
    ),
  ],
  takeaways: [
    "Use `obj.prop` for fixed identifiers and `obj[expr]` for variables or non-identifier keys.",
    "`{ [key]: value }` creates dynamic keys in object literals; `delete` removes a key completely.",
  ],
  next: { id: "m10-enumeration-and-spread", connection: "Next, enumerate and transform objects with Object.keys/values/entries, Object.fromEntries, and spread." },
  references: [
    { title: "MDN: Working with objects", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects", note: "Object literals and property access." },
  ],
});
