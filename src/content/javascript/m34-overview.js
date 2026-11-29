import { overview } from "./_kit.js";

export default overview({
  id: "m34-overview",
  module: 34,
  title: "Module 34: Advanced Prototypes and Objects",
  subtitle: "Prototype chain performance, deep descriptors, Symbol.species, TypedArray hierarchy and #brand checks.",
  intro:
    "In Level 2 you learned prototype delegation and classes. Here we examine what happens under the hood when prototypes are mutated at runtime, how property descriptors and Object.freeze interact with `[[Set]]` vs `[[DefineOwnProperty]]`, how `Symbol.species` controls subclass return types, and how `#field in obj` performs ergonomic brand checks.",
  fits:
    "Connects V8 hidden-class internals (Module 31) with object semantics and prepares you for Module 35 (Advanced Classes) and Module 41 (Proxy & Reflect).",
  objectives: [
    "Explain why Object.setPrototypeOf() deoptimizes inline caches and prefer Object.create()",
    "Predict non-writable prototype property traps during `obj.prop = val` vs Object.defineProperty",
    "Use Symbol.species for custom Array/TypedArray subclasses and `#field in obj` for brand checks",
  ],
  ids: [
    "m34-chain-performance",
    "m34-descriptors-deep",
    "m34-species-and-brand",
    "m34-review",
    "m34-interview",
  ],
  notes: {
    "m34-chain-performance": "Runtime prototype mutation costs, Object.create() and null-prototype dictionaries.",
    "m34-descriptors-deep": "Non-writable, non-configurable traps, freeze/seal/preventExtensions and [[Set]].",
    "m34-species-and-brand": "Symbol.species, TypedArray hierarchy and ergonomic `#field in obj` brand checks.",
    "m34-review": "BrandSafeCollection mini project, real-world descriptor trap case and 15-question quiz.",
    "m34-interview": "Interview Q&A on prototype performance, descriptor flags, species and brand checks.",
  },
  aside: [
    "Never mutate prototypes at runtime",
    "Calling Object.setPrototypeOf() on an existing object invalidates V8's prototype-chain validity cells and deoptimizes call sites.",
  ],
  takeaways: [
    "Set prototypes at creation time with Object.create(proto) or `class extends`, never via setPrototypeOf().",
    "A read-only property on a prototype blocks `obj.x = 1` assignment on child objects too.",
    "`#field in obj` (ES2022) gives an exact unspoofable brand check.",
  ],
  next: {
    id: "m34-chain-performance",
    title: "Prototype chain performance and hidden class stability",
    why: "Start by seeing how prototype mutations affect V8's inline caches.",
  },
});
