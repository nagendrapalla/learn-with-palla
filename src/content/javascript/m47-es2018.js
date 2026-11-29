import { lesson, p, note, warn, code, part, ex } from "./_kit.js";

export default lesson({
  id: "m47-es2018",
  n: 187,
  module: 47,
  title: "ES2018: async iteration, rest/spread and regex advances",
  subtitle: "for-await-of, async generators, object rest/spread, Promise.finally and regex named captures.",
  intro:
    "ES2018 extended spread/rest syntax from arrays to objects, added `.finally()` to Promises, introduced `for await...of` for streaming async iterables, and upgraded RegExp with named capture groups and lookbehinds.",
  objectives: [
    "Use object rest/spread (`{ a, ...rest }`, `{ ...a, ...b }`) for shallow cloning and picking",
    "Consume async generators with `for await...of` and clean up with `Promise.prototype.finally`",
    "Extract named regex capture groups (`(?<name>...)`) and use lookbehind assertions",
  ],
  parts: [
    part(
      "01",
      "Object rest and spread",
      3,
      p(
        "ES2015 added `...` for arrays and iterables; ES2018 brought the same syntax to object literals and destructuring."
      ),
      code(
        `const user = { id: 1, name: 'Ada', role: 'admin' };
const { role, ...publicUser } = user;
const updated = { ...publicUser, active: true };

console.log(role);
console.log(updated);`,
        `admin\n{ id: 1, name: 'Ada', active: true }`
      )
    ),
    part(
      "02",
      "Async iteration and Promise.finally",
      3,
      p(
        "`async function*` defines an async generator that can `await` between `yield`s. `for await...of` consumes any `[Symbol.asyncIterator]` source. `Promise.prototype.finally()` runs cleanup whether the Promise fulfilled or rejected."
      ),
      code(
        `async function* streamChunks() {
  yield await Promise.resolve('chunk-1');
  yield await Promise.resolve('chunk-2');
}

(async () => {
  for await (const chunk of streamChunks()) {
    console.log(chunk);
  }
})().finally(() => console.log('stream closed'));`,
        `chunk-1\nchunk-2\nstream closed`
      )
    ),
    part(
      "03",
      "RegExp named capture groups and lookbehind",
      3,
      p(
        "Named capture groups `(?<year>\\d{4})` expose matches on `match.groups.year` instead of fragile numeric indices. ES2018 also added `/s` (dotAll) and positive/negative lookbehinds `(?<=...)` / `(?<!...)`."
      ),
      code(
        `const re = /(?<year>\\d{4})-(?<month>\\d{2})-(?<day>\\d{2})/;
const { groups } = '2025-06-15'.match(re);
console.log(groups.year, groups.month, groups.day);

const prices = '$10 €20 $30'.match(/(?<=\\$)\\d+/g);
console.log(prices);`,
        `2025 06 15\n[ '10', '30' ]`
      )
    ),
  ],
  mistakes: [
    {
      title: "Assuming `.finally(val => ...)` receives the resolved value",
      body: "`.finally()` callbacks take **no arguments** and pass through the original fulfilment or rejection unless they throw or return a rejected Promise.",
    },
  ],
  exercises: [
    ex(
      "m47-e2",
      "code",
      "Omit sensitive keys with object rest",
      "Write `omitPassword(user)` using object destructuring with `...rest` to return a new object without the `password` property. Test with `{ id: 1, name: 'Ada', password: 'secret' }`.",
      `function omitPassword(user) { /* ... */ }`,
      `{ id: 1, name: 'Ada' }`,
      [
        "Destructure `const { password, ...safe } = user;` and return `safe`.",
      ],
      `function omitPassword(user) {
  const { password, ...safe } = user;
  return safe;
}
console.log(omitPassword({ id: 1, name: 'Ada', password: 'secret' }));`,
      "Object rest destructuring omits listed properties and collects the remaining own enumerable properties into a new object.",
      {
        starter: `function omitPassword(user) {
  // destructure out password and return the rest
}`,
        packCode: `export function omitPassword(user) {
  const { password, ...safe } = user;
  return safe;
}`,
        tests: `assert.deepEqual(ex.omitPassword({ id: 1, name: 'Ada', password: 'secret' }), { id: 1, name: 'Ada' });`,
      }
    ),
  ],
  takeaways: [
    "Object rest/spread enables immutable updates and property omission without mutating inputs.",
    "`for await...of` + `async function*` standardise async data streams; `.finally()` handles cleanup.",
    "Named capture groups (`match.groups`) and lookbehinds make complex regexes self-documenting.",
  ],
  next: {
    id: "m47-sharedarraybuffer",
    title: "SharedArrayBuffer, Atomics and the Spectre saga",
    why: "Next, see how ES2017 shared memory collided with CPU hardware vulnerabilities in 2018.",
  },
});
