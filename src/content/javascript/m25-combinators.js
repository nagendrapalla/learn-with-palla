import {
  lesson,
  p,
  note,
  code,
  table,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m25-combinators",
  n: 95,
  module: 25,
  title: "Promise combinators: all, race, any and allSettled",
  subtitle: "Parallel async workflows, partial failure handling and combinators comparison.",
  intro:
    "When several independent async tasks are in flight together, JavaScript gives you four Promise combinators to wait for all of them, the fastest one, the first successful one, or all outcomes regardless of failure.",
  objectives: [
    "Pick the right combinator for fail-fast, resilient, timeout, or fallback scenarios",
    "Inspect { status, value | reason } results from Promise.allSettled",
    "Handle AggregateError when Promise.any rejects all inputs",
  ],
  parts: [
    part(
      "01",
      "Comparing the four combinators",
      3,
      p(
        "Each combinator takes an iterable of Promises (or values) and returns a single Promise with different short-circuiting rules:"
      ),
      table(
        ["Combinator", "Fulfills when", "Rejects when"],
        ["Promise.all", "All fulfill (returns array of values)", "Any single Promise rejects (fail-fast)"],
        ["Promise.allSettled", "All settle (never rejects!)", "Never (unless iterable itself throws)"],
        ["Promise.race", "First Promise settles (fulfill or reject)", "First Promise to settle is a rejection"],
        ["Promise.any", "First Promise fulfills", "All Promises reject (throws AggregateError)"]
      )
    ),
    part(
      "02",
      "all vs allSettled in practice",
      3,
      p(
        "Use `Promise.all` when you need every result to proceed. Use `Promise.allSettled` when independent tasks can fail individually and you want a per-item report."
      ),
      code(
        `const ok = Promise.resolve("data");
const fail = Promise.reject(new Error("timeout"));

const settled = await Promise.allSettled([ok, fail]);
console.log(settled.map((r) => r.status));`,
        `[ 'fulfilled', 'rejected' ]`
      )
    ),
    part(
      "03",
      "race for timeouts and any for fallbacks",
      2,
      p(
        "`Promise.race` is ideal for racing a task against a timeout Promise. `Promise.any` is ideal for querying redundant mirrors where you want the first **success** even if one mirror fails fast."
      ),
      code(
        `const mirror1 = Promise.reject(new Error("mirror 1 down"));
const mirror2 = Promise.resolve("mirror 2 ok");

console.log(await Promise.any([mirror1, mirror2]));`,
        `mirror 2 ok`
      ),
      note(
        "AggregateError on Promise.any",
        "If every Promise passed to Promise.any rejects, it rejects with an AggregateError whose .errors array holds every individual rejection reason."
      )
    ),
  ],
  mistakes: [
    {
      title: "Using Promise.race when you actually want Promise.any",
      body: "If mirror1 rejects in 1ms and mirror2 fulfills in 50ms, Promise.race rejects in 1ms, whereas Promise.any ignores the rejection and resolves with mirror2.",
    },
    {
      title: "Forgetting that Promise.all does not cancel the other in-flight requests on failure",
      body: "Promise.all rejects immediately on the first failure, but the remaining Promises keep running unless you also signal cancellation with AbortController.",
    },
  ],
  exercises: [
    ex(
      "m25-e3",
      "code",
      "Collect only fulfilled values",
      "Write `async function fulfilledOnly(promises)` using `Promise.allSettled` that returns an array of `value`s for all fulfilled Promises in order, ignoring rejections.",
      `async function fulfilledOnly(promises) {
  // use Promise.allSettled
}`,
      `[ 1, 3 ]`,
      [
        "Await `Promise.allSettled(promises)`.",
        "Filter `r.status === 'fulfilled'` and map to `r.value`.",
      ],
      `export async function fulfilledOnly(promises) {
  const results = await Promise.allSettled(promises);
  return results
    .filter((r) => r.status === "fulfilled")
    .map((r) => r.value);
}

console.log(await fulfilledOnly([
  Promise.resolve(1),
  Promise.reject(new Error("x")),
  Promise.resolve(3),
]));`,
      "Promise.allSettled never short-circuits, letting you safely extract every fulfilled value while skipping rejections.",
      {
        starter: `export async function fulfilledOnly(promises) {
  // TODO
}`,
        packCode: `export async function fulfilledOnly(promises) {
  const results = await Promise.allSettled(promises);
  return results
    .filter((r) => r.status === "fulfilled")
    .map((r) => r.value);
}`,
        tests: `return (async () => {
  const out = await ex.fulfilledOnly([
    Promise.resolve("a"),
    Promise.reject(new Error("fail")),
    Promise.resolve("b"),
  ]);
  assert.deepEqual(out, ["a", "b"]);
})();`,
      }
    ),
  ],
  takeaways: [
    "Promise.all fails fast; Promise.allSettled collects every outcome.",
    "Promise.race settles with the fastest Promise (win or lose); Promise.any waits for the first fulfillment.",
    "Promise.allSettled is the safest default for batch jobs where partial results are useful.",
  ],
  next: {
    id: "m25-async-await",
    title: "async/await and sequential vs parallel patterns",
    why: "Next, write clean async functions and avoid accidental sequential waterfalls.",
  },
});
