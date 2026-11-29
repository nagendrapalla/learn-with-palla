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
  id: "m25-async-await",
  n: 96,
  module: 25,
  title: "async/await and sequential vs parallel patterns",
  subtitle: "async functions, await, error handling and when to use Promise.all with await.",
  intro:
    "async/await is syntactic sugar over Promises that lets you write asynchronous flows like synchronous code with standard try/catch blocks. An async function always returns a Promise.",
  objectives: [
    "Handle errors cleanly in async functions with try/catch",
    "Avoid sequential await waterfalls when operations are independent",
    "Avoid the Array.prototype.forEach(async ...) trap",
  ],
  parts: [
    part(
      "01",
      "async functions always return a Promise",
      2,
      p(
        "Even if an `async` function returns a plain value like `42`, callers receive `Promise<42>`. Throwing inside an `async` function returns a rejected Promise."
      ),
      code(
        `async function getGreeting(name) {
  if (!name) throw new Error("Missing name");
  return \`Hello, \${name}\`;
}

try {
  console.log(await getGreeting("Ada"));
  await getGreeting("");
} catch (err) {
  console.log("Caught:", err.message);
}`,
        `Hello, Ada
Caught: Missing name`
      )
    ),
    part(
      "02",
      "Sequential vs parallel await",
      3,
      p(
        "Writing two `await` statements back-to-back runs them **sequentially**—the second does not even start until the first resolves. If they are independent, start both Promises first or pass them to `Promise.all`."
      ),
      code(
        `const task = (label, val) =>
  new Promise((r) => setTimeout(() => r(\`\${label}:\${val}\`), 5));

// Parallel: both timers start immediately
const [user, posts] = await Promise.all([
  task("user", 1),
  task("posts", 3),
]);

console.log(user, posts);`,
        `user:1 posts:3`
      ),
      warn(
        "Never use await inside Array.prototype.forEach",
        "forEach ignores the Promise returned by an async callback and finishes immediately before any iteration completes. Use `for...of` for sequential work or `Promise.all(arr.map(...))` for parallel work."
      )
    ),
    part(
      "03",
      "return await inside try/catch",
      2,
      p(
        "Outside `try/catch`, `return somePromise()` and `return await somePromise()` behave almost identically. **Inside `try/catch`, you MUST write `return await promise`** if you want the `catch` block to intercept rejections from that returned Promise."
      ),
      note(
        "Why return await matters in try/catch",
        "If you write `return fn()` without `await` inside try, the function returns the pending Promise immediately and exits the try block before fn() ever rejects."
      )
    ),
  ],
  mistakes: [
    {
      title: "Await inside loops when requests are independent",
      body: "Sequential `for (const id of ids) await fetch(id)` takes N * latency. Use `await Promise.all(ids.map(fetch))` (or batched concurrency) when order of start does not depend on previous results.",
    },
    {
      title: "Using forEach with async callbacks",
      body: "items.forEach(async (item) => ...) launches unawaited Promises and returns undefined immediately.",
    },
  ],
  exercises: [
    ex(
      "m25-e4",
      "code",
      "Parallel batch mapper",
      "Write `async function mapParallel(items, asyncFn)` that runs `asyncFn(item)` concurrently for every element in `items` and returns the resolved array in the original order.",
      `async function mapParallel(items, asyncFn) {
  // run asyncFn on all items concurrently
}`,
      `[ 2, 4, 6 ]`,
      [
        "Use `Promise.all(items.map((item) => asyncFn(item)))`.",
      ],
      `export async function mapParallel(items, asyncFn) {
  return Promise.all(items.map((item) => asyncFn(item)));
}

console.log(await mapParallel([1, 2, 3], async (n) => n * 2));`,
      "Promise.all starts all asyncFn calls concurrently and preserves input array ordering in the output.",
      {
        starter: `export async function mapParallel(items, asyncFn) {
  // TODO
}`,
        packCode: `export async function mapParallel(items, asyncFn) {
  return Promise.all(items.map((item) => asyncFn(item)));
}`,
        tests: `return (async () => {
  const out = await ex.mapParallel([2, 3, 4], async (n) => n * n);
  assert.deepEqual(out, [4, 9, 16]);
})();`,
      }
    ),
  ],
  takeaways: [
    "Every async function returns a Promise.",
    "Use Promise.all for independent async work instead of back-to-back awaits.",
    "Use for-of (sequential) or Promise.all(arr.map(...)) (parallel)—never forEach(async ...).",
  ],
  next: {
    id: "m25-cancellation",
    title: "Cancellation, top-level await and async iteration",
    why: "Next, cancel in-flight async operations cleanly with AbortController and consume async streams with for-await-of.",
  },
});
