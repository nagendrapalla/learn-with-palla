import { review, q, qs } from "./_kit.js";

export default review({
  id: "m25-review", module: 25,
  title: "Module 25 review: check yourself and build a task runner",
  intro: "You have finished the six lessons of Module 25. This page pulls them together: a recap, a task runner built on a thread pool with a lock-protected counter, a real-world case about why the GIL was made optional, and a quiz.",
  objectives: ["Recall the main ideas of Module 25 without looking back", "Build a program that runs slow tasks in a pool, and collects results and errors safely", "See why people who use Python for heavy computing wanted the GIL to be optional", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m25-threads-basics", "m25-race-locks", "m25-sync-primitives", "m25-queue-communication", "m25-executors-futures", "m25-gil-free-threading"],
  notes: ["Threads share memory. Start, join, and give each thread its own slot for a result. They help programs that wait.", "A compound update on shared data is a race. Protect it with one lock, take locks in one order, and use timeouts.", "RLock for re-entry, Semaphore for a limit, Event for a signal, Condition for a test, Barrier for a group.", "Queues pass work without sharing, with sentinels, task_done and join, and a bounded queue gives back-pressure.", "Executors give futures, map keeps order, as_completed gives completion order, and errors come out of result().", "The GIL lets one thread run bytecode at a time, and free-threaded Python is optional and officially supported in 3.14."],
  project: {
    short: "a task runner", block: {
      title: "Task runner",
      goal: "Write a function that runs slow tasks in a thread pool, collects the results and the errors, counts them with a counter that is safe to share, and show that a pool of eight workers is much faster than one worker.",
      requirements: ["Starts with a docstring, and each class and function has one", "slow_square(n) waits for 0.05 seconds, and raises ValueError for multiples of five", "A Stats class holds counters for done and failed, and protects them with a Lock", "run_all(numbers, workers) uses ThreadPoolExecutor and as_completed, and returns the results, the errors, the stats and the seconds taken", "Errors are stored with their number, and do not stop the other tasks", "The program prints the squares, the error messages, the counts, and whether eight workers took less than half the time of one, and not the times themselves"],
      steps: ["Write slow_square and try it with a pool of three.", "Write Stats with the lock, and test it from several threads.", "Write run_all with a dictionary from each future to its number.", "Time one worker against eight.", "Print the four lines of the report, and compare with the sample."],
      starter: { filename: "task_runner.py", code: `"""..."""\nimport threading\nimport time\nfrom concurrent.futures import ThreadPoolExecutor, as_completed\n\n\ndef slow_square(n):\n    ...\n` },
      stretch: ["Add a retry for failed tasks, with a limit.", "Add an Event that cancels the tasks that have not started when the first error is seen.", "Print a progress line each time that a task finishes, from a single printer thread fed by a queue."],
      solution: { filename: "task_runner.py", output: `squares: [1, 4, 9, 16, 36, 49, 64, 81, 121, 144, 169, 196, 256, 289, 324, 361]
errors: ['5 is unlucky', '10 is unlucky', '15 is unlucky', '20 is unlucky']
counts: {'done': 16, 'failed': 4}
eight workers were more than twice as fast: True`, code: `"""Run slow tasks with a thread pool, and collect results and errors safely."""
import threading
import time
from concurrent.futures import ThreadPoolExecutor, as_completed


def slow_square(n):
    """A task that waits, and that fails for multiples of five."""
    time.sleep(0.05)
    if n % 5 == 0:
        raise ValueError(f"{n} is unlucky")
    return n * n


class Stats:
    """Counters that are safe to change from several threads."""

    def __init__(self):
        self._lock = threading.Lock()
        self.counts = {"done": 0, "failed": 0}

    def add(self, key):
        with self._lock:
            self.counts[key] += 1


def run_all(numbers, workers):
    """Run slow_square for every number. Return (results, errors, stats, seconds)."""
    stats = Stats()
    results = {}
    errors = {}
    start = time.perf_counter()
    with ThreadPoolExecutor(max_workers=workers) as pool:
        futures = {pool.submit(slow_square, n): n for n in numbers}
        for future in as_completed(futures):
            n = futures[future]
            try:
                results[n] = future.result()
                stats.add("done")
            except ValueError as error:
                errors[n] = str(error)
                stats.add("failed")
    return results, errors, stats, time.perf_counter() - start


def main():
    numbers = range(1, 21)
    results, errors, stats, one = run_all(numbers, workers=1)
    _, _, _, eight = run_all(numbers, workers=8)

    print("squares:", [results[n] for n in sorted(results)])
    print("errors:", [errors[n] for n in sorted(errors)])
    print("counts:", stats.counts)
    print("eight workers were more than twice as fast:", eight < one / 2)


if __name__ == "__main__":
    main()` },
      solutionNote: "The pool does the scheduling, the futures carry the results and the errors back to the caller, and the lock makes the counters safe. Because the tasks wait, the pool gives a big speed-up. The times are not printed, because they change on every run. There are many correct answers.",
    },
  },
  real: {
    lead: "The GIL is one of the oldest design decisions in CPython, and the argument about it explains much of this module. Reading the reasons that were given to change it shows what threads were wanted for. This module helps in four everyday ways.",
    helps: [
      { title: "Faster programs that wait", text: "Threads and pools let a program fetch many things at once, instead of one after another." },
      { title: "Fewer concurrency bugs", text: "Locks, queues and a fixed order of locks prevent races and deadlocks." },
      { title: "The right tool", text: "You can say when threads, processes or asyncio fit, and why." },
      { title: "Understanding the debate", text: "You can follow the discussion about the GIL, and the move to free-threaded Python." },
    ],
    title: "Why the GIL was made optional",
    text: ["PEP 703, the proposal to make the GIL optional, opens with what the lock does: it prevents multiple threads from executing Python code at the same time. The motivation section then explains why that matters. In scientific computing, the GIL is often a bigger problem than the raw speed of the interpreter, because most of the time goes into fast kernels that run on CPUs and GPUs, and the Python code that organises them cannot be spread over several threads. In machine learning, the authors of reinforcement-learning code report that threads stop scaling at a handful of environments, and that they end up rewriting code in C++ or using subprocesses with a heavy cost for communication between them.", "The proposal was accepted, with the condition that the Steering Council wanted a gradual roll-out that breaks as little as possible. The change came in stages, as the lesson described. Python 3.13 had an experimental free-threaded build, and the release notes for Python 3.14 say that free-threaded Python is officially supported, with a single-threaded cost of roughly 5 to 10 percent, while the usual build still has the GIL.", "The story shows how a decision from the early days of the language, made for simplicity, stayed for decades, and was changed when the cost for a large group of users became clear, and when a way to change it without breaking everything was found."],
    takeaway: "Design decisions have costs that show up later. When you choose between threads, processes and asyncio, you are choosing among costs, and it helps to know where the costs of each come from.",
    tryIt: ["Check which build you have, with sys._is_gil_enabled and sysconfig.", "Time a pure calculation in one thread and in two, to see what the GIL does on your machine.", "Write down, for a program that you know, whether it waits or calculates, and which tool fits."],
  },
  takeaways: ["Threads share memory, and help programs that wait.", "Locks, ordered locking, queues and executors make threaded code safe and simple.", "The GIL protects the interpreter, not your data, and free-threaded Python makes it optional.", "Choose threads for waiting, processes for calculating, and asyncio for very many connections.", "Design decisions such as the GIL have costs that appear over time."],
  next: { id: "m25-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas, and practise answering them out loud." },
  references: [
    { title: "PEP 703: making the global interpreter lock optional", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0703/", note: "The abstract, and the motivation for scientific computing and machine learning." },
    { title: "What’s New In Python 3.14", author: "Python Software Foundation", url: "https://docs.python.org/3/whatsnew/3.14.html", note: "The statement that free-threaded Python is officially supported, and the single-thread cost." },
  ],
  quiz: [
    q("concept", "What does join do?", ["Starts a thread", "Waits for a thread to finish", "Stops a thread", "Copies a thread"], 1, "Without it, the main program may not see the result."),
    q("concept", "What is a race condition?", ["A fast program", "A bug that depends on how threads interleave", "A kind of lock", "A thread that ends early"], 1, "counter += 1 is read, add and write."),
    q("concept", "Which statement takes a lock and always releases it?", ["lock.acquire()", "with lock:", "lock.lock()", "try: lock"], 1, "with releases even after an error."),
    q("concept", "What does a Semaphore(3) allow?", ["Three locks", "At most three threads at once", "Three queues", "Three events"], 1, "The count is the limit."),
    q("concept", "How should a consumer thread be told to stop?", ["Killed from outside", "With a sentinel on the queue, or an Event that it checks", "By deleting the queue", "It cannot be stopped"], 1, "A thread cannot be killed."),
    q("concept", "What does result() do when the task raised an exception?", ["Returns None", "Raises it again in the caller", "Prints it", "Hides it"], 1, "exception() returns it without raising."),
    q("concept", "What does the GIL allow?", ["Several threads running bytecode at once", "One thread running Python bytecode at a time", "No threads", "Only processes"], 1, "In the standard build of CPython."),
    qs("A program fetches 100 web pages one after another and is slow.", "What is the simplest speed-up?", ["More RAM", "A thread pool, since the time is spent waiting", "A bigger GIL", "A lock"], 1, "Waiting threads let others run."),
    qs("A program calculates prime numbers in four threads, and takes as long as with one.", "Why?", ["Threads are broken", "The GIL lets only one thread run Python code at a time, so use processes", "Too few locks", "The queue is full"], 1, "CPU-bound code needs processes in the standard build."),
    qs("Two threads each take lock A and then lock B in opposite orders, and the program hangs.", "What is the fix?", ["A bigger sleep", "Take the locks in the same order in both", "Remove the threads", "Use a semaphore of zero"], 1, "A fixed order prevents the deadlock."),
    qs("A method that holds a lock calls another method that takes the same lock, and the program hangs.", "What should the lock be?", ["A Semaphore(0)", "An RLock", "An Event", "A Queue"], 1, "An RLock can be taken again by its owner."),
    q("advanced", "What do the release notes for Python 3.14 say about free-threaded Python?", ["It was removed", "It is officially supported, with a single-thread cost of roughly 5 to 10 percent", "It is the default", "It is experimental"], 1, "The usual build still has the GIL."),
    q("advanced", "What does PEP 703 say that the GIL prevents?", ["Memory leaks", "Multiple threads from executing Python code at the same time", "Imports", "Exceptions"], 1, "That is the motivation for making it optional."),
    q("advanced", "Why might code that worked with the GIL fail on a free-threaded build?", ["The syntax is different", "It may have relied on the GIL to prevent interleavings, and so lacks real locks", "Imports fail", "There are no threads"], 1, "Protect shared data with locks, and it is correct in both."),
  ],
});
