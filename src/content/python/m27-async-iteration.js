// Module 27, Lesson 144: Async iterators, generators and context managers.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m27-async-iteration", n: 144, module: 27,
  title: "Async iterators, async generators and async context managers",
  subtitle: "async for, __aiter__ and __anext__, async generators, async comprehensions, async with and contextlib.asynccontextmanager",
  intro: "Reading lines from a socket, rows from a database or messages from a queue involves waiting between items. A normal for loop cannot wait in the middle, so Python has asynchronous versions of the iteration and context manager protocols. They are the same ideas as in Modules 12 and 15, with await allowed inside. If you know generators and with statements, there is almost nothing new to learn but the keywords.",
  objectives: ["Write an async generator with async def and yield", "Consume it with async for and an async comprehension", "Implement __aiter__ and __anext__ in a class", "Write an async context manager with __aenter__ and __aexit__", "Use contextlib.asynccontextmanager"],
  parts: [
    part("agen", "Async generators and async for", 4,
      p("An async def function that contains yield is an async generator. It can await between yields. You consume it with async for, which awaits each next item, and inside an async function you can write an async comprehension, [x async for x in source]. The loop can be stopped early, as with any generator."),
      code(`import asyncio

async def ticker(count):
    for n in range(count):
        await asyncio.sleep(0.01)
        yield n

async def main():
    async for value in ticker(3):
        print(value)
    print([n * n async for n in ticker(4)])

    seen = []
    async for value in ticker(10):
        seen.append(value)
        if value == 2:
            break
    print(seen)

asyncio.run(main())`, `0
1
2
[0, 1, 4, 9]
[0, 1, 2]`, { filename: "async_generator.py", note: "Each item arrived after a wait, and the loop could do other things in between. The break stopped the generator early." }),
    ),
    part("protocol", "The async iterator protocol", 3,
      p("An object is an async iterable when it has __aiter__, which returns an async iterator. The iterator has __anext__, an async method that returns the next value, or raises StopAsyncIteration at the end. An async generator is the short way to write it, and a class is needed only when the object has more state or behaviour."),
      code(`import asyncio

class Countdown:
    def __init__(self, start):
        self.value = start

    def __aiter__(self):
        return self

    async def __anext__(self):
        if self.value <= 0:
            raise StopAsyncIteration
        await asyncio.sleep(0)
        self.value -= 1
        return self.value + 1

async def main():
    print([n async for n in Countdown(3)])

asyncio.run(main())`, "[3, 2, 1]", { filename: "async_iterator.py", note: "__aiter__ is an ordinary method, __anext__ is async, and StopAsyncIteration ends the loop." }),
    ),
    part("cm", "Async context managers", 4,
      p("Opening a connection or taking an async lock needs an await, so the with statement has an async form: async with calls __aenter__ and __aexit__, both async. The shortcut is contextlib.asynccontextmanager, which turns an async generator with one yield into a context manager, the way contextmanager does for ordinary generators."),
      code(`import asyncio
from contextlib import asynccontextmanager

log = []

class Connection:
    async def __aenter__(self):
        log.append("open")
        return self

    async def __aexit__(self, exc_type, exc, traceback):
        log.append("close")
        return False

@asynccontextmanager
async def transaction():
    log.append("begin")
    try:
        yield
        log.append("commit")
    except Exception:
        log.append("rollback")
        raise

async def main():
    async with Connection():
        log.append("work")
    try:
        async with transaction():
            raise ValueError("fail")
    except ValueError:
        pass
    print(log)

asyncio.run(main())`, "['open', 'work', 'close', 'begin', 'rollback']", { filename: "async_cm.py", note: "Both managers ran their clean-up. In the second, the error was seen by the generator at the yield, which rolled back and raised it again." }),
    ),
  ],
  mistakes: [
    t("Using for on an async iterable", "It needs async for, inside an async function."),
    t("Making __anext__ an ordinary method", "It must be async, so it can await."),
    t("Forgetting StopAsyncIteration", "Without it the loop never ends. In an async generator, finishing the function ends it."),
    t("Returning a value from an async generator", "A return with a value is not allowed. Use yield."),
    t("Not closing an async generator you abandon", "Use aclosing from contextlib, or run the loop to its end, so that its finally blocks run."),
  ],
  exercises: [
    ex("predict-agen", "predict", "An async comprehension", "What does this print?",
      `import asyncio

async def gen():
    for n in range(4):
        yield n

async def main():
    print([n async for n in gen() if n % 2 == 0])

asyncio.run(main())`, "[0, 2]", ["It is a comprehension, with a filter."],
      `import asyncio

async def gen():
    for n in range(4):
        yield n

async def main():
    print([n async for n in gen() if n % 2 == 0])

asyncio.run(main())`, "An async comprehension is a list comprehension that awaits each item.", { filename: "e1.py" }),
    ex("predict-cm", "predict", "Order of events", "What does this print?",
      `import asyncio

class C:
    async def __aenter__(self):
        print("enter")

    async def __aexit__(self, *args):
        print("exit")

async def main():
    async with C():
        print("body")

asyncio.run(main())`, "enter\nbody\nexit", ["Enter, then the body, then exit."],
      `import asyncio

class C:
    async def __aenter__(self):
        print("enter")

    async def __aexit__(self, *args):
        print("exit")

async def main():
    async with C():
        print("body")

asyncio.run(main())`, "The same order as a normal with statement, with awaits allowed in enter and exit.", { filename: "e2.py" }),
    ex("fix-for", "fix", "The wrong loop", "This uses for on an async generator. Fix it so that it prints 0, 1, 2 on separate lines.",
      `import asyncio

async def gen():
    for n in range(3):
        yield n

async def main():
    for n in gen():
        print(n)

asyncio.run(main())`, "0\n1\n2", ["Use the async form of the loop."],
      `import asyncio

async def gen():
    for n in range(3):
        yield n

async def main():
    async for n in gen():
        print(n)

asyncio.run(main())`, "An async generator can be iterated only with async for.", { filename: "e3.py", verify: false, reason: "The starting code raises TypeError." }),
    ex("complete-acm", "complete", "A context manager from a generator", "Replace the underscores with the decorator that turns an async generator into an async context manager. It should print inside.",
      `import asyncio
from contextlib import ___

@___
async def scope():
    yield

async def main():
    async with scope():
        print("inside")

asyncio.run(main())`, "inside", ["It is the async twin of contextmanager."],
      `import asyncio
from contextlib import asynccontextmanager

@asynccontextmanager
async def scope():
    yield

async def main():
    async with scope():
        print("inside")

asyncio.run(main())`, "asynccontextmanager does for async generators what contextmanager does for ordinary ones.", { filename: "e4.py" }),
    ex("build-batches", "build", "Group an async stream", "Write batches(source, size) as an async generator that reads from an async iterable, and yields lists of size items, with a last shorter list if items remain. [b async for b in batches(numbers(5), 2)] is [[0, 1], [2, 3], [4]].",
      `import asyncio

async def numbers(n):
    for i in range(n):
        yield i

async def batches(source, size):
    ...

async def main():
    print([b async for b in batches(numbers(5), 2)])

asyncio.run(main())`, "[[0, 1], [2, 3], [4]]", ["Collect items in a list, and yield it when it is full.", "Yield what is left at the end."],
      `import asyncio

async def numbers(n):
    for i in range(n):
        yield i

async def batches(source, size):
    """Group the items of an async iterable into lists of size items."""
    batch = []
    async for item in source:
        batch.append(item)
        if len(batch) == size:
            yield batch
            batch = []
    if batch:
        yield batch

async def main():
    print([b async for b in batches(numbers(5), 2)])

asyncio.run(main())`, "The generator holds a batch while it reads, yields it when it is full, and yields the rest at the end.", { filename: "e5.py", starter: `import asyncio\n\n\nasync def numbers(n):\n    for i in range(n):\n        yield i\n\n\nasync def batches(source, size):\n    """Group the items of an async iterable into lists of size items."""\n    ...`, tests: `def _collect(self, n, size):\n    import asyncio\n    async def run():\n        return [b async for b in ex.batches(ex.numbers(n), size)]\n    return asyncio.run(run())\n\ndef test_uneven(self):\n    self.assertEqual(self._collect(5, 2), [[0, 1], [2, 3], [4]])\n\ndef test_even(self):\n    self.assertEqual(self._collect(4, 2), [[0, 1], [2, 3]])\n\ndef test_empty(self):\n    self.assertEqual(self._collect(0, 3), [])` }),
    ex("challenge-timer", "challenge", "A timing context manager", "Write an async context manager class Recorder with __aenter__ and __aexit__ that appends \"start\" to a list given to it when it is entered, and \"end\" or \"error\" when it is left, depending on whether an exception occurred. It must not hide the exception. Show that it records [\"start\", \"error\"] when the body raises.",
      `import asyncio

class Recorder:
    ...

async def main():
    log = []
    try:
        async with Recorder(log):
            raise ValueError("x")
    except ValueError:
        pass
    print(log)

asyncio.run(main())`, "['start', 'error']", ["__aexit__ receives the exception type, and returns False to let it go on."],
      `import asyncio

class Recorder:
    """Records how a block of code started and ended."""

    def __init__(self, log):
        self.log = log

    async def __aenter__(self):
        self.log.append("start")
        return self

    async def __aexit__(self, exc_type, exc, traceback):
        self.log.append("error" if exc_type else "end")
        return False

async def main():
    log = []
    try:
        async with Recorder(log):
            raise ValueError("x")
    except ValueError:
        pass
    print(log)

asyncio.run(main())`, "Returning False, or None, lets the exception go on, so the recorder watches the block without changing what happens.", { filename: "e6.py", starter: `import asyncio\n\n\nclass Recorder:\n    """Records how a block of code started and ended."""\n    ...`, tests: `def test_error(self):\n    import asyncio\n    async def run():\n        log = []\n        try:\n            async with ex.Recorder(log):\n                raise ValueError("x")\n        except ValueError:\n            pass\n        return log\n    self.assertEqual(asyncio.run(run()), ["start", "error"])\n\ndef test_normal(self):\n    import asyncio\n    async def run():\n        log = []\n        async with ex.Recorder(log):\n            pass\n        return log\n    self.assertEqual(asyncio.run(run()), ["start", "end"])` }),
  ],
  takeaways: ["An async generator is async def with yield, and is consumed with async for.", "Async comprehensions work inside async functions.", "The protocol is __aiter__ and an async __anext__ that raises StopAsyncIteration.", "async with calls the async __aenter__ and __aexit__.", "asynccontextmanager turns an async generator into a context manager."],
  next: { id: "m27-integration", connection: "The last lesson joins asyncio to the rest of the world: blocking libraries, threads and processes, and how to test and debug async code." },
  references: [{ title: "PEP 525: asynchronous generators", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0525/", note: "Async generators." }, { title: "contextlib.asynccontextmanager", author: "Python Software Foundation", url: "https://docs.python.org/3/library/contextlib.html#contextlib.asynccontextmanager", note: "Async context managers from generators." }],
});
