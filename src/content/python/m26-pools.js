// Module 26, Lesson 138: Process pools.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m26-pools", n: 138, module: 26,
  title: "Process pools: Pool and ProcessPoolExecutor",
  subtitle: "Multiprocessing pools, map, starmap and apply_async, chunks, initializers, ProcessPoolExecutor and error handling",
  intro: "Starting a process for every job is slow, and managing queues by hand is tedious. A process pool starts a fixed number of workers once, and feeds them jobs. The multiprocessing module has Pool, and concurrent.futures has ProcessPoolExecutor, with the same interface as the thread pool of Module 25. This is the tool to reach for when you have calculation to spread over processors.",
  objectives: ["Use Pool.map, starmap and apply_async", "Use ProcessPoolExecutor with submit, map and as_completed", "Choose a chunk size, and say why it matters", "Prepare each worker with an initializer", "Handle errors, and know what can be sent to a worker"],
  parts: [
    part("pool", "Pool: map and friends", 4,
      p("Pool(n) starts n workers. map(function, items) splits the items over the workers, and returns the results in order. starmap unpacks each item as arguments. apply_async runs one call and returns an AsyncResult, whose get waits for the answer, with an optional timeout. imap_unordered gives results as they finish. Always use the pool in a with statement, under the main guard."),
      code(`import multiprocessing

def square(n):
    return n * n

def add(a, b):
    return a + b

if __name__ == "__main__":
    with multiprocessing.Pool(2) as pool:
        print(pool.map(square, range(5)))
        print(pool.starmap(add, [(1, 2), (3, 4)]))
        result = pool.apply_async(square, (5,))
        print(result.get(timeout=5), result.ready())
        print(sorted(pool.imap_unordered(square, range(4))))`, `[0, 1, 4, 9, 16]
[3, 7]
25 True
[0, 1, 4, 9]`, { filename: "pool_demo.py", note: "map kept the order. imap_unordered gives results in any order, so the example sorts them. The function must be defined at the top level, so that the worker can find it by name." }),
    ),
    part("executor", "ProcessPoolExecutor", 3,
      p("ProcessPoolExecutor is the same idea with the futures interface you know from threads: submit gives a Future, map keeps the order, as_completed yields in finishing order, and an error in a task comes out of result in the caller. Code written for a ThreadPoolExecutor often changes by one word."),
      code(`from concurrent.futures import ProcessPoolExecutor, as_completed

def square(n):
    return n * n

def check(n):
    if n == 2:
        raise ValueError("bad input")
    return n

if __name__ == "__main__":
    with ProcessPoolExecutor(2) as pool:
        print(list(pool.map(square, range(4))))
        futures = [pool.submit(square, n) for n in range(3)]
        print(sorted(f.result() for f in as_completed(futures)))
        print(type(pool.submit(check, 2).exception()).__name__)`, `[0, 1, 4, 9]
[0, 1, 4]
ValueError`, { filename: "executor_demo.py", note: "The exception was raised in a worker process, pickled and sent back, and kept in the future." }),
    ),
    part("chunks", "Chunks, and what can be sent", 4,
      p("Every item sent to a worker is pickled and copied, and so is every result. For many small jobs, that cost can be larger than the work itself. The cure is the chunk size: map(function, items, chunksize=100) sends the items to the workers in groups, so the cost is paid once for each group. The same rule applies to what you send: functions must be at the top level, and arguments must be picklable. A lambda is not."),
      code(`from concurrent.futures import ProcessPoolExecutor

def double(n):
    return n * 2

if __name__ == "__main__":
    with ProcessPoolExecutor(2) as pool:
        print(list(pool.map(double, range(10), chunksize=5)))
        try:
            pool.submit(lambda: 1).result()
        except Exception as error:
            print(type(error).__name__)`, `[0, 2, 4, 6, 8, 10, 12, 14, 16, 18]
PicklingError`, { filename: "chunks_demo.py", note: "The lambda cannot be sent, because pickle stores functions by name, and a lambda has none that can be found. The name of the error class is PicklingError in the versions tested here." }),
      warn("Parallel is not always faster", "A job that takes a microsecond is slower in a pool, because of the copying. Parallelism pays when each job is large, or when jobs are batched by a chunk size."),
    ),
    part("init", "Preparing each worker", 3,
      p("Some set-up is costly, such as loading a model, or opening a connection, and should happen once for each worker, and not for each job. Pool takes an initializer and initargs, which run in each worker as it starts, and which usually store the result in a global variable of that worker. ProcessPoolExecutor has the same two parameters."),
      code(`import multiprocessing

CONFIG = None

def setup(value):
    global CONFIG
    CONFIG = value

def read_config(_):
    return CONFIG

if __name__ == "__main__":
    with multiprocessing.Pool(2, initializer=setup, initargs=(7,)) as pool:
        print(pool.map(read_config, range(3)))`, "[7, 7, 7]", { filename: "initializer_demo.py", note: "Each worker ran setup(7) once when it started, and every job found CONFIG ready." }),
    ),
  ],
  mistakes: [
    t("Using a lambda or a nested function as the task", "It cannot be pickled. Define the function at the top level."),
    t("Tiny jobs, no chunk size", "The copying costs more than the work. Batch the jobs."),
    t("No main guard", "Under spawn or forkserver, the module is imported again in each worker."),
    t("Sending large objects with every job", "Each is copied. Use an initializer, or shared memory."),
    t("Expecting global changes to come back", "A worker changes its own copy. Return values instead."),
  ],
  exercises: [
    ex("predict-map", "predict", "Order of results", "What does this print?",
      `import multiprocessing

def neg(n):
    return -n

if __name__ == "__main__":
    with multiprocessing.Pool(2) as pool:
        print(pool.map(neg, [1, 2, 3]))`, "[-1, -2, -3]", ["map keeps the order."],
      `import multiprocessing

def neg(n):
    return -n

if __name__ == "__main__":
    with multiprocessing.Pool(2) as pool:
        print(pool.map(neg, [1, 2, 3]))`, "The results come back in the order of the inputs.", { filename: "e1.py" }),
    ex("predict-error", "predict", "Where does the error appear?", "What does this print?",
      `import multiprocessing

def f(n):
    return 1 // n

if __name__ == "__main__":
    with multiprocessing.Pool(1) as pool:
        try:
            pool.map(f, [1, 0])
        except ZeroDivisionError:
            print("caught")`, "caught", ["The error is sent back to the caller."],
      `import multiprocessing

def f(n):
    return 1 // n

if __name__ == "__main__":
    with multiprocessing.Pool(1) as pool:
        try:
            pool.map(f, [1, 0])
        except ZeroDivisionError:
            print("caught")`, "An error in a worker is pickled and raised again in the caller.", { filename: "e2.py" }),
    ex("fix-lambda", "fix", "A task that cannot be sent", "This fails because a lambda cannot be pickled. Replace it with a top-level function, so that it prints [2, 4, 6].",
      `import multiprocessing

if __name__ == "__main__":
    with multiprocessing.Pool(2) as pool:
        print(pool.map(lambda n: n * 2, [1, 2, 3]))`, "[2, 4, 6]", ["Define def double(n) above the guard."],
      `import multiprocessing

def double(n):
    return n * 2

if __name__ == "__main__":
    with multiprocessing.Pool(2) as pool:
        print(pool.map(double, [1, 2, 3]))`, "A function defined at the top level is stored by name, and a worker can find it.", { filename: "e3.py", verify: false, reason: "The starting code fails on purpose." }),
    ex("complete-starmap", "complete", "Several arguments", "Replace the underscores with the Pool method that unpacks each tuple as arguments. It should print [3, 7].",
      `import multiprocessing

def add(a, b):
    return a + b

if __name__ == "__main__":
    with multiprocessing.Pool(2) as pool:
        print(pool.___(add, [(1, 2), (3, 4)]))`, "[3, 7]", ["Its name starts with star."],
      `import multiprocessing

def add(a, b):
    return a + b

if __name__ == "__main__":
    with multiprocessing.Pool(2) as pool:
        print(pool.starmap(add, [(1, 2), (3, 4)]))`, "starmap calls add(*item) for each item.", { filename: "e4.py" }),
    ex("build-parallel-sum", "build", "Sum in chunks", "Write parallel_sum_squares(numbers, workers=2) that splits the numbers into one chunk for each worker, sums the squares of each chunk in a ProcessPoolExecutor, and adds up the partial sums. For range(10) the answer is 285. Use a top-level helper.",
      `from concurrent.futures import ProcessPoolExecutor

def sum_squares(chunk):
    ...

def parallel_sum_squares(numbers, workers=2):
    ...

if __name__ == "__main__":
    print(parallel_sum_squares(range(10)))`, "285", ["Make a list, and slice it into parts.", "Send each part to a worker with map."],
      `from concurrent.futures import ProcessPoolExecutor

def sum_squares(chunk):
    return sum(n * n for n in chunk)

def parallel_sum_squares(numbers, workers=2):
    """Sum the squares of the numbers, with the work shared between processes."""
    numbers = list(numbers)
    size = max(1, -(-len(numbers) // workers))
    chunks = [numbers[i:i + size] for i in range(0, len(numbers), size)]
    with ProcessPoolExecutor(max_workers=workers) as pool:
        return sum(pool.map(sum_squares, chunks))

if __name__ == "__main__":
    print(parallel_sum_squares(range(10)))`, "One chunk for each worker means that the copying is paid only a few times, and each worker has a good amount of work.", { filename: "e5.py", starter: `from concurrent.futures import ProcessPoolExecutor\n\n\ndef sum_squares(chunk):\n    """Sum the squares of the numbers in a chunk."""\n    ...\n\n\ndef parallel_sum_squares(numbers, workers=2):\n    """Sum the squares of the numbers, with the work shared between processes."""\n    ...`, tests: `def test_range(self):\n    self.assertEqual(ex.parallel_sum_squares(range(10)), 285)\n\ndef test_empty(self):\n    self.assertEqual(ex.parallel_sum_squares([]), 0)\n\ndef test_more_workers_than_items(self):\n    self.assertEqual(ex.parallel_sum_squares([3], workers=4), 9)` }),
    ex("challenge-safe-map", "challenge", "Collect results and errors", "Write safe_map(function, items) that runs the function over the items in a process pool, and returns two lists: the results of the items that worked, in order, and a list of (item, error message) for the items that failed. Use a top-level function that catches the error inside the worker, so that one failure never stops the rest.",
      `import multiprocessing

def attempt(args):
    ...

def safe_map(function, items):
    ...

def inverse(n):
    return 1 / n

if __name__ == "__main__":
    print(safe_map(inverse, [1, 0, 2]))`, "([1.0, 0.5], [(0, 'division by zero')])", ["Send (function, item) pairs, and return a tuple saying what happened.", "A function that is sent must be at the top level."],
      `import multiprocessing

def attempt(args):
    function, item = args
    try:
        return item, True, function(item)
    except Exception as error:
        return item, False, str(error)

def safe_map(function, items):
    """Run function over items in a pool. Return (results, failures)."""
    with multiprocessing.Pool(2) as pool:
        outcomes = pool.map(attempt, [(function, item) for item in items])
    results = [value for _, ok, value in outcomes if ok]
    failures = [(item, value) for item, ok, value in outcomes if not ok]
    return results, failures

def inverse(n):
    return 1 / n

if __name__ == "__main__":
    print(safe_map(inverse, [1, 0, 2]))`, "Catching inside the worker turns an error into ordinary data, so map completes, and the caller decides what to do with the failures.", { filename: "e6.py", starter: `import multiprocessing\n\n\ndef attempt(args):\n    """Call function(item) and report what happened."""\n    ...\n\n\ndef safe_map(function, items):\n    """Run function over items in a pool. Return (results, failures)."""\n    ...\n\n\ndef inverse(n):\n    return 1 / n`, tests: `def test_mixed(self):\n    self.assertEqual(ex.safe_map(ex.inverse, [1, 0, 2]), ([1.0, 0.5], [(0, "division by zero")]))\n\ndef test_all_good(self):\n    self.assertEqual(ex.safe_map(ex.inverse, [1, 4]), ([1.0, 0.25], []))\n\ndef test_all_bad(self):\n    results, failures = ex.safe_map(ex.inverse, [0, 0])\n    self.assertEqual(results, [])\n    self.assertEqual(len(failures), 2)` }),
  ],
  takeaways: ["A pool starts workers once, and feeds them jobs. Pool and ProcessPoolExecutor do the same job with two interfaces.", "map keeps order, imap_unordered and as_completed give results as they finish.", "Items and results are pickled, so tasks must be top-level functions with picklable arguments.", "A chunk size amortises the copying for many small jobs.", "An initializer prepares each worker once, and errors come back to the caller."],
  next: { id: "m26-parallel-practice", connection: "The last lesson of the module asks the honest question: when does parallelism pay, and how do you avoid its traps?" },
  references: [{ title: "multiprocessing.pool", author: "Python Software Foundation", url: "https://docs.python.org/3/library/multiprocessing.html#module-multiprocessing.pool", note: "Pool and AsyncResult." }, { title: "ProcessPoolExecutor", author: "Python Software Foundation", url: "https://docs.python.org/3/library/concurrent.futures.html#processpoolexecutor", note: "The executor interface for processes." }],
});
