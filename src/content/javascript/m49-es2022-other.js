import { lesson, p, note, warn, code, part, ex } from "./_kit.js";

export default lesson({
  id: "m49-es2022-other",
  n: 194,
  module: 49,
  title: "ES2022: at(), Object.hasOwn, Error cause, top-level await and /d flag",
  subtitle: "at(), hasOwn, .cause on Error, TLA in modules and regex indices flag.",
  intro:
    "Beyond classes, ES2022 added negative indexing with `.at()`, safer own-property checks with `Object.hasOwn()`, error chaining via `{ cause }`, top-level `await` in ES modules, and regex match indices (`/d`).",
  objectives: [
    "Index arrays and strings from the end cleanly using `.at(-1)`",
    "Replace `Object.prototype.hasOwnProperty.call(obj, key)` with `Object.hasOwn(obj, key)`",
    "Chain contextual errors with `new Error(msg, { cause })` and explain top-level `await`",
  ],
  parts: [
    part(
      "01",
      ".at() and Object.hasOwn()",
      3,
      p(
        "`.at(index)` works on Arrays, Strings, and TypedArrays and accepts negative indices (`-1` for the last item). `Object.hasOwn(obj, key)` works safely even on `Object.create(null)` objects or objects that shadow `hasOwnProperty`."
      ),
      code(
        `const items = ['first', 'middle', 'last'];
console.log(items.at(-1), 'hello'.at(-2));

const dict = Object.create(null);
dict.key = 123;
console.log(Object.hasOwn(dict, 'key'), Object.hasOwn(dict, 'toString'));`,
        `last l\ntrue false`
      )
    ),
    part(
      "02",
      "Error.cause and regex /d indices",
      3,
      p(
        "`new Error('High-level failure', { cause: err })` preserves the original underlying error without losing stack context. The regex `/d` flag adds `.indices` (`[start, end]` pairs) to match results."
      ),
      code(
        `function parseConfig(raw) {
  try {
    return JSON.parse(raw);
  } catch (err) {
    throw new Error('Invalid config', { cause: err });
  }
}

try {
  parseConfig('{bad');
} catch (e) {
  console.log(e.message, '->', e.cause instanceof SyntaxError);
}

const m = 'id=42'.match(/id=(\\d+)/d);
console.log(m.indices[1]);`,
        `Invalid config -> true\n[ 3, 5 ]`
      )
    ),
    part(
      "03",
      "Top-level await (TLA)",
      2,
      p(
        "Inside ES modules (`.mjs` or `\"type\": \"module\"`), `await` can appear at the top level without an `async` IIFE wrapper. Importing modules automatically wait for the dependency's top-level `await` to settle before executing."
      ),
      note(
        "Use TLA sparingly in libraries",
        "Top-level `await` pauses execution of any module that imports it. Reserve it for application entry points, config loading, or optional dynamic fallbacks."
      )
    ),
  ],
  mistakes: [
    {
      title: "Calling `obj.hasOwnProperty(k)` on untrusted objects",
      body: "Objects created with `Object.create(null)` or JSON payloads containing `{ \"hasOwnProperty\": 1 }` throw `TypeError`. Always use `Object.hasOwn(obj, k)`.",
    },
  ],
  exercises: [
    ex(
      "m49-e3",
      "code",
      "Safe last-item lookup and Error.cause",
      "Write `lastOwnValue(obj, keys)` that filters `keys` using `Object.hasOwn(obj, k)` and returns the value for the last matching key via `.at(-1)`. Throw `new Error('No matching key', { cause: keys })` if none match. Test with `{ a: 10, b: 20 }`, `['a', 'b', 'c']`.",
      `function lastOwnValue(obj, keys) { /* ... */ }`,
      `20`,
      [
        "Filter `const found = keys.filter((k) => Object.hasOwn(obj, k));`.",
        "If `found.length === 0`, throw `new Error('No matching key', { cause: keys })`.",
        "Otherwise return `obj[found.at(-1)]`.",
      ],
      `function lastOwnValue(obj, keys) {
  const found = keys.filter((k) => Object.hasOwn(obj, k));
  if (found.length === 0) throw new Error('No matching key', { cause: keys });
  return obj[found.at(-1)];
}
console.log(lastOwnValue({ a: 10, b: 20 }, ['a', 'b', 'c']));`,
      "Object.hasOwn safely checks own properties and .at(-1) cleanly picks the last match.",
      {
        starter: `function lastOwnValue(obj, keys) {
  // filter with Object.hasOwn, pick .at(-1)
}`,
        packCode: `export function lastOwnValue(obj, keys) {
  const found = keys.filter((k) => Object.hasOwn(obj, k));
  if (found.length === 0) throw new Error('No matching key', { cause: keys });
  return obj[found.at(-1)];
}`,
        tests: `assert.equal(ex.lastOwnValue({ a: 10, b: 20 }, ['a', 'b', 'c']), 20);
assert.throws(() => ex.lastOwnValue({}, ['x']), /No matching key/);`,
      }
    ),
  ],
  takeaways: [
    "`.at(-1)` replaces `arr[arr.length - 1]` across Arrays, Strings, and TypedArrays.",
    "`Object.hasOwn(obj, key)` is the safe replacement for `Object.prototype.hasOwnProperty.call`.",
    "`new Error(msg, { cause })` preserves root-cause errors cleanly across abstraction layers.",
  ],
  next: {
    id: "m49-review",
    title: "Module 49 review",
    why: "Consolidate ES2021–2022 with CodeUpgrade and a 15-question quiz.",
  },
});
