import { lesson, p, note, warn, code, part, ex } from "./_kit.js";

export default lesson({
  id: "m50-es2024",
  n: 196,
  module: 50,
  title: "ES2024: Promise.withResolvers, groupBy, /v flag and ArrayBuffer.transfer",
  subtitle: "withResolvers, Object.groupBy, regex /v set notation, isWellFormed and Atomics.waitAsync.",
  intro:
    "ES2024 shipped long-requested standard library helpers: `Object.groupBy` and `Map.groupBy`, `Promise.withResolvers()`, Unicode set notation in regex (`/v`), string UTF-16 well-formedness (`isWellFormed`/`toWellFormed`), `ArrayBuffer.prototype.transfer()`, and `Atomics.waitAsync`.",
  objectives: [
    "Group arrays by key cleanly using `Object.groupBy` and `Map.groupBy`",
    "Create externally resolvable Promises cleanly with `Promise.withResolvers()`",
    "Use regex `/v` set notation, `String.prototype.isWellFormed()`, and `ArrayBuffer.prototype.transfer()`",
  ],
  parts: [
    part(
      "01",
      "Object.groupBy and Map.groupBy",
      3,
      p(
        "`Object.groupBy(items, callback)` groups iterable elements into a null-prototype object keyed by the callback's string/symbol return value. `Map.groupBy` uses a `Map` so keys can be objects, booleans, or numbers."
      ),
      code(
        `const users = [
  { name: 'Ada', role: 'eng' },
  { name: 'Grace', role: 'eng' },
  { name: 'Alan', role: 'ops' },
];
const byRole = Object.groupBy(users, (u) => u.role);
console.log(Object.keys(byRole), byRole.eng.length, byRole.ops.length);`,
        `[ 'eng', 'ops' ] 2 1`
      )
    ),
    part(
      "02",
      "Promise.withResolvers()",
      3,
      p(
        "`const { promise, resolve, reject } = Promise.withResolvers()` replaces the awkward `let resolve; const p = new Promise(r => { resolve = r; });` pattern."
      ),
      code(
        `const { promise, resolve } = Promise.withResolvers();
resolve('ready');
promise.then((val) => console.log(val));`,
        `ready`
      )
    ),
    part(
      "03",
      "Regex /v flag, isWellFormed, and ArrayBuffer.transfer",
      3,
      p(
        "The `/v` flag (unicodeSets) upgrades `/u` with set subtraction (`--`), intersection (`&&`), and multi-codepoint string properties (`\\p{RGI_Emoji}`). `str.isWellFormed()` checks for lone UTF-16 surrogates, and `buf.transfer()` moves ownership of an `ArrayBuffer` without copying (detaching the old buffer)."
      ),
      code(
        `// /v set subtraction: Greek letters except Alpha
const nonAlphaGreek = /^[\\p{Script=Greek}--\\u0391]+$/v;
console.log(nonAlphaGreek.test('ΒΓ'), nonAlphaGreek.test('ΑΒ'));

console.log('abc'.isWellFormed(), '\\uD800'.isWellFormed());

const buf = new ArrayBuffer(8);
const moved = buf.transfer(16);
console.log(buf.detached, moved.byteLength);`,
        `true false\ntrue false\ntrue 16`
      )
    ),
  ],
  mistakes: [
    {
      title: "Using `/u` and `/v` together",
      body: "`/abc/uv` throws a `SyntaxError` — `/v` is the successor to `/u` and they are mutually exclusive.",
    },
  ],
  exercises: [
    ex(
      "m50-e2",
      "code",
      "Group orders by status with Object.groupBy",
      "Use `Object.groupBy` to group `[{id:1,status:'paid'},{id:2,status:'open'},{id:3,status:'paid'}]` by `status`, and log the count of `'paid'` vs `'open'`.",
      `const orders = [{id:1,status:'paid'},{id:2,status:'open'},{id:3,status:'paid'}];`,
      `2 1`,
      [
        "Call `const grouped = Object.groupBy(orders, o => o.status);`.",
        "Log `grouped.paid.length, grouped.open.length`.",
      ],
      `const orders = [
  { id: 1, status: 'paid' },
  { id: 2, status: 'open' },
  { id: 3, status: 'paid' },
];
const grouped = Object.groupBy(orders, (o) => o.status);
console.log(grouped.paid.length, grouped.open.length);`,
      "Object.groupBy replaces verbose .reduce() grouping loops in one readable call.",
      {
        starter: `const orders = [{id:1,status:'paid'},{id:2,status:'open'},{id:3,status:'paid'}];
// group by status`,
        packCode: `export function groupOrders(orders) {
  return Object.groupBy(orders, (o) => o.status);
}`,
        tests: `const g = ex.groupOrders([{id:1,status:'paid'},{id:2,status:'open'},{id:3,status:'paid'}]);
assert.equal(g.paid.length, 2);
assert.equal(g.open.length, 1);`,
      }
    ),
  ],
  takeaways: [
    "`Object.groupBy` and `Map.groupBy` replace manual `reduce` grouping boilerplate.",
    "`Promise.withResolvers()` cleanly extracts `{ promise, resolve, reject }`.",
    "ES2024 also delivered `/v` regex set notation, `isWellFormed()`, `ArrayBuffer.transfer()`, and `Atomics.waitAsync`.",
  ],
  next: {
    id: "m50-review",
    title: "Module 50 review",
    why: "Consolidate ES2023–2024 with FeatureExplorer and a 15-question quiz.",
  },
});
