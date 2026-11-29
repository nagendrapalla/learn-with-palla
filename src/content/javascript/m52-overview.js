import { overview } from "./_kit.js";

export default overview({
  id: "m52-overview",
  module: 52,
  title: "Module 52: ECMAScript Specification, TC39 and Compatibility",
  subtitle: "Reading ECMA-262, the TC39 stage process, polyfilling, Babel, browserslist and migration strategies.",
  intro:
    "The final module of the course shows you how JavaScript itself is specified and governed: how to read ECMA-262's abstract operations and `[[InternalSlots]]`, how proposals travel from Stage 0 to Stage 4 in TC39, and how Babel, `core-js`, and `browserslist` bridge new features to older targets.",
  fits:
    "Caps Level 4 by connecting the entire ECMAScript evolution story to the spec, standards committee, and production compatibility tooling.",
  objectives: [
    "Read ECMA-262 notation: `[[InternalSlots]]`, Completion Records, and Abstract Operations like `ToNumber` and `SameValueZero`",
    "Explain the TC39 Stage 0–4 process, champion model, and Test262 conformance requirements",
    "Configure `browserslist`, Babel `@babel/preset-env`, `core-js` polyfills, and runtime feature detection",
  ],
  ids: [
    "m52-spec-reading",
    "m52-tc39",
    "m52-compatibility",
    "m52-review",
    "m52-interview",
  ],
  notes: {
    "m52-spec-reading": "[[Notation]], specification types, abstract operations and how engines map to spec.",
    "m52-tc39": "Proposal stages, following proposals on GitHub, champion model and governance.",
    "m52-compatibility": "core-js, polyfill.io, Babel basics, browserslist targets and feature detection patterns.",
    "m52-review": "Recap, ProposalTracker mini project, real-world case and 15-question quiz.",
    "m52-interview": "Q&A on ECMA-262 notation, TC39 stages and polyfilling strategies.",
  },
  aside: [
    "Don't break the web",
    "TC39's golden rule is backward compatibility: valid ES3 code from 1999 must still run identically in 2025 engines.",
  ],
  takeaways: [
    "ECMA-262 defines exact algorithmic steps (`ToPrimitive`, `OrdinaryGet`) that every JS engine must match.",
    "A proposal reaches Stage 4 only after spec text, two independent engine implementations, and Test262 tests pass.",
    "Syntax requires transpilation (Babel/SWC); missing APIs require polyfills (`core-js`); `browserslist` drives both.",
  ],
  next: {
    id: "m52-spec-reading",
    title: "Reading ECMA-262: abstract operations and internal slots",
    why: "Start by demystifying the official ECMAScript specification.",
  },
});
