// JavaScript course, Module 2, Lesson 8: Synchronous vs asynchronous: a first look.
import { lesson, p, ul, t, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m02-async-preview",
  n: 8,
  module: 2,
  title: "Synchronous vs asynchronous: a first look",
  subtitle: "Blocking vs non-blocking, the event loop concept and when async is needed",
  intro:
    "If JavaScript has only one call stack, how can a web page stay responsive while waiting for a network response or a 2-second timer? The answer is non-blocking asynchronous execution via the event loop.",
  objectives: [
    "Contrast synchronous (blocking) code with asynchronous (non-blocking) callbacks",
    "Predict the execution order of synchronous logs and `setTimeout(..., 0)`",
    "Explain at a high level how the host environment and event loop cooperate",
  ],
  parts: [
    {
      id: "sync-vs-async",
      short: "Sync vs async",
      title: "Blocking vs non-blocking",
      minutes: 3,
      blocks: [
        p("In **synchronous** code, each step waits for the previous one to finish. If you run a tight loop for two seconds, nothing else on the page—no clicks, no animations—can run until that loop exits."),
        p("In **asynchronous** code, you start an operation (like a timer or network request), hand the runtime a callback, and immediately continue executing the rest of the current script. When the operation finishes, the **event loop** waits until the call stack is empty, then pushes your callback onto the stack."),
        code('console.log("1. start");\nsetTimeout(() => {\n  console.log("3. timer finished");\n}, 0);\nconsole.log("2. end");', "1. start\n2. end\n3. timer finished", { filename: "async-order.mjs" }),
        note("Why `setTimeout(..., 0)` still runs last", "Even with a `0 ms` delay, `setTimeout` hands the callback to the timer queue. The current synchronous script must finish and empty the call stack before the event loop runs queued callbacks."),
      ],
    },
    {
      id: "microtasks-preview",
      short: "Event loop preview",
      title: "Promises and the event loop preview",
      minutes: 2,
      blocks: [
        p("Modern JavaScript also has **microtasks** (such as `Promise.resolve().then(...)` and `queueMicrotask`), which run right after the current call stack clears—even before `setTimeout` callbacks. We will explore Promises in Module 25 and the full event loop in Module 26."),
        code('console.log("sync 1");\nsetTimeout(() => console.log("timeout"), 0);\nPromise.resolve().then(() => console.log("promise"));\nconsole.log("sync 2");', "sync 1\nsync 2\npromise\ntimeout", { filename: "microtask-preview.mjs" }),
      ],
    },
  ],
  mistakes: [
    t("Expecting `setTimeout(fn, 0)` to run before the next line", "`setTimeout` never interrupts the currently running synchronous code; it always waits until the call stack is empty."),
    t("Writing a `while (Date.now() < end)` busy-wait loop", "Busy-waiting freezes the entire single thread, blocking UI rendering and all callbacks."),
  ],
  exercises: [
    ex(
      "predict-timer-zero", "predict", "Zero-delay timer order",
      "Decide what this script prints before running it.",
      'console.log("A");\nsetTimeout(() => console.log("B"), 0);\nconsole.log("C");',
      "A\nC\nB",
      ["Synchronous `console.log` calls finish before any `setTimeout` callback runs."],
      'console.log("A");\nsetTimeout(() => console.log("B"), 0);\nconsole.log("C");',
      "`A` and `C` run synchronously on the call stack; `B` runs from the task queue afterward.",
    ),
    ex(
      "predict-microtask-vs-timer", "predict", "Promise vs setTimeout",
      "Which runs first after synchronous code: a resolved Promise `.then` or `setTimeout(..., 0)`?",
      'setTimeout(() => console.log("timer"), 0);\nPromise.resolve().then(() => console.log("microtask"));\nconsole.log("sync");',
      "sync\nmicrotask\ntimer",
      ["Microtasks drain immediately after the call stack empties, before macrotask timers."],
      'setTimeout(() => console.log("timer"), 0);\nPromise.resolve().then(() => console.log("microtask"));\nconsole.log("sync");',
      "`sync` runs first, then the microtask queue (`microtask`), then the timer queue (`timer`).",
    ),
    ex(
      "fix-async-return", "fix", "Why returning from setTimeout gives undefined",
      "This code tries to return `\"ready\"` synchronously from `setTimeout` and prints `undefined`. Pass a callback `done` to `whenReady(done)` so it prints `ready`.",
      'function whenReady() {\n  setTimeout(() => {\n    return "ready";\n  }, 0);\n}\nconsole.log(whenReady());',
      "ready",
      ["Invoke `done(\"ready\")` inside the `setTimeout` callback and pass `console.log` to `whenReady`."],
      'function whenReady(done) {\n  setTimeout(() => {\n    done("ready");\n  }, 0);\n}\nwhenReady((msg) => console.log(msg));',
      "A `return` inside a `setTimeout` callback only returns from that inner callback, not from `whenReady`.",
    ),
    ex(
      "complete-queue-microtask", "complete", "Schedule a microtask",
      "Replace `___` with `queueMicrotask` so `\"micro\"` prints after `\"main\"`.",
      '___(() => console.log("micro"));\nconsole.log("main");',
      "main\nmicro",
      ["Use the global `queueMicrotask` function."],
      'queueMicrotask(() => console.log("micro"));\nconsole.log("main");',
      "`queueMicrotask` schedules a callback to run right after the current synchronous turn finishes.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-defer-task", "build", "Defer a callback with Promise",
      "Write `runLater(fn)` using `Promise.resolve().then(fn)` so `fn` runs as a microtask and returns the Promise.",
      'function runLater(fn) {\n  return null;\n}\n\nrunLater(() => console.log("later"));\nconsole.log("now");',
      "now\nlater",
      ["Return `Promise.resolve().then(fn)`."],
      'function runLater(fn) {\n  return Promise.resolve().then(fn);\n}\n\nrunLater(() => console.log("later"));\nconsole.log("now");',
      "`Promise.resolve().then(fn)` schedules `fn` on the microtask queue.",
      {
        starter: 'export function runLater(fn) {\n  return null;\n}',
        packCode: 'export function runLater(fn) {\n  return Promise.resolve().then(fn);\n}',
        tests: 'const order = [];\nconst p = ex.runLater(() => order.push("later"));\norder.push("now");\nreturn p.then(() => assert.deepEqual(order, ["now", "later"]));',
      },
    ),
    ex(
      "challenge-order-recorder", "challenge", "Record sync vs async order",
      "Write `checkOrder()` returning a Promise that resolves to `[\"sync\", \"micro\", \"macro\"]` using `queueMicrotask` and `setTimeout`.",
      'function checkOrder() {\n  return Promise.resolve([]);\n}\n\ncheckOrder().then((res) => console.log(res.join(",")));',
      "sync,micro,macro",
      ["Push `\"sync\"`, schedule `queueMicrotask(() => log.push(\"micro\"))`, and inside `setTimeout(() => { log.push(\"macro\"); resolve(log); }, 0)` resolve."],
      'function checkOrder() {\n  return new Promise((resolve) => {\n    const log = [];\n    setTimeout(() => {\n      log.push("macro");\n      resolve(log);\n    }, 0);\n    queueMicrotask(() => log.push("micro"));\n    log.push("sync");\n  });\n}\n\ncheckOrder().then((res) => console.log(res.join(",")));',
      "This demonstrates all three execution phases in one deterministic Promise.",
      {
        starter: 'export function checkOrder() {\n  return Promise.resolve([]);\n}',
        packCode: 'export function checkOrder() {\n  return new Promise((resolve) => {\n    const log = [];\n    setTimeout(() => {\n      log.push("macro");\n      resolve(log);\n    }, 0);\n    queueMicrotask(() => log.push("micro"));\n    log.push("sync");\n  });\n}',
        tests: 'return ex.checkOrder().then((res) => assert.deepEqual(res, ["sync", "micro", "macro"]));',
      },
    ),
  ],
  takeaways: [
    "Synchronous code runs to completion on the call stack before any queued callback runs.",
    "Microtasks (`Promise.then`, `queueMicrotask`) run right after the stack clears, before `setTimeout` tasks.",
  ],
  next: { id: "m02-environment-differences", connection: "Next, compare Node.js and browser environments side by side." },
  references: [
    { title: "MDN: The event loop", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Event_loop", note: "Call stack, queue and event loop model." },
  ],
});
