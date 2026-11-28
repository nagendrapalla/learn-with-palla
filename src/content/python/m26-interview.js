import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m26-interview", module: 26,
  title: "Module 26 interview questions: Multiprocessing and Parallel Computing",
  about: "multiprocessing and parallelism",
  basic: [
    a("Why use processes instead of threads for calculation?", "basic", ["Each process has its own interpreter and its own GIL, so processes run Python code in parallel on several processors. In the standard build, threads take turns."]),
    a("Why does multiprocessing code need the main guard?", "basic", ["With spawn and forkserver the child imports the main module again. Without the guard, each child would start more children."]),
    a("Do processes share memory?", "basic", ["No. Each has its own, and a change in a child is not seen by the parent. Data is shared by sending it, or with shared memory."]),
    a("What are the ways to send data between processes?", "basic", ["Queue and Pipe, which copy pickled messages; Value and Array in shared memory; a Manager that serves objects; and shared_memory blocks."]),
    a("What does a Pool do?", "basic", ["It starts a fixed number of workers once, and feeds them jobs with map, starmap or apply_async, and returns the results."]),
  ],
  intermediate: [
    a("What are the start methods?", "intermediate", ["spawn starts a clean interpreter, fork copies the parent, and forkserver forks from a small clean server. The default depends on the platform and version, so ask with get_start_method and choose with get_context."], code("import multiprocessing\n\nif __name__ == \"__main__\":\n    print(multiprocessing.get_start_method() in (\"spawn\", \"fork\", \"forkserver\"))", "True")),
    a("Why can’t you send a lambda to a worker?", "intermediate", ["Tasks are pickled, and pickle stores a function by its name. A lambda has no name that the worker can look up, so pickling fails. Use a function at the top level."]),
    a("What is a chunk size, and why does it matter?", "intermediate", ["The number of items sent to a worker together. Each item sent is pickled and copied, so for many small jobs a larger chunk size means less overhead."]),
    a("What is Amdahl’s law?", "intermediate", ["The best speed-up from n workers, when a fraction s of the program is serial, is 1 / (s + (1 - s) / n). The limit is 1 / s however many workers you add."]),
    a("What is a zombie process?", "intermediate", ["A child that has finished but has not been joined, so its entry stays in the process table. Join processes, or use a pool in a with statement."]),
  ],
  advanced: [
    a("Why is forking a program that has threads dangerous?", "advanced", ["The child gets a copy of the memory, including a lock that another thread held at that moment, and that thread does not exist in the child, so the lock is never released. Use spawn or forkserver."]),
    a("When is shared_memory better than a Queue?", "advanced", ["For large data, such as big arrays, because it avoids copying: all the processes see the same bytes. It needs a lock for writes, and must be closed in every process and unlinked once."]),
    a("How do you stop a process?", "advanced", ["Ask it to stop, with an Event it checks, and join it. terminate sends a signal that ends it at once, without clean-up, so use it as a last resort."]),
    a("How do you decide between threads, processes and asyncio?", "advanced", ["Waiting on a few things: threads. Waiting on very many connections: asyncio. Pure Python calculation: processes, with large jobs. Measure first, since overhead can make parallel code slower."]),
    a("How would you check that parallel code really helped?", "advanced", ["Run serial and parallel versions on the same input, check that the answers match, and compare the times as a relation, on a stated machine. Look at the serial fraction and at the overhead."]),
  ],
  takeaways: ["Explain why processes give parallelism and threads do not, for calculation.", "Explain the main guard, pickling and the start methods.", "Choose a way to share data, and a pool, with chunks.", "Use Amdahl’s law to set expectations.", "Name the traps of processes."],
  references: [{ title: "multiprocessing", author: "Python Software Foundation", url: "https://docs.python.org/3/library/multiprocessing.html", note: "The module, its contexts and programming guidelines." }, { title: "concurrent.futures", author: "Python Software Foundation", url: "https://docs.python.org/3/library/concurrent.futures.html", note: "ProcessPoolExecutor." }],
});
