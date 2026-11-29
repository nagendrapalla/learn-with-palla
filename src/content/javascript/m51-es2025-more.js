import { lesson, p, note, code, part, ex } from "./_kit.js";

export default lesson({
  id: "m51-es2025-more",
  n: 198,
  module: 51,
  title: "ES2025: import attributes, deferred imports and scheduler.yield",
  subtitle: "import with { type }, deferred module imports, JSON modules and scheduler.yield().",
  intro:
    "ES2025 also standardised import attributes (`import data from './cfg.json' with { type: 'json' }`), `Promise.try()`, `RegExp.escape()`, and ecosystem-level additions like deferred module evaluation (`import defer`) and the browser's `scheduler.yield()`.",
  objectives: [
    "Import JSON safely using ES2025 import attributes (`with { type: 'json' }`)",
    "Wrap synchronous-or-async callbacks uniformly with `Promise.try()` and escape literal regex text with `RegExp.escape()`",
    "Explain deferred module evaluation (`import defer`) and cooperative yielding with `scheduler.yield()`",
  ],
  parts: [
    part(
      "01",
      "Import attributes and JSON modules",
      3,
      p(
        "Import attributes (`with { type: 'json' }`) tell the host what module format is expected, preventing a malicious server from returning executable JS when JSON was requested."
      ),
      code(
        `// Static JSON module import (ES2025)
// import pkg from './package.json' with { type: 'json' };

// Dynamic import with attributes
// const cfg = await import('./config.json', { with: { type: 'json' } });

// Verified inline example using data URL JSON module:
const mod = await import(
  'data:application/json,' + encodeURIComponent('{"version":2025}'),
  { with: { type: 'json' } }
);
console.log(mod.default.version);`,
        `2025`
      )
    ),
    part(
      "02",
      "Promise.try() and RegExp.escape()",
      3,
      p(
        "`Promise.try(fn)` invokes `fn` synchronously and wraps either its return value, returned Promise, or synchronous `throw` into a settled/rejected Promise. `RegExp.escape(str)` escapes special regex metacharacters cleanly."
      ),
      code(
        `Promise.try(() => {
  throw new Error('sync boom');
}).catch((e) => console.log(e.message));

const escaped = RegExp.escape('price: $9.99 (USD)');
console.log(new RegExp(escaped).test('price: $9.99 (USD)'));`,
        `true\nsync boom`
      )
    ),
    part(
      "03",
      "Deferred imports and scheduler.yield()",
      2,
      p(
        "`import defer * as ns from './heavy.mjs'` loads and parses the module graph upfront, but defers top-level evaluation until a property on `ns` is first accessed. In browsers, `await scheduler.yield()` yields control back to the browser's input/rendering loop while preserving task priority."
      ),
      note(
        "Browser vs ECMAScript",
        "`scheduler.yield()` is a WICG/WHATWG web platform API (Chrome 129+), whereas `import defer` is a TC39 Stage 3 proposal."
      )
    ),
  ],
  mistakes: [
    {
      title: "Using deprecated `assert { type: 'json' }` instead of `with { type: 'json' }`",
      body: "TC39 renamed `assert` to `with` before Stage 4 because `assert` implied a runtime assertion rather than a module-loading attribute.",
    },
  ],
  exercises: [
    ex(
      "m51-e2",
      "code",
      "Safe literal search with RegExp.escape and Promise.try",
      "Write `safeMatch(text, literal)` using `RegExp.escape(literal)` and `Promise.try(() => new RegExp(RegExp.escape(literal)).test(text))`. Log the resolved boolean for `('v1.2+beta', '1.2+')`.",
      `function safeMatch(text, literal) { /* ... */ }`,
      `true`,
      [
        "Return `Promise.try(() => new RegExp(RegExp.escape(literal)).test(text))`.",
      ],
      `function safeMatch(text, literal) {
  return Promise.try(() => new RegExp(RegExp.escape(literal)).test(text));
}
safeMatch('v1.2+beta', '1.2+').then((ok) => console.log(ok));`,
      "RegExp.escape turns '.' and '+' into literal matches, and Promise.try ensures any error becomes a rejected Promise.",
      {
        starter: `function safeMatch(text, literal) {
  // use Promise.try and RegExp.escape
}`,
        packCode: `export function safeMatch(text, literal) {
  return Promise.try(() => new RegExp(RegExp.escape(literal)).test(text));
}`,
        tests: `return (async () => {
  assert.equal(await ex.safeMatch('v1.2+beta', '1.2+'), true);
  assert.equal(await ex.safeMatch('v1x2', '1.2+'), false);
})();`,
      }
    ),
  ],
  takeaways: [
    "Use `with { type: 'json' }` for import attributes (`assert` was deprecated in favour of `with`).",
    "`Promise.try(fn)` normalises sync throws and async returns into a single Promise chain.",
    "`RegExp.escape(str)` eliminates manual regex character escaping.",
  ],
  next: {
    id: "m51-upcoming-proposals",
    title: "Upcoming proposals: Temporal, pattern matching and Signals",
    why: "Look ahead at the major TC39 proposals shaping the next decade of JavaScript.",
  },
});
