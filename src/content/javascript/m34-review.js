import { review, q, qs, code } from "./_kit.js";

export default review({
  id: "m34-review",
  module: 34,
  title: "Module 34 review: brand-safe collection",
  intro:
    "In Module 34 you explored prototype-chain performance, null-prototype dictionaries, [[Set]] vs [[DefineOwnProperty]] descriptor traps, Symbol.species, and `#field in obj` brand checks.",
  objectives: [
    "Keep prototypes static and use Object.create(null) for untrusted string maps",
    "Predict descriptor behavior across [[Set]] and Object.defineProperty",
    "Use Symbol.species and `#field in obj` cleanly",
  ],
  ids: [
    "m34-chain-performance",
    "m34-descriptors-deep",
    "m34-species-and-brand",
  ],
  notes: {
    "m34-chain-performance": "Prototype validity cells, avoiding setPrototypeOf, Object.create(null), Object.hasOwn.",
    "m34-descriptors-deep": "[[Set]] vs [[DefineOwnProperty]], non-writable prototype traps, seal/freeze.",
    "m34-species-and-brand": "Symbol.species, %TypedArray%.prototype, `#field in obj` brand checks.",
  },
  project: {
    short:
      "Build a BrandSafeCollection extending Array with Symbol.species returning Array and an unspoofable `#tag` brand check.",
    block: {
      title: "BrandSafeCollection",
      description:
        "Combine Symbol.species and `#field in obj` in a subclassed collection.",
      ...code(
        `class BrandSafeCollection extends Array {
  #tag = true;
  static get [Symbol.species]() {
    return Array;
  }
  static isCollection(val) {
    return typeof val === "object" && val !== null && #tag in val;
  }
}

const col = new BrandSafeCollection(1, 2, 3);
const doubled = col.map((n) => n * 2);
console.log(
  BrandSafeCollection.isCollection(col),
  BrandSafeCollection.isCollection(doubled),
  Array.isArray(doubled)
);`,
        `true false true`
      ),
    },
  },
  real: {
    lead: "Security-critical libraries and built-in-like classes rely on null-prototype maps and private-field brand checks.",
    helps: [
      "Protect config parsers from `__proto__` collisions with Object.create(null)",
      "Preserve getters/setters when cloning option objects via getOwnPropertyDescriptors",
      "Reject spoofed `Object.create(Cls.prototype)` inputs via `#field in obj`",
    ],
    title: "Unspoofable brand validation",
    text: "Because `Object.create(Foo.prototype)` bypasses `Foo`'s constructor, checking `#brand in arg` is the only 100% reliable in-language brand check.",
    takeaway: "Use Object.create(null) for dictionaries, Object.hasOwn() for key checks, and `#field in obj` for brands.",
    tryIt: [
      "Test assigning to a child object when its prototype has a `writable: false` property vs using `Object.defineProperty`.",
    ],
  },
  quiz: [
    q(
      "recall",
      "Why should you avoid calling `Object.setPrototypeOf(obj, proto)` on existing objects?",
      [
        "It deletes all properties",
        "It invalidates V8's prototype-chain caches and deoptimizes call sites",
        "It only works on arrays",
        "It freezes the object",
      ],
      1,
      "Mutating [[Prototype]] at runtime breaks engine prototype validity assumptions."
    ),
    q(
      "apply",
      "How do you create an object with no `Object.prototype` methods (`toString`, `__proto__`, etc.)?",
      ["{}", "Object.create(null)", "Object.freeze({})", "new Object(null)"],
      1,
      "Object.create(null) creates an object whose [[Prototype]] is null."
    ),
    q(
      "recall",
      "Why does `dict.hasOwnProperty('k')` throw on `const dict = Object.create(null)`?",
      [
        "dict has no prototype, so it doesn't inherit Object.prototype.hasOwnProperty",
        "hasOwnProperty is deprecated",
        "dict is frozen",
        "k is reserved",
      ],
      0,
      "Use Object.hasOwn(dict, 'k'), which works on null-prototype objects too."
    ),
    q(
      "understand",
      "If `proto` has a `writable: false` property `x`, what happens when `child = Object.create(proto)` runs `child.x = 5` in strict mode?",
      [
        "Creates own property `child.x = 5`",
        "Throws TypeError because [[Set]] sees non-writable `x` on the prototype",
        "Updates `proto.x` to 5",
        "Silently returns 5",
      ],
      1,
      "Assignment ([[Set]]) is blocked by a non-writable property on the prototype chain."
    ),
    q(
      "understand",
      "How does `Object.defineProperty(child, 'x', { value: 5 })` behave in that same scenario?",
      [
        "Also throws TypeError",
        "Succeeds and creates an own property `x` on `child`, shadowing `proto.x`",
        "Mutates `proto.x`",
        "Freezes `child`",
      ],
      1,
      "[[DefineOwnProperty]] defines directly on `child` without invoking prototype [[Set]] checks."
    ),
    q(
      "recall",
      "Which locking method prevents adding new properties AND prevents deleting existing ones, while still allowing writable property values to be modified?",
      ["Object.preventExtensions", "Object.seal", "Object.freeze", "Object.assign"],
      1,
      "Object.seal marks properties non-configurable and prevents extensions, but leaves writable data properties writable."
    ),
    q(
      "understand",
      "What does `Object.assign({}, obj)` do if `obj` has a getter `get full() { ... }`?",
      [
        "Copies the getter function itself",
        "Evaluates the getter once and copies the result as a normal data property",
        "Skips the getter",
        "Throws TypeError",
      ],
      1,
      "Object.assign reads properties via [[Get]]; use Object.getOwnPropertyDescriptors to preserve getters."
    ),
    q(
      "recall",
      "What does `static get [Symbol.species]()` control on an `Array` subclass?",
      [
        "How elements are sorted",
        "Which constructor methods like `.map()`, `.filter()`, and `.slice()` use for their returned array",
        "The array's prototype",
        "JSON serialization",
      ],
      1,
      "Symbol.species lets subclassed built-ins return plain Array (or custom) instances from derived methods."
    ),
    q(
      "recall",
      "What is the shared parent prototype of `Uint8Array.prototype` and `Float64Array.prototype`?",
      ["Array.prototype", "%TypedArray%.prototype (Object.getPrototypeOf(Uint8Array.prototype))", "Buffer.prototype", "Object.prototype directly"],
      1,
      "All TypedArray prototypes inherit from the shared intrinsic %TypedArray%.prototype."
    ),
    q(
      "understand",
      "Why is `#field in obj` stronger than `obj instanceof MyClass` as a brand check?",
      [
        "It is shorter",
        "`Object.create(MyClass.prototype)` passes `instanceof` without initializing `#field`, whereas `#field in obj` checks the true private slot",
        "instanceof only works in browsers",
        "#field checks string keys",
      ],
      1,
      "Private fields can only be installed by the class constructor itself, making `#field in obj` unspoofable."
    ),
    q(
      "analyse",
      "What happens if you run `#id in null` without guarding for non-objects?",
      ["Returns false", "Returns undefined", "Throws TypeError", "Returns true"],
      2,
      "Just like `'key' in null`, `#id in null` throws TypeError because the right-hand side is not an object."
    ),
    q(
      "recall",
      "Once a property's `configurable` attribute is set to `false`, can you change `writable` from `true` to `false`?",
      [
        "No, nothing can change",
        "Yes, one-way `writable: true -> false` is still allowed (but not `false -> true`)",
        "Yes, both directions",
        "Only in non-strict mode",
      ],
      1,
      "Locking a non-configurable property down to non-writable is permitted; unlocking it back to writable is forbidden."
    ),
    q(
      "understand",
      "Do class field initializers (`x = 1;`) use `[[Set]]` or `[[DefineOwnProperty]]` semantics?",
      [
        "[[Set]]",
        "[[DefineOwnProperty]]",
        "Object.assign",
        "Reflect.setPrototypeOf",
      ],
      1,
      "ES2022 class fields use CreateDataProperty / [[DefineOwnProperty]], defining own properties directly on `this`."
    ),
    qs(
      "You want to clone `src` including its non-enumerable properties and getters, keeping the same prototype.",
      "Which expression does this in one line?",
      [
        "{ ...src }",
        "Object.assign({}, src)",
        "Object.create(Object.getPrototypeOf(src), Object.getOwnPropertyDescriptors(src))",
        "structuredClone(src)",
      ],
      2,
      "Object.create + getOwnPropertyDescriptors preserves prototype, getters/setters, and non-enumerable descriptors."
    ),
    q(
      "recall",
      "Is `Object.freeze(obj)` deep or shallow?",
      ["Deep by default", "Shallow (only top-level own properties are frozen)", "Recursive on arrays only", "Frozen only in strict mode"],
      1,
      "Object.freeze only freezes own properties of `obj`; nested objects remain mutable unless frozen recursively."
    ),
  ],
  takeaways: [
    "Avoid runtime prototype mutation; use Object.create(null) for untrusted-key maps.",
    "Know [[Set]] vs [[DefineOwnProperty]] and how descriptors preserve getters/setters.",
    "Use Symbol.species for subclass return types and `#field in obj` for unspoofable brand checks.",
  ],
  next: {
    id: "m34-interview",
    title: "Module 34 interview questions",
    why: "Practise answering prototype performance, descriptor, species, and brand-check questions.",
  },
});
