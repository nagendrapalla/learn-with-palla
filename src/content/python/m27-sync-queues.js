// Module 27, Lesson 143: Async synchronization and queues.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m27-sync-queues", n: 143, module: 27,
  title: "Locks, semaphores and queues in asyncio, and back-pressure",
  subtitle: "asyncio.Lock, Semaphore, Event, Queue, producers and consumers, rate limits and back-pressure",
  intro: "Between two awaits your code cannot be interrupted, so asyncio programs need fewer locks than threaded ones. They still need coordination: a limit on the number of requests in flight, a signal, a queue of work. The asyncio module has versions of the tools from Module 25 that wait with await instead of blocking the thread. They look the same, with one change: acquiring and getting are awaited.",
  objectives: ["Use an asyncio Lock when a critical section contains an await", "Limit concurrency with a Semaphore", "Signal with an Event", "Pass work with asyncio.Queue, and stop consumers", "Give back-pressure with a bounded queue"],
  parts: [
    part("lock", "Lock and Semaphore", 4,
      p("You need a Lock only when a step that must not be shared contains an await, because that is where another task can run. The syntax is async with lock. A Semaphore limits how many tasks are inside at once, which is the usual way to keep from overwhelming a server with requests."),
      code(`import asyncio

async def main():
    lock = asyncio.Lock()
    balance = 100

    async def withdraw(amount):
        nonlocal balance
        async with lock:
            current = balance
            await asyncio.sleep(0.01)
            balance = current - amount

    await asyncio.gather(*(withdraw(10) for _ in range(5)))
    print(balance)

    gate = asyncio.Semaphore(2)
    inside = highest = 0

    async def use():
        nonlocal inside, highest
        async with gate:
            inside += 1
            highest = max(highest, inside)
            await asyncio.sleep(0.01)
            inside -= 1

    await asyncio.gather(*(use() for _ in range(6)))
    print(highest)

asyncio.run(main())`, `50
2`, { filename: "lock_semaphore.py", note: "Without the lock, the five withdrawals would all read 100, and the balance would end at 90. With it, each one finished before the next began. The semaphore allowed two tasks inside at a time." }),
    ),
    part("event", "Event and Queue", 4,
      p("An asyncio.Event works like the threading one, with await event.wait(). asyncio.Queue passes items between tasks: await put, await get, task_done and join, as in the thread queue. A queue with maxsize makes put wait when it is full, so a fast producer is slowed to the speed of its consumers. That is back-pressure."),
      code(`import asyncio

async def main():
    queue = asyncio.Queue(maxsize=2)
    received = []

    async def producer():
        for n in range(5):
            await queue.put(n)
        await queue.put(None)

    async def consumer():
        while (item := await queue.get()) is not None:
            received.append(item)
            await asyncio.sleep(0)

    await asyncio.gather(producer(), consumer())
    print(received)

    ready = asyncio.Event()
    asyncio.get_running_loop().call_later(0.01, ready.set)
    await ready.wait()
    print("event set")

asyncio.run(main())`, `[0, 1, 2, 3, 4]
event set`, { filename: "queue_event.py", note: "The queue held at most two items, so the producer waited whenever it got ahead. The consumer stopped at the sentinel." }),
    ),
    part("workers", "A pool of workers, and a rate limit", 3,
      p("A common shape is a queue of jobs and a fixed number of worker tasks. join on the queue waits until every job has been marked done, and then the workers, which loop for ever, are cancelled. The number of workers is the limit on concurrency."),
      code(`import asyncio

async def main():
    jobs = asyncio.Queue()
    results = []

    async def worker():
        while True:
            n = await jobs.get()
            try:
                await asyncio.sleep(0.01)
                results.append(n * n)
            finally:
                jobs.task_done()

    workers = [asyncio.create_task(worker()) for _ in range(3)]
    for n in range(6):
        jobs.put_nowait(n)

    await jobs.join()
    for w in workers:
        w.cancel()
    await asyncio.gather(*workers, return_exceptions=True)
    print(sorted(results))

asyncio.run(main())`, "[0, 1, 4, 9, 16, 25]", { filename: "worker_pool.py", note: "Three workers shared six jobs. task_done in finally makes sure that join returns even when a job fails." }),
    ),
  ],
  mistakes: [
    t("Using threading.Lock in asyncio code", "It blocks the whole loop. Use asyncio.Lock with async with."),
    t("Locking when there is no await in the step", "Between awaits nothing else runs, so no lock is needed."),
    t("An unbounded queue", "A fast producer fills memory. Set maxsize."),
    t("Forgetting task_done", "join waits for ever."),
    t("Leaving worker tasks running", "Cancel them when the work is done."),
  ],
  exercises: [
    ex("predict-sem", "predict", "A semaphore of one", "What does this print?",
      `import asyncio

async def main():
    gate = asyncio.Semaphore(1)
    log = []

    async def use(name):
        async with gate:
            log.append(name + " in")
            await asyncio.sleep(0)
            log.append(name + " out")

    await asyncio.gather(use("a"), use("b"))
    print(log)

asyncio.run(main())`, "['a in', 'a out', 'b in', 'b out']", ["Only one may be inside."],
      `import asyncio

async def main():
    gate = asyncio.Semaphore(1)
    log = []

    async def use(name):
        async with gate:
            log.append(name + " in")
            await asyncio.sleep(0)
            log.append(name + " out")

    await asyncio.gather(use("a"), use("b"))
    print(log)

asyncio.run(main())`, "With a count of one, b waited at the gate until a came out.", { filename: "e1.py" }),
    ex("predict-queue", "predict", "A queue in order", "What does this print?",
      `import asyncio

async def main():
    q = asyncio.Queue()
    for x in "abc":
        q.put_nowait(x)
    print(q.qsize(), await q.get(), q.empty())

asyncio.run(main())`, "3 a False", ["First in, first out."],
      `import asyncio

async def main():
    q = asyncio.Queue()
    for x in "abc":
        q.put_nowait(x)
    print(q.qsize(), await q.get(), q.empty())

asyncio.run(main())`, "The size was 3 before the get, and the oldest came out first.", { filename: "e2.py" }),
    ex("fix-lock", "fix", "A lost update", "The five tasks all read the balance before any writes, so the final balance is wrong. Add an asyncio lock so that it prints 50.",
      `import asyncio

async def main():
    balance = 100

    async def withdraw(n):
        nonlocal balance
        current = balance
        await asyncio.sleep(0.01)
        balance = current - n

    await asyncio.gather(*(withdraw(10) for _ in range(5)))
    print(balance)

asyncio.run(main())`, "50", ["The read, the await and the write must happen together."],
      `import asyncio

async def main():
    balance = 100
    lock = asyncio.Lock()

    async def withdraw(n):
        nonlocal balance
        async with lock:
            current = balance
            await asyncio.sleep(0.01)
            balance = current - n

    await asyncio.gather(*(withdraw(10) for _ in range(5)))
    print(balance)

asyncio.run(main())`, "The await in the middle lets other tasks run, so the whole read-wait-write must be one critical section.", { filename: "e3.py", verify: false, reason: "The starting code prints 90, as the lesson explains." }),
    ex("complete-join", "complete", "Wait for all the jobs", "Replace the underscores with the Queue method that waits until every item has been marked done. It should print finished.",
      `import asyncio

async def main():
    q = asyncio.Queue()
    q.put_nowait(1)
    q.get_nowait()
    q.task_done()
    await q.___()
    print("finished")

asyncio.run(main())`, "finished", ["It is the same as for thread queues."],
      `import asyncio

async def main():
    q = asyncio.Queue()
    q.put_nowait(1)
    q.get_nowait()
    q.task_done()
    await q.join()
    print("finished")

asyncio.run(main())`, "join returns when the number of task_done calls matches the number of items put.", { filename: "e4.py" }),
    ex("build-limited", "build", "Limit the requests in flight", "Write run_limited(function, items, limit) as a coroutine that calls the coroutine function on every item, with at most limit calls at once, and returns the results in order. Use a Semaphore.",
      `import asyncio

async def run_limited(function, items, limit):
    ...

async def double(n):
    await asyncio.sleep(0.01)
    return n * 2

print(asyncio.run(run_limited(double, [1, 2, 3, 4], 2)))`, "[2, 4, 6, 8]", ["Wrap each call in async with semaphore."],
      `import asyncio

async def run_limited(function, items, limit):
    """Call function on every item, with at most limit calls at once."""
    gate = asyncio.Semaphore(limit)

    async def guarded(item):
        async with gate:
            return await function(item)

    return await asyncio.gather(*(guarded(item) for item in items))

async def double(n):
    await asyncio.sleep(0.01)
    return n * 2

print(asyncio.run(run_limited(double, [1, 2, 3, 4], 2)))`, "All the calls start together, and the semaphore lets only limit of them run at one time. The results keep the order.", { filename: "e5.py", starter: `import asyncio\n\n\nasync def run_limited(function, items, limit):\n    """Call function on every item, with at most limit calls at once."""\n    ...\n\n\nasync def double(n):\n    await asyncio.sleep(0.01)\n    return n * 2`, tests: `def test_results(self):\n    import asyncio\n    self.assertEqual(asyncio.run(ex.run_limited(ex.double, [1, 2, 3, 4], 2)), [2, 4, 6, 8])\n\ndef test_limit_respected(self):\n    import asyncio\n    state = {"now": 0, "top": 0}\n\n    async def probe(_):\n        state["now"] += 1\n        state["top"] = max(state["top"], state["now"])\n        await asyncio.sleep(0.01)\n        state["now"] -= 1\n\n    asyncio.run(ex.run_limited(probe, range(8), 3))\n    self.assertEqual(state["top"], 3)` }),
    ex("challenge-pipeline", "challenge", "Producer, workers and results", "Write process(items, workers) as a coroutine that puts the items in an asyncio.Queue, starts that many worker tasks that square each item after a short wait, waits with join, cancels the workers, and returns the sorted results. process([3, 1, 2], 2) is [1, 4, 9].",
      `import asyncio

async def process(items, workers):
    ...

print(asyncio.run(process([3, 1, 2], 2)))`, "[1, 4, 9]", ["Call task_done in finally.", "Cancel the workers after join, and gather them with return_exceptions."],
      `import asyncio

async def process(items, workers):
    """Square every item using a queue and worker tasks."""
    jobs = asyncio.Queue()
    results = []

    async def worker():
        while True:
            item = await jobs.get()
            try:
                await asyncio.sleep(0.005)
                results.append(item * item)
            finally:
                jobs.task_done()

    tasks = [asyncio.create_task(worker()) for _ in range(workers)]
    for item in items:
        jobs.put_nowait(item)
    await jobs.join()
    for task in tasks:
        task.cancel()
    await asyncio.gather(*tasks, return_exceptions=True)
    return sorted(results)

print(asyncio.run(process([3, 1, 2], 2)))`, "join says that all the items are done, and only then are the idle workers, waiting in get, cancelled.", { filename: "e6.py", starter: `import asyncio\n\n\nasync def process(items, workers):\n    """Square every item using a queue and worker tasks."""\n    ...`, tests: `def test_values(self):\n    import asyncio\n    self.assertEqual(asyncio.run(ex.process([3, 1, 2], 2)), [1, 4, 9])\n\ndef test_empty(self):\n    import asyncio\n    self.assertEqual(asyncio.run(ex.process([], 2)), [])\n\ndef test_more_workers_than_items(self):\n    import asyncio\n    self.assertEqual(asyncio.run(ex.process([5], 4)), [25])` }),
  ],
  takeaways: ["asyncio.Lock is needed only when the critical section contains an await.", "A Semaphore limits the number of tasks in flight.", "asyncio.Queue passes work, and a bounded queue gives back-pressure.", "A pool of workers with a queue, task_done and join is the standard shape.", "Cancel idle workers after join."],
  next: { id: "m27-async-iteration", connection: "Next you meet the asynchronous forms of the iterators, generators and context managers you already know." },
  references: [{ title: "Synchronization Primitives and Queues in asyncio", author: "Python Software Foundation", url: "https://docs.python.org/3/library/asyncio-sync.html", note: "Lock, Semaphore, Event and the asyncio Queue." }],
});
