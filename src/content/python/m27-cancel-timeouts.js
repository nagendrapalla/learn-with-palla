// Module 27, Lesson 142: Cancellation and timeouts.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m27-cancel-timeouts", n: 142, module: 27,
  title: "Cancellation and timeouts",
  subtitle: "Cancelling tasks, CancelledError, clean-up, asyncio.timeout, wait_for and shielding",
  intro: "Real programs must be able to stop waiting: a user closes a connection, a server is slow, a deadline passes. In asyncio, stopping a task is cooperative. The loop raises an error at the task’s current await, and the task has a chance to clean up. This lesson covers cancellation, the rule that you must not swallow it, and the two ways to put a time limit on work.",
  objectives: ["Cancel a task, and say what the task sees", "Write clean-up code that runs when a task is cancelled", "Explain why CancelledError must be re-raised", "Limit the time of work with asyncio.timeout and wait_for", "Protect a critical step with shield"],
  parts: [
    part("cancel", "task.cancel()", 4,
      p("task.cancel() asks the task to stop. At the next chance, the task’s current await raises CancelledError. The task can use try and finally to release what it holds. After clean-up the error must travel on, which marks the task as cancelled. A task that catches CancelledError and carries on has not been cancelled, and may keep a program alive."),
      code(`import asyncio

async def worker():
    try:
        await asyncio.sleep(10)
    except asyncio.CancelledError:
        print("cleaning up")
        raise

async def main():
    task = asyncio.create_task(worker())
    await asyncio.sleep(0.01)
    task.cancel()
    try:
        await task
    except asyncio.CancelledError:
        print("task cancelled:", task.cancelled())

asyncio.run(main())`, `cleaning up
task cancelled: True`, { filename: "cancel_demo.py", note: "The worker did its clean-up and re-raised. The caller awaited the task and saw CancelledError, and task.cancelled() says that it ended that way." }),
      warn("Do not swallow CancelledError", "A bare except, or except BaseException, that does not re-raise hides the cancellation. Catch the error to clean up, then raise it again."),
    ),
    part("timeout", "Time limits: timeout and wait_for", 4,
      p("async with asyncio.timeout(seconds) cancels whatever is inside the block when the time is up, and turns the cancellation into a TimeoutError outside it. It arrived in Python 3.11, and it can wrap several steps at once. asyncio.wait_for(awaitable, seconds) does the same for a single awaitable. Both cancel the work, and not just stop waiting for it."),
      code(`import asyncio

async def slow():
    await asyncio.sleep(1)

async def main():
    try:
        async with asyncio.timeout(0.02):
            await slow()
    except TimeoutError:
        print("block timed out")

    try:
        await asyncio.wait_for(slow(), 0.02)
    except TimeoutError:
        print("wait_for timed out")

asyncio.run(main())`, `block timed out
wait_for timed out`, { filename: "timeout_demo.py", since: "3.11", note: "In versions before 3.11, wait_for raised asyncio.TimeoutError. From 3.11 it is the built-in TimeoutError." }),
    ),
    part("shield", "Shield, and cleaning up with finally", 3,
      p("Sometimes a step must not be cut short, such as saving a record. asyncio.shield(awaitable) lets the caller be cancelled while the inner work carries on. The caller gets CancelledError, and the shielded task finishes anyway. For clean-up that itself waits, use finally with await, and keep it short."),
      code(`import asyncio

done = []

async def save():
    await asyncio.sleep(0.03)
    done.append("saved")

async def main():
    inner = asyncio.create_task(save())
    try:
        async with asyncio.timeout(0.01):
            await asyncio.shield(inner)
    except TimeoutError:
        print("caller gave up, saved so far:", done)
    await inner
    print(done)

asyncio.run(main())`, `caller gave up, saved so far: []
['saved']`, { filename: "shield_demo.py", note: "The timeout cancelled the wait, and not the save, which finished later." }),
    ),
  ],
  mistakes: [
    t("Swallowing CancelledError", "Re-raise it after clean-up, or the task cannot be stopped."),
    t("Expecting cancel() to stop a task at once", "It raises the error at the next await. A task in a calculation, with no await, is not interrupted."),
    t("Using wait_for and forgetting the old exception name", "Before 3.11 it was asyncio.TimeoutError. Catch TimeoutError in new code."),
    t("Shielding everything", "It makes cancellation unreliable. Shield only the steps that must finish."),
    t("Long awaits in finally", "A second cancellation can interrupt them. Keep clean-up quick."),
  ],
  exercises: [
    ex("predict-cancelled", "predict", "A cancelled task", "What does this print?",
      `import asyncio

async def main():
    task = asyncio.create_task(asyncio.sleep(10))
    await asyncio.sleep(0)
    task.cancel()
    try:
        await task
    except asyncio.CancelledError:
        pass
    print(task.cancelled(), task.done())

asyncio.run(main())`, "True True", ["A cancelled task is also done."],
      `import asyncio

async def main():
    task = asyncio.create_task(asyncio.sleep(10))
    await asyncio.sleep(0)
    task.cancel()
    try:
        await task
    except asyncio.CancelledError:
        pass
    print(task.cancelled(), task.done())

asyncio.run(main())`, "After cancellation the task has ended, and cancelled() is True.", { filename: "e1.py" }),
    ex("predict-timeout", "predict", "A timeout", "What does this print?",
      `import asyncio

async def main():
    try:
        async with asyncio.timeout(0.01):
            await asyncio.sleep(1)
        print("finished")
    except TimeoutError:
        print("too slow")

asyncio.run(main())`, "too slow", ["The block is cancelled at the limit."],
      `import asyncio

async def main():
    try:
        async with asyncio.timeout(0.01):
            await asyncio.sleep(1)
        print("finished")
    except TimeoutError:
        print("too slow")

asyncio.run(main())`, "The sleep was cancelled at the limit, and the cancellation became a TimeoutError outside the block.", { filename: "e2.py", since: "3.11" }),
    ex("fix-swallow", "fix", "A task that cannot be stopped", "This worker catches CancelledError and carries on, so the task is not cancelled. Make it clean up and re-raise, so that it prints True.",
      `import asyncio

async def worker():
    while True:
        try:
            await asyncio.sleep(10)
        except asyncio.CancelledError:
            print("ignored")

async def main():
    task = asyncio.create_task(worker())
    await asyncio.sleep(0)
    task.cancel()
    try:
        await task
    except asyncio.CancelledError:
        pass
    print(task.cancelled())

asyncio.run(main())`, "True", ["Raise the error again."],
      `import asyncio

async def worker():
    while True:
        try:
            await asyncio.sleep(10)
        except asyncio.CancelledError:
            raise

async def main():
    task = asyncio.create_task(worker())
    await asyncio.sleep(0)
    task.cancel()
    try:
        await task
    except asyncio.CancelledError:
        pass
    print(task.cancelled())

asyncio.run(main())`, "After clean-up the error must be raised again, which ends the task as cancelled.", { filename: "e3.py", verify: false, reason: "The starting code never ends." }),
    ex("complete-wait-for", "complete", "A limit for one awaitable", "Replace the underscores with the function that waits for an awaitable, with a limit. It should print timeout.",
      `import asyncio

async def main():
    try:
        await asyncio.___(asyncio.sleep(1), 0.01)
    except TimeoutError:
        print("timeout")

asyncio.run(main())`, "timeout", ["wait and for."],
      `import asyncio

async def main():
    try:
        await asyncio.wait_for(asyncio.sleep(1), 0.01)
    except TimeoutError:
        print("timeout")

asyncio.run(main())`, "wait_for cancels the awaitable when the limit passes, and raises TimeoutError.", { filename: "e4.py", since: "3.11" }),
    ex("build-with-default", "build", "A result, or a default", "Write fetch_or_default(coroutine, limit, default) as a coroutine that awaits the coroutine for at most limit seconds, and returns its result, or the default if it was too slow.",
      `import asyncio

async def fetch_or_default(coroutine, limit, default):
    ...

async def slow():
    await asyncio.sleep(1)
    return "late"

async def quick():
    return "now"

async def main():
    print(await fetch_or_default(quick(), 0.1, "none"), await fetch_or_default(slow(), 0.01, "none"))

asyncio.run(main())`, "now none", ["Use asyncio.timeout or wait_for, and catch TimeoutError."],
      `import asyncio

async def fetch_or_default(coroutine, limit, default):
    """Await the coroutine for at most limit seconds, or return default."""
    try:
        return await asyncio.wait_for(coroutine, limit)
    except TimeoutError:
        return default

async def slow():
    await asyncio.sleep(1)
    return "late"

async def quick():
    return "now"

async def main():
    print(await fetch_or_default(quick(), 0.1, "none"), await fetch_or_default(slow(), 0.01, "none"))

asyncio.run(main())`, "The slow call was cancelled at the limit, and the default took its place.", { filename: "e5.py", starter: `import asyncio\n\n\nasync def fetch_or_default(coroutine, limit, default):\n    """Await the coroutine for at most limit seconds, or return default."""\n    ...\n\n\nasync def slow():\n    await asyncio.sleep(1)\n    return "late"\n\n\nasync def quick():\n    return "now"`, tests: `def test_fast(self):\n    import asyncio\n    self.assertEqual(asyncio.run(ex.fetch_or_default(ex.quick(), 0.5, "none")), "now")\n\ndef test_slow(self):\n    import asyncio\n    self.assertEqual(asyncio.run(ex.fetch_or_default(ex.slow(), 0.01, "none")), "none")\n\ndef test_returns_promptly(self):\n    import asyncio, time\n    start = time.perf_counter()\n    asyncio.run(ex.fetch_or_default(ex.slow(), 0.02, 0))\n    self.assertLess(time.perf_counter() - start, 0.5)` }),
    ex("challenge-cleanup", "challenge", "Clean up on cancel", "Write run_and_cancel() as a coroutine that starts a task running worker(log), which appends \"start\" to the log, waits for a long time, and appends \"cleanup\" in a finally block. run_and_cancel waits briefly, cancels the task, waits for it to end, and returns the log, which is [\"start\", \"cleanup\"].",
      `import asyncio

async def worker(log):
    ...

async def run_and_cancel():
    ...

print(asyncio.run(run_and_cancel()))`, "['start', 'cleanup']", ["finally runs when the task is cancelled.", "Await the task, catching CancelledError."],
      `import asyncio

async def worker(log):
    log.append("start")
    try:
        await asyncio.sleep(10)
    finally:
        log.append("cleanup")

async def run_and_cancel():
    """Start a worker, cancel it, and return its log."""
    log = []
    task = asyncio.create_task(worker(log))
    await asyncio.sleep(0.01)
    task.cancel()
    try:
        await task
    except asyncio.CancelledError:
        pass
    return log

print(asyncio.run(run_and_cancel()))`, "finally runs whether the task ends normally or by cancellation, so the clean-up is certain.", { filename: "e6.py", starter: `import asyncio\n\n\nasync def worker(log):\n    """Record start, wait for a long time, and always record cleanup."""\n    ...\n\n\nasync def run_and_cancel():\n    """Start a worker, cancel it, and return its log."""\n    ...`, tests: `def test_log(self):\n    import asyncio\n    self.assertEqual(asyncio.run(ex.run_and_cancel()), ["start", "cleanup"])\n\ndef test_finishes_quickly(self):\n    import asyncio, time\n    start = time.perf_counter()\n    asyncio.run(ex.run_and_cancel())\n    self.assertLess(time.perf_counter() - start, 1)` }),
  ],
  takeaways: ["cancel() raises CancelledError at the task’s current await, and the task cleans up with finally.", "Re-raise CancelledError after clean-up, or the task is not cancelled.", "asyncio.timeout and wait_for cancel work that is too slow, and raise TimeoutError.", "shield protects an inner step from the caller’s cancellation.", "A task that is busy calculating, with no await, cannot be interrupted."],
  next: { id: "m27-sync-queues", connection: "Next you meet the async versions of locks, semaphores and queues, and how they give back-pressure." },
  references: [{ title: "Coroutines and Tasks: cancellation and timeouts", author: "Python Software Foundation", url: "https://docs.python.org/3/library/asyncio-task.html#timeouts", note: "timeout, wait_for, shield and Task.cancel." }],
});
