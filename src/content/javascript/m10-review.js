// JavaScript course, Module 10 review.
import { review, q, qs } from "./_kit.js";

export default review({
  id: "m10-review",
  module: 10,
  title: "Module 10 review: contact book",
  intro:
    "Review object literals, computed keys, `Object.entries`/`fromEntries`, spread, object destructuring, property descriptors, accessors, and JSON hooks.",
  objectives: [
    "Use dot vs bracket notation and computed keys cleanly",
    "Transform and merge objects immutably",
    "Destructure nested objects and options parameters safely",
  ],
  ids: [
    "m10-literals-and-access",
    "m10-enumeration-and-spread",
    "m10-destructuring",
    "m10-descriptors-and-accessors",
    "m10-json",
  ],
  notes: [
    "Shorthand, computed keys [k], dot vs bracket and delete.",
    "Object.keys/values/entries, Object.fromEntries, spread and Object.assign.",
    "Destructuring aliases, defaults, rest and = {} on options params.",
    "writable/enumerable/configurable descriptors and getters/setters.",
    "toJSON(), replacer, reviver and circular reference handling.",
  ],
  project: {
    short: "ContactBook manager",
    block: {
      title: "ContactBook Manager",
      goal: "Build an immutable-style contact book helper `upsertContact(book, { name, phone, email = \"\" })` that returns a new `book` object with `[name]: { phone, email }` updated or added.",
      requirements: [
        "Destructure `{ name, phone, email = \"\" }` from the contact input",
        "Use object spread and computed key `{ ...book, [name]: { phone, email } }`",
      ],
      steps: [
        "Implement `upsertContact(book, contact)` without mutating `book`.",
        "Test adding and updating contacts.",
      ],
      starter: 'function upsertContact(book, contact) {\n  return book;\n}\nconst b1 = upsertContact({}, { name: "Asha", phone: "555-0101" });\nconsole.log(JSON.stringify(b1));',
      stretch: [
        "Add `removeContact(book, name)` using object rest or spread + `delete` on copy.",
      ],
      solution: {
        code: 'function upsertContact(book, { name, phone, email = "" }) {\n  return { ...book, [name]: { phone, email } };\n}\nconst b1 = upsertContact({}, { name: "Asha", phone: "555-0101" });\nconsole.log(JSON.stringify(b1));',
        output: '{"Asha":{"phone":"555-0101","email":""}}',
        explanation: "Parameter destructuring, computed key `[name]`, and spread combine into a one-line immutable update.",
      },
    },
  },
  real: {
    lead: "JSON hooks (`toJSON`, `replacer`) and `= {}` options destructuring are everyday tools in API clients and configuration libraries.",
    helps: [
      "Adding `toJSON()` on sensitive models prevents tokens or secrets from leaking into logs.",
      "`Object.entries` + `Object.fromEntries` lets teams transform DTO objects without mutating shared references.",
    ],
    title: "Preventing secret leaks in structured logging",
    text: "Passing an auth/session object directly to `JSON.stringify` or a logger can accidentally write `password` or `apiKey` fields to log files. Defining a `toJSON()` method on the object or using a `replacer` redaction function ensures secrets never leave memory.",
    takeaway: "Use `toJSON()` or a `replacer` to strip sensitive fields before serialization.",
    tryIt: [
      "Add a `toJSON()` method to a config object in Node.js and inspect `JSON.stringify(cfg)`.",
    ],
  },
  quiz: [
    q("basic", "When must you use bracket notation `obj[k]` instead of dot notation `obj.k`?", ["Never", "When `k` is a variable, or the property name has spaces/hyphens", "Only for numbers", "Only inside classes"], 1, "Dot notation only works for literal identifier names."),
    q("basic", "What does `{ [key]: 42 }` do when `const key = \"score\"`?", ["Creates property \"key\"", "Creates property \"score\" with value 42", "Throws SyntaxError", "Creates an array"], 1, "Computed property syntax evaluates `key` inside `[...]`."),
    q("basic", "Which method converts `[[ \"a\", 1 ], [ \"b\", 2 ]]` back into `{ a: 1, b: 2 }`?", ["Object.entries", "Object.assign", "Object.fromEntries", "Object.keys"], 2, "`Object.fromEntries` is the inverse of `Object.entries`."),
    q("basic", "What does `Object.assign(a, b)` do to `a`?", ["Leaves `a` untouched", "Mutates `a` in place by copying `b`'s properties onto `a`", "Freezes `a`", "Deletes `a`"], 1, "`Object.assign` mutates its first argument; pass `{}` first or use `{ ...a, ...b }`."),
    q("basic", "What happens when you call `function f({ port = 80 }){}` as `f()` with no arguments?", ["port is 80", "Throws TypeError: Cannot destructure property 'port' of 'undefined'", "port is undefined", "Returns null"], 1, "Add `= {}` at the end: `function f({ port = 80 } = {})`."),
    q("intermediate", "What is the difference between `delete obj.x` and `obj.x = undefined`?", ["No difference", "`delete obj.x` removes the key completely (`Object.hasOwn` is false); `= undefined` keeps the key", "delete throws in strict mode", "undefined removes the key"], 1, "`delete` removes the property entry itself."),
    q("intermediate", "In `Object.defineProperty(obj, \"x\", { value: 1 })`, what are `writable`, `enumerable`, and `configurable` set to by default?", ["All true", "All false", "writable true, others false", "enumerable true, others false"], 1, "Unlike `{ x: 1 }` literals (all `true`), `Object.defineProperty` defaults omitted flags to `false`!"),
    q("intermediate", "Why does `set age(v) { this.age = v; }` throw a `RangeError`?", ["age is reserved", "Assigning `this.age` calls the `age` setter recursively until stack overflow", "setters cannot take arguments", "this is undefined"], 1, "Store the backing value in a distinct property like `this._age`."),
    q("intermediate", "What happens if `obj` has a `toJSON()` method and you call `JSON.stringify(obj)`?", ["toJSON is ignored", "JSON.stringify serializes the return value of `obj.toJSON()`", "Throws TypeError", "Serializes the function source"], 1, "`JSON.stringify` automatically delegates to `obj.toJSON()` if present."),
    q("intermediate", "What does `JSON.stringify({ a: 1, b: 2, c: 3 }, [\"a\", \"c\"])` return?", ["{\"b\":2}", "{\"a\":1,\"c\":3}", "[\"a\",\"c\"]", "Throws TypeError"], 1, "An array second argument acts as a key allowlist."),
    q("advanced", "What does `const { a: b = 5 } = { a: undefined };` declare?", ["Variable `a = 5`", "Variable `b = 5` (and no `a`)", "Both `a` and `b`", "Throws ReferenceError"], 1, "`a: b = 5` reads property `a`, defaults `undefined` to `5`, and binds local variable `b`."),
    q("advanced", "Why does `JSON.parse(JSON.stringify(obj))` fail as a general deep clone?", ["It is a SyntaxError", "It drops `undefined`/functions/Symbols, turns `Date` into strings, and throws on `BigInt`/cycles", "It only clones 1 level", "It freezes the clone"], 1, "Use `structuredClone(obj)` for real deep cloning."),
    qs("You run `Object.defineProperty(user, \"secret\", { value: \"x\", enumerable: false })`.", "Does `\"secret\"` appear in `Object.keys(user)` or `{ ...user }`?", ["Yes", "No — non-enumerable properties are skipped by `Object.keys`, `for...in`, and spread", "Only in Object.keys", "Only in JSON.stringify"], 1, "`enumerable: false` hides the property from `Object.keys`, `for...in`, spread, and `JSON.stringify`."),
    qs("A circular object `const a = {}; a.self = a;` is passed to `JSON.stringify(a)`.", "What happens without a cycle-detecting replacer?", ["Prints {\"self\":\"[Circular]\"}", "Throws TypeError: Converting circular structure to JSON", "Returns \"{}\"", "Hangs forever"], 1, "`JSON.stringify` throws a `TypeError` on circular references."),
    q("advanced", "Which method returns ALL own string keys including non-enumerable ones?", ["Object.keys(obj)", "Object.getOwnPropertyNames(obj)", "Object.entries(obj)", "for...in"], 1, "`Object.getOwnPropertyNames(obj)` includes non-enumerable own string keys."),
  ],
  takeaways: [
    "Use `Object.entries` + `Object.fromEntries`, `= {}` on destructured options, `WeakSet` for JSON cycles, and `structuredClone` for deep copies.",
  ],
  next: { id: "m10-interview", connection: "Practise explaining objects, descriptors, and JSON out loud in the Module 10 interview Q&A." },
});
