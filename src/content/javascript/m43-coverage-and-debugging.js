import {
  lesson,
  p,
  note,
  sh,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m43-coverage-and-debugging",
  n: 167,
  module: 43,
  title: "Code coverage and DevTools debugging",
  subtitle: "--experimental-test-coverage, DevTools Sources: breakpoints, watches, async stacks.",
  intro:
    "When `console.log` isn't enough—or when you want to verify which branches your tests actually exercise—Node's built-in V8 coverage flag and Chrome DevTools Sources debugger give you full visibility into live execution.",
  objectives: [
    "Run V8-backed code coverage with `node --test --experimental-test-coverage`",
    "Use conditional breakpoints, logpoints, and DOM/XHR breakpoints in DevTools",
    "Follow async stack traces across `await` boundaries",
  ],
  parts: [
    part(
      "01",
      "Built-in V8 coverage and Node --inspect",
      3,
      p(
        "Node.js can report line, branch, and function coverage directly from V8 without Babel or Istanbul:"
      ),
      sh("node --test --experimental-test-coverage"),
      p(
        "To attach Chrome DevTools to a Node.js script (and step through breakpoints, inspect closure scopes, or pause on caught/uncaught exceptions), start Node with `--inspect-brk` and open `chrome://inspect`:"
      ),
      sh("node --inspect-brk app.mjs"),
      note(
        "Logpoints beat temporary console.log edits",
        "In DevTools Sources, right-clicking a line number and choosing 'Add logpoint' prints expressions at runtime without modifying your source files or restarting the app."
      )
    ),
    part(
      "02",
      "The Testing Pyramid",
      2,
      p(
        "Balance your test suite like a pyramid:\n- **Many fast unit tests**: pure functions, parsers, state reducers (milliseconds, zero I/O).\n- **Focused integration tests**: modules talking to real/in-memory stores or DOM.\n- **Few end-to-end (E2E) tests**: critical user journeys in a real browser."
      )
    ),
  ],
  mistakes: [
    {
      title: "Chasing 100% line coverage with assertion-free tests",
      body: "Executing a line without asserting its result gives 100% coverage and 0% confidence. Focus on branch coverage and meaningful assertions.",
    },
    {
      title: "Sprinkling dozens of `console.log` statements instead of using conditional breakpoints",
      body: "A conditional breakpoint (`item.id === 42`) pauses only on the exact failing iteration.",
    },
  ],
  exercises: [
    ex(
      "m43-e3",
      "code",
      "Branch-complete clamp utility",
      "Write `clamp(val, min, max)` that throws `RangeError` if `min > max`, and returns `min`, `max`, or `val`—covering all 4 branches.",
      `function clamp(val, min, max) {
  // cover min > max, val < min, val > max, and in-range
}`,
      `5 0 10`,
      [
        "Check `if (min > max) throw new RangeError('Invalid range');` first.",
        "Then `if (val < min) return min; if (val > max) return max; return val;`.",
      ],
      `export function clamp(val, min, max) {
  if (min > max) throw new RangeError("Invalid range");
  if (val < min) return min;
  if (val > max) return max;
  return val;
}

console.log(clamp(5, 0, 10), clamp(-3, 0, 10), clamp(25, 0, 10));`,
      "Testing all four branches (invalid range, below min, above max, in-range) achieves 100% branch coverage.",
      {
        starter: `export function clamp(val, min, max) {
  // TODO
}`,
        packCode: `export function clamp(val, min, max) {
  if (min > max) throw new RangeError("Invalid range");
  if (val < min) return min;
  if (val > max) return max;
  return val;
}`,
        tests: `assert.equal(ex.clamp(5, 0, 10), 5);
assert.equal(ex.clamp(-2, 0, 10), 0);
assert.equal(ex.clamp(99, 0, 10), 10);
assert.throws(() => ex.clamp(5, 10, 0), RangeError);`,
      }
    ),
  ],
  takeaways: [
    "Use `node --test --experimental-test-coverage` for V8-native line/branch coverage.",
    "Use `--inspect-brk`, conditional breakpoints, and logpoints instead of noisy console.logs.",
    "Aim for a healthy test pyramid: many fast unit tests, targeted integration tests, key E2E tests.",
  ],
  next: {
    id: "m43-review",
    title: "Module 43 review: tested data parser",
    why: "Consolidate `node:test`, `node:assert/strict`, mocking, and debugging with a mini project and quiz.",
  },
});
