import { lesson, p, note, warn, code, part, ex, pack, table } from "./_kit.js";

export default lesson({
  id: "m47-es2016-2017",
  n: 186,
  module: 47,
  packTitle: "Module 47 practice pack",
  title: "ES2016 and ES2017: includes, ** and async/await",
  subtitle: "Array.includes, exponentiation, async/await, padStart/padEnd and Object.entries/values.",
  intro:
    "ES2016 proved TC39 could ship small, focused releases (`Array.prototype.includes` and `**`). ES2017 followed with `async`/`await` — syntax sugar over Promises and generators — plus `Object.entries()`, `Object.values()`, and string padding.",
  introExtra: [
    pack("m47", "ECMAScript 2016–2018", "async/await, object rest/spread, async iteration, regex captures and Atomics."),
  ],
  objectives: [
    "Explain why `Array.prototype.includes` handles `NaN` better than `indexOf`",
    "Refactor Promise `.then()` chains into `async`/`await` with `try`/`catch`",
    "Use `Object.entries()`, `Object.values()`, `padStart()`, and `padEnd()`",
  ],
  parts: [
    part(
      "01",
      "ES2016: small by design",
      2,
      p(
        "ES2016 added just two features: `Array.prototype.includes` (using SameValueZero, so it finds `NaN`) and the `**` exponentiation operator (right-associative, replacing `Math.pow`)."
      ),
      code(
        `const items = [1, 2, NaN];
console.log(items.includes(NaN));
console.log(items.indexOf(NaN) !== -1);
console.log(2 ** 10);`,
        `true\nfalse\n1024`
      )
    ),
    part(
      "02",
      "ES2017: async / await",
      4,
      p(
        "An `async` function always returns a `Promise`. Inside it, `await` pauses execution of that function until the awaited Promise settles, without blocking the event loop."
      ),
      code(
        `const delayVal = (v) => Promise.resolve(v);

async function compute() {
  try {
    const a = await delayVal(10);
    const b = await delayVal(32);
    return a + b;
  } catch (err) {
    return 0;
  }
}

compute().then((res) => console.log(res));`,
        `42`
      ),
      warn(
        "Sequential vs parallel await",
        "Writing `const a = await p1(); const b = await p2();` runs them one after another. When tasks are independent, start them together with `await Promise.all([p1(), p2()])`."
      )
    ),
    part(
      "03",
      "ES2017: Object.entries, Object.values, padStart/padEnd",
      3,
      p(
        "`Object.values()` and `Object.entries()` complement `Object.keys()`. `padStart` and `padEnd` align strings for tables, IDs, and timestamps."
      ),
      code(
        `const scores = { ada: 98, grace: 95 };
console.log(Object.values(scores));
for (const [name, score] of Object.entries(scores)) {
  console.log(name.padEnd(6, ' ') + String(score).padStart(3, '0'));
}`,
        `[ 98, 95 ]\nada   098\ngrace 095`
      )
    ),
  ],
  mistakes: [
    {
      title: "Forgetting `await` inside an `async` function",
      body: "Without `await`, you hold a pending `Promise` object instead of the resolved value.",
    },
    {
      title: "Using `array.forEach(async ...)`",
      body: "`forEach` ignores returned Promises and fires all callbacks without awaiting them. Use `for...of` for sequential async work or `Promise.all(arr.map(...))` for parallel work.",
    },
  ],
  exercises: [
    ex(
      "m47-e1",
      "code",
      "Format key-value table with entries and padEnd",
      "Write `formatPairs(obj)` using `Object.entries(obj)` to return an array of strings formatted as `key.padEnd(8, '.') + value`. Log `formatPairs({ host: 'db', port: 5432 }).join('\\n')`.",
      `function formatPairs(obj) { /* ... */ }`,
      `host....db\nport....5432`,
      [
        "Use `Object.entries(obj).map(([k, v]) => k.padEnd(8, '.') + v)`.",
      ],
      `function formatPairs(obj) {
  return Object.entries(obj).map(([k, v]) => k.padEnd(8, '.') + v);
}
console.log(formatPairs({ host: 'db', port: 5432 }).join('\\n'));`,
      "Object.entries pairs cleanly with array .map() and String.prototype.padEnd().",
      {
        starter: `function formatPairs(obj) {
  // return array of padded 'key.....value' strings
}`,
        packCode: `export function formatPairs(obj) {
  return Object.entries(obj).map(([k, v]) => k.padEnd(8, '.') + v);
}`,
        tests: `assert.deepEqual(ex.formatPairs({ host: 'db', port: 5432 }), ['host....db', 'port....5432']);`,
      }
    ),
  ],
  takeaways: [
    "`Array.prototype.includes` finds `NaN` reliably and reads clearer than `indexOf(...) !== -1`.",
    "`async`/`await` makes Promise control flow look sequential while keeping `try`/`catch` error handling.",
    "`Object.entries()`, `Object.values()`, and `padStart`/`padEnd` eliminate common utility boilerplate.",
  ],
  next: {
    id: "m47-es2018",
    title: "ES2018: async iteration, rest/spread and regex advances",
    why: "Move on to ES2018's object spread, `Promise.finally`, and `for await...of`.",
  },
});
