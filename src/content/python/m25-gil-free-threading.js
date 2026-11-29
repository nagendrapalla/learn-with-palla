// Module 25, Lesson 135: The GIL, free-threaded Python and good practice.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m25-gil-free-threading", n: 135, module: 25,
  title: "The GIL, free-threaded Python and thread performance",
  subtitle: "The global interpreter lock, thread scheduling and the switch interval, free-threaded Python, performance and best practices",
  intro: "You have seen that threads help programs that wait. You have also been warned that they do not help programs that calculate, in standard Python. The reason is the global interpreter lock, the GIL, one of the most discussed parts of CPython. This lesson explains what it is, what it protects and what it costs, how the interpreter shares it between threads, and the change that is under way, free-threaded Python, which removes it. It ends with the rules of thumb for choosing and using threads.",
  objectives: ["Explain what the GIL is, and what it does and does not protect", "Describe how threads take turns, and what the switch interval is", "Say which workloads threads speed up, and which they do not", "Describe free-threaded Python and its status", "Apply a short list of best practices for concurrency"],
  parts: [
    part("gil", "What the GIL is", 4,
      p("CPython’s own data structures, such as reference counts, are not safe to change from several threads at once. The simplest protection is one big lock, and that is the GIL. A thread must hold it to run Python code. So, in the standard build of CPython, only one thread executes Python bytecode at any moment, however many processors the machine has. The PEP that proposed to make the GIL optional describes it in just those terms: the GIL prevents multiple threads from executing Python code at the same time."),
      p("The GIL protects the interpreter, and not your data. It is released while a thread waits for input or output, or sleeps, and it is released by many extension modules during long calculations. That is why the waiting programs of the first lesson sped up. And because a thread can lose the GIL between any two bytecode instructions, a compound step such as counter += 1 is still a race, as Lesson 131 showed. The GIL never made your code thread-safe."),
      code(`import sys

print(sys.getswitchinterval())
print(hasattr(sys, "_is_gil_enabled"))`, `0.005
True`, { filename: "switch_demo.py", since: "3.13", note: "A thread that has run for the switch interval, five milliseconds by default, is asked to give up the GIL, and another thread may take it. sys._is_gil_enabled, available from Python 3.13, tells you whether this interpreter is running with the GIL." }),
    ),
    part("cpu", "Threads and calculation", 4,
      p("With the GIL, two threads that only calculate take turns, and so the work takes about as long as doing it one after the other, plus the cost of switching. The example below measures that. It runs only if the interpreter has the GIL, because a free-threaded build behaves differently."),
      code(`import sys
import threading
import time

def busy():
    total = 0
    for i in range(2_000_000):
        total += i * i
    return total

start = time.perf_counter()
busy()
busy()
sequential = time.perf_counter() - start

start = time.perf_counter()
threads = [threading.Thread(target=busy) for _ in range(2)]
for t in threads:
    t.start()
for t in threads:
    t.join()
threaded = time.perf_counter() - start

gil = getattr(sys, "_is_gil_enabled", lambda: True)()
print("GIL enabled:", gil)`, "GIL enabled: True", { filename: "cpu_demo.py", note: "The two times are measured but not printed here, because they change from machine to machine and from run to run. On a free-threaded build this prints False, and the threaded run is then faster." }),
      p("Add print(f\"sequential {sequential:.2f} s, two threads {threaded:.2f} s\") at the end and run it. One run on Python 3.14, with the GIL, on a machine with several processors that was not busy, printed:"),
      code(`sequential 0.10 s, two threads 0.11 s`, undefined, { lang: "text", filename: "A sample run", verify: false, reason: "Timings differ on every machine and every run, so this is a sample from a real run and not a promised output.", note: "Two threads took about as long as the same work done one after the other, and a little longer, because with the GIL only one thread runs Python code at a time." }),
      table(["Threads help?"], ["Waiting for a network, a disk or a database", "Yes. The GIL is released while waiting"], ["Calling extensions that release the GIL, such as large array operations, compression and hashing of big data", "Often yes"], ["Pure Python calculation", "No, with the GIL. Use processes"], ["Many short tasks", "Yes if they wait, and a pool avoids the cost of starting threads"]),
    ),
    part("free", "Free-threaded Python", 3,
      p("PEP 703 proposed making the GIL optional, and its motivation is the reason: scientific computing and machine learning code is often limited by the GIL, and works around it with processes and rewrites in other languages. The work arrived in stages. Python 3.13 added an experimental free-threaded build, a separate executable, usually called python3.13t, with a substantial performance cost on single-threaded code expected. The release notes for Python 3.14 say that free-threaded Python is officially supported, no longer experimental, and that the cost on single-threaded code is now roughly 5 to 10 percent. The usual build still has the GIL by default, and the free-threaded build is optional."),
      code(`import sys
import sysconfig

built_without_gil = bool(sysconfig.get_config_var("Py_GIL_DISABLED"))
enabled_now = getattr(sys, "_is_gil_enabled", lambda: True)()

print(isinstance(built_without_gil, bool), isinstance(enabled_now, bool))
print("free-threaded build" if built_without_gil else "standard build")`, `True True
standard build`, { filename: "which_build.py", note: "On a free-threaded build, the first check is True, and the program prints free-threaded build. A free-threaded build can also run with the GIL switched on, with the -X gil=1 option or the PYTHON_GIL environment variable, which is useful for code that is not yet ready." }),
      warn("Without the GIL, races are more likely", "Code that worked by luck, because the GIL kept some operations from interleaving, can break in a free-threaded build. Use locks and queues for all shared mutable data, as this module taught, and the code is correct in both."),
    ),
    part("habits", "Best practices", 3,
      ul(
        t("Match the tool to the work", "Waiting: threads or asyncio. Calculating: processes. Large array work: libraries that release the GIL."),
        t("Share as little as possible", "Pass messages through queues, and return values from tasks. Keep shared mutable state small, and behind one lock."),
        t("Prefer executors to raw threads", "A pool limits the number of threads, and futures carry results and errors."),
        t("Always join, and always set timeouts", "A thread that is never joined, or a get with no timeout, is a hang waiting to happen."),
        t("Make stopping explicit", "Give every long-running thread an Event, and check it. A thread cannot be killed."),
        t("Keep critical sections short, and lock in one order", "That avoids slowdowns and deadlocks."),
        t("Test under load", "Run the code with many threads and short delays, and with sys.setswitchinterval set low, to bring races out."),
        t("Measure", "A threaded program is not necessarily faster. Time it against the simple version."),
      ),
    ),
  ],
  mistakes: [
    t("Using threads to speed up pure calculation", "In standard CPython they take turns. Use processes, or a library that releases the GIL."),
    t("Thinking that the GIL makes code thread-safe", "It protects the interpreter’s internals. Your own multi-step changes still need locks."),
    t("Assuming a free-threaded build is just faster", "It allows real parallelism, with a cost for single-threaded code, and needs libraries that support it."),
    t("Relying on the GIL for correctness", "Code that is only correct because of the GIL may fail on a free-threaded build."),
    t("Too many threads", "Each uses memory, and the scheduler has to switch between them. Use a pool of a sensible size."),
  ],
  exercises: [
    ex("predict-interval", "predict", "The switch interval", "What does this print?",
      `import sys

print(sys.getswitchinterval() == 0.005)
sys.setswitchinterval(0.001)
print(sys.getswitchinterval())
sys.setswitchinterval(0.005)`, "True\n0.001", ["The default is five milliseconds."],
      `import sys

print(sys.getswitchinterval() == 0.005)
sys.setswitchinterval(0.001)
print(sys.getswitchinterval())
sys.setswitchinterval(0.005)`, "The interval can be changed, and a smaller one makes threads switch more often, which can bring races out in a test.", { filename: "e1.py" }),
    ex("predict-wait", "predict", "Does the GIL stop waiting threads?", "What does this print?",
      `import threading
import time

def wait():
    time.sleep(0.1)

start = time.perf_counter()
threads = [threading.Thread(target=wait) for _ in range(5)]
for t in threads:
    t.start()
for t in threads:
    t.join()
print(time.perf_counter() - start < 0.3)`, "True", ["sleep releases the GIL."],
      `import threading
import time

def wait():
    time.sleep(0.1)

start = time.perf_counter()
threads = [threading.Thread(target=wait) for _ in range(5)]
for t in threads:
    t.start()
for t in threads:
    t.join()
print(time.perf_counter() - start < 0.3)`, "Sleeping gives up the GIL, so the five waits overlap, and take about a tenth of a second together.", { filename: "e2.py" }),
    ex("fix-tool", "fix", "The wrong tool for calculation", "This uses a thread pool to run a heavy calculation, which gains nothing with the GIL. Change it to the executor that uses processes, with the same interface, and keep the result [2, 3]. The function must be defined at the top level, and the program run under a main guard.",
      `from concurrent.futures import ThreadPoolExecutor

def count_digits(n):
    return len(str(n))

if __name__ == "__main__":
    with ThreadPoolExecutor(2) as pool:
        print(list(pool.map(count_digits, [10, 123])))`, "[2, 3]", ["The process pool has a similar name, with Process in place of Thread.", "Both come from concurrent.futures."],
      `from concurrent.futures import ProcessPoolExecutor

def count_digits(n):
    return len(str(n))

if __name__ == "__main__":
    with ProcessPoolExecutor(2) as pool:
        print(list(pool.map(count_digits, [10, 123])))`, "ProcessPoolExecutor has the same interface, so only the name changed. The next module explains the main guard and the other rules for processes.", { filename: "e3.py", verify: false, reason: "Both versions print the same. The point is the choice of tool." }),
    ex("complete-gil", "complete", "Ask the interpreter", "Replace the underscores with the sys function, from Python 3.13, that tells whether the GIL is enabled. It should print True.",
      `import sys

print(isinstance(sys.___(), bool))`, "True", ["It starts with an underscore, and has gil and enabled in it."],
      `import sys

print(isinstance(sys._is_gil_enabled(), bool))`, "It returns True on a build with the GIL, and on a free-threaded build when the GIL has not been switched off.", { filename: "e4.py", since: "3.13" }),
    ex("build-choose", "build", "Pick the tool", "Write choose_tool(kind) that returns the name of the best tool for a kind of work: \"threads\" for \"io\", \"processes\" for \"cpu\", \"asyncio\" for \"many-connections\", and raises ValueError for any other kind. This is a design rule, put in code.",
      `def choose_tool(kind):
    ...

print(choose_tool("io"), choose_tool("cpu"), choose_tool("many-connections"))`, "threads processes asyncio", ["A dictionary lookup is the simplest.", "Raise ValueError for a kind that is not in it."],
      `TOOLS = {"io": "threads", "cpu": "processes", "many-connections": "asyncio"}

def choose_tool(kind):
    """Return the usual best tool for a kind of concurrent work."""
    try:
        return TOOLS[kind]
    except KeyError:
        raise ValueError(f"unknown kind of work: {kind!r}") from None

print(choose_tool("io"), choose_tool("cpu"), choose_tool("many-connections"))`, "The table in the lesson, as code. Module 27 explains asyncio, the third option.", { filename: "e5.py", starter: `def choose_tool(kind):\n    """Return the usual best tool for a kind of concurrent work."""\n    ...`, tests: `def test_known_kinds(self):\n    self.assertEqual(ex.choose_tool("io"), "threads")\n    self.assertEqual(ex.choose_tool("cpu"), "processes")\n    self.assertEqual(ex.choose_tool("many-connections"), "asyncio")\n\ndef test_unknown(self):\n    with self.assertRaises(ValueError):\n        ex.choose_tool("graphics")` }),
    ex("challenge-race-finder", "challenge", "Bring a race out", "Write count_lost_updates(threads, loops) that runs the given number of threads, each doing loops increments of a shared counter with no lock, and returns how many increments were lost, that is threads times loops minus the final counter. Lower the switch interval to 1e-6 while it runs, and restore it afterwards. The result is not fixed, and may be 0, so the demonstration prints only that it is never negative, and compares it with a locked version, which must lose none.",
      `import sys
import threading

def count_lost_updates(threads, loops, use_lock=False):
    ...

unsafe = count_lost_updates(4, 20000)
safe = count_lost_updates(4, 20000, use_lock=True)
print(unsafe >= 0, safe == 0)`, "True True", ["Use a dictionary for the counter, so that the threads share it.", "try and finally restore the switch interval."],
      `import sys
import threading

def count_lost_updates(threads, loops, use_lock=False):
    """Count the increments that were lost by threads that share a counter."""
    counter = {"n": 0}
    lock = threading.Lock()

    def work():
        for _ in range(loops):
            if use_lock:
                with lock:
                    counter["n"] += 1
            else:
                counter["n"] += 1

    old = sys.getswitchinterval()
    sys.setswitchinterval(1e-6)
    try:
        pool = [threading.Thread(target=work) for _ in range(threads)]
        for thread in pool:
            thread.start()
        for thread in pool:
            thread.join()
    finally:
        sys.setswitchinterval(old)
    return threads * loops - counter["n"]

unsafe = count_lost_updates(4, 20000)
safe = count_lost_updates(4, 20000, use_lock=True)
print(unsafe >= 0, safe == 0)`, "With the lock, no update is ever lost. Without it, the number lost depends on the scheduler, on the version, and on whether there is a GIL, which is why a race can hide for a long time.", { filename: "e6.py", starter: `import sys\nimport threading\n\n\ndef count_lost_updates(threads, loops, use_lock=False):\n    """Count the increments that were lost by threads that share a counter."""\n    ...`, tests: `def test_locked_version_loses_nothing(self):\n    self.assertEqual(ex.count_lost_updates(4, 5000, use_lock=True), 0)\n\ndef test_unlocked_never_negative(self):\n    self.assertGreaterEqual(ex.count_lost_updates(4, 5000), 0)\n\ndef test_interval_is_restored(self):\n    import sys\n    before = sys.getswitchinterval()\n    ex.count_lost_updates(2, 1000)\n    self.assertEqual(sys.getswitchinterval(), before)` }),
  ],
  takeaways: ["The GIL lets only one thread run Python bytecode at a time in the standard build. It protects the interpreter, and not your data.", "The GIL is released while waiting for input and output, so threads help programs that wait, and not pure calculation.", "Threads take turns by the scheduler, and a running thread is asked to give up the GIL after the switch interval, five milliseconds by default.", "Free-threaded Python, optional, was experimental in 3.13 and is officially supported in 3.14, with a single-thread cost of roughly 5 to 10 percent.", "Match the tool to the work, share little, use executors, join, time out, signal a stop, and test under load."],
  next: { id: "m25-review", connection: "That completes the lessons. The review checks the whole module, with a mini project, a real-world case and a quiz." },
  references: [{ title: "PEP 703: making the global interpreter lock optional", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0703/", note: "What the GIL prevents, and the motivation for free threading." }, { title: "What’s New In Python 3.14: free-threaded Python", author: "Python Software Foundation", url: "https://docs.python.org/3/whatsnew/3.14.html", note: "The status of free-threaded Python in 3.14." }, { title: "sys.getswitchinterval", author: "Python Software Foundation", url: "https://docs.python.org/3/library/sys.html#sys.getswitchinterval", note: "The thread switch interval." }],
});
