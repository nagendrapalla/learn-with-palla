// Module 25, Lesson 134: ThreadPoolExecutor and futures.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m25-executors-futures", n: 134, module: 25,
  title: "Thread pools and futures: ThreadPoolExecutor",
  subtitle: "ThreadPoolExecutor, submit and map, Future objects, as_completed, exceptions and cancellation",
  intro: "Starting a thread for every task is wasteful when there are thousands of tasks, and managing queues, results and errors by hand is tedious. concurrent.futures packages the whole pattern. A thread pool is a fixed number of worker threads that take tasks from an internal queue. You hand it functions, and it hands you back a Future, a promise of a result. This is the tool to reach for first when you want threads.",
  objectives: ["Create a ThreadPoolExecutor with a with statement", "Submit tasks and read their results from Future objects", "Use map to keep results in order, and as_completed to take them as they finish", "Handle exceptions that happen inside a task", "Use callbacks and cancellation, and say how many workers to choose"],
  parts: [
    part("submit", "submit and Future", 4,
      p("executor.submit(function, *args) schedules the call, and returns a Future at once. A Future is a placeholder for a result that may not exist yet. result() waits for it and returns it, done() says whether it has finished, and if the function raised an error, result() raises it again in the caller. The with statement waits for all the tasks, and shuts the pool down."),
      code(`from concurrent.futures import ThreadPoolExecutor

def square(n):
    return n * n

with ThreadPoolExecutor(max_workers=3) as pool:
    futures = [pool.submit(square, n) for n in range(5)]
    print([f.result() for f in futures])
    print(all(f.done() for f in futures))`, `[0, 1, 4, 9, 16]
True`, { filename: "submit_demo.py", note: "Reading the results in the order of the futures gives them in the order that the tasks were submitted, whatever order they finished in." }),
    ),
    part("order", "map, and taking results as they finish", 4,
      p("executor.map(function, items) is like the built-in map, but runs the calls in the pool, and gives results in the order of the items. When you would rather have each result as soon as it is ready, use as_completed on a list of futures, which yields them in the order that they finish. The example makes the first tasks the slowest, to show the difference."),
      code(`import time
from concurrent.futures import ThreadPoolExecutor, as_completed

def work(n):
    time.sleep(0.05 * (3 - n))
    return n * n

with ThreadPoolExecutor(max_workers=3) as pool:
    print(list(pool.map(work, range(3))))

    futures = [pool.submit(work, n) for n in range(3)]
    print([f.result() for f in as_completed(futures)])`, `[0, 1, 4]
[4, 1, 0]`, { filename: "order_demo.py", note: "map kept the order of the inputs, though the first task took the longest. as_completed gave the quickest task first. Use the one that fits: order for assembling results, and completion order for showing progress." }),
    ),
    part("errors", "Errors, callbacks and cancelling", 4,
      p("An exception in a task is stored in its Future. exception() returns it without raising, and result() raises it in the caller, so errors are not lost, and not raised in the worker thread where nobody could see them. add_done_callback registers a function to be called with the future when it finishes. cancel() cancels a task that has not started yet, and cannot stop one that is running."),
      code(`from concurrent.futures import ThreadPoolExecutor

def divide(a, b):
    return a / b

with ThreadPoolExecutor(max_workers=1) as pool:
    good = pool.submit(divide, 6, 3)
    bad = pool.submit(divide, 1, 0)
    print(good.result())
    print(type(bad.exception()).__name__)
    try:
        bad.result()
    except ZeroDivisionError:
        print("raised again in the caller")

    seen = []
    done = pool.submit(divide, 8, 2)
    done.add_done_callback(lambda f: seen.append(f.result()))
    done.result()

print(seen)`, `2.0
ZeroDivisionError
raised again in the caller
[4.0]`, { filename: "errors_demo.py", note: "The failing task did not stop the pool. Its error was kept in the future until someone asked for the result. The callback ran in a worker thread when the task finished, and so the example waited for the result first." }),
      code(`import threading
from concurrent.futures import ThreadPoolExecutor

gate = threading.Event()

with ThreadPoolExecutor(max_workers=1) as pool:
    running = pool.submit(gate.wait)
    waiting = pool.submit(lambda: "never")
    print(waiting.cancel(), waiting.cancelled())
    gate.set()
    print(running.result())`, `True True
True`, { filename: "cancel_demo.py", note: "The only worker was busy with the first task, so the second was still waiting, and could be cancelled. A task that has started cannot be cancelled." }),
    ),
    part("size", "How many workers?", 3,
      ul(
        t("For waiting work", "Tasks that spend their time waiting for a network or a disk can use many workers, often tens or more, limited by what the other side allows."),
        t("For calculating work", "In the usual build of CPython, threads do not run Python code in parallel, so a bigger pool does not help. Use a ProcessPoolExecutor, which has the same interface, as the next module shows."),
        t("The default", "If you leave max_workers out, Python chooses a number based on the number of processors, with a limit. For waiting work you will usually want to choose it yourself."),
        t("Always use with", "It waits for the tasks and cleans up, even if the code in the block fails."),
      ),
      note("The same interface for processes", "ThreadPoolExecutor and ProcessPoolExecutor have the same methods. Code written for one can often be switched to the other by changing one word, which is the main reason to prefer executors to raw threads."),
    ),
  ],
  mistakes: [
    t("Calling result() inside the loop that submits", "The program waits for each task before submitting the next, and loses the concurrency. Submit all first, and then collect."),
    t("Ignoring the futures", "An error in a task is only seen when you ask for the result. Keep the futures, and read them."),
    t("Sharing mutable data between tasks", "The same races apply. Return values, and let the caller combine them."),
    t("Too many workers for calculating work", "Threads do not compute in parallel in standard CPython. Use processes."),
    t("Forgetting that map raises at the point of reading", "An error in a task appears when you reach its result in the iterator, and not when you call map."),
  ],
  exercises: [
    ex("predict-map", "predict", "Results in order", "What does this print?",
      `from concurrent.futures import ThreadPoolExecutor

with ThreadPoolExecutor(2) as pool:
    print(list(pool.map(lambda n: n * 10, [1, 2, 3])))`, "[10, 20, 30]", ["map keeps the order of the inputs."],
      `from concurrent.futures import ThreadPoolExecutor

with ThreadPoolExecutor(2) as pool:
    print(list(pool.map(lambda n: n * 10, [1, 2, 3])))`, "The calls ran in the pool, and the results came back in the order of the inputs.", { filename: "e1.py" }),
    ex("predict-exception", "predict", "Where does the error appear?", "What does this print?",
      `from concurrent.futures import ThreadPoolExecutor

with ThreadPoolExecutor(1) as pool:
    f = pool.submit(int, "x")
    print(f.exception() is not None)
    try:
        f.result()
    except ValueError:
        print("ValueError")`, "True\nValueError", ["The error is kept in the future."],
      `from concurrent.futures import ThreadPoolExecutor

with ThreadPoolExecutor(1) as pool:
    f = pool.submit(int, "x")
    print(f.exception() is not None)
    try:
        f.result()
    except ValueError:
        print("ValueError")`, "exception() returns the error without raising it, and result() raises it in the caller.", { filename: "e2.py" }),
    ex("fix-serial", "fix", "A pool that runs one at a time", "This submits a task and waits for it inside the loop, so the tasks run one after another. Fix it so that all are submitted first, and then the results are collected. It should print [0, 2, 4, 6].",
      `from concurrent.futures import ThreadPoolExecutor

with ThreadPoolExecutor(4) as pool:
    results = []
    for n in range(4):
        results.append(pool.submit(lambda n=n: n * 2).result())
print(results)`, "[0, 2, 4, 6]", ["Make the list of futures in one loop.", "Read the results in a second loop."],
      `from concurrent.futures import ThreadPoolExecutor

with ThreadPoolExecutor(4) as pool:
    futures = [pool.submit(lambda n=n: n * 2) for n in range(4)]
    results = [f.result() for f in futures]
print(results)`, "All four tasks were submitted before any result was requested, so they could run together.", { filename: "e3.py", verify: false, reason: "Both versions print the same. The difference is in the concurrency." }),
    ex("complete-as-completed", "complete", "As they finish", "Replace the underscores with the function that yields futures in the order that they finish. It should print the sorted results, [1, 4, 9].",
      `from concurrent.futures import ThreadPoolExecutor, ___

with ThreadPoolExecutor(3) as pool:
    futures = [pool.submit(pow, n, 2) for n in (1, 2, 3)]
    print(sorted(f.result() for f in ___(futures)))`, "[1, 4, 9]", ["It has as and completed in the name."],
      `from concurrent.futures import ThreadPoolExecutor, as_completed

with ThreadPoolExecutor(3) as pool:
    futures = [pool.submit(pow, n, 2) for n in (1, 2, 3)]
    print(sorted(f.result() for f in as_completed(futures)))`, "as_completed yields each future when it finishes, which is useful for showing progress, or handling the quickest first.", { filename: "e4.py" }),
    ex("build-fetch-all", "build", "Run many slow calls together", "Write fetch_all(function, items, workers=4) that runs function on every item in a thread pool, and returns a dictionary of item to result. If the function raises an error for an item, the dictionary holds the exception object for that item, and the others are not affected. fetch_all(int, [\"1\", \"x\", \"3\"]) has 1 and 3 as numbers, and a ValueError for \"x\".",
      `from concurrent.futures import ThreadPoolExecutor

def fetch_all(function, items, workers=4):
    ...

out = fetch_all(int, ["1", "x", "3"])
print(out["1"], out["3"], type(out["x"]).__name__)`, "1 3 ValueError", ["Submit each item, and keep the future with its item.", "future.exception() tells whether it failed."],
      `from concurrent.futures import ThreadPoolExecutor

def fetch_all(function, items, workers=4):
    """Run function on every item in a pool. Failures are kept as exception objects."""
    with ThreadPoolExecutor(max_workers=workers) as pool:
        futures = {item: pool.submit(function, item) for item in items}
        results = {}
        for item, future in futures.items():
            error = future.exception()
            results[item] = error if error is not None else future.result()
    return results

out = fetch_all(int, ["1", "x", "3"])
print(out["1"], out["3"], type(out["x"]).__name__)`, "Each failure is kept with its item, and does not stop the others. This is the usual shape of a program that fetches many things, some of which may fail.", { filename: "e5.py", starter: `from concurrent.futures import ThreadPoolExecutor\n\n\ndef fetch_all(function, items, workers=4):\n    """Run function on every item in a pool. Failures are kept as exception objects."""\n    ...`, tests: `def test_mixed_results(self):\n    out = ex.fetch_all(int, ["1", "x", "3"])\n    self.assertEqual((out["1"], out["3"]), (1, 3))\n    self.assertIsInstance(out["x"], ValueError)\n\ndef test_empty(self):\n    self.assertEqual(ex.fetch_all(int, []), {})\n\ndef test_runs_together(self):\n    import time\n    started = time.perf_counter()\n    ex.fetch_all(lambda n: time.sleep(0.1), range(6), workers=6)\n    self.assertLess(time.perf_counter() - started, 0.4)` }),
    ex("challenge-first", "challenge", "The first result wins", "Write first_result(functions) that runs every function with no arguments in a thread pool, and returns the result of the one that finishes first, using as_completed. Functions that fail are ignored, unless all fail, when the last error is raised. The demonstration has a slow function, a fast one and a failing one.",
      `import time
from concurrent.futures import ThreadPoolExecutor, as_completed

def first_result(functions):
    ...

def slow():
    time.sleep(0.2)
    return "slow"

def fast():
    time.sleep(0.02)
    return "fast"

def broken():
    raise RuntimeError("failed")

print(first_result([slow, fast, broken]))`, "fast", ["Iterate over as_completed, and return the first future that has no exception.", "Remember the last error, to raise if every one fails."],
      `import time
from concurrent.futures import ThreadPoolExecutor, as_completed

def first_result(functions):
    """Return the result of the first function to finish without an error."""
    error = None
    pool = ThreadPoolExecutor(max_workers=max(1, len(functions)))
    try:
        futures = [pool.submit(function) for function in functions]
        for future in as_completed(futures):
            if future.exception() is None:
                return future.result()
            error = future.exception()
        raise error
    finally:
        pool.shutdown(wait=False, cancel_futures=True)

def slow():
    time.sleep(0.2)
    return "slow"

def fast():
    time.sleep(0.02)
    return "fast"

def broken():
    raise RuntimeError("failed")

print(first_result([slow, fast, broken]))`, "as_completed gives the quickest first. The broken function finished first, but its error was passed over. shutdown with wait=False returns at once, so the caller does not wait for the slow task.", { filename: "e6.py", starter: `import time\nfrom concurrent.futures import ThreadPoolExecutor, as_completed\n\n\ndef first_result(functions):\n    """Return the result of the first function to finish without an error."""\n    ...`, tests: `def test_fastest_wins(self):\n    import time\n    def slow():\n        time.sleep(0.2)\n        return "slow"\n\n    def fast():\n        time.sleep(0.02)\n        return "fast"\n\n    def broken():\n        raise RuntimeError("failed")\n\n    self.assertEqual(ex.first_result([slow, fast, broken]), "fast")\n\ndef test_all_fail(self):\n    def broken():\n        raise KeyError("k")\n\n    with self.assertRaises(KeyError):\n        ex.first_result([broken, broken])\n\ndef test_returns_before_slow_ones_finish(self):\n    import time\n    started = time.perf_counter()\n    ex.first_result([lambda: time.sleep(1) or "slow", lambda: "now"])\n    self.assertLess(time.perf_counter() - started, 0.5)` }),
  ],
  takeaways: ["A ThreadPoolExecutor runs tasks on a fixed set of worker threads, and submit returns a Future at once.", "result() waits and returns, or raises the task’s error, in the caller. exception() returns the error without raising it.", "map keeps the order of the inputs, and as_completed gives results as they finish.", "add_done_callback and cancel are available, and a task that has started cannot be cancelled.", "Use many workers for waiting work, and processes for calculating work, with the same executor interface."],
  next: { id: "m25-gil-free-threading", connection: "The last lesson explains why threads cannot speed up calculating in standard Python, and what is changing." },
  references: [{ title: "concurrent.futures: launching parallel tasks", author: "Python Software Foundation", url: "https://docs.python.org/3/library/concurrent.futures.html", note: "ThreadPoolExecutor, ProcessPoolExecutor and Future." }],
});
