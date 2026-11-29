import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m25-interview",
  module: 25,
  title: "Module 25 interview questions",
  about: "the event loop, Promises, async/await and combinators",
  basic: [
    a(
      "What are the three states of a Promise?",
      "basic",
      "Pending (initial), fulfilled (completed with a value), and rejected (failed with a reason). Once fulfilled or rejected, a Promise is settled and immutable."
    ),
    a(
      "What does an async function always return?",
      "basic",
      "An async function always returns a Promise—wrapping any returned value in a fulfilled Promise or any thrown error in a rejected Promise."
    ),
  ],
  intermediate: [
    a(
      "In what order do sync code, Promise.then, and setTimeout(fn, 0) run?",
      "intermediate",
      "Synchronous code runs first to empty the call stack, then the entire microtask queue (Promise.then, queueMicrotask) drains, and only then does the event loop run the next macrotask (setTimeout).",
      code(
        `console.log(1);
setTimeout(() => console.log(2), 0);
Promise.resolve().then(() => console.log(3));
console.log(4); // prints 1, 4, 3, 2`,
        `1
4
3
2`
      )
    ),
    a(
      "Compare Promise.all, Promise.allSettled, Promise.race, and Promise.any.",
      "intermediate",
      "Promise.all fulfills when all fulfill and fails fast on the first rejection. Promise.allSettled waits for all and returns status objects without rejecting. Promise.race settles with the fastest Promise (win or lose). Promise.any fulfills with the first fulfillment and only rejects (AggregateError) if all reject."
    ),
  ],
  advanced: [
    a(
      "Why does `return await fn()` differ from `return fn()` inside a `try/catch` block?",
      "advanced",
      "With `return fn()`, the async function returns the pending Promise immediately and exits the `try` block, so rejections bypass `catch`. With `return await fn()`, the function pauses inside `try` until `fn()` settles, allowing `catch` to handle rejections."
    ),
    a(
      "How do you cancel an in-flight async operation in JavaScript?",
      "advanced",
      "Create an AbortController, pass `controller.signal` to APIs like `fetch` or custom Promise wrappers, and call `controller.abort(reason)`. Consumers listen to the `'abort'` event (and check `signal.aborted` upfront) to clean up timers or sockets."
    ),
  ],
  takeaways: [
    "Trace call stack -> microtasks -> macrotasks cleanly.",
    "Know all 4 Promise combinators and AggregateError.",
    "Remember `return await` inside `try/catch` and `AbortController` for cancellation.",
  ],
  next: {
    id: "m26-overview",
    title: "Module 26: Event Loop and Concurrency",
    why: "Next, go deeper into rendering frames, long tasks, scheduler APIs, debounce and throttle.",
  },
});
