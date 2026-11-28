import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m25-interview", module: 25,
  title: "Module 25 interview questions: Multithreading and Concurrency",
  about: "threads and concurrency",
  basic: [
    a("What is the difference between concurrency and parallelism?", "basic", ["Concurrency is having several tasks in progress in the same period, perhaps taking turns on one processor. Parallelism is running them at the same instant on several processors. Concurrency is about structure, and parallelism is about execution."]),
    a("What is the difference between a process and a thread?", "basic", ["A process has its own memory, and a thread is a path of execution inside a process that shares the process’s memory with its other threads. Threads are lighter and share data easily, which is also what makes them dangerous."]),
    a("What is a race condition?", "basic", ["A bug in which the result depends on the order in which threads interleave. For instance, two threads that read a counter, add one and write it back can lose an update. A lock around the whole read-and-write fixes it."]),
    a("What does join do?", "basic", ["It waits for a thread to finish. Without it, the main thread may use results that are not ready yet, or exit while work is unfinished."]),
    a("What is the GIL?", "basic", ["The global interpreter lock, which lets only one thread execute Python bytecode at a time in the standard build of CPython. It protects the interpreter’s internals. It is released while a thread waits for input or output."]),
  ],
  intermediate: [
    a("When do threads speed up a Python program, and when not?", "intermediate", ["They help when the program spends its time waiting for network, disk or database, because the GIL is released while waiting. They do not help pure Python calculation in the standard build, because only one thread runs bytecode at a time. For that, use processes."]),
    a("What is a deadlock, and how do you avoid it?", "intermediate", ["Threads that each hold something that another needs, and wait for ever, as when two locks are taken in opposite orders. Avoid it by taking locks in one fixed order, holding them briefly, and using timeouts."], code("import threading\n\nlock = threading.Lock()\nlock.acquire()\nprint(lock.acquire(timeout=0.01))", "False")),
    a("What is the difference between Lock and RLock?", "intermediate", ["A Lock cannot be acquired again by the thread that holds it, which would block for ever. An RLock counts acquisitions by its owner, so the same thread can take it several times, as when methods call each other."]),
    a("How do threads communicate safely?", "intermediate", ["With a queue.Queue, which does its own locking. A producer puts items and consumers get them, with a sentinel to stop. This avoids sharing mutable data, and is simpler than locks and conditions."]),
    a("What does a Future represent?", "intermediate", ["The eventual result of a task submitted to an executor. result() waits and returns it, or raises the task’s exception in the caller, exception() returns the error, and add_done_callback and cancel are available."]),
    a("Why use ThreadPoolExecutor instead of creating threads yourself?", "intermediate", ["It limits the number of threads, reuses them, and gives futures that carry results and errors, and a with statement shuts it down. The same interface exists for processes."]),
  ],
  advanced: [
    a("Does the GIL make Python code thread-safe?", "advanced", ["No. It stops the interpreter’s own data from being corrupted. A thread can lose the GIL between bytecode instructions, so a compound operation such as counter += 1 on shared data is still a race. Use locks or queues."]),
    a("What is free-threaded Python?", "advanced", ["A build of CPython without the GIL, so that threads can run Python code in parallel. It was experimental in 3.13 and is officially supported in 3.14, with a single-threaded cost of roughly 5 to 10 percent, and it is optional. Code that relied on the GIL for correctness may break, so shared data needs real locks."]),
    a("How do you stop a thread?", "advanced", ["You cannot kill one from outside. Give it an Event or a flag that it checks regularly, ideally with a wait that doubles as the pause, and have the main thread set it and join."]),
    a("What is back-pressure, and how does a bounded queue provide it?", "advanced", ["Making a fast producer slow down when consumers cannot keep up. A queue with maxsize makes put wait when it is full, so memory use stays bounded."]),
    a("How would you find a race condition?", "advanced", ["Run the code with many threads and a lowered switch interval, with sys.setswitchinterval, repeat the test many times, check invariants, such as a total, and review every access to shared data for a common lock. Tools that detect races exist for other languages, and in Python careful design and testing under load are the main defences."]),
  ],
  takeaways: ["Explain concurrency and parallelism, processes and threads.", "Explain races and deadlocks, and the tools that prevent them.", "Choose between threads, processes and asyncio for a task.", "Explain the GIL, and the status of free-threaded Python.", "Describe producers, consumers, queues and futures."],
  references: [{ title: "threading and concurrent.futures", author: "Python Software Foundation", url: "https://docs.python.org/3/library/concurrent.futures.html", note: "Executors and futures, and threading for the lower level." }, { title: "PEP 703", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0703/", note: "Making the GIL optional." }],
});
