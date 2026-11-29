import { interview, a } from "./_kit.js";

export default interview({
  id: "m47-interview",
  module: 47,
  title: "Module 47 interview questions",
  about: "async/await significance, ES2017, ES2018 features, and SharedArrayBuffer",
  basic: [
    a(
      "Why was `async`/`await` such a big deal in ES2017 if Promises already existed?",
      "basic",
      "Promises eliminated callback pyramids, but long `.then()` chains still made branching (`if/else`), loops, and shared `try/catch` error handling awkward. `async`/`await` lets you write asynchronous code using standard `try/catch`, `if`, and `for` blocks while still returning and awaiting Promises under the hood.",
      `async function load(id) {
  try {
    const user = await fetchUser(id);
    return await fetchPosts(user.id);
  } catch (err) {
    return [];
  }
}`
    ),
    a(
      "Why does `Array.prototype.includes` exist when `indexOf` already existed?",
      "basic",
      "`includes` returns a clean boolean instead of `-1`, and unlike `indexOf` (which uses strict `===`), `includes` uses SameValueZero equality so `[NaN].includes(NaN)` returns `true`.",
      `[1, NaN].includes(NaN); // true
[1, NaN].indexOf(NaN);  // -1`
    ),
  ],
  intermediate: [
    a(
      "What is the difference between `for...of` and `for await...of`?",
      "intermediate",
      "`for...of` iterates synchronous iterables (`[Symbol.iterator]`) such as Arrays, Maps, and Sets. `for await...of` iterates async iterables (`[Symbol.asyncIterator]`) such as streams or `async function*` generators, awaiting each yielded value before running the loop body.",
      `for await (const chunk of asyncStream) {
  process(chunk);
}`
    ),
    a(
      "How does object rest/spread differ from `Object.assign`?",
      "intermediate",
      "`{ ...a, ...b }` creates a brand-new object and copies own enumerable properties without mutating `a`, whereas `Object.assign(a, b)` mutates `a` unless you pass `{}` as the first argument. Spread also ignores inherited setters on `Object.prototype` and defines properties directly.",
      `const merged = { ...defaults, ...overrides };`
    ),
  ],
  advanced: [
    a(
      "Why was `SharedArrayBuffer` disabled after Spectre and how do COOP/COEP make it safe again?",
      "advanced",
      "Spectre allowed attackers to leak cross-origin process memory using speculative execution timed by a high-resolution clock. Even after browsers rounded `performance.now()`, a Worker incrementing a `SharedArrayBuffer` counter could serve as a sub-nanosecond timer. Browsers re-enabled `SharedArrayBuffer` only when a page sets `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`, isolating the page in its own process with no untrusted cross-origin secrets present.",
      `// Server headers required in browsers:
// Cross-Origin-Opener-Policy: same-origin
// Cross-Origin-Embedder-Policy: require-corp`
    ),
  ],
  takeaways: [
    "Be ready to compare `async`/`await` vs raw Promises, and sequential `await` vs `Promise.all`.",
    "Know object spread semantics and why COOP/COEP unlock `SharedArrayBuffer`.",
  ],
  next: {
    id: "m48-overview",
    title: "Module 48: ECMAScript 2019–2020",
    why: "Continue to ES2019 (`flat`, `fromEntries`) and ES2020 (`??`, `?.`, `BigInt`, `globalThis`).",
  },
});
