import {
  lesson,
  p,
  note,
  warn,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m31-hidden-classes",
  n: 121,
  module: 31,
  title: "Hidden classes, inline caches and shape stability",
  subtitle: "Object shapes in V8, monomorphic vs polymorphic ICs and how to avoid deopt.",
  intro:
    "Unlike C++ or Java structs, JavaScript objects are dynamic dictionaries where properties can be added or deleted anytime. To read obj.x in a single CPU instruction instead of a hash-table lookup, V8 assigns every object a hidden class (internally called a Map or Shape) and caches property offsets in Inline Caches (ICs).",
  objectives: [
    "Explain how hidden classes (Shapes/Maps) store property offsets outside the object",
    "Initialize object properties in consistent order to share hidden classes",
    "Distinguish monomorphic, polymorphic, and megamorphic inline caches",
  ],
  parts: [
    part(
      "01",
      "Hidden classes (Shapes / Maps)",
      3,
      p(
        "When two objects are created with the same properties **in the same order**, they share the exact same **Hidden Class** (Shape), which maps `x -> offset 0`, `y -> offset 1`. Adding properties in a *different* order creates two different hidden classes."
      ),
      code(
        `// Good: both points share the same hidden class (x then y)
function Point(x, y) {
  this.x = x;
  this.y = y;
}

const p1 = new Point(1, 2);
const p2 = new Point(3, 4);
console.log(p1.x + p2.y);`,
        `5`
      ),
      warn(
        "Avoid deleting properties or adding them conditionally in random order",
        "Using `delete obj.x` forces the object into slow dictionary mode (hash table) and breaks hidden-class sharing. Prefer setting `obj.x = undefined` or initializing optional fields to `null` in the constructor."
      )
    ),
    part(
      "02",
      "Inline Caches: monomorphic vs polymorphic vs megamorphic",
      3,
      p(
        "Every `obj.x` expression has an **Inline Cache (IC)** recording the hidden class(es) seen at that exact line:\n- **Monomorphic (1 shape)**: fastest—direct offset read after one pointer check.\n- **Polymorphic (2–4 shapes)**: checks a small list of shapes.\n- **Megamorphic (5+ shapes)**: falls back to a global hash lookup."
      ),
      code(
        `function getX(point) {
  return point.x;
}

// Monomorphic: every call passes the same { x, y } shape
const items = [
  { x: 1, y: 2 },
  { x: 3, y: 4 },
];
console.log(items.map(getX));`,
        `[ 1, 3 ]`
      ),
      note(
        "Array elements kinds",
        "V8 also tracks array element kinds: PACKED_SMI_ELEMENTS (all small integers, no holes) is fastest; introducing floats, strings, or sparse holes (`arr[100] = 1`) transitions the array to a slower representation."
      )
    ),
  ],
  mistakes: [
    {
      title: "Creating objects with optional properties omitted vs initialized to null",
      body: "Returning `{ id, name }` sometimes and `{ id, name, role }` other times creates multiple hidden classes. Initialize `{ id, name, role: null }` consistently.",
    },
    {
      title: "Using `delete obj.prop` on hot objects",
      body: "delete turns a fast shape-backed object into a slow dictionary-mode object.",
    },
  ],
  exercises: [
    ex(
      "m31-e2",
      "code",
      "Shape-stable record factory",
      "Write `createUserRecord(id, name, role = null)` returning an object that always has the exact same property keys in the exact same order (`id`, `name`, `role`), never omitting `role`.",
      `function createUserRecord(id, name, role) {
  // always return { id, name, role } in fixed order
}`,
      `[ 'id', 'name', 'role' ]`,
      [
        "Default `role = null` (or `role ?? null`) so `{ id, name, role }` always defines all three keys.",
      ],
      `export function createUserRecord(id, name, role = null) {
  return { id, name, role: role ?? null };
}

console.log(Object.keys(createUserRecord(1, "Ada")));`,
      "Returning all keys in the same order ensures every instance shares one hidden class and keeps downstream property reads monomorphic.",
      {
        starter: `export function createUserRecord(id, name, role = null) {
  // TODO
}`,
        packCode: `export function createUserRecord(id, name, role = null) {
  return { id, name, role: role ?? null };
}`,
        tests: `const a = ex.createUserRecord(1, "Ada");
const b = ex.createUserRecord(2, "Bob", "admin");
assert.deepEqual(Object.keys(a), ["id", "name", "role"]);
assert.deepEqual(Object.keys(b), ["id", "name", "role"]);
assert.equal(a.role, null);`,
      }
    ),
  ],
  takeaways: [
    "Hidden classes (Shapes/Maps) map property names to fixed memory offsets.",
    "Initialize all properties in the same order and avoid `delete` on hot objects.",
    "Monomorphic call sites (1 shape) give V8's Inline Caches maximum speed.",
  ],
  next: {
    id: "m31-execution-context",
    title: "Execution contexts, lexical environments and scope",
    why: "Next, inspect the spec's Execution Contexts, Environment Records, and how V8 allocates closures.",
  },
});
