// Module 27, Lesson 140: Coroutines and the event loop.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m27-coroutines", n: 140, module: 27,
  title: "Coroutines, async and await, and the event loop",
  subtitle: "Why asynchronous programming exists, async def, await, coroutine objects, asyncio.run and how the event loop works",
  intro: "A thread waits by being put to sleep by the operating system. Asynchronous programming waits in a different way: one thread runs an event loop, and the code itself says, at each await, \"I am waiting for something, run someone else meanwhile\". With no thread switches and no locks for most state, one thread can look after thousands of connections. This lesson introduces coroutines, the objects that make that possible, and the loop that runs them.",
  objectives: ["Explain what asynchronous programming gives you, and what it does not", "Write a coroutine with async def, and call it with await", "Explain why calling a coroutine function does not run it", "Start a program with asyncio.run", "Describe how the event loop switches between coroutines, and why one blocking call stops everything"],
  parts: [
    part("coro", "async def and await", 4,
      p("A function defined with async def is a coroutine function. Calling it does not run its body: it returns a coroutine object, a paused computation. await runs the coroutine to completion, and gives its result, and is allowed only inside another async def. At an await on something that must wait, such as asyncio.sleep, the coroutine hands control back to the event loop."),
      code(`import asyncio
import inspect

async def double(n):
    await asyncio.sleep(0.01)
    return n * 2

async def main():
    coroutine = double(2)
    print(inspect.iscoroutine(coroutine))
    print(await coroutine)

asyncio.run(main())`, `True
4`, { filename: "coroutine_demo.py", note: "double(2) built a coroutine object, and nothing ran until await. asyncio.run starts an event loop, runs main to the end, and closes the loop." }),
      warn("A coroutine that is never awaited does nothing", "Calling double(2) and ignoring the result is a bug. Python warns that the coroutine was never awaited."),
    ),
    part("loop", "The event loop", 4,
      p("The event loop keeps a list of things that are ready to run. It runs one until that reaches an await that cannot continue yet, then runs the next. When what a coroutine was waiting for is ready, it goes back on the list. Everything happens in one thread, and switches happen only at await, so between two awaits your code cannot be interrupted, which is why shared data needs fewer locks than with threads."),
      code(`import asyncio

log = []

async def worker(name, delay):
    log.append(f"{name} start")
    await asyncio.sleep(delay)
    log.append(f"{name} end")

async def main():
    await asyncio.gather(worker("a", 0.03), worker("b", 0.01))

asyncio.run(main())
print(log)`, "['a start', 'b start', 'b end', 'a end']", { filename: "loop_demo.py", note: "a started, and waited. The loop ran b, which finished sooner. Both waited at the same time, in one thread. gather is explained in the next lesson." }),
    ),
    part("blocking", "One blocking call stops everyone", 3,
      p("The loop can only switch at an await. A call that blocks, such as time.sleep, a heavy calculation or a synchronous network call, holds the only thread, and every other coroutine waits. The fix for waiting is to use the asynchronous version, asyncio.sleep, and for blocking libraries, to run them in a thread, as the last lesson shows."),
      code(`import asyncio
import time

async def blocking():
    time.sleep(0.05)

async def polite():
    await asyncio.sleep(0.05)

async def timed(make):
    start = time.perf_counter()
    await asyncio.gather(*(make() for _ in range(4)))
    return time.perf_counter() - start

async def main():
    print(await timed(blocking) > 0.18)
    print(await timed(polite) < 0.15)

asyncio.run(main())`, `True
True`, { filename: "blocking_demo.py", note: "Four blocking coroutines ran one after another, in about four times fifty milliseconds. Four polite ones waited together, in about fifty." }),
      table(["Good for"], ["asyncio", "Very many connections or timers that wait, with code that is await-friendly"], ["threads", "Blocking libraries, and a modest number of tasks"], ["processes", "Calculation"]),
    ),
  ],
  mistakes: [
    t("Forgetting await", "The coroutine never runs, and you get a coroutine object where you wanted a result."),
    t("Using time.sleep in a coroutine", "It blocks the whole loop. Use await asyncio.sleep."),
    t("Calling asyncio.run inside a running loop", "There can be only one loop in a thread. Use await instead."),
    t("Long calculations in a coroutine", "Nothing else runs until it ends. Use a process pool, or break it with awaits."),
    t("Thinking async is parallel", "It is concurrent in one thread. Only the waiting overlaps."),
  ],
  exercises: [
    ex("predict-coro", "predict", "A coroutine object", "What does this print?",
      `import asyncio

async def f():
    return 1

c = f()
print(type(c).__name__)
print(asyncio.run(c))`, "coroutine\n1", ["Calling does not run it."],
      `import asyncio

async def f():
    return 1

c = f()
print(type(c).__name__)
print(asyncio.run(c))`, "f() returned a coroutine object. asyncio.run ran it and returned its result.", { filename: "e1.py" }),
    ex("predict-order", "predict", "Who finishes first?", "What does this print?",
      `import asyncio

async def say(word, delay):
    await asyncio.sleep(delay)
    print(word)

async def main():
    await asyncio.gather(say("slow", 0.03), say("fast", 0.01))

asyncio.run(main())`, "fast\nslow", ["Both wait at the same time."],
      `import asyncio

async def say(word, delay):
    await asyncio.sleep(delay)
    print(word)

async def main():
    await asyncio.gather(say("slow", 0.03), say("fast", 0.01))

asyncio.run(main())`, "The waits overlap, so the shorter one ends first, whatever the order they were started in.", { filename: "e2.py" }),
    ex("fix-await", "fix", "A missing await", "This prints a coroutine object, and not the number. Fix it so that it prints 6.",
      `import asyncio

async def triple(n):
    return n * 3

async def main():
    result = triple(2)
    print(result)

asyncio.run(main())`, "6", ["A coroutine must be awaited."],
      `import asyncio

async def triple(n):
    return n * 3

async def main():
    result = await triple(2)
    print(result)

asyncio.run(main())`, "await runs the coroutine and gives its return value.", { filename: "e3.py", verify: false, reason: "The starting code prints an object address and a warning." }),
    ex("complete-run", "complete", "Start the loop", "Replace the underscores with the function that starts an event loop and runs a coroutine. It should print hello.",
      `import asyncio

async def main():
    print("hello")

asyncio.___(main())`, "hello", ["It is the function you call from ordinary code."],
      `import asyncio

async def main():
    print("hello")

asyncio.run(main())`, "asyncio.run creates a loop, runs the coroutine, and closes the loop.", { filename: "e4.py" }),
    ex("build-wait", "build", "Wait, then return", "Write delayed(value, delay) as a coroutine that waits for delay seconds and then returns the value. asyncio.run(delayed(\"ok\", 0.01)) is \"ok\".",
      `import asyncio

async def delayed(value, delay):
    ...

print(asyncio.run(delayed("ok", 0.01)))`, "ok", ["await asyncio.sleep(delay)"],
      `import asyncio

async def delayed(value, delay):
    """Wait for delay seconds, and then return value."""
    await asyncio.sleep(delay)
    return value

print(asyncio.run(delayed("ok", 0.01)))`, "The sleep gives the loop a chance to run others, and the value is returned when it is over.", { filename: "e5.py", starter: `import asyncio\n\n\nasync def delayed(value, delay):\n    """Wait for delay seconds, and then return value."""\n    ...`, tests: `def test_value(self):\n    import asyncio\n    self.assertEqual(asyncio.run(ex.delayed("ok", 0.01)), "ok")\n\ndef test_is_coroutine_function(self):\n    import inspect\n    self.assertTrue(inspect.iscoroutinefunction(ex.delayed))\n\ndef test_waits(self):\n    import asyncio, time\n    start = time.perf_counter()\n    asyncio.run(ex.delayed(1, 0.05))\n    self.assertGreaterEqual(time.perf_counter() - start, 0.04)` }),
    ex("challenge-sequence", "challenge", "Sequential or together?", "Write both(a, b) that awaits two coroutines one after the other and returns a list of the results, and write timed_both(), a coroutine, that runs both(delayed(1, 0.05), delayed(2, 0.05)) and returns a pair: the results and whether it took at least 0.09 seconds. Sequential awaits do not overlap, so the second value is True.",
      `import asyncio
import time

async def delayed(value, delay):
    await asyncio.sleep(delay)
    return value

async def both(a, b):
    ...

async def timed_both():
    ...

print(asyncio.run(timed_both()))`, "([1, 2], True)", ["Await a, then await b.", "Take the time with time.perf_counter()."],
      `import asyncio
import time

async def delayed(value, delay):
    await asyncio.sleep(delay)
    return value

async def both(a, b):
    """Await a and b one after the other."""
    first = await a
    second = await b
    return [first, second]

async def timed_both():
    start = time.perf_counter()
    results = await both(delayed(1, 0.05), delayed(2, 0.05))
    return results, time.perf_counter() - start >= 0.09

print(asyncio.run(timed_both()))`, "Each await finishes before the next starts, so the waits add up. The next lesson shows how to make them overlap.", { filename: "e6.py", starter: `import asyncio\nimport time\n\n\nasync def delayed(value, delay):\n    await asyncio.sleep(delay)\n    return value\n\n\nasync def both(a, b):\n    """Await a and b one after the other."""\n    ...\n\n\nasync def timed_both():\n    """Return the results of both, and whether it took at least 0.09 seconds."""\n    ...`, tests: `def test_results_and_time(self):\n    import asyncio\n    self.assertEqual(asyncio.run(ex.timed_both()), ([1, 2], True))\n\ndef test_both_order(self):\n    import asyncio\n    async def run():\n        return await ex.both(ex.delayed("a", 0.01), ex.delayed("b", 0.01))\n    self.assertEqual(asyncio.run(run()), ["a", "b"])` }),
  ],
  takeaways: ["async def makes a coroutine function, and calling it returns a paused coroutine object.", "await runs a coroutine, and is where the event loop can switch to another.", "asyncio.run starts the loop and runs the main coroutine.", "One thread, switching only at await, so code between awaits cannot be interrupted.", "A blocking call freezes every coroutine. Use awaitable versions."],
  next: { id: "m27-tasks", connection: "Awaiting one coroutine at a time is sequential. Next you meet tasks, which let many coroutines wait together." },
  references: [{ title: "Coroutines and Tasks", author: "Python Software Foundation", url: "https://docs.python.org/3/library/asyncio-task.html", note: "async and await, asyncio.run and tasks." }, { title: "PEP 492: coroutines with async and await syntax", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0492/", note: "The proposal that added async and await." }],
});
