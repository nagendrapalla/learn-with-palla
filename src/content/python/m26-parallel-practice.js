// Module 26, Lesson 139: When parallelism pays, and its traps.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m26-parallel-practice", n: 139, module: 26,
  title: "When parallelism pays: speed-up, overhead and process pitfalls",
  subtitle: "Parallel computing in practice, Amdahl’s law, overhead, shared state, zombies, signals and choosing between threads, processes and asyncio",
  intro: "Having many processors does not make every program faster. Starting processes, copying data and waiting for the slowest worker all cost time, and part of every program cannot be shared at all. This lesson gives you the rule that sets the limit, a way to measure whether parallelism helped, and a list of the traps that catch people using processes.",
  objectives: ["State Amdahl’s law and use it to estimate a speed-up", "Measure a speed-up honestly, with checks that do not depend on the machine", "Name the costs of processes: start-up, copying and imbalance", "Avoid zombies, orphans and shared-state mistakes", "Choose among threads, processes and asyncio"],
  parts: [
    part("amdahl", "Amdahl’s law: the part that cannot be shared", 4,
      p("If a fraction s of a program must run serially, and the rest, 1 − s, can be spread over n workers, the best speed-up is 1 / (s + (1 − s) / n). With s = 0.1 and 4 workers that is about 3.08, and however many workers you add, the limit is 1 / s = 10. The serial part, such as reading input, combining results and starting the workers, sets the ceiling."),
      code(`def speedup(serial, workers):
    return 1 / (serial + (1 - serial) / workers)

print(round(speedup(0.1, 4), 2))
print(round(speedup(0.1, 1000), 2))
print(round(speedup(0.5, 1000), 2))`, `3.08
9.91
2.0`, { filename: "amdahl.py", note: "With a tenth of the work serial, even a thousand workers give less than ten times. With half serial, the limit is two." }),
    ),
    part("measure", "Measuring honestly", 4,
      p("Time the serial version and the parallel version on the same input, and compare. The numbers depend on the machine and on what else it is doing, so a program that you want to check automatically should print only what does not change, such as whether the answers agree. The work must be large enough to hide the start-up cost, and the results must be the same."),
      code(`import time
from concurrent.futures import ProcessPoolExecutor

def heavy(n):
    total = 0
    for i in range(n):
        total += i * i
    return total

if __name__ == "__main__":
    jobs = [2_000_000] * 4

    start = time.perf_counter()
    serial = [heavy(n) for n in jobs]
    serial_time = time.perf_counter() - start

    start = time.perf_counter()
    with ProcessPoolExecutor(2) as pool:
        parallel = list(pool.map(heavy, jobs))
    parallel_time = time.perf_counter() - start

    print(serial == parallel)
    print(len(parallel))`, `True
4`, { filename: "measure.py", note: "The answers agree, and all four jobs finished. The two times are measured but not printed here, because they change from run to run and from machine to machine. Print them to see yours." }),
      p("Make the jobs ten times larger, [20_000_000] * 4, and print the two times. One run on Python 3.14, on a machine with several processors that was not busy, gave this:"),
      code(`serial 2.2 s, parallel 1.3 s, speed-up 1.7x`, undefined, { lang: "text", filename: "A sample run", verify: false, reason: "Timings differ on every machine and every run, so this is a sample from a real run and not a promised output.", note: "Two workers could at best halve the time. With the small jobs above, start-up took most of the gain, and the speed-up was only about 1.2 times on the same machine. That is the first rule again: the work must be large enough to hide the start-up cost." }),
      table(["Cost"], ["Start-up", "Each worker is an interpreter, with the cost of starting it, and of importing the main module under spawn"], ["Copying", "Arguments and results are pickled and sent"], ["Imbalance", "The job ends when the slowest worker ends, so uneven pieces waste the others’ time"], ["Serial part", "Splitting the input and combining the results"]),
    ),
    part("traps", "Traps with processes", 4,
      ul(
        t("Zombies", "A finished child that is never joined stays in the process table. Join every process, or use a pool in a with statement."),
        t("Orphans and daemons", "A daemon process is stopped when its parent exits, without cleaning up. A non-daemon child keeps the program alive until it finishes."),
        t("Shared state that is not shared", "A global changed in a worker is changed only there. Return it, or put it in shared memory with a lock."),
        t("Forking a program that has threads", "A forked child gets a copy of a lock that a thread held, and can wait for ever. Use spawn or forkserver."),
        t("Signals", "Ctrl+C reaches every process in the group. Workers need to handle KeyboardInterrupt, or the parent must end them in a finally block."),
        t("Too many workers", "More workers than processors gives no more speed, and costs memory. os.cpu_count() is the usual limit for calculation."),
      ),
      code(`import multiprocessing
import os

def child(queue):
    queue.put(os.getpid())

if __name__ == "__main__":
    queue = multiprocessing.Queue()
    p = multiprocessing.Process(target=child, args=(queue,), daemon=True)
    p.start()
    print(queue.get() != os.getpid(), p.daemon)
    p.join()`, "True True", { filename: "parent_demo.py", note: "The child reported its own process id, which differs from the parent’s. A daemon child is stopped automatically when the parent exits." }),
    ),
    part("choose", "Choosing the tool", 3,
      table(["Use"], ["Waiting on network, disk or databases, a modest number of tasks", "Threads, or a thread pool"], ["Waiting on very many connections", "asyncio, covered in the next module"], ["Calculation in pure Python", "Processes, with large jobs"], ["Calculation inside libraries that release the GIL", "Often threads are enough"], ["Tiny tasks", "No concurrency, until a measurement says otherwise"]),
      note("Measure first", "A simple program that is fast enough is better than a parallel one. Profile, find the real bottleneck, and only then spread it."),
    ),
  ],
  mistakes: [
    t("Parallelising before measuring", "The slow part may be elsewhere, such as reading a file."),
    t("Comparing with a different amount of work", "Use the same input and compare the answers, as well as the times."),
    t("Ignoring the serial part", "It sets the ceiling, however many workers you add."),
    t("Starting more processes than processors for calculation", "They compete for the same processors."),
    t("Printing exact times in tests", "They change on every run. Test a relation, or a generous bound."),
  ],
  exercises: [
    ex("predict-amdahl", "predict", "The limit", "What does this print?",
      `def speedup(serial, workers):
    return 1 / (serial + (1 - serial) / workers)

print(round(speedup(0.25, 1), 2), round(speedup(0.25, 3), 2))`, "1.0 2.0", ["One worker gives no speed-up."],
      `def speedup(serial, workers):
    return 1 / (serial + (1 - serial) / workers)

print(round(speedup(0.25, 1), 2), round(speedup(0.25, 3), 2))`, "With one worker the program is the same. With three, 0.25 + 0.75/3 = 0.5, so the speed-up is 2.", { filename: "e1.py" }),
    ex("predict-ceiling", "predict", "The ceiling", "What does this print?",
      `def limit(serial):
    return 1 / serial

print(limit(0.2), limit(0.05))`, "5.0 20.0", ["The limit is the reciprocal of the serial fraction."],
      `def limit(serial):
    return 1 / serial

print(limit(0.2), limit(0.05))`, "With infinite workers the parallel part takes no time, and only the serial fraction is left.", { filename: "e2.py" }),
    ex("fix-state", "fix", "A total that stays zero", "The workers add to a global total, but the parent prints 0. Fix it by returning the values and summing them in the parent, so that it prints 10.",
      `import multiprocessing

total = 0

def add(n):
    global total
    total += n

if __name__ == "__main__":
    with multiprocessing.Pool(2) as pool:
        pool.map(add, [1, 2, 3, 4])
    print(total)`, "10", ["Workers change their own copies.", "Let add return n, and sum the results of map."],
      `import multiprocessing

def value(n):
    return n

if __name__ == "__main__":
    with multiprocessing.Pool(2) as pool:
        total = sum(pool.map(value, [1, 2, 3, 4]))
    print(total)`, "Results travel back as return values. A global changed in a worker never reaches the parent.", { filename: "e3.py", verify: false, reason: "The starting code prints 0 on purpose." }),
    ex("complete-cpu", "complete", "How many processors?", "Replace the underscores with the os function that gives the number of processors, so that it prints True.",
      `import os

print(os.___() >= 1)`, "True", ["cpu and count."],
      `import os

print(os.cpu_count() >= 1)`, "cpu_count can return None on some systems, so real code often writes os.cpu_count() or 1.", { filename: "e4.py" }),
    ex("build-speedup", "build", "Compute the best speed-up", "Write best_speedup(serial, workers) from Amdahl’s law, which raises ValueError if serial is not between 0 and 1, or if workers is below 1. best_speedup(0.1, 4) rounds to 3.08.",
      `def best_speedup(serial, workers):
    ...

print(round(best_speedup(0.1, 4), 2))`, "3.08", ["1 / (serial + (1 - serial) / workers)"],
      `def best_speedup(serial, workers):
    """The best possible speed-up for a serial fraction and a number of workers."""
    if not 0 <= serial <= 1:
        raise ValueError("serial must be between 0 and 1")
    if workers < 1:
        raise ValueError("workers must be at least 1")
    return 1 / (serial + (1 - serial) / workers)

print(round(best_speedup(0.1, 4), 2))`, "Checking the input first gives a clear error, and the formula is one line.", { filename: "e5.py", starter: `def best_speedup(serial, workers):\n    """The best possible speed-up for a serial fraction and a number of workers."""\n    ...`, tests: `def test_value(self):\n    self.assertAlmostEqual(ex.best_speedup(0.1, 4), 3.0769, places=3)\n\ndef test_one_worker(self):\n    self.assertEqual(ex.best_speedup(0.3, 1), 1.0)\n\ndef test_bad_serial(self):\n    with self.assertRaises(ValueError):\n        ex.best_speedup(1.5, 2)\n\ndef test_bad_workers(self):\n    with self.assertRaises(ValueError):\n        ex.best_speedup(0.1, 0)` }),
    ex("challenge-compare", "challenge", "Compare serial and parallel", "Write compare(function, jobs, workers=2) that runs the function over the jobs serially and in a ProcessPoolExecutor, and returns a tuple (same_answers, parallel_faster) of two booleans. The function must be at the top level.",
      `import time
from concurrent.futures import ProcessPoolExecutor

def heavy(n):
    return sum(i * i for i in range(n))

def compare(function, jobs, workers=2):
    ...

if __name__ == "__main__":
    print(compare(heavy, [1_500_000] * 4)[0])`, "True", ["Time each version with time.perf_counter().", "Compare the lists of answers."],
      `import time
from concurrent.futures import ProcessPoolExecutor

def heavy(n):
    return sum(i * i for i in range(n))

def compare(function, jobs, workers=2):
    """Run jobs serially and in a pool. Return (same_answers, parallel_faster)."""
    jobs = list(jobs)
    start = time.perf_counter()
    serial = [function(job) for job in jobs]
    serial_time = time.perf_counter() - start

    start = time.perf_counter()
    with ProcessPoolExecutor(max_workers=workers) as pool:
        parallel = list(pool.map(function, jobs))
    parallel_time = time.perf_counter() - start

    return serial == parallel, parallel_time < serial_time

if __name__ == "__main__":
    print(compare(heavy, [1_500_000] * 4)[0])`, "The answers must match, and the speed is a relation, since the exact times depend on the machine. The second value may be False on a computer with one processor.", { filename: "e6.py", starter: `import time\nfrom concurrent.futures import ProcessPoolExecutor\n\n\ndef heavy(n):\n    return sum(i * i for i in range(n))\n\n\ndef compare(function, jobs, workers=2):\n    """Run jobs serially and in a pool. Return (same_answers, parallel_faster)."""\n    ...`, tests: `def test_same_answers(self):\n    same, faster = ex.compare(ex.heavy, [300000] * 3)\n    self.assertTrue(same)\n    self.assertIsInstance(faster, bool)\n\ndef test_empty(self):\n    same, faster = ex.compare(ex.heavy, [])\n    self.assertTrue(same)` }),
  ],
  takeaways: ["Amdahl’s law: the serial fraction sets a ceiling of 1 / s on the speed-up.", "Start-up, copying and imbalance all cost time, so jobs must be large.", "Measure serial and parallel on the same input, check the answers, and compare as a relation.", "Join processes, avoid forking threaded programs, and return results instead of changing globals.", "Choose threads for waiting, processes for calculation, and asyncio for many connections."],
  next: { id: "m26-review", connection: "That completes the lessons. The review checks the module with a mini project, a real-world case and a quiz." },
  references: [{ title: "multiprocessing: programming guidelines", author: "Python Software Foundation", url: "https://docs.python.org/3/library/multiprocessing.html#programming-guidelines", note: "Pickling, joining and the main guard." }, { title: "os.cpu_count", author: "Python Software Foundation", url: "https://docs.python.org/3/library/os.html#os.cpu_count", note: "Number of processors." }],
});
