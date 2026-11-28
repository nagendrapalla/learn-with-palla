// Module 26, Lesson 136: Processes with the multiprocessing module.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m26-processes-basics", n: 136, module: 26,
  title: "Processes: the multiprocessing module and how processes start",
  subtitle: "Multiprocessing architecture, creating and joining processes, the process lifecycle and the start methods",
  intro: "Threads share memory and, in standard Python, take turns at running Python code. A process is different in the way that matters for calculation: it is a whole separate Python interpreter, with its own memory and its own GIL, so several processes really do run at the same time on several processors. The multiprocessing module gives processes an interface that looks very like threads. The differences are what this lesson is about: how a process starts, what it inherits, and the one line of code that every multiprocessing program must have.",
  objectives: ["Create, start and join a Process, and read its exit code", "Explain why a process needs the __main__ guard", "Describe the three start methods, spawn, fork and forkserver", "Say what a child process does and does not share with its parent", "Write target functions that processes can run"],
  parts: [
    part("process", "Process looks like Thread", 4,
      p("multiprocessing.Process takes a target and arguments, just as Thread does. start() launches a new interpreter that runs the target, join() waits for it, and exitcode is 0 after a normal end, or a negative signal number if the process was killed. Unlike threads, the child has its own memory, so a change it makes to a variable is not seen by the parent."),
      code(`import multiprocessing
import os

def work(n):
    print("child squared", n * n)

if __name__ == "__main__":
    process = multiprocessing.Process(target=work, args=(7,), name="worker")
    print(process.name, process.is_alive(), process.pid)

    process.start()
    process.join()

    print(process.exitcode, process.is_alive(), process.pid != os.getpid())`, `worker False None
child squared 49
0 False True`, { filename: "process_demo.py", note: "Before start, the process has no pid. The child printed its line, and finished with exit code 0, and it was a different operating-system process from the parent." }),
    ),
    part("guard", "The main guard is not optional", 3,
      p("Some start methods begin the child by importing the main module again. If the code that starts processes were at the top level, each child would import it, and start more children, without end. Python stops that with an error, and the cure is the guard you have used since Module 8: put the code that starts processes under if __name__ == \"__main__\":. Put the functions that the processes run at the top level of the module, where a child can find them by name."),
      code(`import multiprocessing

counter = {"value": 0}

def change():
    counter["value"] = 99

if __name__ == "__main__":
    p = multiprocessing.Process(target=change)
    p.start()
    p.join()
    print(counter["value"])`, "0", { filename: "separate_memory.py", note: "The child changed its own copy of the dictionary. The parent’s was untouched, which is the first thing to remember about processes: nothing is shared unless you share it on purpose." }),
    ),
    part("methods", "How a process starts", 4,
      p("There are three start methods. spawn starts a fresh interpreter and imports the main module, so the child begins clean, which is the slowest and the safest. fork copies the parent process at that moment, which is fast but copies everything, including locks that threads held, and is not safe in a program that has threads. forkserver starts a small server process early, and asks it to fork children, which avoids the dangers of forking a threaded program. The default depends on the platform and the version: spawn on Windows and macOS, and, in recent versions of Python, forkserver on Linux, where it used to be fork. Ask, and do not assume."),
      code(`import multiprocessing

if __name__ == "__main__":
    method = multiprocessing.get_start_method()
    print(method in ("spawn", "fork", "forkserver"))
    print(sorted(multiprocessing.get_all_start_methods())[0] in ("fork", "forkserver", "spawn"))

    context = multiprocessing.get_context("spawn")
    process = context.Process(target=print, args=("started with spawn",))
    process.start()
    process.join()`, `True
True
started with spawn`, { filename: "start_methods.py", note: "get_context gives a version of the module that uses one chosen method, which is the right way to choose, because it does not change the choice for the rest of the program." }),
      table(["Speed", "Child starts with"], ["spawn", "Slowest", "A clean interpreter, which imports the main module"], ["fork", "Fastest", "A copy of the parent’s memory, including its threads’ locks"], ["forkserver", "In between", "A copy of a small, clean server process"]),
      warn("Write code that works with spawn", "Code that works with every method works everywhere. That means: functions at the top level, arguments that can be pickled, no reliance on global state that the parent changed, and the main guard."),
    ),
    part("lifecycle", "Lifecycle, and stopping a process", 3,
      p("A process is created, started, running and finished, like a thread, and a finished process that has not been joined is a zombie until its parent collects it, so join every process. Unlike a thread, a process can be stopped from outside: terminate() sends it a signal that ends it, and the exit code is then the negative of the signal number. Use it as a last resort, because the process gets no chance to clean up."),
      code(`import multiprocessing
import time

if __name__ == "__main__":
    p = multiprocessing.Process(target=time.sleep, args=(5,))
    p.start()
    print(p.is_alive())
    p.terminate()
    p.join()
    print(p.is_alive(), p.exitcode < 0)`, `True
False True`, { filename: "terminate_demo.py", note: "The sleeping process was ended at once. On Windows the exit code is different, so the example prints only that it is negative on systems that use signals; there, it is 1, and the check would be False." }),
    ),
  ],
  mistakes: [
    t("Starting processes without the main guard", "With spawn or forkserver the child imports the module again, and the program fails or loops. Always use the guard."),
    t("Expecting the child to change the parent’s variables", "It has its own memory. Send results back with a queue, a pipe or the return value of a pool."),
    t("A target that is a lambda or a nested function", "The function must be found by name in the child, so it must be at the top level of a module."),
    t("Forgetting to join", "The child stays as a zombie, and its result may not be ready."),
    t("Assuming the default start method", "It differs by platform and version. Use get_context to choose."),
  ],
  exercises: [
    ex("predict-memory", "predict", "Whose list changed?", "What does this print?",
      `import multiprocessing

items = [1, 2, 3]

def add():
    items.append(4)

if __name__ == "__main__":
    p = multiprocessing.Process(target=add)
    p.start()
    p.join()
    print(items)`, "[1, 2, 3]", ["The child has its own copy."],
      `import multiprocessing

items = [1, 2, 3]

def add():
    items.append(4)

if __name__ == "__main__":
    p = multiprocessing.Process(target=add)
    p.start()
    p.join()
    print(items)`, "The child appended to its own list. The parent’s list is a separate object in separate memory.", { filename: "e1.py" }),
    ex("predict-exit", "predict", "The exit code", "What does this print?",
      `import multiprocessing
import sys

def quit_with_three():
    sys.exit(3)

if __name__ == "__main__":
    p = multiprocessing.Process(target=quit_with_three)
    p.start()
    p.join()
    print(p.exitcode)`, "3", ["sys.exit(3) ends the child with code 3."],
      `import multiprocessing
import sys

def quit_with_three():
    sys.exit(3)

if __name__ == "__main__":
    p = multiprocessing.Process(target=quit_with_three)
    p.start()
    p.join()
    print(p.exitcode)`, "The exit code of the child is available to the parent after join, which is how a parent finds out that a child failed.", { filename: "e2.py" }),
    ex("fix-guard", "fix", "A program that starts children without the guard", "This starts a process at the top level, which fails under spawn and forkserver. Add the guard, so that it prints done.",
      `import multiprocessing

def work():
    pass

p = multiprocessing.Process(target=work)
p.start()
p.join()
print("done")`, "done", ["Put the code that starts the process under the main guard."],
      `import multiprocessing

def work():
    pass

if __name__ == "__main__":
    p = multiprocessing.Process(target=work)
    p.start()
    p.join()
    print("done")`, "Under the guard, the child’s import of the module does not start more processes.", { filename: "e3.py", verify: false, reason: "The starting code fails on some start methods." }),
    ex("complete-context", "complete", "Choose the start method", "Replace the underscores with the function that gives a context that uses one chosen start method. It should print True.",
      `import multiprocessing

if __name__ == "__main__":
    context = multiprocessing.___("spawn")
    print(context.get_start_method() == "spawn")`, "True", ["It is get, and the word for a surrounding situation."],
      `import multiprocessing

if __name__ == "__main__":
    context = multiprocessing.get_context("spawn")
    print(context.get_start_method() == "spawn")`, "A context carries its own start method, so choosing it does not change anything for other code.", { filename: "e4.py" }),
    ex("build-run-in-process", "build", "Run a function in another process", "Write run_in_process(function, value) that runs function(value) in a child process, using a Queue to bring the result back, and returns it. run_in_process(square, 6) is 36, where square is a function at the top level. The function must raise any error that the child had.",
      `import multiprocessing

def square(n):
    return n * n

def divide_one_by(n):
    return 1 / n

def get_pid(_value):
    import os
    return os.getpid()

def run_in_process(function, value):
    ...

if __name__ == "__main__":
    print(run_in_process(square, 6))`, "36", ["The child function puts its result in the queue.", "Catch an exception in the child, and send it, to raise it in the parent."],
      `import multiprocessing

def square(n):
    return n * n

def divide_one_by(n):
    return 1 / n

def get_pid(_value):
    import os
    return os.getpid()

def _child(queue, function, value):
    try:
        queue.put(("ok", function(value)))
    except Exception as error:
        queue.put(("error", error))

def run_in_process(function, value):
    """Run function(value) in a child process, and return its result."""
    queue = multiprocessing.Queue()
    process = multiprocessing.Process(target=_child, args=(queue, function, value))
    process.start()
    status, payload = queue.get()
    process.join()
    if status == "error":
        raise payload
    return payload

if __name__ == "__main__":
    print(run_in_process(square, 6))`, "The queue brings the result back across the process boundary. Reading before joining avoids a hang if the result is large, and sending the exception lets the parent raise it.", { filename: "e5.py", starter: `import multiprocessing\n\n\ndef square(n):\n    return n * n\n\n\ndef divide_one_by(n):\n    return 1 / n\n\n\ndef get_pid(_value):\n    import os\n    return os.getpid()\n\n\ndef run_in_process(function, value):\n    """Run function(value) in a child process, and return its result."""\n    ...`, tests: `def test_result(self):\n    self.assertEqual(ex.run_in_process(ex.square, 6), 36)\n\ndef test_error_is_raised_in_the_parent(self):\n    with self.assertRaises(ZeroDivisionError):\n        ex.run_in_process(ex.divide_one_by, 0)\n\ndef test_runs_in_another_process(self):\n    import os\n    self.assertNotEqual(ex.run_in_process(ex.get_pid, None), os.getpid())` }),
    ex("challenge-pids", "challenge", "Prove that they are different processes", "Write child_pids(count) that starts count processes, each of which puts its own process id in a shared Queue, and returns the sorted list of ids that it received. For 3 processes, the ids are 3 different numbers, none of them the parent’s. Use a top-level function and the main guard.",
      `import multiprocessing
import os

def report(queue):
    ...

def child_pids(count):
    ...

if __name__ == "__main__":
    pids = child_pids(3)
    print(len(set(pids)) == 3, os.getpid() not in pids)`, "True True", ["os.getpid() gives the id of the current process.", "Read count items from the queue, and then join."],
      `import multiprocessing
import os

def report(queue):
    queue.put(os.getpid())

def child_pids(count):
    """Start count processes, and return the sorted process ids that they report."""
    queue = multiprocessing.Queue()
    processes = [multiprocessing.Process(target=report, args=(queue,)) for _ in range(count)]
    for process in processes:
        process.start()
    pids = sorted(queue.get() for _ in range(count))
    for process in processes:
        process.join()
    return pids

if __name__ == "__main__":
    pids = child_pids(3)
    print(len(set(pids)) == 3, os.getpid() not in pids)`, "Each child is a separate operating-system process, with its own id. A Queue is one of the ways to send data between processes, and the next lesson looks at the others.", { filename: "e6.py", starter: `import multiprocessing\nimport os\n\n\ndef report(queue):\n    """Put the id of the current process in the queue."""\n    ...\n\n\ndef child_pids(count):\n    """Start count processes, and return the sorted process ids that they report."""\n    ...`, tests: `def test_different_processes(self):\n    import os\n    pids = ex.child_pids(3)\n    self.assertEqual(len(set(pids)), 3)\n    self.assertNotIn(os.getpid(), pids)\n\ndef test_sorted(self):\n    pids = ex.child_pids(2)\n    self.assertEqual(pids, sorted(pids))` }),
  ],
  takeaways: ["A Process is a separate interpreter with its own memory and GIL, so processes run Python code in parallel.", "start, join, exitcode and terminate work like their thread relatives, and nothing is shared unless you share it.", "Code that starts processes needs the main guard, and targets must be top-level functions.", "spawn, fork and forkserver differ in speed and safety, and the default depends on platform and version.", "Write code that works under spawn, and it works everywhere."],
  next: { id: "m26-communication", connection: "Processes do not share memory, so they need other ways to talk. Next you meet queues, pipes, shared values and shared memory." },
  references: [{ title: "multiprocessing: process-based parallelism", author: "Python Software Foundation", url: "https://docs.python.org/3/library/multiprocessing.html", note: "Process, contexts and start methods." }],
});
