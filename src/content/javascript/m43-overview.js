import { overview } from "./_kit.js";

export default overview({
  id: "m43-overview",
  module: 43,
  title: "Module 43: Testing and Debugging",
  subtitle: "node:test, assert, mocking, async testing, coverage, DevTools debugging and test pyramid.",
  intro:
    "Modern Node.js ships with a built-in, zero-dependency test runner (`node:test`), strict assertions (`node:assert/strict`), function/timer mocking (`mock`), and code coverage (`--experimental-test-coverage`). Paired with Chrome DevTools breakpoints, conditional watches, and async stack traces, you can ship with confidence.",
  fits:
    "Prepares you for Module 44's ten advanced projects by giving you a fast, zero-config testing and debugging workflow.",
  objectives: [
    "Write structured unit tests using `node:test` (`describe`, `it`, `test`, `beforeEach`) and `node:assert/strict`",
    "Test async/rejecting functions cleanly with `assert.rejects()` and `mock.fn()` / `mock.timers`",
    "Run built-in code coverage and debug async stacks with DevTools breakpoints",
  ],
  ids: [
    "m43-node-test",
    "m43-mocking-and-async",
    "m43-coverage-and-debugging",
    "m43-review",
    "m43-interview",
  ],
  notes: {
    "m43-node-test": "describe/it/test, node:assert/strict, subtests and lifecycle hooks.",
    "m43-mocking-and-async": "mock.fn(), mock.method(), mock.timers and testing Promises with assert.rejects.",
    "m43-coverage-and-debugging": "--experimental-test-coverage, DevTools breakpoints, logpoints and async stacks.",
    "m43-review": "TestedParser mini project, real-world timer-mock case and 15-question quiz.",
    "m43-interview": "Interview Q&A on node:test, mocking, async assertions and the test pyramid.",
  },
  aside: [
    "Prefer node:assert/strict",
    "`import assert from 'node:assert/strict'` enforces deep strict equality (`===` / `Object.is`) instead of loose `==` coercion.",
  ],
  takeaways: [
    "Node.js includes `node:test`, `node:assert/strict`, and `mock` with zero npm dependencies.",
    "Always use `assert.rejects()` (and await it!) when testing async errors.",
    "Use `mock.timers` for instant, deterministic timer tests instead of real `setTimeout` waits.",
  ],
  next: {
    id: "m43-node-test",
    title: "Unit testing with node:test and assert",
    why: "Start by writing fast, isolated tests with Node's built-in test runner.",
  },
});
