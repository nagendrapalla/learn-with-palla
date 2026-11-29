// JavaScript course, Module 10, Lesson 39: Property descriptors and accessors.
import { lesson, p, ul, t, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m10-descriptors-and-accessors",
  n: 39,
  module: 10,
  title: "Property descriptors and accessors",
  subtitle: "Enumerable, writable, configurable, defineProperty, getters and setters",
  intro:
    "Every property on a JavaScript object has hidden attributes—`writable`, `enumerable`, and `configurable`—and can optionally be backed by `get` and `set` accessor functions.",
  objectives: [
    "Inspect property attributes with `Object.getOwnPropertyDescriptor(obj, key)`",
    "Define read-only or non-enumerable properties with `Object.defineProperty`",
    "Write computed properties and validation logic with `get` and `set` accessors",
  ],
  parts: [
    {
      id: "descriptors",
      short: "Descriptors",
      title: "Property descriptor flags",
      minutes: 3,
      blocks: [
        p("Normal properties created via `{ a: 1 }` have `writable: true`, `enumerable: true`, and `configurable: true`. `Object.defineProperty(obj, key, desc)` lets you customize them (and defaults omitted flags to `false`!):"),
        ul(
          t("`writable`", "Whether the value can be changed via `=`. (Throws `TypeError` in strict mode if `false`.)"),
          t("`enumerable`", "Whether the key shows up in `Object.keys()`, `for...in`, and `{ ...obj }` spread."),
          t("`configurable`", "Whether the property can be deleted or its descriptor changed later."),
        ),
        code('const cfg = {};\nObject.defineProperty(cfg, "version", { value: 1, writable: false, enumerable: true });\nconsole.log(Object.getOwnPropertyDescriptor(cfg, "version").writable, cfg.version);', "false 1", { filename: "descriptors.mjs" }),
      ],
    },
    {
      id: "getters-setters",
      short: "Getters & setters",
      title: "Getters and setters in object literals",
      minutes: 2,
      blocks: [
        p("`get prop()` and `set prop(val)` look like normal property reads and writes to callers while running functions behind the scenes:"),
        code('const rect = {\n  w: 4,\n  h: 5,\n  get area() {\n    return this.w * this.h;\n  },\n};\nconsole.log(rect.area);', "20", { filename: "getter.mjs" }),
        note("Avoid infinite recursion in setters", "Never write `this.age = val` inside `set age(val)`—store the backing value in a different field like `_age` or validate and assign `_age`!"),
      ],
    },
  ],
  mistakes: [
    { title: "Writing `this.name = v` inside `set name(v)`", text: "Calls the setter recursively until `RangeError: Maximum call stack size exceeded`!" },
  ],
  exercises: [
    ex(
      "predict-enumerable", "predict", "Non-enumerable property in Object.keys",
      "Decide what this script prints before running it.",
      'const obj = { a: 1 };\nObject.defineProperty(obj, "hidden", { value: 2, enumerable: false });\nconsole.log(Object.keys(obj).join(","), obj.hidden);',
      "a 2",
      ["`hidden` is accessible via `obj.hidden`, but skipped by `Object.keys` because `enumerable: false`."],
      'const obj = { a: 1 };\nObject.defineProperty(obj, "hidden", { value: 2, enumerable: false });\nconsole.log(Object.keys(obj).join(","), obj.hidden);',
      "`enumerable: false` hides the property from `Object.keys`, `for...in`, and `JSON.stringify`.",
    ),
    ex(
      "predict-getter", "predict", "Computed getter property",
      "What does `person.fullName` print after `person.first` changes?",
      'const person = {\n  first: "Asha",\n  last: "Rao",\n  get fullName() { return `${this.first} ${this.last}`; },\n};\nperson.first = "Priya";\nconsole.log(person.fullName);',
      "Priya Rao",
      ["Getters re-evaluate on every property read."],
      'const person = {\n  first: "Asha",\n  last: "Rao",\n  get fullName() { return `${this.first} ${this.last}`; },\n};\nperson.first = "Priya";\nconsole.log(person.fullName);',
      "Because `fullName` is a getter, it computes the latest value dynamically.",
    ),
    ex(
      "fix-setter-recursion", "fix", "Fix infinite recursion in setter",
      "Writing `this.temp = v` inside `set temp(v)` recurses forever. Use `this._temp = v` and `return this._temp` in the getter.",
      'const thermo = {\n  _temp: 20,\n  get temp() { return this.temp; },\n  set temp(v) { this.temp = v; },\n};\nthermo.temp = 25;\nconsole.log(thermo.temp);',
      "25",
      ["Use `this._temp` inside both `get temp()` and `set temp(v)`."],
      'const thermo = {\n  _temp: 20,\n  get temp() { return this._temp; },\n  set temp(v) { this._temp = v; },\n};\nthermo.temp = 25;\nconsole.log(thermo.temp);',
      "Using a separate backing property `_temp` avoids re-entering the accessor.",
      { verify: false, reason: "Starter code overflows the call stack on purpose." },
    ),
    ex(
      "complete-descriptor", "complete", "Inspect a property descriptor",
      "Replace `___` so it prints `true` for the `writable` flag of `{ x: 1 }[\"x\"]`.",
      'const obj = { x: 1 };\nconst desc = Object.___(obj, "x");\nconsole.log(desc.writable);',
      "true",
      ["Use `Object.getOwnPropertyDescriptor`."],
      'const obj = { x: 1 };\nconst desc = Object.getOwnPropertyDescriptor(obj, "x");\nconsole.log(desc.writable);',
      "`Object.getOwnPropertyDescriptor(obj, key)` returns `{ value, writable, enumerable, configurable }`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-readonly-prop", "build", "Define a read-only property",
      "Write `defineReadOnly(obj, key, value)` using `Object.defineProperty` with `writable: false, enumerable: true, configurable: false` and return `obj`.",
      'function defineReadOnly(obj, key, value) {\n  return obj;\n}\n\nconst o = defineReadOnly({}, "id", 101);\nconsole.log(o.id, Object.getOwnPropertyDescriptor(o, "id").writable);',
      "101 false",
      ["Call `Object.defineProperty(obj, key, { value, writable: false, enumerable: true, configurable: false });`."],
      'function defineReadOnly(obj, key, value) {\n  Object.defineProperty(obj, key, {\n    value,\n    writable: false,\n    enumerable: true,\n    configurable: false,\n  });\n  return obj;\n}\n\nconst o = defineReadOnly({}, "id", 101);\nconsole.log(o.id, Object.getOwnPropertyDescriptor(o, "id").writable);',
      "Explicitly setting `enumerable: true` keeps the read-only property visible in `Object.keys`.",
      {
        starter: 'export function defineReadOnly(obj, key, value) {\n  return obj;\n}',
        packCode: 'export function defineReadOnly(obj, key, value) {\n  Object.defineProperty(obj, key, {\n    value,\n    writable: false,\n    enumerable: true,\n    configurable: false,\n  });\n  return obj;\n}',
        tests: 'const o = ex.defineReadOnly({}, "id", 101);\nassert.equal(o.id, 101);\nassert.throws(() => { o.id = 202; }, TypeError);',
      },
    ),
    ex(
      "challenge-validated-age", "challenge", "Object with validated setter",
      "Write `createProfile(initialAge)` returning an object with `_age` and `get age()` / `set age(v)` that throws `RangeError` if `v < 0 || v > 150`.",
      'function createProfile(initialAge) {\n  return { age: initialAge };\n}\n\nconst p = createProfile(25);\np.age = 30;\nconsole.log(p.age);',
      "30",
      ["Validate inside `set age(v)` and store in `this._age`."],
      'function createProfile(initialAge) {\n  const profile = {\n    _age: 0,\n    get age() { return this._age; },\n    set age(v) {\n      if (v < 0 || v > 150) throw new RangeError("Invalid age");\n      this._age = v;\n    },\n  };\n  profile.age = initialAge;\n  return profile;\n}\n\nconst p = createProfile(25);\np.age = 30;\nconsole.log(p.age);',
      "Assigning `profile.age = initialAge` runs the same validation on construction and updates.",
      {
        starter: 'export function createProfile(initialAge) {\n  return { age: initialAge };\n}',
        packCode: 'export function createProfile(initialAge) {\n  const profile = {\n    _age: 0,\n    get age() { return this._age; },\n    set age(v) {\n      if (v < 0 || v > 150) throw new RangeError("Invalid age");\n      this._age = v;\n    },\n  };\n  profile.age = initialAge;\n  return profile;\n}',
        tests: 'const p = ex.createProfile(25);\nassert.equal(p.age, 25);\np.age = 40;\nassert.equal(p.age, 40);\nassert.throws(() => { p.age = -1; }, RangeError);',
      },
    ),
  ],
  takeaways: [
    "Every property has `writable`, `enumerable`, and `configurable` flags inspectable via `Object.getOwnPropertyDescriptor`.",
    "`get` and `set` accessors run functions on property read/write; back them with a separate property to avoid recursion.",
  ],
  next: { id: "m10-json", connection: "Next, finish Module 10 with JSON.stringify/parse, custom toJSON, replacer/reviver, and circular references." },
  references: [
    { title: "MDN: Object.defineProperty()", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/defineProperty", note: "Data and accessor descriptors." },
  ],
});
