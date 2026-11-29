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
  id: "m25-promises",
  n: 94,
  module: 25,
  title: "Promises: creation, states and chaining",
  subtitle: "new Promise(), pending/fulfilled/rejected, then/catch/finally chains.",
  intro:
    "A Promise is an object representing the eventual completion or failure of an asynchronous operation. Once a Promise settles (either fulfilled with a value or rejected with a reason), its state is locked forever.",
  objectives: [
    "Create Promises with new Promise() and ES2024 Promise.withResolvers()",
    "Chain .then(), .catch(), and .finally() without nesting callback pyramids",
    "Understand how returning values or throwing inside .then() settles the next Promise",
  ],
  parts: [
    part(
      "01",
      "States and the executor function",
      3,
      p(
        "A Promise starts **pending** and transitions once to either **fulfilled** (`resolve(val)`) or **rejected** (`reject(err)`). Note that the executor function passed to `new Promise((resolve, reject) => ...)` runs **synchronously** when constructed."
      ),
      code(
        `function delay(ms, value) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(value), ms);
  });
}

const p1 = delay(10, 5)
  .then((n) => n * 2)
  .then((n) => n + 1)
  .finally(() => console.log("cleanup runs either way"));

console.log(await p1);`,
        `cleanup runs either way
11`
      )
    ),
    part(
      "02",
      "Error propagation and recovery",
      2,
      p(
        "Throwing inside `.then()` or returning a rejected Promise skips any remaining `.then()` handlers until the nearest `.catch()`. Returning a normal value from `.catch()` recovers the chain."
      ),
      code(
        `const result = await Promise.reject(new Error("network down"))
  .then(() => "unreachable")
  .catch((err) => \`fallback (\${err.message})\`)
  .then((msg) => msg.toUpperCase());

console.log(result);`,
        `FALLBACK (NETWORK DOWN)`
      ),
      warn(
        "Always handle rejections",
        "An unhandled Promise rejection crashes Node.js by default or logs Uncaught (in promise) in browsers. Attach .catch() or use try/catch with await."
      )
    ),
    part(
      "03",
      "ES2024 Promise.withResolvers()",
      2,
      p(
        "When you need to resolve or reject a Promise from outside its constructor (such as bridging an event emitter or queue), `Promise.withResolvers()` returns `{ promise, resolve, reject }` cleanly without temporary outer variables."
      ),
      code(
        `const { promise, resolve } = Promise.withResolvers();
setTimeout(() => resolve("ready"), 5);
console.log(await promise);`,
        `ready`,
        { since: "ES2024" }
      ),
      note(
        "Returning inside .finally()",
        ".finally(fn) receives no arguments and passes through the previous value or rejection—unless fn throws or returns a rejected Promise."
      )
    ),
  ],
  mistakes: [
    {
      title: "Wrapping an existing Promise in new Promise() (the Promise constructor antipattern)",
      body: "If a function already returns a Promise, return it directly instead of wrapping it inside new Promise((res, rej) => fn().then(res).catch(rej)).",
    },
    {
      title: "Forgetting to return inside .then()",
      body: "A .then() callback that omits `return` resolves the next chained Promise to undefined.",
    },
  ],
  exercises: [
    ex(
      "m25-e2",
      "code",
      "Promise pipeline with recovery",
      "Write `parsePositive(promise)` that takes a Promise resolving to a string, parses it with `Number`, rejects with `new Error('Not positive')` if `!(n > 0)`, and returns a Promise.",
      `function parsePositive(strPromise) {
  // chain .then() to parse and validate > 0
}`,
      `42`,
      [
        "Use `return strPromise.then((s) => { const n = Number(s); ... })`.",
        "Throw `new Error('Not positive')` when `!(n > 0)` (which handles NaN, 0, and negatives).",
      ],
      `export function parsePositive(strPromise) {
  return strPromise.then((s) => {
    const n = Number(s);
    if (!(n > 0)) throw new Error("Not positive");
    return n;
  });
}

console.log(await parsePositive(Promise.resolve("42")));`,
      "Throwing inside .then() automatically rejects the returned Promise with that error.",
      {
        starter: `export function parsePositive(strPromise) {
  // TODO
}`,
        packCode: `export function parsePositive(strPromise) {
  return strPromise.then((s) => {
    const n = Number(s);
    if (!(n > 0)) throw new Error("Not positive");
    return n;
  });
}`,
        tests: `return (async () => {
  assert.equal(await ex.parsePositive(Promise.resolve("42")), 42);
  await assert.rejects(() => ex.parsePositive(Promise.resolve("-3")), /Not positive/);
  await assert.rejects(() => ex.parsePositive(Promise.resolve("abc")), /Not positive/);
})();`,
      }
    ),
  ],
  takeaways: [
    "Promises settle once: pending -> fulfilled or rejected.",
    "Always return values in .then() chains and attach .catch() for errors.",
    "Promise.withResolvers() exposes { promise, resolve, reject } cleanly in ES2024+.",
  ],
  next: {
    id: "m25-combinators",
    title: "Promise combinators: all, race, any and allSettled",
    why: "Next, coordinate multiple concurrent Promises with the four built-in combinators.",
  },
});
