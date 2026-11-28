import { review, q, qs } from "./_kit.js";

export default review({
  id: "m26-review", module: 26,
  title: "Module 26 review: check yourself and build a parallel prime counter",
  intro: "You have finished the four lessons of Module 26. This page pulls them together: a recap, a program that counts primes in serial and in parallel, a real-world case about a change to the default start method, and a quiz.",
  objectives: ["Recall the main ideas of Module 26 without looking back", "Build a program that splits work over processes and checks the answer", "See how Python changed its default start method, and why", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m26-processes-basics", "m26-communication", "m26-pools", "m26-parallel-practice"],
  notes: ["A process has its own memory and GIL. Use the main guard, top-level targets, and know the start methods.", "Queue and Pipe copy, Value and Array share with a lock, a Manager serves objects, and shared_memory avoids copying.", "Pools start workers once. map keeps order, chunks cut the overhead, and tasks must be picklable.", "Amdahl’s law gives the ceiling. Measure on the same input, and compare as a relation."],
  project: {
    short: "a parallel prime counter", block: {
      title: "Parallel prime counter",
      goal: "Count the primes below 300,000 in serial and in a process pool, and check that the answers agree. The two functions measure their time, but the program does not print it, because times change from machine to machine and from run to run.",
      requirements: ["Starts with a docstring, and each function has one", "is_prime(n) tests by trial division, using odd divisors up to the square root", "count_primes(bounds) counts the primes in a half-open range, given as a tuple, so that it can be mapped", "split(start, stop, parts) cuts a range into nearly equal ranges", "run_serial and run_parallel return the total and the seconds taken", "The program prints the total, whether the answers are the same, the number of pieces for eight parts, and the number of workers"],
      steps: ["Write is_prime, and test it on small numbers.", "Write count_primes and split.", "Write run_serial, and then run_parallel with ProcessPoolExecutor and map.", "Compare the two, and print the four lines.", "Put the program under the main guard."],
      starter: { filename: "prime_counter.py", code: `"""..."""\nimport time\nfrom concurrent.futures import ProcessPoolExecutor\n\n\ndef is_prime(n):\n    ...\n` },
      stretch: ["Try different numbers of pieces, and find where adding more stops helping.", "Print the speed-up, and compare it with Amdahl’s law for your serial fraction.", "Replace the pool with threads, and observe what the GIL does."],
      solution: { filename: "prime_counter.py", output: `primes below 300000 = 25997
same answer: True
pieces: 8
workers: 2`, code: `"""Count primes in a range, in serial and in parallel, and compare the two."""
import time
from concurrent.futures import ProcessPoolExecutor


def is_prime(n):
    """Return True if n is a prime number."""
    if n < 2:
        return False
    if n % 2 == 0:
        return n == 2
    divisor = 3
    while divisor * divisor <= n:
        if n % divisor == 0:
            return False
        divisor += 2
    return True


def count_primes(bounds):
    """Count the primes in the half-open range [start, stop)."""
    start, stop = bounds
    return sum(1 for n in range(start, stop) if is_prime(n))


def split(start, stop, parts):
    """Split [start, stop) into parts nearly equal ranges."""
    size = -(-(stop - start) // parts)
    return [(a, min(a + size, stop)) for a in range(start, stop, size)]


def run_serial(start, stop):
    began = time.perf_counter()
    total = count_primes((start, stop))
    return total, time.perf_counter() - began


def run_parallel(start, stop, workers):
    began = time.perf_counter()
    with ProcessPoolExecutor(max_workers=workers) as pool:
        total = sum(pool.map(count_primes, split(start, stop, workers * 4)))
    return total, time.perf_counter() - began


def main():
    start, stop = 0, 300_000
    serial_total, serial_time = run_serial(start, stop)
    workers = 2
    parallel_total, parallel_time = run_parallel(start, stop, workers)
    print("primes below", stop, "=", serial_total)
    print("same answer:", serial_total == parallel_total)
    print("pieces:", len(split(start, stop, 8)))
    print("workers:", workers)


if __name__ == "__main__":
    main()` },
      solutionNote: "The range is cut into more pieces than workers, so that an uneven piece does not leave a worker idle. The tasks are functions at the top level, so they can be pickled. The times are measured but not printed, because they change on every run and depend on what else the machine is doing. Print the speed-up as the first stretch goal to see how much the pool helped. There are many correct answers.",
    },
  },
  real: {
    lead: "The default way of starting processes in Python has changed over the years, and the reasons connect directly to this module. This module helps in four everyday ways.",
    helps: [
      { title: "Using every processor", text: "Pools turn a many-core machine into a faster program, for the right kind of work." },
      { title: "Fewer surprises", text: "You know why code must be picklable, guarded and free of shared globals." },
      { title: "Honest expectations", text: "Amdahl’s law and measurement tell you when parallelism will help." },
      { title: "Portable code", text: "Code that works with every start method works on every system." },
    ],
    title: "The default start method changes",
    text: ["For years, the default on Linux was fork, which is fast, and spawn on Windows and macOS. The release notes for Python 3.14 record a change: the default start method on POSIX platforms other than macOS became forkserver, in place of fork. The multiprocessing documentation explains the concern behind it: forking a process that has threads can copy a lock in a locked state, and the child can then deadlock.", "The practical lesson is that code relying on the default behaviour of fork, such as using globals that the parent set up, stopped working for some people when they upgraded. Code that works under every start method does not have the problem. This is why this module taught top-level functions, picklable arguments, initializers and the main guard."],
    takeaway: "Defaults change between versions. Write code that does not depend on them, and choose the start method yourself with get_context when it matters.",
    tryIt: ["Print multiprocessing.get_start_method() on your machine.", "Run one of your programs with each start method, using get_context.", "Look for globals that a worker needs, and move their set-up into an initializer."],
  },
  takeaways: ["Processes give parallel Python, with separate memory.", "Data crosses the boundary by copying, or by shared memory.", "Pools and chunks keep the overhead low.", "Amdahl’s law and measurement keep expectations honest.", "Code that works under every start method is portable."],
  next: { id: "m26-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas." },
  references: [
    { title: "What’s New In Python 3.14", author: "Python Software Foundation", url: "https://docs.python.org/3/whatsnew/3.14.html", note: "The change of the default start method." },
    { title: "multiprocessing: contexts and start methods", author: "Python Software Foundation", url: "https://docs.python.org/3/library/multiprocessing.html#contexts-and-start-methods", note: "The three methods and their trade-offs." },
  ],
  quiz: [
    q("concept", "Why do processes run Python code in parallel?", ["They share the GIL", "Each has its own interpreter and GIL", "They use threads inside", "They are faster at everything"], 1, "Separate interpreters."),
    q("concept", "What is the main guard for?", ["Speed", "To stop children that import the module from starting more children", "Security", "Style"], 1, "if __name__ == \"__main__\"."),
    q("concept", "What happens to a global changed in a child?", ["The parent sees it", "Only the child sees it", "It is deleted", "It becomes shared"], 1, "Separate memory."),
    q("concept", "Which sends a copy of a message?", ["Value", "Queue", "shared_memory", "Array"], 1, "Queue and Pipe pickle and copy."),
    q("concept", "What does Pool.map return?", ["Results as they finish", "Results in the order of the inputs", "A future", "Nothing"], 1, "imap_unordered is the unordered one."),
    q("concept", "Which cannot be sent to a worker?", ["A top-level function", "A lambda", "A list of numbers", "A string"], 1, "A lambda cannot be pickled."),
    q("concept", "What does a larger chunk size reduce?", ["Memory", "Per-item overhead", "Correctness", "The number of workers"], 1, "Fewer, larger transfers."),
    qs("A pool is slower than the plain loop, and each job takes microseconds.", "What is the likely cause?", ["Too few workers", "The copying and scheduling cost more than the work", "The GIL", "A bug in map"], 1, "Batch the jobs."),
    qs("A program is 20 percent serial.", "What is the highest possible speed-up?", ["2", "5", "20", "Unlimited"], 1, "1 / 0.2."),
    qs("Workers must each load a large model.", "Where should it be loaded?", ["In every job", "In an initializer, once for each worker", "In the parent only", "In a lambda"], 1, "Initializers run once."),
    qs("A forked child hangs on a lock.", "What is a likely cause?", ["A full disk", "The parent had threads, and a lock was held when forking", "Too many workers", "A sleep"], 1, "Use spawn or forkserver."),
    q("advanced", "What does the 3.14 release notes’ start-method change say?", ["The default on POSIX other than macOS became forkserver", "fork was removed", "spawn was removed", "Windows uses fork"], 0, "Fork is still available."),
    q("advanced", "What must be done with a shared_memory block?", ["Nothing", "Close in every process, and unlink once", "Pickle it", "Delete the file by hand"], 1, "Otherwise it outlives the program."),
    q("advanced", "How should a speed-up be tested automatically?", ["By exact seconds", "By checking the answers match, and comparing as a relation", "By printing the times", "It cannot be tested"], 1, "Times differ between machines."),
    q("advanced", "Which has the same interface as ThreadPoolExecutor?", ["Pool", "ProcessPoolExecutor", "Manager", "Queue"], 1, "Change one word."),
  ],
});
