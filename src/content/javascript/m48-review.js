import { review, q, qs } from "./_kit.js";

export default review({
  id: "m48-review",
  module: 48,
  title: "Module 48 review: ES2019-2020 migration",
  intro:
    "ES2019 and ES2020 brought `flat`/`flatMap`, `Object.fromEntries`, optional `catch`, `?.`, `??`, `BigInt`, `globalThis`, `Promise.allSettled`, and standardised property ordering.",
  objectives: [
    "Choose `??` over `||` and `?.` over `&&` guards accurately",
    "Combine `Object.entries` and `Object.fromEntries` for object transformations",
    "Explain `BigInt`, `Promise.allSettled`, and property enumeration order",
  ],
  ids: ["m48-es2019", "m48-es2020", "m48-for-in-and-json"],
  notes: {
    "m48-es2019": "flat, flatMap, Object.fromEntries, trimStart/trimEnd, optional catch.",
    "m48-es2020": "??, ?., BigInt, globalThis, matchAll, Promise.allSettled, dynamic import().",
    "m48-for-in-and-json": "OwnPropertyKeys / for-in ordering, numeric separators, well-formed JSON.",
  },
  project: {
    short: "CodeMigrator",
    block: {
      title: "CodeMigrator",
      description:
        "Write an ES2020 batch-result summariser using `Promise.allSettled`, `flatMap`, `Object.fromEntries`, `?.`, and `??`.",
      solution: {
        code: `const jobs = [
  Promise.resolve({ id: 'a', tags: ['fast', 'v2'], retries: 0 }),
  Promise.reject(new Error('timeout')),
  Promise.resolve({ id: 'b', tags: ['v2'], retries: null }),
];

Promise.allSettled(jobs).then((results) => {
  const succeeded = results
    .filter((r) => r.status === 'fulfilled')
    .map((r) => r.value);

  const retryMap = Object.fromEntries(
    succeeded.map((item) => [item.id, item?.retries ?? 3])
  );
  const allTags = [...new Set(succeeded.flatMap((item) => item.tags))];

  console.log(retryMap);
  console.log(allTags);
});`,
        output: `{ a: 0, b: 3 }\n[ 'fast', 'v2' ]`,
      },
    },
  },
  real: {
    lead: "`?.` and `??` eliminated an entire class of production `Cannot read properties of undefined` crashes.",
    helps: [
      "`??` fixes `0` and `false` bugs in feature flags and pagination limits",
      "`Promise.allSettled` powers dashboard widgets where one failed API shouldn't break the whole page",
      "`Object.fromEntries` + `Object.entries` replaces manual `reduce((acc, ...) => ...)` boilerplate",
    ],
    title: "Fixing a zero-page pagination bug with ??",
    text:
      "A search API used `const page = query.page || 1` where page `0` was valid. Switching to `const page = query.page ?? 1` fixed an infinite loop where requesting page `0` silently jumped back to page `1`.",
    takeaway:
      "Always ask whether `0`, `false`, or `''` are valid values before reaching for `||` instead of `??`.",
    tryIt: [
      "Search a codebase for `||` fallbacks on numeric or boolean options and check if `??` is safer",
      "Replace nested `a && a.b && a.b.c` guards with `a?.b?.c`",
    ],
  },
  quiz: [
    q("basic", "What does `[1, [2, [3]]].flat()` return?", ["`[1, 2, [3]]`", "`[1, 2, 3]`", "`[[1, 2, 3]]`", "Throws TypeError"], 0, "`flat()` defaults to depth `1`."),
    q("basic", "What does `Object.fromEntries([['a', 1], ['b', 2]])` return?", ["`{ a: 1, b: 2 }`", "`[['a', 1], ['b', 2]]`", "A `Map`", "`['a', 'b']`"], 0, "`Object.fromEntries` builds a plain object from `[key, value]` pairs."),
    q("basic", "What does `0 ?? 42` evaluate to?", ["`0`", "`42`", "`undefined`", "`false`"], 0, "`??` only falls back for `null` or `undefined`."),
    q("basic", "What does `null?.foo?.bar()` evaluate to?", ["`undefined`", "`null`", "Throws `TypeError`", "`false`"], 0, "Optional chaining short-circuits to `undefined` when the left operand is nullish."),
    q("basic", "Which global identifier works identically in browsers, Workers, and Node.js?", ["`globalThis`", "`window`", "`global`", "`self`"], 0, "ES2020 standardised `globalThis` across all ECMAScript hosts."),
    q("intermediate", "What happens if you run `10n + 5`?", ["Throws `TypeError`", "`15n`", "`15`", "`NaN`"], 0, "JavaScript does not implicitly coerce between `BigInt` and `Number`."),
    q("intermediate", "How does `Promise.allSettled` differ from `Promise.all`?", ["`allSettled` waits for all Promises even if some reject", "`allSettled` rejects immediately on first failure", "`allSettled` returns only fulfilled values", "`allSettled` cancels pending Promises"], 0, "`allSettled` never short-circuits; it returns status objects for every input Promise."),
    q("intermediate", "What flag is required on a RegExp passed to `str.matchAll(re)`?", ["`/g` (global)", "`/m` (multiline)", "`/i` (ignoreCase)", "No flag is required"], 0, "`matchAll` throws a `TypeError` if the RegExp lacks `/g`."),
    q("intermediate", "In `Object.keys({ b: 1, '10': 2, '2': 3, a: 4 })`, what is the order?", ["`['2', '10', 'b', 'a']`", "`['b', '10', '2', 'a']`", "`['a', 'b', '2', '10']`", "`['10', '2', 'b', 'a']`"], 0, "Array-index keys sort ascending numerically before insertion-ordered string keys."),
    q("intermediate", "Which numeric separator literal is valid?", ["`1_000_000`", "`1__000`", "`_1000`", "`1000_`"], 0, "Only single underscores between digits are allowed."),
    qs(
      "You write `const x = a || b ?? c;` without parentheses.",
      "What happens when JS parses this?",
      ["Throws `SyntaxError` because `??` cannot be mixed with `||`/`&&` without parentheses", "Evaluates `(a || b) ?? c`", "Evaluates `a || (b ?? c)`", "Returns `undefined`"],
      0,
      "ES2020 requires explicit parentheses when combining `??` with `||` or `&&`."
    ),
    qs(
      "A function parses JSON with `try { return JSON.parse(s); } catch { return null; }`.",
      "Which ES2019 feature allows omitting `(err)`?",
      ["Optional `catch` binding", "Nullish catch", "Strict mode inference", "Implicit `Error`"],
      0,
      "ES2019 made the `catch` binding parameter optional."
    ),
    q("advanced", "What does `obj.fn?.()` do if `obj.fn` is `42` (not nullish, not a function)?", ["Throws `TypeError: obj.fn is not a function`", "Returns `undefined`", "Returns `42`", "No-op"], 0, "`?.` only checks for `null`/`undefined`, not whether the value is callable."),
    q("advanced", "Why did ES2019 change `JSON.stringify('\\uD800')`?", ["To escape lone UTF-16 surrogates instead of emitting invalid UTF-8", "To throw an error on invalid strings", "To strip Unicode characters", "To encode ASCII only"], 0, "Previously `JSON.stringify` could emit unpaired surrogates, producing ill-formed UTF-8/UTF-16."),
    q("advanced", "What does `arr.flatMap(x => x > 0 ? [x * 2] : [])` accomplish in one pass?", ["Both filters and maps `arr` simultaneously", "Deep-flattens nested arrays", "Mutates `arr` in place", "Throws on empty arrays"], 0, "Returning `[]` drops items and `[val]` emits items, combining `filter` + `map` in a single pass."),
  ],
  takeaways: [
    "ES2019–2020 eliminated common defensive-coding pitfalls with `?.`, `??`, `Promise.allSettled`, and `Object.fromEntries`.",
    "Always parenthesise `??` with `||`/`&&`, and remember `?.` only guards against `null`/`undefined`.",
  ],
  next: {
    id: "m48-interview",
    title: "Module 48 interview questions",
    why: "Practise explaining `??`, `?.`, `BigInt`, and `Promise.allSettled` clearly.",
  },
});
