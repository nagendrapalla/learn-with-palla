// Module 27, Lesson 141: Tasks, gather and TaskGroup.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m27-tasks", n: 141, module: 27,
  title: "Running many coroutines together: tasks, gather and TaskGroup",
  subtitle: "Tasks and concurrent execution, create_task, gather, as_completed, TaskGroup and exception groups",
  intro: "Awaiting coroutines one by one waits for each in turn. To make the waits overlap, you turn coroutines into tasks. A task is a coroutine that the loop has scheduled to run on its own. This lesson shows the three ways to run many at once: create_task, gather, and TaskGroup, the structured way that arrived in Python 3.11, and what happens to errors in each.",
  objectives: ["Create a task and explain how it differs from a coroutine", "Run many coroutines at once with gather, and collect results in order", "Take results as they finish with as_completed", "Use TaskGroup, and handle its exception groups", "Choose between gather and TaskGroup"],
  parts: [
    part("task", "create_task", 3,
      p("asyncio.create_task(coroutine) schedules the coroutine to run at the next chance, and returns a Task at once. The coroutine runs while you do other things, and you await the task when you need the result. Keep a reference to every task, because the loop holds only a weak reference, and a task that nobody refers to can be collected before it ends."),
      code(`import asyncio

async def double(n):
    await asyncio.sleep(0.01)
    return n * 2

async def main():
    task = asyncio.create_task(double(5))
    print(task.done())
    print(await task, task.done())

asyncio.run(main())`, `False
10 True`, { filename: "task_demo.py", note: "The task had not run yet when done() was asked. Awaiting it ran it to the end, and gave the result." }),
    ),
    part("gather", "gather and as_completed", 4,
      p("asyncio.gather(*coroutines) runs them all as tasks, and returns the results in the order you gave them. If one raises, gather raises that error at once, and the others keep running unless you cancel them. With return_exceptions=True, errors become values in the result list. as_completed gives the awaitables back in the order that they finish."),
      code(`import asyncio

async def double(n):
    await asyncio.sleep(0.01 * (4 - n))
    return n * 2

async def fail():
    await asyncio.sleep(0.01)
    raise ValueError("bad")

async def main():
    print(await asyncio.gather(double(1), double(2), double(3)))

    results = await asyncio.gather(double(1), fail(), return_exceptions=True)
    print(results[0], type(results[1]).__name__)

    finished = []
    for next_done in asyncio.as_completed([double(1), double(3)]):
        finished.append(await next_done)
    print(finished)

asyncio.run(main())`, `[2, 4, 6]
2 ValueError
[6, 2]`, { filename: "gather_demo.py", note: "gather kept the order of the arguments, though double(1) took the longest. as_completed gave the quickest first." }),
    ),
    part("group", "TaskGroup: tasks with a scope", 4,
      p("A TaskGroup, from Python 3.11, runs tasks inside an async with block, and the block does not end until all its tasks have. If one task fails, the others are cancelled, and the errors are raised together as an ExceptionGroup, which you catch with except*. This is structured concurrency: no task outlives the block that started it, and no error is lost."),
      code(`import asyncio

async def double(n):
    await asyncio.sleep(0.01)
    return n * 2

async def fail():
    await asyncio.sleep(0.01)
    raise ValueError("bad")

async def wait_for_ever():
    try:
        await asyncio.sleep(10)
    finally:
        print("cancelled and cleaned up")

async def main():
    async with asyncio.TaskGroup() as group:
        a = group.create_task(double(1))
        b = group.create_task(double(2))
    print(a.result(), b.result())

    try:
        async with asyncio.TaskGroup() as group:
            group.create_task(fail())
            group.create_task(wait_for_ever())
    except* ValueError as errors:
        print(len(errors.exceptions), "error")

asyncio.run(main())`, `2 4
cancelled and cleaned up
1 error`, { filename: "taskgroup_demo.py", since: "3.11", note: "When fail raised, the group cancelled wait_for_ever, which ran its finally block, and the error came out of the async with block as an ExceptionGroup." }),
      table(["Errors"], ["gather", "The first error is raised, the others keep running, and later errors are lost, unless return_exceptions is set"], ["TaskGroup", "All the others are cancelled, and all errors come out together"]),
    ),
  ],
  mistakes: [
    t("Awaiting each task straight away", "await asyncio.create_task(x) in a loop is sequential. Create them all, and then wait."),
    t("Dropping the reference to a task", "It may be collected before it ends. Keep the tasks in a list or a group."),
    t("Ignoring errors from gather(return_exceptions=True)", "They are in the list as values, and nothing raises. Check them."),
    t("Catching an ExceptionGroup with except", "Use except*, which matches the errors inside the group."),
    t("Using gather and then forgetting the other tasks on failure", "They keep running. TaskGroup cancels them."),
  ],
  exercises: [
    ex("predict-gather", "predict", "gather order", "What does this print?",
      `import asyncio

async def f(n, d):
    await asyncio.sleep(d)
    return n

async def main():
    print(await asyncio.gather(f(1, 0.03), f(2, 0.01)))

asyncio.run(main())`, "[1, 2]", ["Results follow the order of the arguments."],
      `import asyncio

async def f(n, d):
    await asyncio.sleep(d)
    return n

async def main():
    print(await asyncio.gather(f(1, 0.03), f(2, 0.01)))

asyncio.run(main())`, "gather returns the results in the order given, not the order they finished.", { filename: "e1.py" }),
    ex("predict-exceptions", "predict", "Errors as values", "What does this print?",
      `import asyncio

async def bad():
    raise KeyError("k")

async def main():
    r = await asyncio.gather(bad(), asyncio.sleep(0, "ok"), return_exceptions=True)
    print([type(x).__name__ for x in r])

asyncio.run(main())`, "['KeyError', 'str']", ["An error is placed in the list."],
      `import asyncio

async def bad():
    raise KeyError("k")

async def main():
    r = await asyncio.gather(bad(), asyncio.sleep(0, "ok"), return_exceptions=True)
    print([type(x).__name__ for x in r])

asyncio.run(main())`, "With return_exceptions=True, the error is a value in the list, beside the result that worked.", { filename: "e2.py" }),
    ex("fix-sequential", "fix", "Tasks that run one at a time", "This awaits each task as soon as it is made, so the three waits add up. Fix it so that they overlap, and it prints True.",
      `import asyncio
import time

async def main():
    start = time.perf_counter()
    for _ in range(3):
        await asyncio.create_task(asyncio.sleep(0.05))
    print(time.perf_counter() - start < 0.1)

asyncio.run(main())`, "True", ["Create all the tasks first.", "Then await them, with gather."],
      `import asyncio
import time

async def main():
    start = time.perf_counter()
    tasks = [asyncio.create_task(asyncio.sleep(0.05)) for _ in range(3)]
    await asyncio.gather(*tasks)
    print(time.perf_counter() - start < 0.1)

asyncio.run(main())`, "All three tasks were scheduled before the first wait, so they ran together.", { filename: "e3.py", verify: false, reason: "The timing differs between the two versions only as a relation." }),
    ex("complete-group", "complete", "A scope for tasks", "Replace the underscores with the class that gives a scope in which tasks run, from Python 3.11. It should print 4.",
      `import asyncio

async def main():
    async with asyncio.___() as group:
        task = group.create_task(asyncio.sleep(0, 4))
    print(task.result())

asyncio.run(main())`, "4", ["It is a group of tasks."],
      `import asyncio

async def main():
    async with asyncio.TaskGroup() as group:
        task = group.create_task(asyncio.sleep(0, 4))
    print(task.result())

asyncio.run(main())`, "The block waits for every task in the group before it ends.", { filename: "e4.py", since: "3.11" }),
    ex("build-map", "build", "An async map", "Write async_map(function, items) as a coroutine that calls the coroutine function on every item at once, and returns the list of results in the order of the items. async_map(double, [1, 2, 3]) is [2, 4, 6].",
      `import asyncio

async def double(n):
    await asyncio.sleep(0.01)
    return n * 2

async def async_map(function, items):
    ...

print(asyncio.run(async_map(double, [1, 2, 3])))`, "[2, 4, 6]", ["gather with a star and a list comprehension."],
      `import asyncio

async def double(n):
    await asyncio.sleep(0.01)
    return n * 2

async def async_map(function, items):
    """Call a coroutine function on every item together, and keep the order."""
    return await asyncio.gather(*(function(item) for item in items))

print(asyncio.run(async_map(double, [1, 2, 3])))`, "gather runs all the calls at once, and keeps the order of the arguments.", { filename: "e5.py", starter: `import asyncio\n\n\nasync def double(n):\n    await asyncio.sleep(0.01)\n    return n * 2\n\n\nasync def async_map(function, items):\n    """Call a coroutine function on every item together, and keep the order."""\n    ...`, tests: `def test_order(self):\n    import asyncio\n    self.assertEqual(asyncio.run(ex.async_map(ex.double, [1, 2, 3])), [2, 4, 6])\n\ndef test_empty(self):\n    import asyncio\n    self.assertEqual(asyncio.run(ex.async_map(ex.double, [])), [])\n\ndef test_together(self):\n    import asyncio, time\n    start = time.perf_counter()\n    asyncio.run(ex.async_map(ex.double, range(10)))\n    self.assertLess(time.perf_counter() - start, 0.08)` }),
    ex("challenge-collect", "challenge", "Keep what worked", "Write collect(coroutines) as a coroutine that runs every coroutine at once and returns a pair: the list of results of those that worked, in order, and the number that failed. Use gather with return_exceptions=True.",
      `import asyncio

async def ok(n):
    await asyncio.sleep(0.01)
    return n

async def bad():
    raise ValueError("no")

async def collect(coroutines):
    ...

print(asyncio.run(collect([ok(1), bad(), ok(3)])))`, "([1, 3], 1)", ["Separate the results by isinstance(x, Exception)."],
      `import asyncio

async def ok(n):
    await asyncio.sleep(0.01)
    return n

async def bad():
    raise ValueError("no")

async def collect(coroutines):
    """Run all together. Return (results that worked, number that failed)."""
    outcomes = await asyncio.gather(*coroutines, return_exceptions=True)
    good = [x for x in outcomes if not isinstance(x, BaseException)]
    return good, len(outcomes) - len(good)

print(asyncio.run(collect([ok(1), bad(), ok(3)])))`, "return_exceptions turns errors into values, so one failure does not stop the collection.", { filename: "e6.py", starter: `import asyncio\n\n\nasync def ok(n):\n    await asyncio.sleep(0.01)\n    return n\n\n\nasync def bad():\n    raise ValueError("no")\n\n\nasync def collect(coroutines):\n    """Run all together. Return (results that worked, number that failed)."""\n    ...`, tests: `def test_mixed(self):\n    import asyncio\n    self.assertEqual(asyncio.run(ex.collect([ex.ok(1), ex.bad(), ex.ok(3)])), ([1, 3], 1))\n\ndef test_all_ok(self):\n    import asyncio\n    self.assertEqual(asyncio.run(ex.collect([ex.ok(1)])), ([1], 0))\n\ndef test_empty(self):\n    import asyncio\n    self.assertEqual(asyncio.run(ex.collect([])), ([], 0))` }),
  ],
  takeaways: ["create_task schedules a coroutine and returns a Task, and you must keep a reference to it.", "gather runs many at once, returns results in order, and can return errors as values.", "as_completed gives results as they finish.", "TaskGroup is structured: it waits for all, cancels the rest on failure, and raises an ExceptionGroup.", "Create all the tasks first, and then wait, or the waits add up."],
  next: { id: "m27-cancel-timeouts", connection: "Tasks that wait for ever are a risk. Next you meet cancellation and timeouts." },
  references: [{ title: "Coroutines and Tasks: TaskGroup", author: "Python Software Foundation", url: "https://docs.python.org/3/library/asyncio-task.html#task-groups", note: "create_task, gather and TaskGroup." }],
});
