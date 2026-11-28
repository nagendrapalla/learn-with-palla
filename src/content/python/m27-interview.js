import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m27-interview", module: 27,
  title: "Module 27 interview questions: Asynchronous Programming",
  about: "asyncio and asynchronous programming",
  basic: [
    a("What is a coroutine?", "basic", ["A function defined with async def. Calling it returns a coroutine object, a paused computation, and nothing runs until it is awaited or scheduled as a task."]),
    a("What does await do?", "basic", ["It runs another coroutine or awaitable to completion, gives its result, and, where it has to wait, hands control back to the event loop so that others can run."]),
    a("What is the event loop?", "basic", ["The scheduler that runs coroutines in one thread. It runs one until it awaits something that is not ready, then runs another, and returns when what was awaited is ready."]),
    a("What does asyncio.run do?", "basic", ["It creates an event loop, runs a coroutine to the end, and closes the loop. It is called once, at the top of the program."]),
    a("Is asyncio parallel?", "basic", ["No. It is concurrent in one thread, and only the waiting overlaps. Calculation in a coroutine blocks everything else."]),
  ],
  intermediate: [
    a("What is the difference between gather and TaskGroup?", "intermediate", ["Both run coroutines together. gather raises the first error and leaves the others running, unless return_exceptions is set. TaskGroup, from 3.11, cancels the others when one fails, and raises all the errors as an ExceptionGroup, so no task outlives the block."]),
    a("How do you cancel a task, and what must the task do?", "intermediate", ["task.cancel() raises CancelledError at the task’s current await. The task may clean up in finally, and must re-raise the error, or it is not really cancelled."], code("import asyncio\n\nasync def main():\n    t = asyncio.create_task(asyncio.sleep(10))\n    await asyncio.sleep(0)\n    t.cancel()\n    await asyncio.gather(t, return_exceptions=True)\n    print(t.cancelled())\n\nasyncio.run(main())", "True")),
    a("How do you put a time limit on a coroutine?", "intermediate", ["async with asyncio.timeout(seconds), from 3.11, or asyncio.wait_for(awaitable, seconds). Both cancel the work and raise TimeoutError."]),
    a("Why is time.sleep wrong in a coroutine?", "intermediate", ["It blocks the only thread, so the loop cannot run any other coroutine. Use await asyncio.sleep, or run the blocking call in a thread."]),
    a("How do you limit the number of concurrent requests?", "intermediate", ["Wrap each request in async with a Semaphore, or use a queue with a fixed number of worker tasks."]),
  ],
  advanced: [
    a("How do you use blocking libraries from asyncio?", "advanced", ["Run them in a thread with asyncio.to_thread, or loop.run_in_executor. For calculation, use a process pool as the executor, since the GIL stops threads from helping."]),
    a("What is back-pressure, and how does asyncio.Queue give it?", "advanced", ["Slowing a fast producer when consumers are slow. A queue with maxsize makes await put wait when it is full, so memory use stays bounded."]),
    a("When does asyncio need a lock?", "advanced", ["Only when a step that must not be shared contains an await, because that is where another task can run. Between awaits nothing can interrupt the code."]),
    a("What happens to an exception in a task that nobody awaits?", "advanced", ["It is not raised where you can handle it. It is reported when the task is collected, which can be late. Await tasks, or use TaskGroup or gather."]),
    a("How do you find an accidental blocking call?", "advanced", ["Run in debug mode, with asyncio.run(main(), debug=True) or PYTHONASYNCIODEBUG=1, which logs callbacks that ran for too long, and unawaited coroutines."]),
  ],
  takeaways: ["Explain coroutines, await and the event loop.", "Choose gather or TaskGroup, and handle errors.", "Cancel work and set timeouts correctly.", "Use semaphores and bounded queues for limits and back-pressure.", "Run blocking code without freezing the loop."],
  references: [{ title: "asyncio", author: "Python Software Foundation", url: "https://docs.python.org/3/library/asyncio.html", note: "The module, with its task, queue and synchronization pages." }, { title: "PEP 492", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0492/", note: "async and await." }],
});
