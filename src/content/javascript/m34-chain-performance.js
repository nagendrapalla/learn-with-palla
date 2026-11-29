import {
  lesson,
  p,
  note,
  warn,
  code,
  part,
  ex,
  pack,
} from "./_kit.js";

export default lesson({
  id: "m34-chain-performance",
  n: 131,
  module: 34,
  packTitle: "Module 34 practice pack",
  title: "Prototype chain performance and hidden class stability",
  subtitle: "Runtime prototype mutation costs, Object.create() patterns and null-prototype objects.",
  intro:
    "JavaScript engines optimize prototype lookups aggressively by assuming prototypes rarely change after startup. Mutating a prototype with Object.setPrototypeOf() or patching Array.prototype invalidates those assumptions across the whole Realm.",
  introExtra: [
    pack("m34", "Advanced Prototypes & Objects", "Null-prototype dictionaries, property descriptors, Symbol.species and #brand checks."),
  ],
  objectives: [
    "Avoid Object.setPrototypeOf() and monkey-patching built-in prototypes",
    "Create clean dictionary objects with Object.create(null)",
    "Keep prototype chains shallow and static",
  ],
  parts: [
    part(
      "01",
      "Why runtime prototype mutation is expensive",
      3,
      p(
        "V8 caches prototype-chain lookups using **prototype validity cells** so calling `arr.map(...)` doesn't walk 3 prototypes every iteration. Calling `Object.setPrototypeOf(obj, newProto)` or mutating `Object.prototype` invalidates cached lookups and forces deoptimisation."
      ),
      code(
        `// Good: wire the prototype at creation time
const proto = {
  describe() {
    return \`\${this.kind}: \${this.name}\`;
  },
};

const item = Object.assign(Object.create(proto), { kind: "tool", name: "wrench" });
console.log(item.describe());`,
        `tool: wrench`
      ),
      warn(
        "Avoid Object.setPrototypeOf() on hot objects",
        "Always establish inheritance when creating objects via `Object.create(proto)` or `class extends`, never by mutating `[[Prototype]]` afterward."
      )
    ),
    part(
      "02",
      "Null-prototype objects as safe dictionaries",
      2,
      p(
        "`Object.create(null)` creates an object with **no prototype** (`[[Prototype]] === null`). It has no `toString`, `constructor`, or `__proto__` setter—making it immune to prototype-pollution key collisions when storing arbitrary user keys."
      ),
      code(
        `const dict = Object.create(null);
dict["toString"] = "safe value";
dict["__proto__"] = "just a normal key";
console.log(Object.getPrototypeOf(dict), dict.toString, dict["__proto__"]);`,
        `null safe value just a normal key`
      ),
      note(
        "Object.hasOwn vs obj.hasOwnProperty",
        "Because a null-prototype object has no `hasOwnProperty` method, always use `Object.hasOwn(obj, key)` (ES2022) instead of `obj.hasOwnProperty(key)`."
      )
    ),
  ],
  mistakes: [
    {
      title: "Calling dict.hasOwnProperty(k) on Object.create(null)",
      body: "Null-prototype objects do not inherit Object.prototype, so dict.hasOwnProperty throws TypeError. Use Object.hasOwn(dict, k).",
    },
    {
      title: "Monkey-patching Object.prototype or Array.prototype",
      body: "Adding methods to built-in prototypes breaks libraries, for-in loops, and V8's fast prototype assumptions.",
    },
  ],
  exercises: [
    ex(
      "m34-e1",
      "code",
      "Safe null-prototype word counter",
      "Write `countWordsSafe(words)` returning a null-prototype object (`Object.create(null)`) counting occurrences of each string in `words` (including `'__proto__'` and `'constructor'`).",
      `function countWordsSafe(words) {
  // return Object.create(null) counts
}`,
      `null 2 1`,
      [
        "Initialize `const counts = Object.create(null)`.",
        "Use `counts[w] = (counts[w] || 0) + 1` safely with no prototype collisions.",
      ],
      `export function countWordsSafe(words) {
  const counts = Object.create(null);
  for (const w of words) {
    counts[w] = (counts[w] || 0) + 1;
  }
  return counts;
}

const res = countWordsSafe(["constructor", "__proto__", "constructor"]);
console.log(Object.getPrototypeOf(res), res.constructor, res["__proto__"]);`,
      "Null-prototype objects treat 'constructor', 'toString', and '__proto__' as ordinary own data properties.",
      {
        starter: `export function countWordsSafe(words) {
  // TODO
}`,
        packCode: `export function countWordsSafe(words) {
  const counts = Object.create(null);
  for (const w of words) {
    counts[w] = (counts[w] || 0) + 1;
  }
  return counts;
}`,
        tests: `const res = ex.countWordsSafe(["constructor", "__proto__", "toString", "constructor"]);
assert.equal(Object.getPrototypeOf(res), null);
assert.equal(res.constructor, 2);
assert.equal(res["__proto__"], 1);
assert.equal(res.toString, 1);`,
      }
    ),
  ],
  takeaways: [
    "Set prototypes at creation time with Object.create() or class extends—never mutate them later.",
    "Object.create(null) avoids prototype collisions on arbitrary string keys.",
    "Use Object.hasOwn(obj, key) rather than obj.hasOwnProperty(key).",
  ],
  next: {
    id: "m34-descriptors-deep",
    title: "Deep property descriptors and Object locking",
    why: "Next, master property descriptor flags, [[Set]] vs [[DefineOwnProperty]], and freeze/seal.",
  },
});
