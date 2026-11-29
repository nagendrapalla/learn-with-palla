import {
  lesson,
  p,
  note,
  warn,
  code,
  sh,
  part,
  ex,
  pack,
} from "./_kit.js";

export default lesson({
  id: "m43-node-test",
  n: 165,
  module: 43,
  packTitle: "Module 43 practice pack",
  title: "Unit testing with node:test and assert",
  subtitle: "describe/it/test, assert module, lifecycle hooks and subtest API.",
  intro:
    "Since Node 18/20+, you don't need Jest or Vitest just to run fast unit tests on pure JavaScript modules. `node:test` and `node:assert/strict` run ES modules natively via `node --test`.",
  introExtra: [
    pack("m43", "Testing & Debugging", "Strict assertions, mock.fn() spies and tested parser exercises."),
  ],
  objectives: [
    "Structure test suites with `describe`, `it`, `test`, and `beforeEach`/`afterEach`",
    "Use `assert.equal`, `assert.deepEqual`, and `assert.throws` from `node:assert/strict`",
    "Run tests from the terminal with `node --test`",
  ],
  parts: [
    part(
      "01",
      "Writing and running tests with node:test",
      3,
      p(
        "Import `{ describe, it, beforeEach } from 'node:test'` and `assert from 'node:assert/strict'`. Run all `*.test.mjs` files with `node --test`."
      ),
      code(
        `import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";

describe("Stack", () => {
  let stack;
  beforeEach(() => {
    stack = [];
  });

  it("pushes and pops LIFO", () => {
    stack.push("a", "b");
    assert.equal(stack.pop(), "b");
    assert.deepEqual(stack, ["a"]);
  });
});`,
        undefined,
        { verify: false, reason: "node:test suites are executed with `node --test`." }
      ),
      sh("node --test"),
      note(
        "Subtests with t.test()",
        "Inside `test('suite', async (t) => { await t.test('case 1', () => ...); })`, subtests run sequentially by default unless `{ concurrency: true }` is passed."
      ),
      warn(
        "Always use node:assert/strict",
        "Legacy `node:assert` uses `==` in `assert.equal(1, '1')`! Always import `node:assert/strict` so `equal` and `deepEqual` use strict equality."
      )
    ),
  ],
  mistakes: [
    {
      title: "Importing `node:assert` instead of `node:assert/strict`",
      body: "Non-strict `assert.equal(1, '1')` passes silently! Always use `node:assert/strict`.",
    },
    {
      title: "Passing `fn()` directly to `assert.throws(fn())` instead of `assert.throws(() => fn())`",
      body: "Calling `fn()` eagerly throws before `assert.throws` can catch it. Pass a wrapper function `() => fn()`.",
    },
  ],
  exercises: [
    ex(
      "m43-e1",
      "code",
      "Self-checked math helper with assert.throws",
      "Write `divide(a, b)` that throws `new RangeError('Division by zero')` when `b === 0` and returns `a / b` otherwise, then verify both cases with `node:assert/strict`.",
      `import assert from "node:assert/strict";
function divide(a, b) { /* ... */ }`,
      `5`,
      [
        "Check `if (b === 0) throw new RangeError('Division by zero');`.",
        "Test with `assert.equal(divide(10, 2), 5)` and `assert.throws(() => divide(1, 0), RangeError)`.",
      ],
      `import assert from "node:assert/strict";

export function divide(a, b) {
  if (b === 0) throw new RangeError("Division by zero");
  return a / b;
}

assert.equal(divide(10, 2), 5);
assert.throws(() => divide(1, 0), RangeError);
console.log(divide(10, 2));`,
      "Passing a thunk () => divide(1, 0) to assert.throws lets strict assert catch and verify the RangeError.",
      {
        starter: `export function divide(a, b) {
  // TODO
}`,
        packCode: `export function divide(a, b) {
  if (b === 0) throw new RangeError("Division by zero");
  return a / b;
}`,
        tests: `assert.equal(ex.divide(15, 3), 5);
assert.throws(() => ex.divide(1, 0), /Division by zero/);`,
      }
    ),
  ],
  takeaways: [
    "Use `node:test` + `node:assert/strict` for zero-dependency ESM unit tests.",
    "Always wrap throwing calls in `() => fn()` for `assert.throws`.",
    "Reset shared state in `beforeEach` so tests stay order-independent.",
  ],
  next: {
    id: "m43-mocking-and-async",
    title: "Mocking, stubs, spies and async test patterns",
    why: "Next, spy on calls with `mock.fn()`, fake timers, and assert async rejections properly.",
  },
});
