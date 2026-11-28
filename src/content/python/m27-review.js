import { review, q, qs } from "./_kit.js";

export default review({
  id: "m27-review", module: 27,
  title: "Module 27 review: check yourself and build an async fetcher",
  intro: "You have finished the six lessons of Module 27. This page pulls them together: a recap, an async fetcher with a limit, a timeout and error handling, a real-world case about structured concurrency, and a quiz.",
  objectives: ["Recall the main ideas of Module 27 without looking back", "Build a program that fetches many things at once, with a limit and a timeout", "See how Python 3.11 added structured concurrency, and why", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m27-coroutines", "m27-tasks", "m27-cancel-timeouts", "m27-sync-queues", "m27-async-iteration", "m27-integration"],
  notes: ["Coroutines pause at await, and the loop runs others. Blocking calls freeze everything.", "create_task, gather and TaskGroup run many together, and TaskGroup cancels the rest on failure.", "Cancel by raising CancelledError, re-raise it, and use timeout or wait_for for limits.", "Locks only around awaits, semaphores for limits, queues with maxsize for back-pressure.", "async for, async generators and async with mirror the synchronous forms.", "to_thread and process pools keep the loop free."],
  project: {
    short: "an async fetcher", block: {
      title: "Async fetcher",
      goal: "Fetch five simulated pages at once, with at most two in flight, a timeout for each page, and error handling, and print what happened to each.",
      requirements: ["Starts with a docstring, and each function has one", "fetch(name) waits for a time given in a dictionary, and raises ConnectionError for one page", "fetch_one takes a Semaphore and a timeout, and returns (name, status, value) with status ok, timeout or error", "fetch_all uses a TaskGroup, and returns the results in the order of the names", "No exception escapes fetch_one, so that one bad page never cancels the group", "main prints one line for each page, and then the list of pages that worked"],
      steps: ["Write fetch, with a short wait and one failure.", "Write fetch_one with the semaphore, asyncio.timeout and two except clauses.", "Write fetch_all with a TaskGroup.", "Run it, and compare with the sample.", "Add a page that is too slow, and see the timeout."],
      starter: { filename: "async_fetcher.py", code: `"""..."""\nimport asyncio\n\nPAGES = {"home": 0.02, "slow": 5.0}\n\n\nasync def fetch(name):\n    ...\n` },
      stretch: ["Retry a failed page once.", "Print each page as soon as it finishes, with a queue.", "Replace the simulated fetch with a real one in a thread, using to_thread."],
      solution: { filename: "async_fetcher.py", output: `home    ok       <home>
about   ok       <about>
news    ok       <news>
slow    timeout  None
broken  error    broken: connection reset
ok: ['home', 'about', 'news']`, code: `"""Fetch many simulated pages at once, with a limit, a timeout and error handling."""
import asyncio

PAGES = {"home": 0.02, "about": 0.03, "news": 0.05, "slow": 5.0, "broken": 0.01}


async def fetch(name):
    """Pretend to download a page. 'broken' fails, and 'slow' takes too long."""
    await asyncio.sleep(PAGES[name])
    if name == "broken":
        raise ConnectionError(f"{name}: connection reset")
    return f"<{name}>"


async def fetch_one(name, gate, timeout):
    """Fetch one page under the gate and the timeout. Return (name, status, value)."""
    async with gate:
        try:
            async with asyncio.timeout(timeout):
                return name, "ok", await fetch(name)
        except TimeoutError:
            return name, "timeout", None
        except ConnectionError as error:
            return name, "error", str(error)


async def fetch_all(names, limit=2, timeout=0.2):
    """Fetch all the pages together, with at most limit in flight."""
    gate = asyncio.Semaphore(limit)
    async with asyncio.TaskGroup() as group:
        tasks = [group.create_task(fetch_one(n, gate, timeout)) for n in names]
    return [task.result() for task in tasks]


async def main():
    results = await fetch_all(list(PAGES))
    for name, status, value in results:
        print(f"{name:7} {status:8} {value}")
    ok = [name for name, status, _ in results if status == "ok"]
    print("ok:", ok)


if __name__ == "__main__":
    asyncio.run(main())` },
      solutionNote: "fetch_one catches the two expected failures, so the TaskGroup is never cancelled by a bad page, and the semaphore keeps only two fetches in flight. The slow page is cancelled at the timeout, and does not hold up the others. There are many correct answers.",
    },
  },
  real: {
    lead: "For years, asyncio programs had to manage tasks by hand, and a task that failed could be forgotten. Python 3.11 added tools that put a scope around concurrent work. This module helps in four everyday ways.",
    helps: [
      { title: "Many connections, one thread", text: "Servers and clients that wait on thousands of sockets are cheap with asyncio." },
      { title: "Limits and deadlines", text: "Semaphores, queues and timeouts keep a program from overloading others, or waiting for ever." },
      { title: "Reliable clean-up", text: "Cancellation, finally and TaskGroup make sure that work is stopped and resources are released." },
      { title: "A shared vocabulary", text: "async and await appear in web frameworks, database drivers and cloud SDKs." },
    ],
    title: "Structured concurrency arrives in 3.11",
    text: ["Python 3.11 brought several related changes. PEP 654 added ExceptionGroup and the except* syntax, so that several errors can travel together. In asyncio, the release added TaskGroup, which runs tasks inside an async with block and waits for all of them, and asyncio.timeout, a context manager that puts a deadline on a block of code.", "The ideas fit together. If a task in a group fails, the others are cancelled, and every error comes out of the block as one ExceptionGroup, so no task is left running and no error is lost. Before this, gather left other tasks running after a failure, and timeouts wrapped one awaitable at a time with wait_for.", "The lesson for programmers is a design principle: concurrent work should have a clear beginning and end in the code, in the way that a with block has, so that a reader can see where it stops."],
    takeaway: "Prefer TaskGroup and timeout in new code: the lifetime of concurrent work is then visible in the structure of the program.",
    tryIt: ["Rewrite a gather call as a TaskGroup, and see how errors differ.", "Make one task fail in a group, and print the ExceptionGroup.", "Add a timeout around a whole block, instead of each await."],
  },
  takeaways: ["Coroutines let one thread wait for many things.", "Tasks and TaskGroup run them together, and cancellation and timeouts stop them cleanly.", "Locks, semaphores and queues coordinate, and bounded queues give back-pressure.", "Async iteration and context managers mirror the synchronous forms.", "Keep blocking code out of the loop, and prefer structured concurrency."],
  next: { id: "m27-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas." },
  references: [
    { title: "What’s New In Python 3.11", author: "Python Software Foundation", url: "https://docs.python.org/3/whatsnew/3.11.html", note: "ExceptionGroup, except*, TaskGroup and asyncio.timeout." },
    { title: "PEP 654: exception groups and except*", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0654/", note: "Why several errors need to travel together." },
  ],
  quiz: [
    q("concept", "What does calling an async def function return?", ["Its result", "A coroutine object", "A thread", "None"], 1, "Nothing runs until it is awaited."),
    q("concept", "Where can the event loop switch tasks?", ["Anywhere", "At an await", "Only at the end", "Every line"], 1, "That is why code between awaits is safe."),
    q("concept", "Why is time.sleep bad in a coroutine?", ["It is slow", "It blocks the whole loop", "It is removed", "It raises"], 1, "Use asyncio.sleep."),
    q("concept", "What does gather return?", ["The first result", "Results in the order of the arguments", "A set", "Nothing"], 1, "Even if they finish in another order."),
    q("concept", "What does TaskGroup do when a task fails?", ["Ignores it", "Cancels the others and raises an ExceptionGroup", "Restarts it", "Stops the program"], 1, "From 3.11."),
    q("concept", "What must a task do after catching CancelledError for clean-up?", ["Nothing", "Re-raise it", "Return 0", "Sleep"], 1, "Otherwise it is not cancelled."),
    q("concept", "What does asyncio.timeout do when the time is up?", ["Prints a warning", "Cancels the block and raises TimeoutError outside it", "Continues", "Exits"], 1, "Python 3.11 and later."),
    qs("A program fetches 500 pages and the server complains of too many requests.", "What limits the requests in flight?", ["More tasks", "A Semaphore", "A sleep", "A bigger queue"], 1, "async with semaphore."),
    qs("A producer is much faster than its consumers and memory grows.", "What fixes it?", ["A bigger machine", "A Queue with maxsize", "More producers", "A lock"], 1, "put waits when it is full."),
    qs("A coroutine calls a blocking library.", "What is the simplest fix?", ["Ignore it", "asyncio.to_thread", "Remove await", "Use a bigger loop"], 1, "The loop stays free."),
    qs("A coroutine does a long calculation.", "Which tool helps?", ["to_thread, since threads run in parallel", "A process pool through run_in_executor", "gather", "A Lock"], 1, "The GIL stops threads from helping."),
    q("advanced", "When does asyncio need a Lock?", ["Always", "When a critical section contains an await", "Never", "For every variable"], 1, "Between awaits nothing interrupts."),
    q("advanced", "What does shield do?", ["Hides errors", "Lets the caller be cancelled while the inner work continues", "Locks a task", "Retries"], 1, "Use it sparingly."),
    q("advanced", "What does PEP 654 add?", ["async and await", "ExceptionGroup and except*", "TaskGroup only", "The GIL"], 1, "Several errors travelling together."),
    q("advanced", "How do you find an accidental blocking call?", ["Guess", "Debug mode logs slow callbacks", "Use more threads", "Remove tasks"], 1, "PYTHONASYNCIODEBUG=1."),
  ],
});
