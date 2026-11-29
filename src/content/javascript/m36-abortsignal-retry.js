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
  id: "m36-abortsignal-retry",
  n: 140,
  module: 36,
  title: "AbortSignal, retry and async coordination",
  subtitle: "AbortSignal.timeout(), retry with backoff, semaphore patterns and AggregateError.",
  intro:
    "Resilient async clients need bounded retries with exponential backoff (and jitter so clients don't stampede together), combined timeout + user cancellation via `AbortSignal.any`, and semaphores to cap concurrent operations.",
  objectives: [
    "Implement retry with exponential backoff and AbortSignal support",
    "Combine multiple cancellation signals with `AbortSignal.any([...])`",
    "Implement a lightweight async Semaphore for concurrency limiting",
  ],
  parts: [
    part(
      "01",
      "Retry with exponential backoff and AbortSignal",
      3,
      p(
        "A naive `while (retries--)` loop hammers a struggling server immediately. Instead, wait `baseMs * 2 ** attempt` (with optional random jitter), and stop immediately if `signal?.aborted` becomes true."
      ),
      code(
        `const sleep = (ms, signal) =>
  new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);
    const id = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(id);
      reject(signal.reason);
    }, { once: true });
  });

async function retry(fn, { attempts = 3, baseMs = 5, signal } = {}) {
  let lastErr;
  for (let i = 0; i < attempts; i++) {
    if (signal?.aborted) throw signal.reason;
    try {
      return await fn(i);
    } catch (err) {
      lastErr = err;
      if (i < attempts - 1) await sleep(baseMs * 2 ** i, signal);
    }
  }
  throw lastErr;
}

let n = 0;
const val = await retry(async () => {
  if (++n < 3) throw new Error("flaky");
  return "recovered";
});
console.log(val, "on attempt", n);`,
        `recovered on attempt 3`
      ),
      warn(
        "Only retry idempotent or transient failures",
        "Never blindly retry HTTP 400 Bad Request or non-idempotent POST payments—only retry transient errors (timeouts, 429, 502/503/504)."
      )
    ),
    part(
      "02",
      "Async Semaphore for concurrency control",
      3,
      p(
        "A **Semaphore** limits how many async workers enter a critical section simultaneously—ideal for capping database connections or parallel API calls."
      ),
      code(
        `class Semaphore {
  #permits;
  #waiters = [];
  constructor(permits) { this.#permits = permits; }

  async acquire() {
    if (this.#permits > 0) { this.#permits--; return; }
    await new Promise((resolve) => this.#waiters.push(resolve));
  }

  release() {
    if (this.#waiters.length > 0) this.#waiters.shift()();
    else this.#permits++;
  }
}

const sem = new Semaphore(2);
await sem.acquire();
await sem.acquire();
sem.release();
sem.release();
console.log("Semaphore balanced");`,
        `Semaphore balanced`
      ),
      note(
        "Semaphore + using",
        "Pairing a Semaphore with `[Symbol.dispose]() { sem.release(); }` ensures permits are always released even if the async body throws."
      )
    ),
  ],
  mistakes: [
    {
      title: "Retrying without checking signal.aborted between attempts",
      body: "If the caller cancels mid-retry, the retry loop should abort immediately instead of sleeping and firing more attempts.",
    },
    {
      title: "Forgetting `release()` in `finally` on a Semaphore",
      body: "A single uncaught error without `try/finally` leaks a permit permanently and eventually deadlocks.",
    },
  ],
  exercises: [
    ex(
      "m36-e4",
      "code",
      "Retry helper with AbortSignal",
      "Write `async function retryAsync(fn, maxAttempts, signal)` that retries `fn()` up to `maxAttempts` times (without sleeping so tests run fast), immediately throwing `signal.reason` if `signal?.aborted` is true before an attempt.",
      `async function retryAsync(fn, maxAttempts = 3, signal) {
  // retry up to maxAttempts, respecting signal?.aborted
}`,
      `ok`,
      [
        "Before each attempt, check `if (signal?.aborted) throw signal.reason;`.",
        "Return `await fn()` on success, or rethrow `lastErr` after `maxAttempts` failures.",
      ],
      `export async function retryAsync(fn, maxAttempts = 3, signal) {
  let lastErr;
  for (let i = 0; i < maxAttempts; i++) {
    if (signal?.aborted) throw signal.reason;
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}

let tries = 0;
console.log(await retryAsync(async () => (++tries < 2 ? Promise.reject(new Error("e")) : "ok"), 3));`,
      "Checking signal.aborted before each attempt stops retries immediately when cancelled.",
      {
        starter: `export async function retryAsync(fn, maxAttempts = 3, signal) {
  // TODO
}`,
        packCode: `export async function retryAsync(fn, maxAttempts = 3, signal) {
  let lastErr;
  for (let i = 0; i < maxAttempts; i++) {
    if (signal?.aborted) throw signal.reason;
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}`,
        tests: `return (async () => {
  let n = 0;
  const res = await ex.retryAsync(async () => {
    n++;
    if (n < 3) throw new Error("fail");
    return "done";
  }, 3);
  assert.equal(res, "done");
  const ac = new AbortController();
  ac.abort(new Error("cancelled"));
  await assert.rejects(() => ex.retryAsync(async () => "x", 3, ac.signal), /cancelled/);
})();`,
      }
    ),
  ],
  takeaways: [
    "Use exponential backoff (+ jitter) and respect AbortSignal in retry loops.",
    "Combine timeout and manual abort with `AbortSignal.any([userSignal, AbortSignal.timeout(ms)])`.",
    "Always release Semaphore permits in `finally` or via `using`.",
  ],
  next: {
    id: "m36-review",
    title: "Module 36 review: resilient fetcher",
    why: "Consolidate Promise.try, async generators, `using`, and retry/semaphore patterns with a mini project and quiz.",
  },
});
