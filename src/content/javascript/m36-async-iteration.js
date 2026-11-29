import {
  lesson,
  p,
  note,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m36-async-iteration",
  n: 138,
  module: 36,
  title: "Async iteration and async generators",
  subtitle: "for-await-of, Symbol.asyncIterator, async function* and streaming data.",
  intro:
    "When data arrives asynchronously in chunks—paginated REST APIs, database cursors, Web `ReadableStream`s, or line-by-line file readers—an `async function*` generator lets you yield chunks on demand with natural back-pressure.",
  objectives: [
    "Implement `[Symbol.asyncIterator]()` and `async function*`",
    "Compose async generator pipelines (map/filter/take) without buffering the whole stream",
    "Handle early `break` cleanup via `try/finally` inside async generators",
  ],
  parts: [
    part(
      "01",
      "Async generator pipelines with back-pressure",
      3,
      p(
        "Because `for await (const item of gen)` does not call `gen.next()` for the next item until the loop body finishes awaiting the current iteration, async generators naturally provide **pull-based back-pressure**: the producer pauses whenever the consumer is busy."
      ),
      code(
        `async function* fetchPages(maxPage) {
  try {
    for (let page = 1; page <= maxPage; page++) {
      await Promise.resolve();
      yield [page * 10, page * 10 + 1];
    }
  } finally {
    console.log("stream closed cleanly");
  }
}

async function* flattenAsync(pages) {
  for await (const batch of pages) {
    for (const item of batch) yield item;
  }
}

const collected = [];
for await (const n of flattenAsync(fetchPages(3))) {
  collected.push(n);
  if (collected.length === 3) break; // triggers finally in fetchPages!
}
console.log(collected);`,
        `stream closed cleanly
[ 10, 11, 20 ]`
      ),
      note(
        "ReadableStream is async iterable",
        "In both browsers and Node.js, `fetch(url).then(r => r.body)` is a Web `ReadableStream` implementing `[Symbol.asyncIterator]()`, so you can stream response chunks directly with `for await (const chunk of res.body)`."
      )
    ),
  ],
  mistakes: [
    {
      title: "Using `for...of` instead of `for await...of` on an async generator",
      body: "`for (const x of asyncGen())` throws TypeError: asyncGen() is not iterable (it has Symbol.asyncIterator, not Symbol.iterator).",
    },
    {
      title: "Omitting `try/finally` around open streams in an async generator",
      body: "If a consumer `break`s early, `for-await-of` calls `gen.return()`, executing your `finally` block so you can release cursors or AbortControllers.",
    },
  ],
  exercises: [
    ex(
      "m36-e2",
      "code",
      "Async filter combinator",
      "Write `async function* filterAsync(asyncIterable, pred)` that consumes `asyncIterable` with `for await...of` and yields only items where `await pred(item)` is truthy.",
      `async function* filterAsync(asyncIterable, pred) {
  // yield items matching async or sync pred(item)
}`,
      `[ 2, 4 ]`,
      [
        "Loop `for await (const item of asyncIterable)`.",
        "If `await pred(item)`, `yield item`.",
      ],
      `export async function* filterAsync(asyncIterable, pred) {
  for await (const item of asyncIterable) {
    if (await pred(item)) yield item;
  }
}

async function* nums() {
  yield 1; yield 2; yield 3; yield 4;
}

const out = [];
for await (const n of filterAsync(nums(), async (x) => x % 2 === 0)) {
  out.push(n);
}
console.log(out);`,
      "Awaiting pred(item) supports both synchronous predicates and async predicates seamlessly.",
      {
        starter: `export async function* filterAsync(asyncIterable, pred) {
  // TODO
}`,
        packCode: `export async function* filterAsync(asyncIterable, pred) {
  for await (const item of asyncIterable) {
    if (await pred(item)) yield item;
  }
}`,
        tests: `return (async () => {
  async function* src() { yield 1; yield 2; yield 3; yield 4; }
  const out = [];
  for await (const v of ex.filterAsync(src(), async (x) => x > 2)) out.push(v);
  assert.deepEqual(out, [3, 4]);
})();`,
      }
    ),
  ],
  takeaways: [
    "Async generators (`async function*`) implement `[Symbol.asyncIterator]()` and work with `for await...of`.",
    "Consumer `break` triggers `gen.return()` and runs `finally` blocks.",
    "Web `ReadableStream`s are directly consumable with `for await...of`.",
  ],
  next: {
    id: "m36-resource-management",
    title: "Explicit resource management: using and await using",
    why: "Next, replace verbose nested `try/finally` blocks with `using` and `await using`.",
  },
});
