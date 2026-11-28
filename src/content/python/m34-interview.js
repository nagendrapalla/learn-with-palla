import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m34-interview", module: 34,
  title: "Module 34 interview questions: advanced Python",
  about: "advanced Python, across Level 3",
  basic: [
    a("When would you choose threads, processes or asyncio?", "basic", ["Threads for a modest amount of work that waits, or for blocking libraries. asyncio for very many connections or timers, with libraries that support await. Processes for calculation in pure Python. Measure first, and keep the simplest program that is fast enough."]),
    a("What does the GIL do?", "basic", ["In the standard build of CPython it lets one thread run Python bytecode at a time. It protects the interpreter’s data, not yours, and is released while waiting for input or output. Free-threaded builds remove it."]),
    a("What is a generator, and why use one for big data?", "basic", ["A function with yield that produces items one at a time, on demand. A pipeline of generators uses constant memory, however much data passes through it."]),
    a("How do you make a test of time-dependent code reliable?", "basic", ["Inject the clock, as a parameter or a function, so that the test can move time by hand. Do not sleep, and do not read the real time inside the code that you test."], code("now = [0.0]\nclock = lambda: now[0]\nnow[0] = 11\nprint(clock())", "11")),
    a("Why keep a simple version of a program next to the fast one?", "basic", ["It is the specification. A faster version is a win only if it gives the same answers, and the simple version lets you check that, including on edge cases."]),
  ],
  intermediate: [
    a("How do you prevent a race condition?", "intermediate", ["Do not share mutable data, or pass it through a queue, or protect each compound step with one lock, always taken in the same order. Compare the concurrent result with a serial one in tests."]),
    a("How do you limit how many tasks run at once?", "intermediate", ["A Semaphore in asyncio or threads, a fixed-size pool of workers, or a bounded queue with a fixed number of workers. A counter of active tasks can prove that the limit held."]),
    a("How do you save a file so that a crash cannot corrupt it?", "intermediate", ["Write the new content to a temporary file in the same folder, flush and fsync it, and replace the old file with os.replace, which is atomic."]),
    a("How do you implement an LRU cache?", "intermediate", ["An OrderedDict, with move_to_end on every use and popitem(last=False) to evict the oldest, or functools.lru_cache for the common case of a function. Add an expiry time with a deadline stored beside each value."]),
    a("How do you order tasks that depend on each other?", "intermediate", ["A topological sort of the dependency graph, with graphlib.TopologicalSorter. A cycle makes it impossible, and graphlib raises CycleError."]),
  ],
  advanced: [
    a("How would you speed up a slow program?", "advanced", ["Define a target, measure on realistic data, and profile to find the bottleneck. Change one thing, usually the algorithm or the data structure, then check that the answers are unchanged and the time improved. Only then consider caching, built-ins, processes or native code."]),
    a("How do you test concurrent code without flaky tests?", "advanced", ["Make the behaviour deterministic where possible, with barriers, injected clocks and sorted output. Compare with a serial reference. Test relations, such as a limit that was never exceeded, and not exact timings. Use wide margins."]),
    a("What are the risks of loading data and code from outside?", "advanced", ["Pickle can run code when loaded. Dynamic imports and exec run with your rights. Archives can write outside the target folder. Queries, paths, HTML and commands can be changed by input. Validate, use the safe API for each, and limit sizes."]),
    a("How would you design an event-driven system so that it stays understandable?", "advanced", ["Keep event names clear and documented, isolate handler failures, define the order of handlers, log what the bus does, and keep handlers small. The cost of loose coupling is that the flow is harder to see, so make it visible."]),
    a("What did you learn about moving work between processes?", "advanced", ["Arguments and results are copied by pickling, so jobs must be large enough, and results small. Functions must be defined at the top level. The main guard is required. Chunk the work, and use more chunks than workers to even out the load."]),
  ],
  takeaways: ["Choose the right concurrency tool, and explain the choice.", "Keep a serial specification, and compare faster versions with it.", "Make time and concurrency testable.", "Handle outside data with care.", "Follow the workflow of measuring, profiling, changing and checking."],
  references: [{ title: "concurrent.futures", author: "Python Software Foundation", url: "https://docs.python.org/3/library/concurrent.futures.html", note: "Thread and process pools." }, { title: "asyncio", author: "Python Software Foundation", url: "https://docs.python.org/3/library/asyncio.html", note: "Coroutines and tasks." }],
});
