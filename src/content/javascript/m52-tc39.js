import { lesson, p, note, code, part, ex, table } from "./_kit.js";

export default lesson({
  id: "m52-tc39",
  n: 201,
  module: 52,
  title: "The TC39 process: Stage 0 to Stage 4",
  subtitle: "Proposal stages, following proposals on GitHub, champion model and governance.",
  intro:
    "Every feature in modern JavaScript passes through TC39 (Ecma Technical Committee 39) — a consensus-driven group of browser vendors, runtime maintainers, and framework authors. Understanding Stages 0 through 4 tells you when a feature is safe to learn, experiment with, or ship.",
  objectives: [
    "Describe the entry criteria and purpose of TC39 Stages 0, 1, 2, 2.7, 3, and 4",
    "Explain the champion model and consensus requirement",
    "Know what Test262 and two independent implementations mean for Stage 4 readiness",
  ],
  parts: [
    part(
      "01",
      "The TC39 Stage Process",
      4,
      p(
        "TC39 meets roughly every two months. A proposal needs a **champion** (a TC39 member advocating for it) and **consensus** (no formal objections) to advance."
      ),
      table(
        ["Stage", "Name", "What it means"],
        ["Stage 0", "Strawperson", "Initial idea submitted by a TC39 member or contributor"],
        ["Stage 1", "Proposal", "Problem statement, API sketch, and potential challenges identified"],
        ["Stage 2", "Draft", "Formal spec text written; feature expected to be developed"],
        ["Stage 2.7", "Testing & Verification", "Spec text complete; ready for Test262 tests before Stage 3"],
        ["Stage 3", "Candidate", "Spec reviewed; engines begin shipping implementations behind flags or by default"],
        ["Stage 4", "Finished", "Test262 tests merged + 2 shipping implementations; enters next annual ES release"]
      ),
      note(
        "Where to follow proposals",
        "All active proposals live in public repositories under `github.com/tc39/proposals`. Reading the `README.md` of any proposal gives you its motivation, examples, and current stage."
      )
    ),
    part(
      "02",
      "Why 'Don't break the web' shapes every decision",
      3,
      p(
        "TC39 famously renamed `Array.prototype.contains` to `includes` and `Array.prototype.flatten` to `flat` because old libraries (MooTools) had defined incompatible `contains` and `flatten` on `Array.prototype`. Backward compatibility overrides aesthetics."
      ),
      code(
        `// Historical example: why ES2016 chose .includes() over .contains()
const features = [
  { name: 'includes', stage: 4, shipped: 2016 },
  { name: 'Temporal', stage: 3, shipped: null },
];
console.log(features.filter((f) => f.stage === 4).map((f) => f.name));`,
        `[ 'includes' ]`
      )
    ),
  ],
  mistakes: [
    {
      title: "Assuming Stage 3 means 'safe without checking browser/Node versions'",
      body: "Stage 3 features may still be behind runtime flags or missing in older Safari/Node LTS releases. Always check MDN compatibility tables or `node.green`.",
    },
  ],
  exercises: [
    ex(
      "m52-e2",
      "code",
      "Filter Stage 3+ ready proposals",
      "Write `readyForEvaluation(proposals)` returning names of proposals with `stage >= 3`. Test with `[{ name: 'Signals', stage: 1 }, { name: 'Temporal', stage: 3 }, { name: 'IteratorHelpers', stage: 4 }]`.",
      `function readyForEvaluation(proposals) { /* ... */ }`,
      `[ 'Temporal', 'IteratorHelpers' ]`,
      [
        "Filter `p.stage >= 3` and map to `p.name`.",
      ],
      `function readyForEvaluation(proposals) {
  return proposals.filter((p) => p.stage >= 3).map((p) => p.name);
}
console.log(readyForEvaluation([
  { name: 'Signals', stage: 1 },
  { name: 'Temporal', stage: 3 },
  { name: 'IteratorHelpers', stage: 4 },
]));`,
      "Stage 3+ proposals have finalised spec text and are ready for engine testing.",
      {
        starter: `function readyForEvaluation(proposals) {
  // return names where stage >= 3
}`,
        packCode: `export function readyForEvaluation(proposals) {
  return proposals.filter((p) => p.stage >= 3).map((p) => p.name);
}`,
        tests: `assert.deepEqual(ex.readyForEvaluation([{ name: 'A', stage: 2 }, { name: 'B', stage: 3 }, { name: 'C', stage: 4 }]), ['B', 'C']);`,
      }
    ),
  ],
  takeaways: [
    "TC39 advances proposals by consensus through Stages 0 → 1 → 2 → 2.7 → 3 → 4.",
    "Stage 4 requires Test262 conformance tests and at least two shipping engine implementations.",
    "Backward compatibility ('don't break the web') explains why JavaScript occasionally chooses surprising method names.",
  ],
  next: {
    id: "m52-compatibility",
    title: "Polyfilling, transpilation, Babel and browserslist",
    why: "Finish the curriculum by learning how toolchains compile and polyfill modern JS for your target runtimes.",
  },
});
