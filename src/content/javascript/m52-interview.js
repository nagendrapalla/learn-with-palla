import { interview, a } from "./_kit.js";

export default interview({
  id: "m52-interview",
  module: 52,
  title: "Module 52 interview questions",
  about: "ECMA-262 notation, TC39 stages, and polyfilling strategies",
  basic: [
    a(
      "What is the difference between transpiling and polyfilling?",
      "basic",
      "Transpiling (Babel, SWC, esbuild) rewrites newer JavaScript **syntax** (like `?.`, `??`, or `#private` fields) into older syntax so older parsers don't throw `SyntaxError`. Polyfilling (`core-js`) adds missing runtime **APIs** (like `Object.groupBy` or `Array.prototype.at`) onto global objects and prototypes.",
      `// Syntax -> transpile (a?.b)
// API -> polyfill (Object.groupBy)`
    ),
    a(
      "What do the TC39 Stages 0 through 4 mean?",
      "basic",
      "Stage 0 is an initial idea, Stage 1 explores the problem and API sketch, Stage 2 writes formal spec text, Stage 2.7/3 finalises the spec for browser implementation and testing, and Stage 4 means Test262 tests and two independent implementations are complete — ready for the next ECMAScript release.",
      `// Stage 3: candidate (implementations shipping)
// Stage 4: finished (merged into ECMA-262)`
    ),
  ],
  intermediate: [
    a(
      "Explain `SameValue`, `SameValueZero`, and strict equality (`===`) in ECMA-262.",
      "intermediate",
      "All three avoid type coercion. `===` (`IsStrictlyEqual`) treats `NaN !== NaN` and `+0 === -0`. `SameValue` (`Object.is`) treats `NaN` as equal to `NaN` and distinguishes `+0` from `-0`. `SameValueZero` (used by `Map`, `Set`, and `Array.prototype.includes`) treats `NaN` as equal to `NaN` and `+0` as equal to `-0`.",
      `Object.is(NaN, NaN); // true
Object.is(+0, -0);   // false
[NaN].includes(NaN); // true`
    ),
    a(
      "How does `browserslist` + `@babel/preset-env` prevent shipping unnecessary code?",
      "intermediate",
      "`browserslist` defines the exact browser/Node versions you support (e.g. `defaults`). `@babel/preset-env` checks `compat-table` / `caniuse` data for those targets and skips transpiling syntax or injecting `core-js` polyfills that every target already supports natively.",
      `// package.json: "browserslist": ["defaults"]`
    ),
  ],
  advanced: [
    a(
      "What does 'Don't break the web' mean in TC39, and how has it shaped JavaScript?",
      "advanced",
      "Because billions of existing web pages cannot be updated, new ECMAScript features must never break valid legacy scripts. When `Array.prototype.contains` and `flatten` conflicted with widespread MooTools prototype extensions, TC39 renamed them to `.includes()` and `.flat()`. Similarly, `Array.prototype.values` needed `Symbol.unscopables` to keep legacy `with` blocks working.",
      `// Array.prototype[Symbol.unscopables] keeps legacy 'with(arr)' working`
    ),
  ],
  takeaways: [
    "Congratulations on completing all 52 modules of the JavaScript curriculum!",
  ],
});
