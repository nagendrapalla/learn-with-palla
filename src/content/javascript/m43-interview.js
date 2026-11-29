import { interview, a } from "./_kit.js";

export default interview({
  id: "m43-interview",
  module: 43,
  title: "Module 43 interview questions",
  about: "node:test, mocking, async tests and test pyramid",
  basic: [
    a(
      "Why should you use `node:assert/strict` instead of `node:assert`?",
      "basic",
      "Legacy `node:assert` uses loose `==` comparison in `equal()` and `deepEqual()`, so `assert.equal(1, '1')` passes. `node:assert/strict` enforces strict `===` / `Object.is` equality."
    ),
    a(
      "What is the Testing Pyramid?",
      "basic",
      "A strategy with a broad base of fast, isolated unit tests, a middle layer of integration tests verifying module/API boundaries, and a small top layer of end-to-end (E2E) tests covering critical user journeys."
    ),
  ],
  intermediate: [
    a(
      "What is a common mistake when testing async errors with `assert.rejects()`?",
      "intermediate",
      "Forgetting `await` before `assert.rejects(...)`—without `await` (or returning the Promise), the test function returns before the assertion settles and can falsely pass."
    ),
    a(
      "How do you test debounced or timeout-based code without making your test suite slow or flaky?",
      "intermediate",
      "Use fake timers (`t.mock.timers.enable({ apis: ['setTimeout'] })` in `node:test`), trigger the debounced action, call `t.mock.timers.tick(delayMs)`, and assert immediately in under a millisecond."
    ),
  ],
  advanced: [
    a(
      "Why is 100% code coverage insufficient on its own, and what should you check instead?",
      "advanced",
      "Coverage only proves a line ran—not that its output or edge cases were asserted. Focus on branch coverage (`if/else`, error paths), boundary inputs, and meaningful behavioral assertions."
    ),
  ],
  takeaways: [
    "Always `await assert.rejects()` and wrap `assert.throws(() => ...)`.",
    "Use `mock.timers` for deterministic async timer tests.",
    "Use conditional breakpoints and logpoints in DevTools.",
  ],
  next: {
    id: "m44-overview",
    title: "Module 44: Advanced JavaScript Projects",
    why: "Apply all Level 3 engine, memory, Proxy, async, Worker, security, and testing skills across 10 projects.",
  },
});
