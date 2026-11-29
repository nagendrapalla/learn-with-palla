import { interview, a } from "./_kit.js";

export default interview({
  id: "m48-interview",
  module: 48,
  title: "Module 48 interview questions",
  about: "nullish coalescing, optional chaining, BigInt, and dynamic import",
  basic: [
    a(
      "What is the difference between `||` and `??`?",
      "basic",
      "`||` falls back whenever the left operand is any falsy value (`0`, `''`, `false`, `NaN`, `null`, `undefined`). `??` (nullish coalescing) falls back **only** when the left operand is `null` or `undefined`, making it safe for numeric `0`, empty strings, and booleans.",
      `0 || 10; // 10
0 ?? 10; // 0`
    ),
    a(
      "What does optional chaining (`?.`) check for?",
      "basic",
      "`?.` checks whether the left-hand expression is `null` or `undefined`. If it is, evaluation short-circuits and returns `undefined` instead of throwing a `TypeError`. It works for property access (`a?.b`), bracket access (`a?.[k]`), and calls (`fn?.()`).",
      `const city = user?.address?.city;`
    ),
  ],
  intermediate: [
    a(
      "When do you need `BigInt`, and what are its limitations?",
      "intermediate",
      "`BigInt` is needed when working with exact integers larger than `Number.MAX_SAFE_INTEGER` (`2^53 - 1`), such as 64-bit database IDs, timestamps in nanoseconds, or cryptography. Its limitations: you cannot mix `BigInt` and `Number` in arithmetic without explicit conversion, `JSON.stringify()` throws on `BigInt` by default, and `Math.*` methods do not accept `BigInt`.",
      `const id = 9007199254740993n; // exact beyond 2^53 - 1`
    ),
    a(
      "Compare `Promise.all` vs `Promise.allSettled`.",
      "intermediate",
      "`Promise.all` resolves only if every Promise fulfils, and rejects immediately on the first rejection. `Promise.allSettled` always waits for all Promises to settle and resolves to an array of `{ status: 'fulfilled', value }` or `{ status: 'rejected', reason }` objects — ideal for independent batch operations where partial results matter.",
      `const results = await Promise.allSettled([p1, p2]);`
    ),
  ],
  advanced: [
    a(
      "Why does `obj.method?.()` still throw if `obj.method` is `'not-a-function'`?",
      "advanced",
      "Optional chaining only tests for nullishness (`null` or `undefined`). If `obj.method` holds a string, number, or boolean, `?.` sees a non-nullish value and proceeds to invoke it as a function, throwing `TypeError: obj.method is not a function`. Also remember `?.` short-circuits the entire rest of that access chain (`a?.b.c` evaluates to `undefined` if `a` is null, without reading `.c`).",
      `const x = { method: 123 };
// x.method?.() -> TypeError: x.method is not a function`
    ),
  ],
  takeaways: [
    "Know `??` vs `||`, `?.` short-circuiting, `BigInt` trade-offs, and `Promise.allSettled`.",
  ],
  next: {
    id: "m49-overview",
    title: "Module 49: ECMAScript 2021–2022",
    why: "Continue to ES2021 logical assignment, `WeakRef`, and ES2022 class private fields + top-level await.",
  },
});
