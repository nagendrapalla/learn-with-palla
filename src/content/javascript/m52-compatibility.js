import { lesson, p, note, warn, code, part, ex, table } from "./_kit.js";

export default lesson({
  id: "m52-compatibility",
  n: 202,
  module: 52,
  title: "Polyfilling, transpilation, Babel and browserslist",
  subtitle: "core-js, polyfill.io, Babel basics, browserslist targets and feature detection patterns.",
  intro:
    "Shipping modern ECMAScript to real users means matching your code to the runtimes your audience actually runs. Transpilers (Babel, SWC, esbuild) rewrite **syntax**, polyfills (`core-js`) implement missing **built-in APIs**, and `browserslist` tells your toolchain where to stop.",
  objectives: [
    "Distinguish syntax transpilation (Babel/SWC) from API polyfilling (`core-js`)",
    "Configure `browserslist` targets cleanly (e.g. `defaults`, `> 0.5%, not dead`) to avoid over-bundling",
    "Apply runtime feature detection and progressive enhancement",
  ],
  parts: [
    part(
      "01",
      "Transpilation vs Polyfilling",
      3,
      p(
        "You cannot polyfill new **syntax** (like `?.`, `??`, or `class #field`) with a library because older parsers throw a `SyntaxError` before code ever runs. Syntax must be **transpiled**. Missing **APIs** (like `Object.groupBy` or `Array.prototype.at`) parse fine and can be **polyfilled**."
      ),
      table(
        ["Feature", "Kind", "Handled by"],
        ["`a?.b ?? c`", "Syntax", "Transpiler (Babel / SWC / esbuild)"],
        ["`#private` fields", "Syntax", "Transpiler (WeakMap fallback)"],
        ["`Object.groupBy()`", "Built-in API", "Polyfill (`core-js`)"],
        ["`Set.prototype.union()`", "Built-in API", "Polyfill (`core-js`)"]
      )
    ),
    part(
      "02",
      "browserslist and @babel/preset-env",
      3,
      p(
        "A `browserslist` query in `package.json` (like `\"browserslist\": [\"defaults\"]`) queries `caniuse` data so Babel and Autoprefixer only transform features missing from your target browsers — shrinking bundles dramatically."
      ),
      code(
        `// Conceptual Babel preset-env config:
const babelConfig = {
  presets: [
    ['@babel/preset-env', {
      targets: '> 0.5%, last 2 versions, not dead',
      useBuiltIns: 'usage',
      corejs: 3,
    }],
  ],
};
console.log(babelConfig.presets[0][1].useBuiltIns);`,
        `usage`
      ),
      warn(
        "Avoid unmaintained third-party polyfill CDNs",
        "Supply-chain incidents around third-party dynamic polyfill CDNs showed the risk of loading executable scripts from external domains. Prefer bundled `core-js` imports or self-hosted polyfills."
      )
    ),
  ],
  mistakes: [
    {
      title: "Setting `targets: { ie: '11' }` by habit",
      body: "Targeting dead browsers forces Babel to emit huge generator/class/spread helpers for every file. Keep `browserslist` aligned with actual analytics.",
    },
  ],
  exercises: [
    ex(
      "m52-e3",
      "code",
      "Classify syntax vs API polyfill needs",
      "Write `classifyFeature(kind)` returning `'transpile'` when `kind === 'syntax'` and `'polyfill'` when `kind === 'api'`, and log `classifyFeature('syntax')` and `classifyFeature('api')`.",
      `function classifyFeature(kind) { /* ... */ }`,
      `transpile polyfill`,
      [
        "Return `kind === 'syntax' ? 'transpile' : 'polyfill'`.",
      ],
      `function classifyFeature(kind) {
  return kind === 'syntax' ? 'transpile' : 'polyfill';
}
console.log(classifyFeature('syntax'), classifyFeature('api'));`,
      "Syntax requires compile-time transpilation; missing runtime APIs can be polyfilled.",
      {
        starter: `function classifyFeature(kind) {
  // return 'transpile' or 'polyfill'
}`,
        packCode: `export function classifyFeature(kind) {
  return kind === 'syntax' ? 'transpile' : 'polyfill';
}`,
        tests: `assert.equal(ex.classifyFeature('syntax'), 'transpile');
assert.equal(ex.classifyFeature('api'), 'polyfill');`,
      }
    ),
  ],
  takeaways: [
    "Syntax (`?.`, `??`, `#x`) requires transpilation; missing APIs (`groupBy`, `at`) can be polyfilled.",
    "`browserslist` + `useBuiltIns: 'usage'` keeps bundles lean by targeting only real user browsers.",
    "Self-host or bundle polyfills (`core-js`) instead of trusting unpinned third-party script CDNs.",
  ],
  next: {
    id: "m52-review",
    title: "Module 52 review",
    why: "Wrap up Module 52 and the entire JavaScript course with ProposalTracker and a 15-question quiz.",
  },
});
