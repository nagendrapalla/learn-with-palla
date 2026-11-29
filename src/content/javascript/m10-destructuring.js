// JavaScript course, Module 10, Lesson 38: Object destructuring and nested structures.
import { lesson, p, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m10-destructuring",
  n: 38,
  module: 10,
  title: "Object destructuring and nested structures",
  subtitle: "Aliasing, defaults, nested destructuring and function parameter destructuring",
  intro:
    "Object destructuring (`const { name, role = \"user\" } = person`) extracts properties by name, lets you rename variables (`{ name: userName }`), unpack nested objects, and write clean options-object parameters.",
  objectives: [
    "Extract properties with renaming (`{ id: userId }`), defaults (`= 0`), and `...rest`",
    "Destructure nested objects safely with fallback `{}` defaults",
    "Use destructured options objects with defaults in function parameters (`{ port = 8080 } = {}`)",
  ],
  parts: [
    {
      id: "destructure-basics",
      short: "Aliasing & defaults",
      title: "Destructuring, renaming, defaults and rest",
      minutes: 3,
      blocks: [
        p("In `{ prop: localName = defaultVal } = obj`, the left side (`prop`) is the property name on `obj`, and the right side (`localName`) is the new variable name:"),
        code('const user = { id: 7, name: "Asha", role: "admin" };\nconst { name: userName, country = "IN", ...meta } = user;\nconsole.log(userName, country, JSON.stringify(meta));', 'Asha IN {"id":7,"role":"admin"}', { filename: "obj-destructure.mjs" }),
      ],
    },
    {
      id: "param-destructure",
      short: "Parameter destructuring",
      title: "Options-object parameters with = {}",
      minutes: 2,
      blocks: [
        p("Functions that take optional configuration objects should default the parameter itself to `= {}` so calling `connect()` with zero arguments does not throw `TypeError: Cannot destructure property of 'undefined'`:"),
        code('function connect({ host = "localhost", port = 3000 } = {}) {\n  return `${host}:${port}`;\n}\nconsole.log(connect(), "|", connect({ port: 8080 }));', "localhost:3000 | localhost:8080", { filename: "options-param.mjs" }),
        note("Remember `= {}`", "Without `= {}` at the end, calling `connect()` with no arguments crashes!"),
      ],
    },
  ],
  mistakes: [
    { title: "Forgetting `= {}` on destructured options parameters", text: "`function f({ a = 1 }) {}` crashes on `f()`. Always write `function f({ a = 1 } = {})`." },
  ],
  exercises: [
    ex(
      "predict-alias-default", "predict", "Renaming and default together",
      "Decide what this script prints before running it.",
      'const item = { title: "Book" };\nconst { title: label, price = 10 } = item;\nconsole.log(label, price);',
      "Book 10",
      ["`title` is renamed to `label`, and `price` is `undefined` so it gets `10`."],
      'const item = { title: "Book" };\nconst { title: label, price = 10 } = item;\nconsole.log(label, price);',
      "`title: label` binds `label`, not `title`.",
    ),
    ex(
      "predict-nested-destructure", "predict", "Nested destructuring",
      "What does `city` equal here?",
      'const order = { user: { address: { city: "Kochi" } } };\nconst { user: { address: { city } } } = order;\nconsole.log(city);',
      "Kochi",
      ["Only `city` is bound as a variable (`user` and `address` are pattern keys)."],
      'const order = { user: { address: { city: "Kochi" } } };\nconst { user: { address: { city } } } = order;\nconsole.log(city);',
      "Nested `{ user: { address: { city } } }` drills straight to `city`.",
    ),
    ex(
      "fix-options-crash", "fix", "Allow calling with no arguments",
      "`formatUrl()` crashes when called with no arguments. Add `= {}` after the destructured parameter.",
      'function formatUrl({ protocol = "https", host = "example.com" }) {\n  return `${protocol}://${host}`;\n}\nconsole.log(formatUrl());',
      "https://example.com",
      ["Change `})` to `} = {})`."],
      'function formatUrl({ protocol = "https", host = "example.com" } = {}) {\n  return `${protocol}://${host}`;\n}\nconsole.log(formatUrl());',
      "Defaulting the whole parameter to `{}` makes `formatUrl()` safe with zero arguments.",
      { verify: false, reason: "Starter code throws TypeError on purpose." },
    ),
    ex(
      "complete-rest-obj", "complete", "Omit a key with object rest",
      "Replace `___` so `withoutPassword` has `{ name: \"Asha\", role: \"dev\" }` without `password`.",
      'const account = { name: "Asha", password: "secret", role: "dev" };\nconst { password, ___rest } = account;\nconsole.log(JSON.stringify(rest));',
      '{"name":"Asha","role":"dev"}',
      ["Use `...` before `rest`."],
      'const account = { name: "Asha", password: "secret", role: "dev" };\nconst { password, ...rest } = account;\nconsole.log(JSON.stringify(rest));',
      "Object rest `{ password, ...rest }` is a concise way to strip sensitive fields.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-summary-fn", "build", "Destructured options function",
      "Write `createBadge({ label = \"v1\", color = \"blue\" } = {})` returning `` `[${color}] ${label}` ``.",
      'function createBadge(opts) {\n  return "";\n}\n\nconsole.log(createBadge({ label: "LTS" }), "|", createBadge());',
      "[blue] LTS | [blue] v1",
      ["Use `{ label = \"v1\", color = \"blue\" } = {}` in the parameter list."],
      'function createBadge({ label = "v1", color = "blue" } = {}) {\n  return `[${color}] ${label}`;\n}\n\nconsole.log(createBadge({ label: "LTS" }), "|", createBadge());',
      "Parameter destructuring with `= {}` handles both partial options and omitted arguments.",
      {
        starter: 'export function createBadge({ label = "v1", color = "blue" } = {}) {\n  return "";\n}',
        packCode: 'export function createBadge({ label = "v1", color = "blue" } = {}) {\n  return `[${color}] ${label}`;\n}',
        tests: 'assert.equal(ex.createBadge({ label: "LTS" }), "[blue] LTS");\nassert.equal(ex.createBadge(), "[blue] v1");',
      },
    ),
    ex(
      "challenge-extract-coords", "challenge", "Nested destructuring with defaults",
      "Write `getCoords({ location: { lat = 0, lng = 0 } = {} } = {})` returning `[lat, lng]`.",
      'function getCoords(data) {\n  return [0, 0];\n}\n\nconsole.log(getCoords({ location: { lat: 12.9 } }).join(","), "|", getCoords().join(","));',
      "12.9,0 | 0,0",
      ["Default both the outer parameter `= {}` and inner `location: { lat = 0, lng = 0 } = {}`."],
      'function getCoords({ location: { lat = 0, lng = 0 } = {} } = {}) {\n  return [lat, lng];\n}\n\nconsole.log(getCoords({ location: { lat: 12.9 } }).join(","), "|", getCoords().join(","));',
      "Nested `= {}` defaults protect against missing `data` and missing `data.location`.",
      {
        starter: 'export function getCoords({ location: { lat = 0, lng = 0 } = {} } = {}) {\n  return [0, 0];\n}',
        packCode: 'export function getCoords({ location: { lat = 0, lng = 0 } = {} } = {}) {\n  return [lat, lng];\n}',
        tests: 'assert.deepEqual(ex.getCoords({ location: { lat: 12.9 } }), [12.9, 0]);\nassert.deepEqual(ex.getCoords({}), [0, 0]);\nassert.deepEqual(ex.getCoords(), [0, 0]);',
      },
    ),
  ],
  takeaways: [
    "Use `{ prop: alias = defaultVal }` to rename and default destructured properties.",
    "Always add `= {}` on destructured options parameters.",
  ],
  next: { id: "m10-descriptors-and-accessors", connection: "Next, inspect property descriptors (enumerable, writable, configurable) and getters/setters." },
  references: [
    { title: "MDN: Destructuring assignment", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring_assignment#object_destructuring", note: "Object patterns and defaults." },
  ],
});
