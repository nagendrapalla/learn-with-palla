import { overview } from "./_kit.js";

export default overview({
  id: "m31-overview",
  module: 31,
  title: "Module 31: JavaScript Engine Internals and Execution Context",
  subtitle: "V8 pipeline, Ignition/TurboFan, hidden classes, inline caches, execution context model and realms.",
  intro:
    "JavaScript is no longer a slow line-by-line interpreter. Modern engines like V8 (Chrome, Node.js), SpiderMonkey (Firefox), and JavaScriptCore (Safari) parse source into an AST, compile bytecode, profile hot functions, and speculatively JIT-compile machine code.",
  fits:
    "Opens Level 3 (Advanced JavaScript) by explaining why consistent object shapes, predictable types, and clean scope boundaries run orders of magnitude faster.",
  objectives: [
    "Trace V8's pipeline: Parser -> AST -> Ignition bytecode -> Maglev/TurboFan JIT",
    "Explain hidden classes (Maps/Shapes), inline caches (ICs), and monomorphic vs megamorphic call sites",
    "Describe execution contexts, LexicalEnvironment, Environment Records, and [[Environment]]",
    "Explain Realms, On-Stack Replacement (OSR), and how V8 compares to SpiderMonkey and JSC",
  ],
  ids: [
    "m31-v8-pipeline",
    "m31-hidden-classes",
    "m31-execution-context",
    "m31-realms-and-other-engines",
    "m31-review",
    "m31-interview",
  ],
  notes: {
    "m31-v8-pipeline": "AST parsing, Ignition bytecode, Maglev/TurboFan JIT and deoptimisation.",
    "m31-hidden-classes": "Object Shapes/Maps, inline caches and monomorphic vs polymorphic lookups.",
    "m31-execution-context": "Global/function/eval execution contexts, Environment Records and [[Environment]].",
    "m31-realms-and-other-engines": "Realms, OSR, Turboshaft and SpiderMonkey/JavaScriptCore comparison.",
    "m31-review": "EngineExplorer mini project, real-world hot-path case and 15-question quiz.",
    "m31-interview": "Interview Q&A on V8, hidden classes, inline caches and execution contexts.",
  },
  aside: [
    "Write clean code first, profile second",
    "Knowing engine internals helps you avoid accidental anti-patterns—like mutating object shapes dynamically—without resorting to unreadable micro-hacks.",
  ],
  takeaways: [
    "V8 compiles JS to Ignition bytecode quickly, then optimizes hot code with Maglev and TurboFan.",
    "Initializing properties in the same order keeps objects on the same hidden class (Map/Shape).",
    "Monomorphic inline caches give near-C-struct property access speed.",
  ],
  next: {
    id: "m31-v8-pipeline",
    title: "V8 parsing, Ignition bytecode and TurboFan JIT",
    why: "Start by following your JavaScript source code from characters to optimized machine code.",
  },
});
