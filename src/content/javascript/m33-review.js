import { review, q, qs, code } from "./_kit.js";

export default review({
  id: "m33-review",
  module: 33,
  title: "Module 33 review: advanced memoiser",
  intro:
    "In Module 33 you examined V8 closure Context allocation, eval() penalties, WeakMap/WeakRef self-cleaning caches, and stale-state prevention in async closures.",
  objectives: [
    "Avoid direct eval() and shared Context retention of large temporary objects",
    "Build WeakMap and WeakRef + FinalizationRegistry caches safely",
    "Prevent stale async overwrites and evict failed async cache entries",
  ],
  ids: [
    "m33-closure-internals",
    "m33-weakref-caching",
    "m33-async-closures",
  ],
  notes: {
    "m33-closure-internals": "V8 Context slots, shared sibling Context retention, direct eval() penalty.",
    "m33-weakref-caching": "Map + WeakRef + FinalizationRegistry with identity check on cleanup.",
    "m33-async-closures": "WeakMap memoisation, monotonic requestId guards, async rejection eviction.",
  },
  project: {
    short:
      "Build an AdvancedMemoiser that caches object-keyed computations in a WeakMap and string-keyed async fetches with rejection eviction.",
    block: {
      title: "AdvancedMemoiser",
      description:
        "Combine WeakMap object memoisation with failure-evicting async caching.",
      ...code(
        `function createMemoizer() {
  const objCache = new WeakMap();
  const strCache = new Map();
  return {
    memoObj(obj, fn) {
      if (objCache.has(obj)) return objCache.get(obj);
      const val = fn(obj);
      objCache.set(obj, val);
      return val;
    },
    async memoAsync(key, fn) {
      if (strCache.has(key)) return strCache.get(key);
      const p = Promise.resolve().then(() => fn(key)).catch((e) => {
        strCache.delete(key);
        throw e;
      });
      strCache.set(key, p);
      return p;
    },
  };
}

const m = createMemoizer();
console.log(await m.memoAsync("k1", async (k) => k.toUpperCase()));`,
        `K1`
      ),
    },
  },
  real: {
    lead: "Stale async closures and unbounded memoisation caches are top causes of subtle UI bugs and server memory growth.",
    helps: [
      "Deduplicate concurrent identical API calls while automatically retrying after errors",
      "Use request-token guards so slow network responses never overwrite newer UI state",
      "Cache parsed AST/DOM metadata in WeakMaps with zero manual cleanup",
    ],
    title: "In-flight request deduplication",
    text: "Storing the in-flight Promise in a cache Map lets 5 concurrent callers share 1 network request—and deleting the entry in .catch() ensures a transient 503 doesn't poison future calls.",
    takeaway: "Use WeakMap for object keys, WeakRef+FinalizationRegistry for large string-keyed values, and request tokens for async state.",
    tryIt: [
      "Test `createLatestRunner` with two staggered `setTimeout` delays and verify the slower first call never overwrites the faster second call.",
    ],
  },
  quiz: [
    q(
      "recall",
      "Why does direct `eval()` hurt closure performance and memory in V8?",
      [
        "eval() disables garbage collection globally",
        "It prevents static scope analysis, forcing the engine to retain all outer variables in heap Contexts",
        "eval() converts const to var",
        "eval() runs on a Web Worker",
      ],
      1,
      "Because eval() can read/create arbitrary variable names at runtime, V8 cannot prune unused outer variables."
    ),
    q(
      "understand",
      "When two inner functions are defined in the same outer function, how does V8 allocate their closure Context?",
      [
        "Each inner function always gets a completely separate Context",
        "They share one Context object containing variables captured by either inner function",
        "They use globalThis",
        "They share no memory",
      ],
      1,
      "Sibling closures share the outer function's heap Context object."
    ),
    q(
      "apply",
      "How do you prevent a long-lived closure from keeping a huge temporary setup array alive?",
      [
        "Use `var` instead of `const`",
        "Compute the small summary in a separate helper function so the huge array is never in the closure's outer scope",
        "Wrap it in a WeakRef",
        "Call Object.freeze() on the array",
      ],
      1,
      "Separating setup into a helper function keeps the huge array off the closure's Context."
    ),
    q(
      "recall",
      "What happens if you pass a number `42` to `new WeakRef(42)`?",
      [
        "Works normally",
        "Throws TypeError: Invalid value used in weak ref",
        "Returns null",
        "Coerces 42 to an object",
      ],
      1,
      "WeakRef requires an object or non-registered Symbol."
    ),
    q(
      "understand",
      "In a `Map<string, WeakRef<object>>` paired with `FinalizationRegistry`, why check `map.get(key) === ref` before `map.delete(key)`?",
      [
        "To avoid deleting a newer entry that replaced the same key before the old value finalized",
        "Map.delete returns undefined otherwise",
        "FinalizationRegistry requires equality checks",
        "To trigger GC",
      ],
      0,
      "Checking `map.get(key) === ref` prevents stale finalizers from deleting newer entries."
    ),
    q(
      "recall",
      "Which collection automatically collects cached results when the *key object* has no other references?",
      ["Map", "WeakMap", "Set", "Object"],
      1,
      "WeakMap holds weak references to its object keys."
    ),
    q(
      "understand",
      "What is a 'stale closure' bug in async JavaScript?",
      [
        "A closure whose syntax is deprecated",
        "An async callback that reads outdated captured state or overwrites newer state after resuming from `await`",
        "A closure with more than 3 arguments",
        "A frozen closure",
      ],
      1,
      "By the time an async callback resumes after await, state may have moved on."
    ),
    q(
      "apply",
      "How can an async function avoid overwriting newer state when an older slow request finishes last?",
      [
        "Use `var` instead of `let`",
        "Capture a monotonic `requestId` before `await` and only commit if `requestId === latestId`",
        "Use `setTimeout(0)`",
        "Wrap the function in `Object.seal`",
      ],
      1,
      "A request token (or AbortSignal) ensures stale responses are ignored."
    ),
    q(
      "understand",
      "What goes wrong if an async memoiser caches a Promise without deleting it in `.catch()`?",
      [
        "It leaks Web Workers",
        "Every future caller forever receives the same cached rejection and can never retry",
        "It turns into a synchronous value",
        "It throws SyntaxError",
      ],
      1,
      "Deleting the cache key on rejection allows subsequent calls to retry."
    ),
    q(
      "recall",
      "What is an advantage of factory-closure dependency injection (`createService({ db })`) over class methods?",
      [
        "No `this` binding bugs when passing methods directly as callbacks",
        "Factory functions cannot be tested",
        "Classes cannot accept arguments",
        "Closures run on multiple CPU cores",
      ],
      0,
      "Methods inside closure factories capture dependencies lexically and never lose `this`."
    ),
    q(
      "understand",
      "Why should you save `const v = weakRef.deref()` in a local variable before using `v`?",
      [
        "Calling deref() twice is a syntax error",
        "So `v` stays strongly reachable for the rest of your function and cannot vanish mid-turn",
        "deref() mutates the object",
        "deref() is asynchronous",
      ],
      1,
      "Storing the deref() result in a local variable keeps it alive for the current synchronous turn."
    ),
    q(
      "recall",
      "Can `FinalizationRegistry` register a cleanup callback for a non-registered `Symbol()`?",
      [
        "Yes (since ES2023)",
        "No, never",
        "Only for Symbol.for('x')",
        "Only in strict mode",
      ],
      0,
      "ES2023 allowed non-registered Symbols (not Symbol.for) as WeakMap keys, WeakRef targets, and FinalizationRegistry targets."
    ),
    q(
      "understand",
      "Does `Promise.resolve().then(...)` inside `memoizeAsync` allow multiple concurrent callers to share one in-flight request?",
      [
        "No, each caller starts a new request",
        "Yes, because the Promise is stored in `cache` synchronously before it settles",
        "Only if awaited twice",
        "Only with WeakMap",
      ],
      1,
      "Storing the pending Promise immediately deduplicates concurrent calls for the same key."
    ),
    qs(
      "You write `if (false) { eval('x'); }` inside a function `outer()`.",
      "Does V8 still disable static scope pruning for `outer()`?",
      [
        "No, dead branches are ignored",
        "Yes, direct `eval` syntax anywhere in the scope forces conservative retention at parse time",
        "Only in non-strict mode",
        "Only in browsers",
      ],
      1,
      "Scope analysis occurs at parse time before runtime branch conditions are known."
    ),
    q(
      "apply",
      "Which combination best caches large decoded images by URL string without leaking memory?",
      [
        "Plain `Map<string, Image>`",
        "`Map<string, WeakRef<Image>>` + `FinalizationRegistry` cleanup",
        "`WeakMap<string, Image>`",
        "`WeakSet<string>`",
      ],
      1,
      "WeakMap does not accept string keys; Map + WeakRef + FinalizationRegistry handles string keys with weak values."
    ),
  ],
  takeaways: [
    "Avoid direct eval() and isolate large temporary buffers from surviving closures.",
    "Use WeakMap for object keys and Map+WeakRef+FinalizationRegistry for weak object values.",
    "Protect async closures with request tokens/AbortSignal and evict rejected Promises from caches.",
  ],
  next: {
    id: "m33-interview",
    title: "Module 33 interview questions",
    why: "Practise answering closure internals, WeakRef caching, and async closure questions.",
  },
});
