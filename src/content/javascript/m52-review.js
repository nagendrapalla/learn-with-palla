import { review, q, qs } from "./_kit.js";

export default review({
  id: "m52-review",
  module: 52,
  title: "Module 52 review: proposal tracker",
  intro:
    "Module 52 ties the whole JavaScript evolution story together: reading ECMA-262 notation, following TC39 stages from 0 to 4, and shipping modern JS safely with `browserslist`, Babel, and `core-js`.",
  objectives: [
    "Read `[[InternalSlots]]`, Completion Records, and Abstract Operations in ECMA-262",
    "Explain TC39's Stage 0–4 consensus process",
    "Distinguish transpilation from polyfilling and configure `browserslist`",
  ],
  ids: ["m52-spec-reading", "m52-tc39", "m52-compatibility"],
  notes: {
    "m52-spec-reading": "[[InternalSlots]], Completion Records, SameValue vs SameValueZero.",
    "m52-tc39": "Stages 0–4, champion model, Test262, 'don't break the web'.",
    "m52-compatibility": "Syntax transpilation vs core-js polyfills, browserslist, feature detection.",
  },
  project: {
    short: "ProposalTracker",
    block: {
      title: "ProposalTracker",
      description:
        "Build a `ProposalTracker` summary using `Object.groupBy` and `toSorted` to report TC39 proposals by stage and flag which require transpilation vs polyfilling.",
      solution: {
        code: `const proposals = [
  { name: 'Temporal', stage: 3, kind: 'api' },
  { name: 'IteratorHelpers', stage: 4, kind: 'api' },
  { name: 'ExplicitResourceMgmt', stage: 3, kind: 'syntax' },
  { name: 'Signals', stage: 1, kind: 'api' },
];

const byStage = Object.groupBy(proposals, (p) => 'stage-' + p.stage);
const prodReady = proposals
  .filter((p) => p.stage >= 3)
  .map((p) => \`\${p.name}(\${p.kind === 'syntax' ? 'transpile' : 'polyfill'})\`)
  .toSorted();

console.log(Object.keys(byStage).toSorted());
console.log(prodReady);`,
        output: `[ 'stage-1', 'stage-3', 'stage-4' ]\n[ 'ExplicitResourceMgmt(transpile)', 'IteratorHelpers(polyfill)', 'Temporal(polyfill)' ]`,
      },
    },
  },
  real: {
    lead: "Understanding specs, TC39 stages, and target matrices saves teams from both premature adoption and bloated legacy bundles.",
    helps: [
      "Reading ECMA-262 resolves subtle edge cases like `Object.is` vs `===` vs `includes`",
      "Knowing Stage 3 vs Stage 1 prevents adopting unstable syntax in shared libraries",
      "Updating `browserslist` regularly cuts dead IE/legacy polyfills from production JS",
    ],
    title: "Cutting 35% of client JS by updating browserslist",
    text:
      "A SaaS app still had `> 0.25%, ie 11` in `package.json`, causing Babel + `core-js` to ship generator regenerator-runtime and Promise polyfills to Chrome and Safari users. Updating `browserslist` to `defaults and supports es6-module` removed 35% of transpiled boilerplate in one PR.",
    takeaway:
      "Review your `browserslist` targets every 6–12 months — modern baselines shrink bundles for free.",
    tryIt: [
      "Run `npx browserslist` in a project to see which browsers your config actually targets",
      "Open `tc39.es/ecma262` and look up `Array.prototype.includes` to trace `SameValueZero`",
    ],
  },
  quiz: [
    q("basic", "What do double square brackets like `[[Prototype]]` indicate in ECMA-262?", ["An internal slot or internal method not directly exposed as a normal property", "A nested array literal", "A deprecated syntax", "A private `#` class field"], 0, "`[[...]]` denotes spec-internal slots/methods."),
    q("basic", "Which equality algorithm does `Object.is(a, b)` implement?", ["`SameValue`", "`SameValueZero`", "`IsStrictlyEqual` (`===`)", "`IsLooselyEqual` (`==`)"], 0, "`Object.is` implements `SameValue`: `NaN` equals `NaN` and `+0` does not equal `-0`."),
    q("basic", "At which TC39 stage is a feature finished and ready for the next ECMAScript edition?", ["Stage 4", "Stage 2", "Stage 3", "Stage 1"], 0, "Stage 4 means spec, Test262 tests, and two implementations are complete."),
    q("basic", "Can a runtime polyfill like `core-js` add support for optional chaining `?.` in ES5 browsers?", ["No — new syntax requires a transpiler like Babel or SWC", "Yes — `core-js` patches `?.` at runtime", "Yes — with `'use strict'`", "Only in Node.js"], 0, "Old parsers reject unknown syntax with `SyntaxError` before any polyfill executes."),
    q("basic", "What does `browserslist` configure?", ["The target browser/Node versions for Babel, SWC, and CSS tools", "A list of blocked user agents", "Chrome extension permissions", "DNS prefetch domains"], 0, "`browserslist` shares target runtime queries across frontend build tools."),
    q("intermediate", "How does `SameValueZero` differ from `SameValue`?", ["`SameValueZero` treats `+0` and `-0` as equal; `SameValue` distinguishes them", "`SameValueZero` treats `NaN` as unequal to `NaN`", "They are identical", "`SameValueZero` coerces strings to numbers"], 0, "`Map`, `Set`, and `Array.includes` use `SameValueZero`."),
    q("intermediate", "What does the `?` prefix mean in ECMA-262 algorithm steps (e.g., `? ToNumber(x)`)?", ["Return immediately if the operation produces an abrupt `throw` completion", "The argument is optional", "Coerce `null` to `undefined`", "Run asynchronously"], 0, "`?` is shorthand for `ReturnIfAbrupt` on a Completion Record."),
    q("intermediate", "What are the two main requirements to advance from Stage 3 to Stage 4?", ["Merged Test262 conformance tests and at least two compatible shipping implementations", "A blog post and npm package", "Approval from TypeScript only", "Zero GitHub issues"], 0, "Stage 4 verifies real-world interoperability across engines via Test262."),
    q("intermediate", "What does `useBuiltIns: 'usage'` in `@babel/preset-env` do?", ["Automatically imports only the `core-js` polyfills your code actually uses for the target browsers", "Bundles every polyfill in `core-js`", "Disables all polyfills", "Converts ESM to CommonJS"], 0, "`'usage'` tree-shakes polyfills per file based on `browserslist` targets."),
    q("intermediate", "Why did TC39 name `Array.prototype.includes` instead of `contains`?", ["MooTools already defined an incompatible `Array.prototype.contains` on live websites", "`contains` was a reserved keyword", "`includes` was shorter", "Java used `includes`"], 0, "Web compatibility prevented shipping `Array.prototype.contains` without breaking existing sites."),
    qs(
      "You inspect a spec step: `1. Let len be ! LengthOfArrayLike(O).`",
      "What does `!` tell the reader?",
      ["`LengthOfArrayLike(O)` is guaranteed never to throw an abrupt completion", "`LengthOfArrayLike` returns a boolean", "Negate the returned length", "Ignore `null` values"],
      0,
      "`!` marks an operation asserted never to return an abrupt completion."
    ),
    qs(
      "A team uses `import data from './data.json' with { type: 'json' }` and also `Object.groupBy(items, fn)` while targeting older Safari.",
      "Which tool handles the `with` syntax vs `Object.groupBy`?",
      ["Transpiler (Babel/SWC/bundler) handles syntax; `core-js` polyfills `Object.groupBy`", "`core-js` handles both", "Babel handles both without `core-js`", "Neither can be supported"],
      0,
      "Syntax transforms and runtime library polyfills solve complementary halves of compatibility."
    ),
    q("advanced", "What is a TC39 'champion'?", ["A committee delegate responsible for driving a proposal's spec text, consensus, and advancement", "The winner of an annual JS hackathon", "A V8 compiler pass", "The maintainer of `core-js`"], 0, "Every TC39 proposal must have at least one committee champion guiding it through the stages."),
    q("advanced", "Why does TC39 require consensus rather than a simple majority vote?", ["To ensure all browser engines and stakeholders can live with the design without breaking the web", "To speed up Stage 0 ideas", "Because Ecma bylaws forbid voting", "To keep specs under 100 pages"], 0, "Consensus prevents shipping features that an engine vendor fundamentally cannot implement or maintain safely."),
    q("advanced", "When is `Object.getPrototypeOf(obj)` different from `obj.constructor.prototype`?", ["When `obj` was created with `Object.create(proto)` or its `constructor` property was overwritten", "Never — they are always identical", "Only in arrow functions", "Only for `BigInt`"], 0, "`[[Prototype]]` is internal state read accurately only via `Object.getPrototypeOf(obj)`."),
  ],
  takeaways: [
    "You can now read ECMA-262 directly, track TC39 proposals from Stage 0 to Stage 4, and configure modern compatibility toolchains with confidence.",
  ],
  next: {
    id: "m52-interview",
    title: "Module 52 interview questions",
    why: "Practise explaining ECMA-262 notation, TC39 stages, and transpilation vs polyfilling.",
  },
});
