import { review, q, qs, code } from "./_kit.js";

export default review({
  id: "m43-review",
  module: 43,
  title: "Module 43 review: tested data parser",
  intro:
    "In Module 43 you learned Node's built-in `node:test` runner, `node:assert/strict`, `mock.fn` / `mock.timers`, V8 coverage (`--experimental-test-coverage`), and DevTools debugging.",
  objectives: [
    "Write strict unit and async rejection tests using `node:test` and `node:assert/strict`",
    "Spy on calls and fake timers cleanly with `mock`",
    "Debug efficiently with breakpoints, logpoints, and branch coverage",
  ],
  ids: [
    "m43-node-test",
    "m43-mocking-and-async",
    "m43-coverage-and-debugging",
  ],
  notes: {
    "m43-node-test": "describe/it/test, beforeEach, node:assert/strict, subtests.",
    "m43-mocking-and-async": "mock.fn(), mock.timers, await assert.rejects().",
    "m43-coverage-and-debugging": "--experimental-test-coverage, --inspect-brk, logpoints, test pyramid.",
  },
  project: {
    short:
      "Build a TestedParser for key=value config lines and verify valid lines, trimmed whitespace, and malformed-line errors with `node:assert/strict`.",
    block: {
      title: "TestedParser",
      description:
        "Parse `key=value` lines and verify every branch with strict assertions.",
      ...code(
        `import assert from "node:assert/strict";

function parseConfig(text) {
  const out = {};
  for (const raw of text.split("\\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const idx = line.indexOf("=");
    if (idx <= 0) throw new SyntaxError(\`Invalid line: \${line}\`);
    out[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
  }
  return out;
}

assert.deepEqual(parseConfig("# comment\\nport = 8080\\nhost = localhost"), {
  port: "8080",
  host: "localhost",
});
assert.throws(() => parseConfig("=bad"), SyntaxError);
console.log("TestedParser passed!");`,
        `TestedParser passed!`
      ),
    },
  },
  real: {
    lead: "Zero-dependency `node:test` suites run in milliseconds and keep libraries lightweight and portable.",
    helps: [
      "Verify edge cases and error paths automatically on every commit",
      "Replace flaky `setTimeout` test waits with `mock.timers.tick()`",
      "Inspect tricky async bugs cleanly via Chrome DevTools `--inspect-brk`",
    ],
    title: "Fast CI checks with node --test",
    text: "Running `node --test` directly executes ESM test files in parallel across worker threads with built-in TAP/spec reporting.",
    takeaway: "Use `node:assert/strict`, always `await assert.rejects()`, and test branches—not just happy paths.",
    tryIt: [
      "Run `node --test --experimental-test-coverage` on one of the generated practice packs!",
    ],
  },
  quiz: [
    q(
      "recall",
      "Why should you import `node:assert/strict` instead of `node:assert`?",
      [
        "node:assert is deprecated",
        "Strict mode uses `===` / `Object.is` instead of loose `==` in `equal()` and `deepEqual()`",
        "node:assert cannot test objects",
        "Strict mode adds async support",
      ],
      1,
      "Legacy `node:assert` uses `==`, so `assert.equal(1, '1')` passes!"
    ),
    q(
      "apply",
      "How do you test that `parse(badInput)` throws a `SyntaxError`?",
      [
        "assert.throws(parse(badInput), SyntaxError)",
        "assert.throws(() => parse(badInput), SyntaxError)",
        "assert.equal(parse(badInput), SyntaxError)",
        "try { parse(badInput) } catch {}",
      ],
      1,
      "Wrap the call in a function `() => parse(badInput)` so `assert.throws` can invoke and catch it."
    ),
    q(
      "understand",
      "What happens if you write `assert.rejects(asyncFn(), /err/)` WITHOUT `await` inside a synchronous test?",
      [
        "Node automatically awaits it",
        "The test finishes before the assertion settles, potentially passing even when `asyncFn()` doesn't reject!",
        "Throws SyntaxError",
        "Crashes immediately",
      ],
      1,
      "Always `await assert.rejects(...)` inside an `async` test."
    ),
    q(
      "recall",
      "How do you check how many times a `node:test` spy `const fn = mock.fn()` was called?",
      ["fn.calls.length", "fn.mock.callCount()", "fn.count()", "Reflect.calls(fn)"],
      1,
      "`fn.mock.callCount()` returns the number of recorded calls."
    ),
    q(
      "apply",
      "How do you test a 10-second `setTimeout` callback in <1ms in `node:test`?",
      [
        "Wait 10 seconds with `setTimeout`",
        "Enable `t.mock.timers.enable({ apis: ['setTimeout'] })` and call `t.mock.timers.tick(10_000)`",
        "Use `Atomics.wait`",
        "Mock `Date.now` only",
      ],
      1,
      "`mock.timers.tick(ms)` advances fake timers instantaneously."
    ),
    q(
      "recall",
      "Which Node.js CLI command runs test files with built-in V8 code coverage?",
      [
        "node --test --experimental-test-coverage",
        "node --cover",
        "npm test --v8",
        "node --inspect --coverage",
      ],
      0,
      "`--experimental-test-coverage` prints a coverage table directly from V8."
    ),
    q(
      "recall",
      "Which Node.js flag pauses execution on the first line so you can attach Chrome DevTools?",
      ["--cpu-prof", "--inspect-brk", "--trace-opt", "--watch"],
      1,
      "`node --inspect-brk file.mjs` waits for DevTools (`chrome://inspect`) to attach before running line 1."
    ),
    q(
      "understand",
      "What is a DevTools 'logpoint'?",
      [
        "A console.log call in source code",
        "A non-pausing breakpoint in DevTools that logs an expression without editing source files",
        "A performance mark",
        "A server access log",
      ],
      1,
      "Logpoints print values live in DevTools without touching your code."
    ),
    q(
      "understand",
      "Why is 100% line coverage NOT a guarantee of bug-free code?",
      [
        "V8 coverage skips async functions",
        "Lines can be executed without asserting outputs, and untested branches/edge cases may still fail",
        "Coverage only counts comments",
        "Tests don't run assertions",
      ],
      1,
      "Coverage measures execution, not assertion quality or all input combinations."
    ),
    q(
      "recall",
      "In the Testing Pyramid, which layer should have the largest number of tests?",
      ["End-to-End (E2E) browser tests", "Unit tests", "Manual QA tests", "Load tests"],
      1,
      "Unit tests are fast, deterministic, and cheap to run in large numbers."
    ),
    q(
      "understand",
      "Why should test suites reset shared variables in `beforeEach()`?",
      [
        "To make tests run slower",
        "So each test starts from a clean state and doesn't depend on test execution order",
        "Because `let` is illegal in tests",
        "To clear V8 hidden classes",
      ],
      1,
      "Test isolation prevents cascading failures and order-dependent flakiness."
    ),
    q(
      "recall",
      "Which `node:assert/strict` method compares nested objects and arrays by value?",
      ["assert.equal", "assert.deepEqual", "assert.same", "assert.match"],
      1,
      "In `node:assert/strict`, `assert.deepEqual` performs strict recursive equality."
    ),
    q(
      "understand",
      "What does `t.mock.method(obj, 'save')` do when scoped to a test context `t`?",
      [
        "Permanently mutates `obj.save` forever",
        "Automatically restores the original `obj.save` when that test finishes",
        "Deletes `obj.save`",
        "Makes `save` async",
      ],
      1,
      "Test-scoped `t.mock` automatically restores patched methods on test teardown."
    ),
    qs(
      "You want to debug why `processOrder(item)` fails ONLY on the 482nd item where `item.qty < 0`.",
      "What is the fastest DevTools technique?",
      [
        "Step over 481 times manually",
        "Set a conditional breakpoint on the line with condition `item.qty < 0`",
        "Disable JIT",
        "Remove the loop",
      ],
      1,
      "Conditional breakpoints pause only when the predicate evaluates to true."
    ),
    q(
      "recall",
      "Which file naming convention does `node --test` automatically discover by default?",
      ["*.spec.txt", "*.test.js / *.test.mjs / test-*.js", "*.unit.json", "*.mock.js"],
      1,
      "`node --test` discovers `*.test.(js|mjs|cjs)` and `test/` directories automatically."
    ),
  ],
  takeaways: [
    "Use `node:test` + `node:assert/strict` for fast, dependency-free unit tests.",
    "Always `await assert.rejects()` and wrap `assert.throws(() => ...)` in a function.",
    "Use `mock.timers`, `--experimental-test-coverage`, and DevTools conditional breakpoints.",
  ],
  next: {
    id: "m43-interview",
    title: "Module 43 interview questions",
    why: "Practise answering testing, mocking, coverage, and debugging interview questions.",
  },
});
