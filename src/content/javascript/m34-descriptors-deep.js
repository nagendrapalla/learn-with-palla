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
  id: "m34-descriptors-deep",
  n: 132,
  module: 34,
  title: "Deep property descriptors and Object locking",
  subtitle: "Non-writable, non-configurable traps, freeze/seal/preventExtensions and get/set.",
  intro:
    "Every property in JavaScript is backed by a Property Descriptor with boolean attributes (`writable`, `enumerable`, `configurable`) or `get`/`set` accessors. Understanding those flags reveals subtle interactions between prototypes, assignment (`=`), and `Object.defineProperty`.",
  objectives: [
    "Inspect and define data vs accessor descriptors with Object.getOwnPropertyDescriptor / defineProperty",
    "Explain why a non-writable property on a prototype blocks `child.prop = val` assignment",
    "Compare Object.preventExtensions, Object.seal, and Object.freeze",
  ],
  parts: [
    part(
      "01",
      "The [[Set]] vs [[DefineOwnProperty]] prototype trap",
      3,
      p(
        "When you run `child.x = 2`, JavaScript runs `[[Set]]`, which walks up the prototype chain! If `proto.x` is **non-writable** (`writable: false`) or a **getter-only accessor**, `child.x = 2` **throws `TypeError` in strict mode** instead of shadowing `x` on `child`! By contrast, `Object.defineProperty(child, 'x', { value: 2 })` bypasses `[[Set]]` and defines an own property directly on `child`."
      ),
      code(
        `const proto = {};
Object.defineProperty(proto, "version", { value: 1, writable: false });

const child = Object.create(proto);
try {
  child.version = 2; // [[Set]] sees non-writable on proto -> throws in strict/ESM!
} catch (err) {
  console.log("Assignment blocked:", err.name);
}

Object.defineProperty(child, "version", { value: 2 });
console.log("Defined own:", child.version, proto.version);`,
        `Assignment blocked: TypeError
Defined own: 2 1`
      )
    ),
    part(
      "02",
      "configurable: false and locking levels",
      3,
      p(
        "Once `configurable` is `false`, you cannot delete the property, change its `enumerable` or `configurable` flags, or switch between data and accessor. (You *can* still flip `writable: true -> false` once, which is how freezing works.)\n- `Object.preventExtensions(o)`: no new properties can be added.\n- `Object.seal(o)`: `preventExtensions` + all properties `configurable: false` (existing writable values can still change).\n- `Object.freeze(o)`: `seal` + all data properties `writable: false` (shallow!)."
      ),
      note(
        "Class fields use [[DefineOwnProperty]]",
        "JavaScript class fields (`x = 1;`) use [[DefineOwnProperty]] semantics, so they define an own property on the instance even if a superclass prototype has a setter or non-writable `x`."
      ),
      warn(
        "Object.freeze is shallow",
        "Freezing an object does not freeze nested objects inside its properties—write a recursive deepFreeze helper if you need deep immutability."
      )
    ),
  ],
  mistakes: [
    {
      title: "Using `Object.assign({}, src)` when `src` has getters/setters",
      body: "Object.assign invokes getters and copies their evaluated values as plain data properties. Use `Object.defineProperties({}, Object.getOwnPropertyDescriptors(src))` to preserve getters/setters.",
    },
    {
      title: "Trying to re-configure a `configurable: false` property",
      body: "Once configurable is false, calling defineProperty to make it configurable or enumerable again throws TypeError.",
    },
  ],
  exercises: [
    ex(
      "m34-e2",
      "code",
      "Clone preserving property descriptors",
      "Write `cloneWithDescriptors(obj)` that creates a new object with the same prototype (`Object.getPrototypeOf(obj)`) and all own property descriptors (including getters, setters, and non-enumerable flags).",
      `function cloneWithDescriptors(obj) {
  // preserve prototype and all own descriptors
}`,
      `42 false`,
      [
        "Use `Object.create(Object.getPrototypeOf(obj), Object.getOwnPropertyDescriptors(obj))`.",
      ],
      `export function cloneWithDescriptors(obj) {
  return Object.create(
    Object.getPrototypeOf(obj),
    Object.getOwnPropertyDescriptors(obj)
  );
}

const src = {
  _v: 21,
  get doubled() { return this._v * 2; },
};
Object.defineProperty(src, "secret", { value: "x", enumerable: false });

const copy = cloneWithDescriptors(src);
console.log(copy.doubled, Object.getOwnPropertyDescriptor(copy, "secret").enumerable);`,
      "Object.create(proto, Object.getOwnPropertyDescriptors(obj)) preserves prototype, getters, setters, and descriptor flags.",
      {
        starter: `export function cloneWithDescriptors(obj) {
  // TODO
}`,
        packCode: `export function cloneWithDescriptors(obj) {
  return Object.create(
    Object.getPrototypeOf(obj),
    Object.getOwnPropertyDescriptors(obj)
  );
}`,
        tests: `const src = { _n: 5, get double() { return this._n * 2; } };
Object.defineProperty(src, "hidden", { value: 99, enumerable: false });
const copy = ex.cloneWithDescriptors(src);
assert.equal(copy.double, 10);
copy._n = 7;
assert.equal(copy.double, 14);
assert.equal(Object.getOwnPropertyDescriptor(copy, "hidden").enumerable, false);`,
      }
    ),
  ],
  takeaways: [
    "Assignment (`=`) runs [[Set]], which respects non-writable or getter-only properties on the prototype.",
    "preventExtensions < seal < freeze progressively lock an object (all shallowly).",
    "Use Object.getOwnPropertyDescriptors() to clone getters/setters and non-enumerable properties faithfully.",
  ],
  next: {
    id: "m34-species-and-brand",
    title: "Symbol.species, TypedArray hierarchy and brand checks",
    why: "Next, control subclass return types with Symbol.species and implement unspoofable #brand checks.",
  },
});
