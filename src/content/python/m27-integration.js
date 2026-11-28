// Module 27, Lesson 145: Integrating asyncio, patterns and debugging.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m27-integration", n: 145, module: 27,
  title: "asyncio in practice: blocking code, threads, processes and debugging",
  subtitle: "to_thread and run_in_executor, mixing asyncio with threads and processes, debug mode, testing, and common pitfalls",
  intro: "Most of the libraries you will use are not asynchronous. They block. If you call one from a coroutine, the whole loop stops. This lesson shows how to run blocking code safely, from a thread or a process, how to find the blocking calls that slip in, and a short list of the mistakes that make asyncio programs misbehave.",
  objectives: ["Run blocking functions with asyncio.to_thread", "Use run_in_executor with a process pool for calculation", "Turn on debug mode, and find slow callbacks", "Test coroutines with asyncio.run and unittest", "Avoid the common mistakes of asyncio code"],
  parts: [
    part("thread", "Blocking code in a thread", 4,
      p("asyncio.to_thread(function, *args) runs an ordinary function in a worker thread, and gives you something to await, so the loop stays free. It suits blocking input and output, such as a library that has no async version, and it works well when the function releases the GIL while waiting."),
      code(`import asyncio
import time

def blocking_read(name):
    time.sleep(0.05)
    return f"data from {name}"

async def main():
    start = time.perf_counter()
    results = await asyncio.gather(
        asyncio.to_thread(blocking_read, "a"),
        asyncio.to_thread(blocking_read, "b"),
        asyncio.to_thread(blocking_read, "c"),
    )
    print(results)
    print(time.perf_counter() - start < 0.12)

asyncio.run(main())`, `['data from a', 'data from b', 'data from c']
True`, { filename: "to_thread.py", note: "Three blocking calls ran in three threads, and overlapped. Called directly in the coroutine, they would have taken three times as long." }),
    ),
    part("process", "Calculation in a process", 4,
      p("A calculation in a coroutine blocks the loop, and a thread does not help in the standard build, because of the GIL. Send it to a process pool with loop.run_in_executor, which returns something to await. The function must be at the top level, as for any process pool."),
      code(`import asyncio
from concurrent.futures import ProcessPoolExecutor

def heavy(n):
    return sum(i * i for i in range(n))

async def main():
    loop = asyncio.get_running_loop()
    with ProcessPoolExecutor(2) as pool:
        results = await asyncio.gather(
            loop.run_in_executor(pool, heavy, 10),
            loop.run_in_executor(pool, heavy, 100),
        )
    print(results)

if __name__ == "__main__":
    asyncio.run(main())`, "[285, 328350]", { filename: "run_in_executor.py", note: "The loop stayed free while two processes calculated. The same method with None in place of the pool uses a default thread pool." }),
    ),
    part("debug", "Debugging and testing", 3,
      ul(
        t("Debug mode", "asyncio.run(main(), debug=True), or the environment variable PYTHONASYNCIODEBUG=1, logs coroutines that were never awaited and callbacks that ran for too long, which is how to find an accidental blocking call."),
        t("Testing", "A test can call asyncio.run on a coroutine. The standard library also has unittest.IsolatedAsyncioTestCase, whose test methods are async def."),
        t("Never block", "No time.sleep, no requests.get, no heavy loops, in a coroutine."),
        t("Name your tasks", "create_task(coro, name=\"fetch-user\") makes logs and errors readable."),
        t("Always handle task errors", "An error in a task that nobody awaits is only reported when the task is collected. Use TaskGroup, or gather."),
        t("One run for each program", "Call asyncio.run once, at the top, and keep the rest as coroutines."),
      ),
      code(`import asyncio
import unittest

async def add(a, b):
    await asyncio.sleep(0)
    return a + b

class AddTests(unittest.IsolatedAsyncioTestCase):
    async def test_add(self):
        self.assertEqual(await add(2, 3), 5)

suite = unittest.defaultTestLoader.loadTestsFromTestCase(AddTests)
result = unittest.TextTestRunner(stream=open("/dev/null", "w")).run(suite)
print(result.wasSuccessful(), result.testsRun)`, "True 1", { filename: "async_test.py", note: "IsolatedAsyncioTestCase runs each async test method in its own event loop. The runner here writes to /dev/null so that only the checks are printed." }),
    ),
  ],
  mistakes: [
    t("Calling a blocking library in a coroutine", "The loop freezes. Use to_thread, or an async library."),
    t("Using threads for calculation", "The GIL stops them from helping. Use a process pool."),
    t("Calling asyncio.run in a coroutine", "There is already a loop. Await instead."),
    t("Ignoring a task’s exception", "It is lost or reported late. Await the task, or use a group."),
    t("Testing with sleeps that are too long", "Tests become slow. Use short waits, and test relations."),
  ],
  exercises: [
    ex("predict-thread", "predict", "A function in a thread", "What does this print?",
      `import asyncio

def work(n):
    return n + 1

async def main():
    print(await asyncio.to_thread(work, 4))

asyncio.run(main())`, "5", ["to_thread passes the arguments on."],
      `import asyncio

def work(n):
    return n + 1

async def main():
    print(await asyncio.to_thread(work, 4))

asyncio.run(main())`, "The function ran in a thread, and its return value became the result of the await.", { filename: "e1.py" }),
    ex("predict-gather-threads", "predict", "Overlap", "What does this print?",
      `import asyncio
import time

async def main():
    start = time.perf_counter()
    await asyncio.gather(*(asyncio.to_thread(time.sleep, 0.05) for _ in range(4)))
    print(time.perf_counter() - start < 0.15)

asyncio.run(main())`, "True", ["Four threads sleep together."],
      `import asyncio
import time

async def main():
    start = time.perf_counter()
    await asyncio.gather(*(asyncio.to_thread(time.sleep, 0.05) for _ in range(4)))
    print(time.perf_counter() - start < 0.15)

asyncio.run(main())`, "The sleeps overlapped in four threads, and the total was about the time of one.", { filename: "e2.py" }),
    ex("fix-blocking", "fix", "A blocking call in a coroutine", "This coroutine calls time.sleep, which blocks the loop, so three of them take three times as long. Replace it so that they overlap, and it prints True.",
      `import asyncio
import time

async def job():
    time.sleep(0.05)

async def main():
    start = time.perf_counter()
    await asyncio.gather(job(), job(), job())
    print(time.perf_counter() - start < 0.1)

asyncio.run(main())`, "True", ["Use the awaitable sleep."],
      `import asyncio
import time

async def job():
    await asyncio.sleep(0.05)

async def main():
    start = time.perf_counter()
    await asyncio.gather(job(), job(), job())
    print(time.perf_counter() - start < 0.1)

asyncio.run(main())`, "await asyncio.sleep lets the loop run the other jobs while this one waits.", { filename: "e3.py", verify: false, reason: "The starting code prints False, as the lesson explains." }),
    ex("complete-executor", "complete", "Run in the default pool", "Replace the underscores with the loop method that runs a function in an executor. With None as the executor it uses a default thread pool. It should print 6.",
      `import asyncio

async def main():
    loop = asyncio.get_running_loop()
    print(await loop.___(None, pow, 2, 3) - 2)

asyncio.run(main())`, "6", ["run, in, executor."],
      `import asyncio

async def main():
    loop = asyncio.get_running_loop()
    print(await loop.run_in_executor(None, pow, 2, 3) - 2)

asyncio.run(main())`, "pow(2, 3) is 8, and 8 minus 2 is 6. The call ran in a thread of the default executor.", { filename: "e4.py" }),
    ex("build-blocking-gather", "build", "Fetch with a blocking function", "Write fetch_all(function, items) as a coroutine that runs the ordinary function on every item in threads at the same time, using to_thread, and returns the results in order. fetch_all(len, [\"a\", \"bb\", \"ccc\"]) is [1, 2, 3].",
      `import asyncio

async def fetch_all(function, items):
    ...

print(asyncio.run(fetch_all(len, ["a", "bb", "ccc"])))`, "[1, 2, 3]", ["gather of to_thread calls."],
      `import asyncio

async def fetch_all(function, items):
    """Run a blocking function on every item in threads, and keep the order."""
    return await asyncio.gather(*(asyncio.to_thread(function, item) for item in items))

print(asyncio.run(fetch_all(len, ["a", "bb", "ccc"])))`, "Each blocking call runs in its own thread, the loop stays free, and gather keeps the order.", { filename: "e5.py", starter: `import asyncio\n\n\nasync def fetch_all(function, items):\n    """Run a blocking function on every item in threads, and keep the order."""\n    ...`, tests: `def test_values(self):\n    import asyncio\n    self.assertEqual(asyncio.run(ex.fetch_all(len, ["a", "bb", "ccc"])), [1, 2, 3])\n\ndef test_overlaps(self):\n    import asyncio, time\n    start = time.perf_counter()\n    asyncio.run(ex.fetch_all(lambda _: time.sleep(0.05), range(6)))\n    self.assertLess(time.perf_counter() - start, 0.25)\n\ndef test_empty(self):\n    import asyncio\n    self.assertEqual(asyncio.run(ex.fetch_all(len, [])), [])` }),
    ex("challenge-heartbeat", "challenge", "Prove the loop stays free", "Write measure_free_loop(blocking_in_thread) as a coroutine that runs a heartbeat task, which counts how many times it wakes every 0.01 seconds, while it waits 0.1 seconds for a blocking time.sleep(0.1), run in a thread if the argument is True, or called directly if it is False. Return the number of heartbeats. With a thread, there are several. Called directly, there is none or one.",
      `import asyncio
import time

async def measure_free_loop(blocking_in_thread):
    ...

async def main():
    free = await measure_free_loop(True)
    stuck = await measure_free_loop(False)
    print(free > 3, stuck <= 1)

asyncio.run(main())`, "True True", ["The heartbeat is a task with a loop of sleep and count.", "Cancel it at the end."],
      `import asyncio
import time

async def measure_free_loop(blocking_in_thread):
    """Count heartbeats while a blocking call of 0.1 seconds runs."""
    beats = 0

    async def heartbeat():
        nonlocal beats
        while True:
            await asyncio.sleep(0.01)
            beats += 1

    task = asyncio.create_task(heartbeat())
    await asyncio.sleep(0)
    if blocking_in_thread:
        await asyncio.to_thread(time.sleep, 0.1)
    else:
        time.sleep(0.1)
    task.cancel()
    await asyncio.gather(task, return_exceptions=True)
    return beats

async def main():
    free = await measure_free_loop(True)
    stuck = await measure_free_loop(False)
    print(free > 3, stuck <= 1)

asyncio.run(main())`, "While the blocking call ran in a thread, the loop kept running the heartbeat. Called directly, the loop was stuck, so the heartbeat could not run, which is the proof that a blocking call freezes everything.", { filename: "e6.py", starter: `import asyncio\nimport time\n\n\nasync def measure_free_loop(blocking_in_thread):\n    """Count heartbeats while a blocking call of 0.1 seconds runs."""\n    ...`, tests: `def test_free(self):\n    import asyncio\n    self.assertGreater(asyncio.run(ex.measure_free_loop(True)), 3)\n\ndef test_stuck(self):\n    import asyncio\n    self.assertLessEqual(asyncio.run(ex.measure_free_loop(False)), 1)` }),
  ],
  takeaways: ["Blocking calls freeze the loop. Use to_thread for waiting, and a process pool for calculation.", "run_in_executor connects the loop to any executor.", "Debug mode finds slow callbacks and forgotten awaits.", "Test coroutines with asyncio.run or IsolatedAsyncioTestCase.", "One asyncio.run at the top, named tasks, and no unhandled task errors."],
  next: { id: "m27-review", connection: "That completes the lessons. The review checks the module with a mini project, a real-world case and a quiz." },
  references: [{ title: "asyncio: running blocking code", author: "Python Software Foundation", url: "https://docs.python.org/3/library/asyncio-dev.html#running-blocking-code", note: "Debug mode and blocking code." }, { title: "asyncio.to_thread", author: "Python Software Foundation", url: "https://docs.python.org/3/library/asyncio-task.html#asyncio.to_thread", note: "Running functions in threads." }],
});
