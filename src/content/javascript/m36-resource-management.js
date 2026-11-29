import {
  lesson,
  p,
  note,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m36-resource-management",
  n: 139,
  module: 36,
  title: "Explicit resource management: using and await using",
  subtitle: "Symbol.dispose, Symbol.asyncDispose, using declarations and AsyncDisposableStack.",
  intro:
    "Garbage collection is non-deterministic, and nested `try/finally` blocks for closing locks, streams, timers, or database connections get messy fast. Explicit Resource Management (`using`, `await using`, `DisposableStack`, `AsyncDisposableStack`) guarantees deterministic LIFO cleanup when a block exits.",
  objectives: [
    "Implement `[Symbol.dispose]()` and `[Symbol.asyncDispose]()` on resource objects",
    "Use `using` and `await using` block-scoped declarations",
    "Group dynamic resources with `DisposableStack` and `AsyncDisposableStack`",
  ],
  parts: [
    part(
      "01",
      "using and Symbol.dispose",
      3,
      p(
        "A variable declared with `using res = acquire()` is block-scoped like `const` and automatically calls `res[Symbol.dispose]()` when leaving the block (whether normally or via `return`/`throw`). Multiple `using` bindings dispose in **reverse (LIFO)** order."
      ),
      code(
        `function openLock(name) {
  console.log("acquire", name);
  return {
    [Symbol.dispose]() {
      console.log("release", name);
    },
  };
}

{
  using a = openLock("A");
  using b = openLock("B");
  console.log("inside block");
}
console.log("after block");`,
        `acquire A
acquire B
inside block
release B
release A
after block`
      )
    ),
    part(
      "02",
      "await using and AsyncDisposableStack",
      3,
      p(
        "Inside `async` functions or top-level modules, `await using conn = await connect()` awaits `conn[Symbol.asyncDispose]()` (falling back to `[Symbol.dispose]()` if only sync is defined). When acquiring a dynamic number of resources or non-disposable cleanup callbacks (`defer`), use `DisposableStack` / `AsyncDisposableStack`."
      ),
      code(
        `{
  await using stack = new AsyncDisposableStack();
  stack.defer(async () => console.log("async cleanup 1"));
  stack.defer(() => console.log("sync cleanup 2"));
  console.log("working...");
}`,
        `working...
sync cleanup 2
async cleanup 1`
      ),
      note(
        "SuppressedError when both body and dispose throw",
        "If the block throws Error A AND a `[Symbol.dispose]()` throws Error B, JS wraps both into a `SuppressedError` (`err.suppressed` and `err.error`) so neither failure is silently lost."
      )
    ),
  ],
  mistakes: [
    {
      title: "Using `using` at the top level of a classic non-module script",
      body: "`using` requires a block, function, or ES module scope—and `await using` requires an async function or ES module top-level.",
    },
    {
      title: "Returning a `using` resource out of its own block",
      body: "The resource is disposed as soon as the block returns! Use `stack.move()` on a `DisposableStack` if you intentionally want to transfer ownership to the caller.",
    },
  ],
  exercises: [
    ex(
      "m36-e3",
      "code",
      "Disposable timer guard",
      "Write `createTimerGuard(log, label)` returning a disposable object with `[Symbol.dispose]()` that pushes `'end:' + label` into `log` when disposed (after pushing `'start:' + label` on creation).",
      `function createTimerGuard(log, label) {
  // push start:<label>, and on [Symbol.dispose]() push end:<label>
}`,
      `[ 'start:job', 'work', 'end:job' ]`,
      [
        "Push `` `start:${label}` `` immediately.",
        "Return `{ [Symbol.dispose]() { log.push(\`end:\${label}\`); } }`.",
      ],
      `export function createTimerGuard(log, label) {
  log.push(\`start:\${label}\`);
  return {
    [Symbol.dispose]() {
      log.push(\`end:\${label}\`);
    },
  };
}

const log = [];
{
  using _guard = createTimerGuard(log, "job");
  log.push("work");
}
console.log(log);`,
      "Declaring _guard with `using` ensures [Symbol.dispose]() runs automatically at the closing brace.",
      {
        starter: `export function createTimerGuard(log, label) {
  // TODO
}`,
        packCode: `export function createTimerGuard(log, label) {
  log.push(\`start:\${label}\`);
  return {
    [Symbol.dispose]() {
      log.push(\`end:\${label}\`);
    },
  };
}`,
        tests: `const log = [];
{
  using _g = ex.createTimerGuard(log, "tx");
  log.push("query");
}
assert.deepEqual(log, ["start:tx", "query", "end:tx"]);`,
      }
    ),
  ],
  takeaways: [
    "`using` and `await using` guarantee deterministic LIFO cleanup on scope exit.",
    "`DisposableStack` and `AsyncDisposableStack` manage dynamic resources and `defer()` hooks.",
    "Double errors during disposal are preserved in `SuppressedError`.",
  ],
  next: {
    id: "m36-abortsignal-retry",
    title: "AbortSignal, retry and async coordination",
    why: "Next, combine AbortSignal.any, exponential backoff retries, and semaphores.",
  },
});
