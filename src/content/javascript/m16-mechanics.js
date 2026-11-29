// JavaScript course, Module 16, Lesson 63: Closure mechanics and lexical environment lifetime.
import { lesson, p, note, pack, code, ex } from "./_kit.js";

export default lesson({
  id: "m16-mechanics",
  n: 63,
  module: 16,
  packTitle: "Module 16: Closures",
  title: "Closure mechanics and lexical environment lifetime",
  subtitle: "[[Environment]] slot, reference retention, GC implications and private state",
  intro:
    "Every JavaScript function stores a hidden `[[Environment]]` reference to the lexical environment where it was created. Crucially, a closure captures the **live binding** itself—not a frozen copy of its value.",
  objectives: [
    "Trace how `[[Environment]]` preserves outer variables after the outer function returns",
    "Predict live-binding updates shared across multiple closures from the same outer call",
    "Explain why closing over a huge unused object can retain memory until the closure is freed",
  ],
  introExtra: [
    pack("m16", "Module 16 practice pack", "Starter functions and Node tests for Module 16."),
  ],
  parts: [
    {
      id: "live-bindings",
      short: "Live bindings",
      title: "Closures capture live bindings, not snapshots",
      minutes: 3,
      blocks: [
        p("If two inner functions (`inc` and `get`) are returned from the same outer call, they share the exact same lexical environment—updating `n` in `inc()` is immediately visible to `get()`:"),
        code('function makeBox(initial) {\n  let value = initial;\n  return {\n    get: () => value,\n    set: (v) => { value = v; },\n  };\n}\nconst box = makeBox(1);\nbox.set(99);\nconsole.log(box.get());', "99", { filename: "live-binding.mjs" }),
        note("GC and closures", "Modern engines like V8 only retain variables actually referenced by inner closures in a shared Context object—except when direct `eval()` is present, which forces keeping everything alive."),
      ],
    },
  ],
  mistakes: [
    { title: "Thinking a closure snapshots a primitive's value at creation time", text: "A closure holds a reference to the variable binding, so later mutations to that variable are seen by the closure." },
  ],
  exercises: [
    ex(
      "predict-shared-env", "predict", "Two closures sharing one outer variable",
      "Decide what this script prints before running it.",
      'function pair() {\n  let x = 1;\n  return [() => ++x, () => x * 10];\n}\nconst [inc, timesTen] = pair();\ninc();\nconsole.log(timesTen());',
      "20",
      ["`inc` and `timesTen` share the same `x` binding; `inc()` changes `x` to `2`."],
      'function pair() {\n  let x = 1;\n  return [() => ++x, () => x * 10];\n}\nconst [inc, timesTen] = pair();\ninc();\nconsole.log(timesTen());',
      "Both closures point to the same lexical environment via `[[Environment]]`.",
    ),
    ex(
      "predict-late-assign", "predict", "Outer variable updated after closure creation",
      "What does `read()` print if `msg` changes after `read` is defined?",
      'let msg = "before";\nconst read = () => msg;\nmsg = "after";\nconsole.log(read());',
      "after",
      ["`read` reads the live `msg` binding when `read()` is called."],
      'let msg = "before";\nconst read = () => msg;\nmsg = "after";\nconsole.log(read());',
      "Closures read the current value of the binding at call time.",
    ),
    ex(
      "fix-snapshot", "fix", "Capture a snapshot when needed",
      "`makeLogger(x)` returns a function that reads outer `let x`, which later changes to `99`. Capture `const snap = x;` inside `makeLogger(snap)` so `logOld()` prints `10`.",
      'let x = 10;\nconst logOld = () => x;\nx = 99;\nconsole.log(logOld());',
      "10",
      ["Wrap creation in `const makeSnap = (snap) => () => snap; const logOld = makeSnap(x);`."],
      'let x = 10;\nconst makeSnap = (snap) => () => snap;\nconst logOld = makeSnap(x);\nx = 99;\nconsole.log(logOld());',
      "Passing `x` as a parameter `snap` creates a new immutable binding for the closure.",
    ),
    ex(
      "complete-private-bank", "complete", "Private balance with closure",
      "Replace `___` so `deposit(50)` adds `50` to the private `balance` and returns the new balance.",
      'function createWallet(initial) {\n  let balance = initial;\n  return {\n    deposit(amt) { return (___ += amt); },\n    balance: () => balance,\n  };\n}\nconst w = createWallet(100);\nconsole.log(w.deposit(50), w.balance());',
      "150 150",
      ["Mutate `balance`."],
      'function createWallet(initial) {\n  let balance = initial;\n  return {\n    deposit(amt) { return (balance += amt); },\n    balance: () => balance,\n  };\n}\nconst w = createWallet(100);\nconsole.log(w.deposit(50), w.balance());',
      "`balance` is completely unreachable from outside except through `deposit` and `balance()`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-history-store", "build", "Closure with private history",
      "Write `createStore(initial)` returning `{ get(), set(v), history() }` where `history()` returns a copy of all values held so far (starting with `[initial]`).",
      'function createStore(initial) {\n  return {};\n}\n\nconst s = createStore(1);\ns.set(2);\ns.set(3);\nconsole.log(s.get(), s.history().join(","));',
      "3 1,2,3",
      ["Keep `let cur = initial; const log = [initial];` and return `[...log]` from `history()`."],
      'function createStore(initial) {\n  let cur = initial;\n  const log = [initial];\n  return {\n    get: () => cur,\n    set: (v) => { cur = v; log.push(v); },\n    history: () => [...log],\n  };\n}\n\nconst s = createStore(1);\ns.set(2);\ns.set(3);\nconsole.log(s.get(), s.history().join(","));',
      "Returning `[...log]` prevents callers from mutating the internal history array.",
      {
        starter: 'export function createStore(initial) {\n  return {};\n}',
        packCode: 'export function createStore(initial) {\n  let cur = initial;\n  const log = [initial];\n  return {\n    get: () => cur,\n    set: (v) => { cur = v; log.push(v); },\n    history: () => [...log],\n  };\n}',
        tests: 'const s = ex.createStore(1);\ns.set(2);\ns.set(3);\nassert.equal(s.get(), 3);\nassert.deepEqual(s.history(), [1, 2, 3]);\ns.history().push(999);\nassert.deepEqual(s.history(), [1, 2, 3]);',
      },
    ),
    ex(
      "challenge-rate-limiter", "challenge", "Token-count call limiter",
      "Write `limitCalls(max, fn)` returning a function that invokes `fn(...args)` for the first `max` calls and returns `null` thereafter.",
      'function limitCalls(max, fn) {\n  return fn;\n}\n\nconst f = limitCalls(2, (x) => x * 10);\nconsole.log(f(1), f(2), f(3));',
      "10 20 null",
      ["Track `let count = 0;` in the closure; `if (count >= max) return null; count++; return fn(...args);`."],
      'function limitCalls(max, fn) {\n  let count = 0;\n  return (...args) => {\n    if (count >= max) return null;\n    count++;\n    return fn(...args);\n  };\n}\n\nconst f = limitCalls(2, (x) => x * 10);\nconsole.log(f(1), f(2), f(3));',
      "Closing over `count` enforces a strict call quota without exposing the counter.",
      {
        starter: 'export function limitCalls(max, fn) {\n  return fn;\n}',
        packCode: 'export function limitCalls(max, fn) {\n  let count = 0;\n  return (...args) => {\n    if (count >= max) return null;\n    count++;\n    return fn(...args);\n  };\n}',
        tests: 'const f = ex.limitCalls(2, (x) => x * 10);\nassert.equal(f(1), 10);\nassert.equal(f(2), 20);\nassert.equal(f(3), null);',
      },
    ),
  ],
  takeaways: [
    "Closures capture live variable bindings via `[[Environment]]`, not frozen snapshots.",
    "Defensive copies (`[...privateArr]`) protect closure-held collections from external mutation.",
  ],
  next: { id: "m16-module-pattern", connection: "Next, compare the revealing module pattern and factory functions vs classes." },
  references: [
    { title: "ECMA-262: Function Environment Records", author: "TC39", url: "https://tc39.es/ecma262/#sec-environment-records", note: "[[Environment]] and lexical environments." },
  ],
});
