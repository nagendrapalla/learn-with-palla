import { lesson, p, note, warn, code, part, ex } from "./_kit.js";

export default lesson({
  id: "m48-es2020",
  n: 190,
  module: 48,
  title: "ES2020: ??, ?., BigInt, globalThis and dynamic import",
  subtitle: "Nullish coalescing, optional chaining, BigInt, globalThis, matchAll and Promise.allSettled.",
  intro:
    "ES2020 solved years of defensive-coding pain in one release: optional chaining (`?.`), nullish coalescing (`??`), arbitrary-precision integers (`BigInt`), cross-environment `globalThis`, `Promise.allSettled`, `String.prototype.matchAll`, and `export * as ns`.",
  objectives: [
    "Use `?.` for safe property, bracket, and call access and `??` for null/undefined-only defaults",
    "Perform exact integer math beyond `Number.MAX_SAFE_INTEGER` with `BigInt`",
    "Use `Promise.allSettled`, `String.prototype.matchAll`, and `globalThis`",
  ],
  parts: [
    part(
      "01",
      "Optional chaining (?.) and nullish coalescing (??)",
      4,
      p(
        "`?.` short-circuits to `undefined` if the left side is `null` or `undefined`. `??` returns the right side **only** when the left side is `null` or `undefined` — preserving `0`, `false`, and `''`."
      ),
      code(
        `const user = { profile: { name: 'Ada' }, retries: 0 };
console.log(user?.profile?.name);
console.log(user?.settings?.theme ?? 'light');
console.log(user.retries ?? 3);
console.log(user.retries || 3);`,
        `Ada\nlight\n0\n3`
      ),
      warn(
        "Parenthesise when mixing ?? with && or ||",
        "JavaScript forbids mixing `??` directly with `&&` or `||` without parentheses (`SyntaxError`) to prevent precedence mistakes."
      )
    ),
    part(
      "02",
      "BigInt and globalThis",
      3,
      p(
        "`BigInt` (`123n` or `BigInt('123')`) represents integers of arbitrary precision beyond `2^53 - 1`. `globalThis` provides a universal reference to the global object across browsers (`window`), Web Workers (`self`), and Node.js (`global`)."
      ),
      code(
        `const huge = 9007199254740991n + 2n;
console.log(huge);
console.log(typeof huge);
console.log(typeof globalThis);`,
        `9007199254740993n\nbigint\nobject`
      )
    ),
    part(
      "03",
      "Promise.allSettled and String.prototype.matchAll",
      3,
      p(
        "`Promise.allSettled` waits for every Promise to finish regardless of rejections, returning `{ status: 'fulfilled', value }` or `{ status: 'rejected', reason }` for each. `matchAll(regex)` returns an iterator of all regex matches including capture groups."
      ),
      code(
        `Promise.allSettled([
  Promise.resolve('ok'),
  Promise.reject(new Error('fail')),
]).then((res) => console.log(res.map((r) => r.status)));

const matches = [...'a1 b2'.matchAll(/([a-z])(\\d)/g)];
console.log(matches.map((m) => m[1] + ':' + m[2]));`,
        `[ 'a:1', 'b:2' ]\n[ 'fulfilled', 'rejected' ]`
      )
    ),
  ],
  mistakes: [
    {
      title: "Mixing `BigInt` and `Number` in arithmetic",
      body: "`1n + 2` throws `TypeError: Cannot mix BigInt and other types`. Convert explicitly with `Number(x)` or `BigInt(y)`.",
    },
    {
      title: "Forgetting `/g` on `String.prototype.matchAll()`",
      body: "`matchAll` throws a `TypeError` if the RegExp does not have the global `/g` flag.",
    },
  ],
  exercises: [
    ex(
      "m48-e2",
      "code",
      "Safe config reader with ?. and ??",
      "Write `getTimeout(cfg)` that safely reads `cfg?.network?.timeoutMs` and defaults to `5000` only when nullish (so `0` stays `0`). Test with `{ network: { timeoutMs: 0 } }` and `null`.",
      `function getTimeout(cfg) { /* ... */ }`,
      `0\n5000`,
      [
        "Return `cfg?.network?.timeoutMs ?? 5000`.",
      ],
      `function getTimeout(cfg) {
  return cfg?.network?.timeoutMs ?? 5000;
}
console.log(getTimeout({ network: { timeoutMs: 0 } }));
console.log(getTimeout(null));`,
      "?. avoids TypeError on null, and ?? preserves 0 as a valid configured timeout.",
      {
        starter: `function getTimeout(cfg) {
  // safely read cfg.network.timeoutMs with ?? 5000
}`,
        packCode: `export function getTimeout(cfg) {
  return cfg?.network?.timeoutMs ?? 5000;
}`,
        tests: `assert.equal(ex.getTimeout({ network: { timeoutMs: 0 } }), 0);
assert.equal(ex.getTimeout(null), 5000);
assert.equal(ex.getTimeout({}), 5000);`,
      }
    ),
  ],
  takeaways: [
    "Use `?.` for safe nested access/calls and `??` so `0`, `false`, and `''` aren't clobbered.",
    "`BigInt` handles 64-bit IDs and exact large-integer math without precision loss.",
    "`Promise.allSettled` inspects every outcome without short-circuiting on the first rejection.",
  ],
  next: {
    id: "m48-for-in-and-json",
    title: "for-in ordering, numeric separators and JSON updates",
    why: "Next, look at the subtle ES2019–2021 spec guarantees around `for-in`, JSON strings, and numeric literals.",
  },
});
