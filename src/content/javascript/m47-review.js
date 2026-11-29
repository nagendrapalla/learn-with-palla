import { review, q, qs } from "./_kit.js";

export default review({
  id: "m47-review",
  module: 47,
  title: "Module 47 review: ES2016-2018 feature quiz",
  intro:
    "ES2016, ES2017, and ES2018 established TC39's annual release rhythm and delivered `async`/`await`, object rest/spread, `for await...of`, named regex captures, and `SharedArrayBuffer`.",
  objectives: [
    "Distinguish which features shipped in ES2016, ES2017, and ES2018",
    "Write clean `async`/`await`, `for await...of`, and object rest/spread code",
    "Explain why `SharedArrayBuffer` requires COOP/COEP headers in browsers",
  ],
  ids: ["m47-es2016-2017", "m47-es2018", "m47-sharedarraybuffer"],
  notes: {
    "m47-es2016-2017": "Array.includes, **, async/await, Object.entries/values, padStart/padEnd.",
    "m47-es2018": "Object rest/spread, for-await-of, Promise.finally, regex named groups & lookbehind.",
    "m47-sharedarraybuffer": "SharedArrayBuffer, Atomics, Spectre mitigation, COOP and COEP.",
  },
  project: {
    short: "FeatureQuiz",
    block: {
      title: "FeatureQuiz",
      description:
        "Build an async log parser using an `async function*` generator, `for await...of`, named regex capture groups, and object rest/spread to redact sensitive fields.",
      solution: {
        code: `async function* readLines(lines) {
  for (const line of lines) {
    yield await Promise.resolve(line);
  }
}

const logRe = /(?<level>INFO|WARN) user=(?<user>\\w+) token=(?<token>\\w+)/;

async function processLogs(rawLines) {
  const results = [];
  for await (const line of readLines(rawLines)) {
    const match = line.match(logRe);
    if (match) {
      const { token, ...safe } = match.groups;
      results.push({ ...safe, redacted: true });
    }
  }
  return results;
}

processLogs(['INFO user=ada token=secret1', 'WARN user=grace token=secret2'])
  .then((out) => console.log(out))
  .finally(() => console.log('done'));`,
        output: `[\n  { level: 'INFO', user: 'ada', redacted: true },\n  { level: 'WARN', user: 'grace', redacted: true }\n]\ndone`,
      },
    },
  },
  real: {
    lead: "ES2017 `async`/`await` and ES2018 object spread are among the most-used features in production JS.",
    helps: [
      "`async`/`await` eliminates nested `.then()` pyramids in API handlers",
      "Object rest/spread powers immutable state updates in React and Redux",
      "Named capture groups make log and URL parsing maintainable",
    ],
    title: "Parallelising accidental sequential awaits",
    text:
      "An API endpoint ran three independent database queries with `await getProfile(); await getOrders(); await getAlerts();`, taking 450 ms. Wrapping them in `await Promise.all([getProfile(), getOrders(), getAlerts()])` cut latency to 160 ms with zero backend changes.",
    takeaway:
      "`async`/`await` makes sequential code easy to write — always check whether independent awaits can run concurrently via `Promise.all`.",
    tryIt: [
      "Audit an `async` function for independent `await` lines that can use `Promise.all`",
      "Replace one `indexOf(x) !== -1` check with `.includes(x)`",
    ],
  },
  quiz: [
    q("basic", "Which two features were added in ES2016?", ["`Array.prototype.includes` and `**`", "`async`/`await` and `Object.entries`", "`Promise.finally` and object spread", "`Map` and `Set`"], 0, "ES2016 was intentionally small: only `Array.prototype.includes` and the exponentiation operator `**`."),
    q("basic", "What does an `async` function always return?", ["A `Promise`", "The raw return value", "`undefined`", "A generator"], 0, "Every `async` function wraps its return value (or thrown error) in a `Promise`."),
    q("basic", "How does `[NaN].includes(NaN)` behave compared to `[NaN].indexOf(NaN)`?", ["`includes` returns `true`; `indexOf` returns `-1`", "Both return `true` / `0`", "Both return `false` / `-1`", "`includes` throws"], 0, "`includes` uses SameValueZero equality, which treats `NaN` as equal to `NaN`."),
    q("basic", "Which ES2018 syntax iterates an async iterable?", ["`for await (const x of stream)`", "`await for (const x of stream)`", "`for (await const x of stream)`", "`stream.forEach(await ...)`"], 0, "`for await...of` awaits each promise yielded by `[Symbol.asyncIterator]`."),
    q("basic", "What arguments does `Promise.prototype.finally(cb)` pass to `cb`?", ["None — `cb` receives zero arguments", "The resolved value", "The rejection reason", "`(err, value)`"], 0, "`.finally()` runs cleanup regardless of outcome and receives no value or error argument."),
    q("intermediate", "How do you access a named regex capture group `(?<id>\\d+)`?", ["`match.groups.id`", "`match.named.id`", "`match['id']`", "`match.$id`"], 0, "ES2018 attaches a `groups` object to regex match results."),
    q("intermediate", "What does `Object.entries({ a: 1, b: 2 })` return?", ["`[['a', 1], ['b', 2]]`", "`['a', 'b']`", "`[1, 2]`", "`{ 0: 'a', 1: 'b' }`"], 0, "`Object.entries` returns an array of `[key, value]` pairs for own enumerable string properties."),
    q("intermediate", "Why does `array.forEach(async item => ...)` often cause bugs?", ["`forEach` does not await the Promises returned by the callback", "SyntaxError inside `forEach`", "`forEach` runs callbacks in reverse", "`await` cannot appear inside arrow functions"], 0, "`forEach` ignores return values; use `for...of` for sequential awaits or `Promise.all(arr.map(...))` for parallel awaits."),
    q("intermediate", "What is the associativity of the `**` operator in `2 ** 3 ** 2`?", ["Right-associative (`2 ** (3 ** 2)` = 512)", "Left-associative (`(2 ** 3) ** 2` = 64)", "Throws SyntaxError without parentheses", "Evaluates left-to-right then squares"], 0, "Exponentiation is right-associative, matching standard mathematical notation."),
    q("intermediate", "Why should you use `Atomics` with `SharedArrayBuffer`?", ["To prevent data races and ensure memory visibility across threads", "To compress the buffer", "To bypass COOP/COEP", "Because `Int32Array` throws without `Atomics`"], 0, "Without `Atomics`, concurrent read-modify-write operations across threads suffer lost updates and reordering."),
    qs(
      "A web app creates a `new SharedArrayBuffer(1024)` in Chrome and throws `ReferenceError: SharedArrayBuffer is not defined`.",
      "What is missing on the server response?",
      ["`Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`", "HTTPS only", "A Service Worker", "`Access-Control-Allow-Origin: *`"],
      0,
      "Browsers require cross-origin isolation via COOP and COEP headers to expose `SharedArrayBuffer`."
    ),
    qs(
      "You write `const a = await fetchA(); const b = await fetchB();` where `fetchA` and `fetchB` each take 200 ms and are independent.",
      "How long does the function take and how can you halve it?",
      ["400 ms; use `await Promise.all([fetchA(), fetchB()])` to run both in ~200 ms", "200 ms; already parallel", "400 ms; use `.finally()`", "0 ms; `await` is non-blocking"],
      0,
      "Sequential `await` waits for `fetchA` before starting `fetchB`; `Promise.all` runs both concurrently."
    ),
    q("advanced", "Why did Spectre specifically target `SharedArrayBuffer` even after `performance.now()` was coarsened?", ["A tight loop incrementing a shared counter in a Worker acts as a sub-nanosecond clock", "Spectre corrupted `SharedArrayBuffer` bytes directly", "Spectre only existed in `SharedArrayBuffer`", "`SharedArrayBuffer` bypassed TLS"], 0, "Shared memory allowed a background thread to count iterations faster than any JS timer API."),
    q("advanced", "What happens if a `.finally()` handler returns a normal value `42`?", ["It is ignored and the original Promise settlement value passes through", "The Promise resolves to `42`", "It throws a `TypeError`", "The Promise stays pending"], 0, "`.finally()` preserves the original resolution/rejection unless the callback throws or returns a rejected Promise."),
    q("advanced", "In `{ a: 1, ...{ a: 2, b: 3 } }`, what is the value of `a`?", ["`2` — later properties overwrite earlier ones", "`1` — earlier properties win", "Throws TypeError on duplicate key", "`[1, 2]`"], 0, "Object spread copies own enumerable properties in order, so later keys override earlier keys."),
  ],
  takeaways: [
    "ES2016–2018 established yearly ECMAScript releases and delivered `async`/`await` + object spread.",
    "Always check `Promise.all` vs sequential `await` and use `Atomics` for shared memory.",
    "COOP + COEP headers enable `SharedArrayBuffer` safely after Spectre.",
  ],
  next: {
    id: "m47-interview",
    title: "Module 47 interview questions",
    why: "Practise explaining `async`/`await`, ES2018 features, and Spectre/COOP aloud.",
  },
});
