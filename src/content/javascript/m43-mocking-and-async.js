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
  id: "m43-mocking-and-async",
  n: 166,
  module: 43,
  title: "Mocking, stubs, spies and async test patterns",
  subtitle: "mock.fn(), stub patterns, testing Promises and async functions.",
  intro:
    "`node:test` includes a built-in `mock` utility for creating spy/stub functions (`mock.fn()`), spying on object methods (`mock.method()`), and fast-forwarding `setTimeout` (`mock.timers`)—plus `assert.rejects()` for testing async failures.",
  objectives: [
    "Record calls, arguments, and return values with `mock.fn()`",
    "Test async errors cleanly with `await assert.rejects(...)`",
    "Avoid flaky real-time sleeps using `mock.timers`",
  ],
  parts: [
    part(
      "01",
      "mock.fn() spies and async assert.rejects()",
      3,
      p(
        "`const spy = mock.fn((x) => x * 2)` records every invocation in `spy.mock.calls` (with `.arguments` and `.result`) and `spy.mock.callCount()`. Always `await assert.rejects(asyncFn, /pattern/)` when testing async failures."
      ),
      code(
        `import { mock } from "node:test";
import assert from "node:assert/strict";

const onEvent = mock.fn((name) => \`handled:\${name}\`);
onEvent("click");
onEvent("submit");

assert.equal(onEvent.mock.callCount(), 2);
assert.deepEqual(onEvent.mock.calls[1].arguments, ["submit"]);

await assert.rejects(async () => {
  throw new Error("bad token");
}, /bad token/);

console.log("calls:", onEvent.mock.callCount());`,
        `calls: 2`
      ),
      warn(
        "Always AWAIT assert.rejects()",
        "Writing `assert.rejects(...)` without `await` returns a Promise that isn't checked until too late (or never fails a sync test)!"
      ),
      note(
        "Mocking timers with mock.timers",
        "Inside a `node:test`, `t.mock.timers.enable({ apis: ['setTimeout'] })` followed by `t.mock.timers.tick(5000)` lets you test a 5-second debounce or retry in <1ms."
      )
    ),
  ],
  mistakes: [
    {
      title: "Forgetting `await` before `assert.rejects(...)`",
      body: "assert.rejects returns a Promise; always await it (or return it from the test callback).",
    },
    {
      title: "Leaving `mock.method` patches active after a test fails",
      body: "Use `t.mock.method(...)` (test-scoped) or `mock.restoreAll()` in `afterEach()`.",
    },
  ],
  exercises: [
    ex(
      "m43-e2",
      "code",
      "Spy call-count verification",
      "Write `invokeTwice(fn, arg)` that calls `fn(arg)` twice and returns `[res1, res2]`, then verify with `mock.fn` from `node:test` that `fn` was called twice with `arg`.",
      `import { mock } from "node:test";
import assert from "node:assert/strict";

function invokeTwice(fn, arg) { /* ... */ }`,
      `2`,
      [
        "Return `[fn(arg), fn(arg)]`.",
        "Create `const spy = mock.fn((x) => x + 1)` and check `spy.mock.callCount() === 2`.",
      ],
      `import { mock } from "node:test";
import assert from "node:assert/strict";

export function invokeTwice(fn, arg) {
  return [fn(arg), fn(arg)];
}

const spy = mock.fn((x) => x + 1);
assert.deepEqual(invokeTwice(spy, 10), [11, 11]);
assert.equal(spy.mock.callCount(), 2);
console.log(spy.mock.callCount());`,
      "mock.fn tracks callCount() and exact per-call arguments with zero external mocking libraries.",
      {
        starter: `export function invokeTwice(fn, arg) {
  // TODO
}`,
        packCode: `export function invokeTwice(fn, arg) {
  return [fn(arg), fn(arg)];
}`,
        tests: `let calls = 0;
const res = ex.invokeTwice((x) => { calls++; return x * 3; }, 4);
assert.deepEqual(res, [12, 12]);
assert.equal(calls, 2);`,
      }
    ),
  ],
  takeaways: [
    "`mock.fn()` spies on call counts, arguments, and results natively in `node:test`.",
    "Always `await assert.rejects(...)` for async error assertions.",
    "Use `t.mock.timers` for fast, non-flaky timer/debounce tests.",
  ],
  next: {
    id: "m43-coverage-and-debugging",
    title: "Code coverage and DevTools debugging",
    why: "Next, measure test coverage and debug tricky bugs with breakpoints, logpoints, and async stack traces.",
  },
});
