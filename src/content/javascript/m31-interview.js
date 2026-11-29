import { interview, a } from "./_kit.js";

export default interview({
  id: "m31-interview",
  module: 31,
  title: "Module 31 interview questions",
  about: "V8, hidden classes, inline caches and execution contexts",
  basic: [
    a(
      "Is JavaScript an interpreted language or a compiled language?",
      "basic",
      "Modern JS engines use Just-In-Time (JIT) compilation. V8 first parses JS to an AST and runs Ignition bytecode immediately for fast startup, then compiles hot functions to native machine code using Maglev and TurboFan."
    ),
    a(
      "Why does `arr instanceof Array` fail across iframes?",
      "basic",
      "Each iframe is a separate Realm with its own Array constructor and Array.prototype. instanceof checks the current Realm's Array.prototype, whereas Array.isArray(arr) checks the internal Array brand and works across all Realms."
    ),
  ],
  intermediate: [
    a(
      "What are Hidden Classes (Shapes) and Inline Caches in V8?",
      "intermediate",
      "Because JS objects are dynamic, V8 assigns objects with the same properties in the same order a shared Hidden Class storing property offsets. Inline Caches remember the Hidden Class at a property access site: monomorphic (1 shape) reads the offset directly in O(1), whereas megamorphic (5+ shapes) falls back to a slower hash lookup."
    ),
    a(
      "What causes deoptimisation in TurboFan?",
      "intermediate",
      "TurboFan speculatively compiles machine code assuming types and shapes observed by Ignition (e.g. numbers only). If a call later passes a string or an unexpected object shape, the type guard fails and V8 safely bails out (deoptimizes) back to Ignition bytecode."
    ),
  ],
  advanced: [
    a(
      "How does V8 store closure variables without leaking every local variable?",
      "advanced",
      "During parsing, V8 performs scope analysis to see which outer variables are actually referenced by inner functions. Only captured variables are placed into a heap-allocated Context object referenced by the inner function's [[Environment]]; uncaptured locals stay on the stack and are freed on return."
    ),
  ],
  takeaways: [
    "Explain Parser -> Ignition -> Maglev/TurboFan + deopt guards.",
    "Connect consistent property initialization order to monomorphic Inline Caches.",
    "Mention [[Environment]] and Realms for senior-level depth.",
  ],
  next: {
    id: "m32-overview",
    title: "Module 32: Memory Management",
    why: "Next, examine how V8 allocates objects, runs generational GC, and how to prevent memory leaks.",
  },
});
