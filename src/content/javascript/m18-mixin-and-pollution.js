// JavaScript course, Module 18, Lesson 72: Mixins and prototype pollution risks.
import { lesson, p, warn, code, ex } from "./_kit.js";

export default lesson({
  id: "m18-mixin-and-pollution",
  n: 72,
  module: 18,
  title: "Mixins and prototype pollution risks",
  subtitle: "Mixin patterns, prototype pollution attacks and Object.create(null) for safe maps",
  intro:
    "Because JavaScript supports only single prototype inheritance (`[[Prototype]]` points to one parent), **mixins** copy shared behaviour onto objects or prototypes. Meanwhile, accepting untrusted `__proto__` keys during object merges can lead to **prototype pollution**.",
  objectives: [
    "Compose reusable behaviours onto prototypes or instances with `Object.assign` mixins",
    "Explain how prototype pollution happens when merging untrusted JSON with `__proto__` or `constructor`",
    "Prevent prototype pollution with `Map`, `Object.create(null)`, and key allowlists/blocks",
  ],
  parts: [
    {
      id: "mixins-pollution",
      short: "Mixins & pollution",
      title: "Mixins and defending against prototype pollution",
      minutes: 3,
      blocks: [
        p("A mixin adds methods onto an object or `Class.prototype` via `Object.assign`. When merging untrusted objects (like parsed JSON from an API), **never** copy `__proto__`, `constructor`, or `prototype` keys blindly:"),
        code('const canLog = { log() { return `[LOG] ${this.name}`; } };\nconst service = Object.assign({ name: "Auth" }, canLog);\nconsole.log(service.log());\n\nconst FORBIDDEN = new Set(["__proto__", "constructor", "prototype"]);\nfunction safeMerge(target, source) {\n  for (const [k, v] of Object.entries(source)) {\n    if (!FORBIDDEN.has(k)) target[k] = v;\n  }\n  return target;\n}\nconsole.log(JSON.stringify(safeMerge({}, JSON.parse(\'{"a":1,"__proto__":{"pwned":true}}\'))));', '[LOG] Auth\n{"a":1}', { filename: "mixins-pollution.mjs" }),
        warn("Prototype pollution impact", "If an attacker pollutes `Object.prototype.isAdmin = true`, every plain object in the entire process suddenly inherits `obj.isAdmin === true`!"),
      ],
    },
  ],
  mistakes: [
    { title: "Deep-merging parsed JSON recursively without skipping `__proto__`", text: "Always filter out `__proto__`, `constructor`, and `prototype` (or store dynamic data in a `Map`)." },
  ],
  exercises: [
    ex(
      "predict-json-proto", "predict", "JSON.parse keeps __proto__ as an own property",
      "Does `JSON.parse('{\"__proto__\":{\"x\":1}}')` mutate `Object.prototype` by itself?",
      'const parsed = JSON.parse(\'{"__proto__":{"x":1}}\');\nconsole.log(Object.hasOwn(parsed, "__proto__"), ({}).x);',
      "true undefined",
      ["`JSON.parse` creates `\"__proto__\"` as an own data property; pollution happens when a naive merge copies `target[\"__proto__\"].x = 1`!"],
      'const parsed = JSON.parse(\'{"__proto__":{"x":1}}\');\nconsole.log(Object.hasOwn(parsed, "__proto__"), ({}).x);',
      "The danger is in recursive merge/set helpers that walk `target[\"__proto__\"]`.",
    ),
    ex(
      "predict-mixin", "predict", "Composing multiple mixins",
      "What does `Object.assign` mixin print?",
      'const fly = { fly() { return "flying"; } };\nconst swim = { swim() { return "swimming"; } };\nconst duck = Object.assign({ name: "Duck" }, fly, swim);\nconsole.log(duck.fly(), duck.swim());',
      "flying swimming",
      ["`Object.assign` copies own enumerable properties from both `fly` and `swim` onto `duck`."],
      'const fly = { fly() { return "flying"; } };\nconst swim = { swim() { return "swimming"; } };\nconst duck = Object.assign({ name: "Duck" }, fly, swim);\nconsole.log(duck.fly(), duck.swim());',
      "Mixins let an object combine behaviours from multiple sources.",
    ),
    ex(
      "fix-safe-set", "fix", "Block __proto__ in a dynamic property setter",
      "`setKey(obj, \"__proto__\", ...)` modifies `obj`'s prototype! Guard against `\"__proto__\"`, `\"constructor\"`, and `\"prototype\"`.",
      'function setKey(obj, key, val) {\n  obj[key] = val;\n  return obj;\n}\nconst o = {};\nsetKey(o, "__proto__", { bad: true });\nconsole.log(o.bad);',
      "undefined",
      ["Add `if (key === \"__proto__\" || key === \"constructor\" || key === \"prototype\") return obj;`."],
      'function setKey(obj, key, val) {\n  if (key === "__proto__" || key === "constructor" || key === "prototype") return obj;\n  obj[key] = val;\n  return obj;\n}\nconst o = {};\nsetKey(o, "__proto__", { bad: true });\nconsole.log(o.bad);',
      "Blocking those three keys prevents prototype manipulation on plain objects.",
    ),
    ex(
      "complete-mixin-proto", "complete", "Apply a mixin to a prototype",
      "Replace `___` so all `User` instances inherit `timestamp()`.",
      'function User(name) { this.name = name; }\nconst stamped = { tag() { return `[${this.name}]`; } };\nObject.___(User.prototype, stamped);\nconsole.log(new User("Asha").tag());',
      "[Asha]",
      ["Use `Object.assign`."],
      'function User(name) { this.name = name; }\nconst stamped = { tag() { return `[${this.name}]`; } };\nObject.assign(User.prototype, stamped);\nconsole.log(new User("Asha").tag());',
      "`Object.assign(User.prototype, mixin)` adds mixin methods to every instance.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-safe-merge", "build", "Safe shallow merge blocking dangerous keys",
      "Write `safeMerge(target, source)` that copies own keys from `source` to `target` while skipping `\"__proto__\"`, `\"constructor\"`, and `\"prototype\"`, returning `target`.",
      'function safeMerge(target, source) {\n  return target;\n}\n\nconst out = safeMerge({}, JSON.parse(\'{"ok":1,"__proto__":{"bad":true}}\'));\nconsole.log(out.ok, out.bad);',
      "1 undefined",
      ["Loop `for (const [k, v] of Object.entries(source))` and skip forbidden keys."],
      'const BLOCKED = new Set(["__proto__", "constructor", "prototype"]);\nfunction safeMerge(target, source) {\n  for (const [k, v] of Object.entries(source)) {\n    if (!BLOCKED.has(k)) target[k] = v;\n  }\n  return target;\n}\n\nconst out = safeMerge({}, JSON.parse(\'{"ok":1,"__proto__":{"bad":true}}\'));\nconsole.log(out.ok, out.bad);',
      "Filtering out `__proto__`, `constructor`, and `prototype` blocks prototype pollution.",
      {
        starter: 'export function safeMerge(target, source) {\n  return target;\n}',
        packCode: 'const BLOCKED = new Set(["__proto__", "constructor", "prototype"]);\nexport function safeMerge(target, source) {\n  for (const [k, v] of Object.entries(source)) {\n    if (!BLOCKED.has(k)) target[k] = v;\n  }\n  return target;\n}',
        tests: 'const out = ex.safeMerge({}, JSON.parse(\'{"ok":1,"__proto__":{"bad":true}}\'));\nassert.equal(out.ok, 1);\nassert.equal(out.bad, undefined);',
      },
    ),
    ex(
      "challenge-compose-mixins", "challenge", "Compose multiple mixins onto a target",
      "Write `applyMixins(target, ...mixins)` returning `Object.assign(target, ...mixins)`.",
      'function applyMixins(target, ...mixins) {\n  return target;\n}\n\nconst obj = applyMixins({ n: 2 }, { double() { return this.n * 2; } }, { triple() { return this.n * 3; } });\nconsole.log(obj.double(), obj.triple());',
      "4 6",
      ["Return `Object.assign(target, ...mixins)`."],
      'function applyMixins(target, ...mixins) {\n  return Object.assign(target, ...mixins);\n}\n\nconst obj = applyMixins({ n: 2 }, { double() { return this.n * 2; } }, { triple() { return this.n * 3; } });\nconsole.log(obj.double(), obj.triple());',
      "Variadic `applyMixins` cleanly composes any number of behaviour objects.",
      {
        starter: 'export function applyMixins(target, ...mixins) {\n  return target;\n}',
        packCode: 'export function applyMixins(target, ...mixins) {\n  return Object.assign(target, ...mixins);\n}',
        tests: 'const obj = ex.applyMixins({ n: 2 }, { double() { return this.n * 2; } }, { triple() { return this.n * 3; } });\nassert.equal(obj.double(), 4);\nassert.equal(obj.triple(), 6);',
      },
    ),
  ],
  takeaways: [
    "Mixins compose shared methods via `Object.assign(target, ...mixins)`.",
    "Always skip `__proto__`, `constructor`, and `prototype` when merging untrusted keys (or use `Map` / `Object.create(null)`).",
  ],
  next: { id: "m18-review", connection: "Review Module 18 with the ShapeHierarchy mini project and 15-question quiz." },
  references: [
    { title: "MDN: Prototype pollution", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/Prototype_pollution", note: "Attack vectors and defences." },
  ],
});
