// Module 25, Lesson 130: Concurrency, processes and threads.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m25-threads-basics", n: 130, module: 25,
  title: "Concurrency, processes and threads: your first threads",
  subtitle: "Concurrency compared with parallelism, processes and threads, the threading module, the thread lifecycle and thread scheduling",
  intro: "A program that waits for a network, a disk or a person spends most of its time doing nothing. Concurrency is the art of using that time: starting several tasks and letting them make progress while others wait. Python offers several tools for it, and the first is the thread. This lesson sets out the vocabulary, starts and joins threads, and shows what threads are good for, before the next lessons show how to keep them from damaging each other’s data.",
  objectives: ["Tell concurrency from parallelism, and a process from a thread", "Create, start and join threads with the threading module", "Describe the lifecycle of a thread, and daemon threads", "Collect results from threads safely", "Explain why threads speed up programs that wait, and what scheduling means"],
  parts: [
    part("words", "Concurrency, parallelism, processes and threads", 3,
      p("Concurrency means that several tasks are in progress during the same period. They may take turns on one processor. Parallelism means that they are really running at the same instant, on several processors. A process is a running program, with its own memory, and a thread is a path of execution inside a process, which shares the process’s memory with the other threads. Sharing is what makes threads light and convenient, and what makes them dangerous."),
      table(["Process", "Thread"], ["Memory", "Its own, separate from other processes", "Shared with the other threads of the process"], ["Start-up cost", "Larger", "Smaller"], ["Communication", "Needs queues, pipes or files", "Can use shared objects, with care"], ["A crash", "Takes down only that process", "Can take down the whole process"]),
      p("The operating system decides which thread runs on a processor at a given moment. That is thread scheduling, and the change from one thread to another is a context switch. You cannot control or predict when it happens, and that unpredictability is the root of the difficulty of threads."),
    ),
    part("start", "Starting and joining a thread", 4,
      p("threading.Thread(target=function, args=(...)) makes a thread. start() begins running the function in the new thread, and returns at once. join() waits until the thread has finished. A thread has a name, and is alive from start until its function returns."),
      code(`import threading

results = []

def greet(name):
    results.append(f"hello {name} from {threading.current_thread().name}")

thread = threading.Thread(target=greet, args=("Asha",), name="worker-1")
print(thread.name, thread.is_alive())

thread.start()
thread.join()

print(thread.is_alive())
print(results)
print(threading.current_thread().name, threading.active_count())`, `worker-1 False
False
['hello Asha from worker-1']
MainThread 1`, { filename: "thread_demo.py", note: "Before start, the thread was not alive. After join, its function had finished, and the list held its result. The main program is a thread too, called MainThread, and was the only one left." }),
      p("The lifecycle is therefore: created, started, running, finished. A thread cannot be restarted. To run the function again, make a new thread."),
    ),
    part("many", "Many threads, and collecting results", 4,
      p("The usual pattern is a loop that starts several threads, and a second loop that joins them all. A thread’s function can return a value, but nothing receives it, so the results go to a place that the main program can read: a list, a dictionary or a queue. Giving each thread its own slot, as below, avoids two threads changing the same one."),
      code(`import threading

def square(n, results, index):
    results[index] = n * n

numbers = [1, 2, 3, 4, 5]
results = [None] * len(numbers)
threads = [
    threading.Thread(target=square, args=(n, results, i))
    for i, n in enumerate(numbers)
]

for thread in threads:
    thread.start()
for thread in threads:
    thread.join()

print(results)`, "[1, 4, 9, 16, 25]", { filename: "many_threads.py", note: "Each thread wrote to a different index, so there was nothing to conflict. The order in which the threads ran did not matter, because the results are placed by position." }),
      p("A daemon thread, made with daemon=True, does not stop the program from exiting. When all the non-daemon threads have finished, the program ends, and daemon threads are stopped abruptly. They suit background jobs that can be dropped, such as a heartbeat, and not work that must be finished."),
    ),
    part("wait", "Why threads help programs that wait", 4,
      p("When a thread waits for input or output, such as a network reply or sleep, it gives up its turn, and another thread can run. So several threads that each wait can wait together. This is the case where threads give a large gain, which is any program limited by waiting, and not by computing. Here is a comparison, with each task simulated by a short sleep."),
      code(`import threading
import time

def task():
    time.sleep(0.1)

start = time.perf_counter()
for _ in range(8):
    task()
sequential = time.perf_counter() - start

start = time.perf_counter()
threads = [threading.Thread(target=task) for _ in range(8)]
for thread in threads:
    thread.start()
for thread in threads:
    thread.join()
threaded = time.perf_counter() - start

print(sequential >= 0.8, threaded < sequential / 2)`, "True True", { filename: "wait_demo.py", note: "Eight sleeps of a tenth of a second took at least 0.8 seconds in a row, and about a tenth of a second together. The program prints checks and not the times, because the times change on every run." }),
      warn("Threads do not make computing faster in standard Python", "A task that is busy calculating, and does not wait, gains little from threads in the usual build of CPython, because of the global interpreter lock, which Lesson 135 explains. For that kind of work, use processes, as Module 26 shows."),
    ),
  ],
  mistakes: [
    t("Forgetting to join", "The main program may use a result before the thread has made it, or exit while work is unfinished. Join every thread that you need."),
    t("Calling the function in the Thread constructor", "target=work() runs it at once, in the main thread, and passes its result. Write target=work, with args for the arguments."),
    t("Expecting a thread’s return value", "The return value is thrown away. Write results into a list, a dictionary or a queue."),
    t("Starting a thread twice", "A thread can be started only once, and a second start raises RuntimeError."),
    t("Relying on the order that threads run in", "The scheduler decides. Design the program so that the order does not change the result."),
  ],
  exercises: [
    ex("predict-lifecycle", "predict", "Alive or not?", "What does this print?",
      `import threading

t = threading.Thread(target=lambda: None)
before = t.is_alive()
t.start()
t.join()
print(before, t.is_alive())`, "False False", ["A thread is alive between start and the end of its function."],
      `import threading

t = threading.Thread(target=lambda: None)
before = t.is_alive()
t.start()
t.join()
print(before, t.is_alive())`, "Before start it is not alive, and after join the function has finished, so it is not alive again.", { filename: "e1.py" }),
    ex("predict-restart", "predict", "Start it twice", "What does this print?",
      `import threading

t = threading.Thread(target=lambda: None)
t.start()
t.join()
try:
    t.start()
except RuntimeError:
    print("cannot restart")`, "cannot restart", ["A thread object runs once."],
      `import threading

t = threading.Thread(target=lambda: None)
t.start()
t.join()
try:
    t.start()
except RuntimeError:
    print("cannot restart")`, "Threads cannot be restarted, so a second start raises RuntimeError. Make a new Thread for another run.", { filename: "e2.py" }),
    ex("fix-target", "fix", "The thread that ran too early", "This runs work() immediately in the main thread, and then starts a thread with its result. Fix it so that the thread runs it, and the program prints done from a thread, after joining.",
      `import threading

out = []

def work():
    out.append(threading.current_thread().name)

t = threading.Thread(target=work(), name="helper")
t.start()
t.join()
print(out)`, "['helper']", ["The target must be the function, and not its result.", "Remove the brackets."],
      `import threading

out = []

def work():
    out.append(threading.current_thread().name)

t = threading.Thread(target=work, name="helper")
t.start()
t.join()
print(out)`, "target=work gives the thread the function to run. target=work() called it at once, in the main thread.", { filename: "e3.py", verify: false, reason: "The starting code fails on purpose." }),
    ex("complete-join", "complete", "Wait for it", "Replace the underscores with the method that waits for a thread to finish. It should print [1].",
      `import threading

out = []
t = threading.Thread(target=lambda: out.append(1))
t.start()
t.___()
print(out)`, "[1]", ["It means: to become a member, or to connect."],
      `import threading

out = []
t = threading.Thread(target=lambda: out.append(1))
t.start()
t.join()
print(out)`, "join blocks until the thread has finished, so the list is filled before it is printed.", { filename: "e4.py" }),
    ex("build-parallel-map", "build", "Run a function over a list in threads", "Write threaded_map(function, items) that runs function on every item in its own thread, and returns the list of results in the order of the items. threaded_map(len, [\"a\", \"bbb\", \"cc\"]) is [1, 3, 2].",
      `import threading

def threaded_map(function, items):
    ...

print(threaded_map(len, ["a", "bbb", "cc"]))`, "[1, 3, 2]", ["Make a list of the right size first.", "Each thread writes to its own index."],
      `import threading

def threaded_map(function, items):
    """Apply function to every item, each in its own thread, and keep the order."""
    items = list(items)
    results = [None] * len(items)

    def run(index, item):
        results[index] = function(item)

    threads = [threading.Thread(target=run, args=(i, item)) for i, item in enumerate(items)]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join()
    return results

print(threaded_map(len, ["a", "bbb", "cc"]))`, "Giving each thread its own index means that no two threads write to the same place, and the order of the results follows the order of the items, whatever order the threads finish in.", { filename: "e5.py", starter: `import threading\n\n\ndef threaded_map(function, items):\n    """Apply function to every item, each in its own thread, and keep the order."""\n    ...`, tests: `def test_order_is_kept(self):\n    import time\n    def slow_for_small(n):\n        time.sleep(0.02 * (3 - n))\n        return n * 10\n\n    self.assertEqual(ex.threaded_map(slow_for_small, [0, 1, 2]), [0, 10, 20])\n\ndef test_empty(self):\n    self.assertEqual(ex.threaded_map(len, []), [])\n\ndef test_runs_in_other_threads(self):\n    import threading\n    names = ex.threaded_map(lambda _: threading.current_thread().name, [1, 2])\n    self.assertNotIn("MainThread", names)` }),
    ex("challenge-wait", "challenge", "Time how long it takes together", "Write elapsed_together(durations) that starts one thread for each duration in seconds, each of which sleeps for that long, waits for all of them, and returns how many seconds it took, measured with time.perf_counter. For durations 0.1, 0.1 and 0.2, the answer is close to 0.2 and well under the 0.4 they would take one after the other, because they wait together.",
      `import threading
import time

def elapsed_together(durations):
    ...

took = elapsed_together([0.1, 0.1, 0.2])
print(0.2 <= took < 0.35)`, "True", ["Start every thread before you join any.", "Measure from before the first start to after the last join."],
      `import threading
import time

def elapsed_together(durations):
    """Sleep for every duration in its own thread, and return the total time taken."""
    start = time.perf_counter()
    threads = [threading.Thread(target=time.sleep, args=(d,)) for d in durations]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join()
    return time.perf_counter() - start

took = elapsed_together([0.1, 0.1, 0.2])
print(0.2 <= took < 0.35)`, "The total is about the longest single wait, and not the sum. This is what threads give a program that waits.", { filename: "e6.py", starter: `import threading\nimport time\n\n\ndef elapsed_together(durations):\n    """Sleep for every duration in its own thread, and return the total time taken."""\n    ...`, tests: `def test_waits_together(self):\n    took = ex.elapsed_together([0.1, 0.1, 0.2])\n    self.assertGreaterEqual(took, 0.2)\n    self.assertLess(took, 0.3)\n\ndef test_no_threads(self):\n    self.assertLess(ex.elapsed_together([]), 0.05)` }),
  ],
  takeaways: ["Concurrency is several tasks in progress, and parallelism is several running at the same instant. Threads share memory, and processes do not.", "Thread(target=f, args=...) makes a thread, start begins it, join waits for it, and a thread runs once.", "Collect results in a list, a dictionary or a queue, with a separate slot for each thread.", "Threads help programs that wait for input and output, since waiting threads let others run.", "The scheduler decides the order of threads, and a program must not depend on it."],
  next: { id: "m25-race-locks", connection: "Threads share memory, and that can corrupt it. Next you see how, and how a lock prevents it." },
  references: [{ title: "threading: thread-based parallelism", author: "Python Software Foundation", url: "https://docs.python.org/3/library/threading.html", note: "Thread, join, daemon threads and the rest of the module." }],
});
