import { review, q, qs, code } from "./_kit.js";

export default review({
  id: "m31-review",
  module: 31,
  title: "Module 31 review: engine behaviour explorer",
  intro:
    "In Module 31 you explored V8's Ignition/Maglev/TurboFan pipeline, hidden classes (Shapes), inline caches, Execution Contexts and Environment Records, and Realms.",
  objectives: [
    "Keep object shapes consistent across instances for monomorphic ICs",
    "Avoid deoptimisation triggers in hot loops",
    "Understand [[Environment]] closure contexts and cross-realm Array.isArray()",
  ],
  ids: [
    "m31-v8-pipeline",
    "m31-hidden-classes",
    "m31-execution-context",
    "m31-realms-and-other-engines",
  ],
  notes: {
    "m31-v8-pipeline": "Parser/AST -> Ignition bytecode -> Maglev/TurboFan JIT -> deopt bailout.",
    "m31-hidden-classes": "Hidden classes (Shapes/Maps), monomorphic vs megamorphic ICs, avoiding delete.",
    "m31-execution-context": "LexicalEnvironment, VariableEnvironment, [[Environment]], Context allocation.",
    "m31-realms-and-other-engines": "Realms, Array.isArray vs instanceof, OSR, SpiderMonkey & JSC.",
  },
  project: {
    short:
      "Build an EngineExplorer micro-benchmark comparing monomorphic vs polymorphic property reads and verifying cross-realm Array.isArray.",
    block: {
      title: "EngineExplorer",
      description:
        "Measure consistent-shape vs mixed-shape property summation cleanly using performance.now().",
      ...code(
        `class Vec2 {
  constructor(x, y) { this.x = x; this.y = y; }
}

const points = Array.from({ length: 1000 }, (_, i) => new Vec2(i, i + 1));

function sumX(arr) {
  let s = 0;
  for (let i = 0; i < arr.length; i++) s += arr[i].x;
  return s;
}

console.log("sumX:", sumX(points));`,
        `sumX: 499500`
      ),
    },
  },
  real: {
    lead: "Shape stability and monomorphic helpers show up directly in high-throughput parsers, renderers, and Node.js servers.",
    helps: [
      "Initialize all fields on hot DTO/entity objects in the same constructor order",
      "Replace `delete obj.key` in hot paths with `obj.key = undefined` or a Map",
      "Use Array.isArray() in shared libraries that may receive cross-iframe arrays",
    ],
    title: "Fast JSON/AST visitors",
    text: "Compilers and linters visit tens of thousands of AST nodes per second; keeping AST node shapes uniform lets V8 inline property offsets across the visitor.",
    takeaway: "Consistent shapes and consistent types let JIT compilers do their best work automatically.",
    tryIt: [
      "Run `node --trace-opt` or `node --trace-deopt` on a small script to watch V8 optimize and deoptimize a function live.",
    ],
  },
  quiz: [
    q(
      "recall",
      "What is Ignition in V8?",
      [
        "V8's garbage collector",
        "V8's bytecode interpreter that runs code quickly and collects type feedback",
        "V8's CSS parser",
        "A Web Worker pool",
      ],
      1,
      "Ignition executes bytecode and records type feedback for optimizing tiers."
    ),
    q(
      "understand",
      "What triggers V8 deoptimisation (bailout)?",
      [
        "Using const instead of var",
        "A speculative type/shape guard in JIT-compiled code failing at runtime",
        "Calling Array.isArray()",
        "Using ES modules",
      ],
      1,
      "When runtime types violate TurboFan's speculative assumptions, V8 safely bails out to Ignition bytecode."
    ),
    q(
      "recall",
      "What is a Hidden Class (Shape / Map) in V8?",
      [
        "A private #class field",
        "An internal descriptor mapping property names to fixed memory offsets shared by objects with the same layout",
        "A WeakMap",
        "A CSS class",
      ],
      1,
      "Objects with the same properties added in the same order share a Hidden Class."
    ),
    q(
      "understand",
      "Which Inline Cache state is the fastest?",
      ["Megamorphic", "Polymorphic", "Monomorphic", "Uninitialized"],
      2,
      "Monomorphic call sites see only 1 Hidden Class and read the fixed offset directly."
    ),
    q(
      "apply",
      "Why should you avoid `delete obj.prop` on hot objects?",
      [
        "delete throws in strict mode",
        "It forces the object into slow dictionary/hash-table mode and breaks hidden-class sharing",
        "It leaks memory globally",
        "It freezes the object",
      ],
      1,
      "Deleting properties transitions the object out of fast in-object shape layout."
    ),
    q(
      "recall",
      "Where does a function store its lexical birth scope for closures?",
      ["[[Prototype]]", "[[Environment]]", "[[Target]]", "[[Realm]]"],
      1,
      "Every function captures its enclosing LexicalEnvironment in its internal [[Environment]] slot."
    ),
    q(
      "understand",
      "In V8, what happens to local variables in an outer function that are NOT referenced by any inner closure?",
      [
        "They are always leaked on the heap",
        "They stay on the stack/registers and are freed when the outer function returns",
        "They move to globalThis",
        "They become Symbols",
      ],
      1,
      "V8's scope analysis only promotes captured variables into heap Context objects (unless eval() prevents static analysis)."
    ),
    q(
      "recall",
      "Why does `iframeArr instanceof Array` return `false`?",
      [
        "iframes don't support arrays",
        "Each iframe is a separate Realm with its own distinct Array.prototype",
        "instanceof only works on classes",
        "iframe arrays are frozen",
      ],
      1,
      "Use Array.isArray(x), which checks the internal Array exotic type across all Realms."
    ),
    q(
      "recall",
      "What is On-Stack Replacement (OSR)?",
      [
        "Replacing a variable on the call stack with null",
        "Swapping an actively running hot loop from bytecode to JIT-compiled machine code mid-execution",
        "Clearing the microtask queue",
        "Moving stack frames to a Web Worker",
      ],
      1,
      "OSR lets long-running loops benefit from JIT optimization without waiting for the function to be called again."
    ),
    q(
      "understand",
      "Why does V8 lazy-parse (pre-parse) functions that aren't called immediately?",
      [
        "To skip syntax checking",
        "To speed up initial page load and reduce memory for functions that may never run",
        "To disable closures",
        "To convert functions to Promises",
      ],
      1,
      "Lazy parsing avoids building full ASTs and bytecode until a function is actually invoked."
    ),
    q(
      "recall",
      "Which property order creates TWO different Hidden Classes?",
      [
        "Both objects set `a` then `b`",
        "One sets `a` then `b`; the other sets `b` then `a`",
        "Both use `class Point { constructor(a, b) { this.a = a; this.b = b; } }`",
        "Both use `{ a: 1, b: 2 }`",
      ],
      1,
      "Hidden class transitions depend on the exact order properties are added."
    ),
    q(
      "understand",
      "Which V8 array representation is fastest?",
      [
        "HOLEY_ELEMENTS",
        "PACKED_SMI_ELEMENTS (dense array of small integers)",
        "DICTIONARY_ELEMENTS",
        "SPARSE_ELEMENTS",
      ],
      1,
      "Dense small-integer arrays (PACKED_SMI_ELEMENTS) avoid boxing and hole checks."
    ),
    q(
      "recall",
      "Which engine powers Firefox, and which powers Safari?",
      [
        "V8 (Firefox), SpiderMonkey (Safari)",
        "SpiderMonkey (Firefox), JavaScriptCore (Safari)",
        "Chakra (Firefox), V8 (Safari)",
        "Hermes (Firefox), Rhino (Safari)",
      ],
      1,
      "Firefox uses SpiderMonkey; Safari (and Bun) use JavaScriptCore."
    ),
    qs(
      "You write `function f(o) { return o.x; }` and call it with 10 completely different object shapes.",
      "What state does the Inline Cache at `o.x` transition to?",
      ["Monomorphic", "Polymorphic", "Megamorphic", "Decompiled"],
      2,
      "Seeing more than ~4 distinct shapes transitions an IC to megamorphic."
    ),
    q(
      "understand",
      "What are the three main components inside an Execution Context?",
      [
        "Heap, Stack, Queue",
        "LexicalEnvironment, VariableEnvironment, and ThisBinding",
        "Prototype, Constructor, Super",
        "AST, Bytecode, Machine code",
      ],
      1,
      "The ECMAScript spec defines LexicalEnvironment, VariableEnvironment, and ThisBinding on Execution Contexts."
    ),
  ],
  takeaways: [
    "V8's tiered pipeline pairs fast Ignition startup with speculative Maglev/TurboFan JIT.",
    "Consistent object shapes and types keep Inline Caches monomorphic.",
    "Use Array.isArray() for cross-realm safety.",
  ],
  next: {
    id: "m31-interview",
    title: "Module 31 interview questions",
    why: "Practise answering V8, hidden class, inline cache, and execution context questions.",
  },
});
