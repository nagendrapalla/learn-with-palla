import { lesson, p, note, warn, code, part, ex, pack } from "./_kit.js";

export default lesson({
  id: "m51-es2025",
  n: 197,
  module: 51,
  packTitle: "Module 51 practice pack",
  title: "ES2025: iterator helpers, using declarations and new Set methods",
  subtitle: "Iterator.from, take/drop/map/filter, using/await using, Symbol.dispose and Set operations.",
  intro:
    "ES2025 upgrades iteration and collections: `Iterator` prototype helpers let you chain `.map()`, `.filter()`, `.take()`, and `.drop()` lazily on any iterator without intermediate arrays, while `Set` gains built-in `union`, `intersection`, `difference`, and subset checks.",
  introExtra: [
    pack("m51", "ECMAScript 2025 and Later", "Lazy Iterator pipelines, Set operations, Promise.try and RegExp.escape."),
  ],
  objectives: [
    "Chain lazy `Iterator.from()` / `.values()` pipelines with `.filter()`, `.map()`, `.take()`, and `.toArray()`",
    "Compute `union`, `intersection`, `difference`, `symmetricDifference`, and `isSubsetOf` on `Set`s",
    "Explain `using` / `await using` and `Symbol.dispose` for deterministic cleanup",
  ],
  parts: [
    part(
      "01",
      "Lazy Iterator helpers",
      4,
      p(
        "Unlike `Array.prototype.map`, `Iterator.prototype.map`, `.filter()`, `.take(n)`, and `.drop(n)` are **lazy**: they pull elements one at a time and stop as soon as `.take(n)` is satisfied — even on infinite generators."
      ),
      code(
        `function* naturals() {
  let n = 1;
  while (true) yield n++;
}

const firstThreeEvenSquares = naturals()
  .filter((n) => n % 2 === 0)
  .map((n) => n * n)
  .take(3)
  .toArray();

console.log(firstThreeEvenSquares);`,
        `[ 4, 16, 36 ]`
      )
    ),
    part(
      "02",
      "New Set methods",
      3,
      p(
        "`Set.prototype` now includes `union`, `intersection`, `difference`, `symmetricDifference`, `isSubsetOf`, `isSupersetOf`, and `isDisjointFrom`."
      ),
      code(
        `const a = new Set([1, 2, 3]);
const b = new Set([2, 3, 4]);

console.log([...a.union(b)]);
console.log([...a.intersection(b)]);
console.log([...a.difference(b)]);
console.log(new Set([1, 2]).isSubsetOf(a));`,
        `[ 1, 2, 3, 4 ]\n[ 2, 3 ]\n[ 1 ]\ntrue`
      )
    ),
    part(
      "03",
      "Explicit resource management: using and Symbol.dispose",
      3,
      p(
        "The Explicit Resource Management proposal (`using` / `await using`) works like C#'s `using` or Python's `with`: when execution leaves the block (normally or via `throw`), `[Symbol.dispose]()` or `[Symbol.asyncDispose]()` runs automatically in reverse declaration order."
      ),
      code(
        `function openResource(name) {
  return {
    name,
    [Symbol.dispose]() {
      console.log('disposed ' + name);
    },
  };
}

{
  using res = openResource('db-conn');
  console.log('using ' + res.name);
}`,
        `using db-conn\ndisposed db-conn`,
        { verify: false, reason: "Explicit resource management `using` syntax may require stage-3 flags depending on engine version." }
      )
    ),
  ],
  mistakes: [
    {
      title: "Consuming an Iterator helper pipeline twice",
      body: "Iterators are single-pass. Once `.toArray()` or `for...of` consumes the pipeline, it is exhausted.",
    },
  ],
  exercises: [
    ex(
      "m51-e1",
      "code",
      "Lazy generator pipeline with Iterator helpers",
      "Given `function* ids() { let i = 100; while (true) yield i++; }`, use `.drop(2)`, `.filter(n => n % 2 === 1)`, `.take(3)`, and `.toArray()` to log the result.",
      `function* ids() { let i = 100; while (true) yield i++; }`,
      `[ 103, 105, 107 ]`,
      [
        "Chain `.drop(2)` (skips 100, 101), `.filter(n => n % 2 === 1)`, `.take(3)`, `.toArray()`.",
      ],
      `function* ids() {
  let i = 100;
  while (true) yield i++;
}
const result = ids()
  .drop(2)
  .filter((n) => n % 2 === 1)
  .take(3)
  .toArray();
console.log(result);`,
      "Iterator helpers work directly on generator objects without converting infinite sequences to arrays.",
      {
        starter: `function* ids() { let i = 100; while (true) yield i++; }
// drop(2), filter odd, take(3), toArray()`,
        packCode: `export function pickOddIds() {
  function* ids() { let i = 100; while (true) yield i++; }
  return ids().drop(2).filter((n) => n % 2 === 1).take(3).toArray();
}`,
        tests: `assert.deepEqual(ex.pickOddIds(), [103, 105, 107]);`,
      }
    ),
  ],
  takeaways: [
    "`Iterator` helpers (`map`, `filter`, `take`, `drop`, `toArray`) evaluate lazily and avoid intermediate arrays.",
    "New `Set` methods (`union`, `intersection`, `difference`, `isSubsetOf`) simplify set logic.",
    "`using` / `Symbol.dispose` gives JavaScript deterministic block-scoped resource cleanup.",
  ],
  next: {
    id: "m51-es2025-more",
    title: "ES2025: import attributes, deferred imports and scheduler.yield",
    why: "Next, look at JSON/CSS module imports, `Promise.try()`, `RegExp.escape()`, and main-thread yielding.",
  },
});
