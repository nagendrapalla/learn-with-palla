import {
  lesson,
  p,
  note,
  warn,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m33-async-closures",
  n: 130,
  module: 33,
  title: "Advanced memoisation and closures in async code",
  subtitle: "WeakMap-based memoisation, capturing async state safely and DI with closures.",
  intro:
    "Async callbacks resume milliseconds or seconds after they were created. By then, mutable outer variables may have changed—creating subtle 'stale closure' or 'late-read' bugs. WeakMap memoisation and explicit request tokens keep async closures deterministic.",
  objectives: [
    "Memoise expensive computations on object inputs cleanly with WeakMap",
    "Prevent stale async closure overwrites using request IDs or AbortSignal",
    "Use factory closures for lightweight dependency injection without classes",
  ],
  parts: [
    part(
      "01",
      "WeakMap memoisation for object inputs",
      2,
      p(
        "When a pure function takes an object (e.g. a config or AST node), caching its result in a `WeakMap` gives O(1) memoisation that disappears automatically when the input object is garbage collected."
      ),
      code(
        `function memoizeWeak(fn) {
  const cache = new WeakMap();
  return (obj) => {
    if (cache.has(obj)) return cache.get(obj);
    const result = fn(obj);
    cache.set(obj, result);
    return result;
  };
}

const sumFields = memoizeWeak((rec) => rec.a + rec.b);
const item = { a: 10, b: 25 };
console.log(sumFields(item), sumFields(item));`,
        `35 35`
      )
    ),
    part(
      "02",
      "Guarding async closures against stale updates",
      3,
      p(
        "Suppose an async handler starts a fetch and updates `latestResult` when it resolves. If a second call starts and finishes *faster*, the older call must not overwrite `latestResult` when it finally resolves. Track a monotonic `requestId` (or `AbortSignal`) inside the closure."
      ),
      code(
        `function createLatestRunner(asyncTask) {
  let latestId = 0;
  let state = null;
  return async (arg) => {
    const myId = ++latestId;
    const result = await asyncTask(arg);
    if (myId === latestId) {
      state = result;
    }
    return state;
  };
}

const run = createLatestRunner(
  (val) => new Promise((r) => setTimeout(() => r(val), val === "slow" ? 25 : 5))
);

const pSlow = run("slow");
const pFast = run("fast");
await Promise.all([pSlow, pFast]);
console.log("final:", await pSlow);`,
        `final: fast`
      ),
      warn(
        "Check myId === latestId after EVERY await",
        "Whenever an async function resumes from `await`, verify it is still the active request before mutating shared outer state."
      ),
      note(
        "Dependency injection with closures",
        "Factory functions like `createUserService({ db, logger }) { return { getUser(id) { ... } }; }` inject dependencies via lexical closure with zero `this` binding issues and trivial unit testing."
      )
    ),
  ],
  mistakes: [
    {
      title: "Mutating a shared outer variable across concurrent async closures",
      body: "An earlier slow async call resolving later will clobber newer state unless guarded by a request token or AbortSignal.",
    },
    {
      title: "Caching rejected Promises forever in async memoisation",
      body: "If you memoise a Promise, `.catch()` and evict the key on failure so transient network errors can be retried.",
    },
  ],
  exercises: [
    ex(
      "m33-e3",
      "code",
      "Async memoiser with failure eviction",
      "Write `memoizeAsync(fn)` that caches in-flight and fulfilled Promises by argument key in a `Map`, but deletes the key from the `Map` if the Promise rejects so future calls can retry.",
      `function memoizeAsync(fn) {
  // cache Promise by key, delete on rejection
}`,
      `ok:1`,
      [
        "If `cache.has(key)`, return `cache.get(key)`.",
        "Store `const p = Promise.resolve().then(() => fn(key)).catch((err) => { cache.delete(key); throw err; }); cache.set(key, p); return p;`.",
      ],
      `export function memoizeAsync(fn) {
  const cache = new Map();
  return (key) => {
    if (cache.has(key)) return cache.get(key);
    const promise = Promise.resolve()
      .then(() => fn(key))
      .catch((err) => {
        cache.delete(key);
        throw err;
      });
    cache.set(key, promise);
    return promise;
  };
}

let attempt = 0;
const load = memoizeAsync(async (id) => {
  attempt++;
  if (attempt === 1) throw new Error("transient");
  return \`ok:\${id}\`;
});

try { await load(1); } catch {}
console.log(await load(1));`,
      "Deleting the key in .catch() evicts failed attempts while deduplicating concurrent in-flight calls.",
      {
        starter: `export function memoizeAsync(fn) {
  // TODO
}`,
        packCode: `export function memoizeAsync(fn) {
  const cache = new Map();
  return (key) => {
    if (cache.has(key)) return cache.get(key);
    const promise = Promise.resolve()
      .then(() => fn(key))
      .catch((err) => {
        cache.delete(key);
        throw err;
      });
    cache.set(key, promise);
    return promise;
  };
}`,
        tests: `return (async () => {
  let calls = 0;
  const fn = ex.memoizeAsync(async (k) => {
    calls++;
    if (calls === 1) throw new Error("boom");
    return k + "!";
  });
  await assert.rejects(() => fn("hi"), /boom/);
  assert.equal(await fn("hi"), "hi!");
  assert.equal(await fn("hi"), "hi!");
  assert.equal(calls, 2);
})();`,
      }
    ),
  ],
  takeaways: [
    "WeakMap memoises object-keyed functions with automatic GC cleanup.",
    "Guard shared state after `await` with monotonic request IDs or AbortSignal.",
    "Evict rejected Promises from async caches so callers can retry.",
  ],
  next: {
    id: "m33-review",
    title: "Module 33 review: advanced memoiser",
    why: "Consolidate V8 closure Contexts, WeakRef caching, and async closure safety with a mini project and quiz.",
  },
});
