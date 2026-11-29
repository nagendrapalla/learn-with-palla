import { overview } from "./_kit.js";

export default overview({
  id: "m51-overview",
  module: 51,
  title: "Module 51: ECMAScript 2025 and Later",
  subtitle: "Iterator helpers, explicit resource management, new Set methods, import attributes and upcoming proposals.",
  intro:
    "ES2025 brings lazy `Iterator` helpers (`.map`, `.filter`, `.take`, `.drop`, `.toArray`), mathematical `Set` operations (`union`, `intersection`, `difference`), import attributes (`with { type: 'json' }`), `Promise.try()`, and `RegExp.escape()`, alongside explicit resource management (`using`) and major upcoming proposals like `Temporal`, Pattern Matching, and Signals.",
  fits:
    "Brings the curriculum right up to the cutting edge of JavaScript in 2025 and beyond.",
  objectives: [
    "Build lazy pipelines with `Iterator.from()`, `.filter()`, `.map()`, `.take()`, and `.toArray()`",
    "Perform set algebra with `Set.prototype.union()`, `intersection()`, `difference()`, and `isSubsetOf()`",
    "Explain `using` / `Symbol.dispose`, import attributes, deferred imports, `scheduler.yield()`, `Temporal`, and Signals",
  ],
  ids: [
    "m51-es2025",
    "m51-es2025-more",
    "m51-upcoming-proposals",
    "m51-review",
    "m51-interview",
  ],
  notes: {
    "m51-es2025": "Iterator.from, take/drop/map/filter, using/await using, Symbol.dispose and Set operations.",
    "m51-es2025-more": "import with { type }, deferred module imports, JSON modules and scheduler.yield().",
    "m51-upcoming-proposals": "Temporal (stage 3), pattern matching (stage 2), Signals, Records & Tuples and pipeline operator.",
    "m51-review": "Recap, ES2025Workshop mini project, real-world case and 15-question quiz.",
    "m51-interview": "Q&A on iterator helpers, using declarations, new Set methods and upcoming proposals.",
  },
  aside: [
    "Lazy vs eager",
    "`arr.map().filter()` allocates intermediate arrays for every step. `arr.values().map().filter().take(3).toArray()` processes items lazily and stops after 3 matches.",
  ],
  takeaways: [
    "Iterator helpers bring lazy functional pipelines to any sync iterator.",
    "New `Set` methods standardise set math without converting to arrays.",
    "Explicit resource management (`using` / `Symbol.dispose`) guarantees deterministic cleanup on scope exit.",
  ],
  next: {
    id: "m51-es2025",
    title: "ES2025: iterator helpers, using declarations and new Set methods",
    why: "Start with the ES2025 features you can run today in Node.js 24 and modern browsers.",
  },
});
