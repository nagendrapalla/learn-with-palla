import { review, q, qs } from "./_kit.js";

export default review({
  id: "m31-review", module: 31,
  title: "Module 31 review: check yourself and build a bottleneck hunter",
  intro: "You have finished the five lessons of Module 31. This page pulls them together: a recap, a program that profiles a slow report, fixes it and proves the fix, a real-world case about the speed-up of Python 3.11, and a quiz.",
  objectives: ["Recall the main ideas of Module 31 without looking back", "Build a program that finds a bottleneck, fixes it, and proves the answer is unchanged and faster", "See what the Python 3.11 release notes say about speed, and how to read such claims", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m31-complexity", "m31-measuring", "m31-profiling", "m31-optimizing", "m31-practice"],
  notes: ["Work grows by big-O. Sets and dicts give fast lookups, and lists and nested loops do not.", "Repeat, take the minimum, check the answers, and compare relations.", "cProfile shows ncalls, tottime and cumtime. tracemalloc shows memory by line.", "Algorithm first, then less work, then built-ins, then less memory. Measure after each change."],
  project: {
    short: "a bottleneck hunter", block: {
      title: "Bottleneck hunter",
      goal: "Take a slow customer-report function, use the profiler to find where its time goes, replace it with a faster version, and show that the answers are identical and the new one is clearly faster.",
      requirements: ["Starts with a docstring, and each function has one", "make_orders makes repeatable data with a seeded random generator", "report_slow keeps a list of customers and searches it, and report_fast does one pass with a dictionary", "hottest runs a function under cProfile and returns the name of the function with the largest tottime among your own functions and generator expressions", "best_time takes the best of several runs", "main prints the number of customers, whether the answers match, the first record, the hottest function of the slow version, and whether the fast version is more than five times faster, and never the times themselves"],
      steps: ["Write make_orders with random.Random(7).", "Write report_slow in the obvious way.", "Profile it, and see which function takes the time.", "Write report_fast, and compare the answers.", "Write best_time, and print the five lines of the report."],
      starter: { filename: "bottleneck.py", code: `"""..."""\nimport cProfile\nimport pstats\nimport random\nimport time\n\n\ndef make_orders(count=3000, customers=400):\n    ...\n` },
      stretch: ["Print the profile with print_stats, and read it.", "Use tracemalloc to compare the memory of the two versions.", "Add an lru_cache to a function that is called with repeated arguments, and measure the hits."],
      solution: { filename: "bottleneck.py", output: `customers: 400
same answer: True
first: ('c0', 329)
hottest in the slow version: <genexpr>
fast version faster by more than 5x: True`, code: `"""Find a bottleneck with the profiler, fix it, and prove that the fix works."""
import cProfile
import pstats
import random
import time


def make_orders(count=3000, customers=400):
    """Make repeatable fake orders: (customer, amount)."""
    rng = random.Random(7)
    return [(f"c{rng.randrange(customers)}", rng.randrange(1, 100)) for _ in range(count)]


def report_slow(orders):
    """Total for each customer. Slow: it searches a list for every order."""
    customers = []
    for name, _ in orders:
        if name not in customers:
            customers.append(name)
    totals = []
    for name in customers:
        totals.append((name, sum(amount for who, amount in orders if who == name)))
    return sorted(totals)


def report_fast(orders):
    """The same report, with one pass and a dictionary."""
    totals = {}
    for name, amount in orders:
        totals[name] = totals.get(name, 0) + amount
    return sorted(totals.items())


def best_time(function, argument, repeats=3):
    best = None
    for _ in range(repeats):
        start = time.perf_counter()
        function(argument)
        elapsed = time.perf_counter() - start
        best = elapsed if best is None or elapsed < best else best
    return best


def hottest(function, argument):
    """Name of the function that spends most time in itself, from a profile."""
    profile = cProfile.Profile()
    profile.runcall(function, argument)
    stats = pstats.Stats(profile).stats
    mine = {key[2]: value[2] for key, value in stats.items() if key[0] == __file__ or key[2].startswith("<")}
    return max(mine, key=mine.get)


def main():
    orders = make_orders()
    slow, fast = report_slow(orders), report_fast(orders)
    print("customers:", len(fast))
    print("same answer:", slow == fast)
    print("first:", fast[0])
    print("hottest in the slow version:", hottest(report_slow, orders))
    print("fast version faster by more than 5x:", best_time(report_slow, orders) > 5 * best_time(report_fast, orders))


if __name__ == "__main__":
    main()` },
      solutionNote: "The profile points to the generator expression inside the loop, where the slow version scans all the orders for every customer. The fix is one pass with a dictionary, which turns O(customers × orders) into O(orders). The program checks that the answers are the same before it claims a speed-up. There are many correct answers.",
    },
  },
  real: {
    lead: "When Python 3.11 was released, the headline was speed. The way that the release notes describe it is a good model of how to read any performance claim. This module helps in four everyday ways.",
    helps: [
      { title: "Faster programs", text: "You can find the real bottleneck, and fix it, instead of guessing." },
      { title: "Scalable code", text: "You can see when an algorithm will not survive a larger input." },
      { title: "Honest claims", text: "You can report a speed-up with evidence, and the answers to match." },
      { title: "Reading the news", text: "You can read statements about a new Python version without over-trusting them." },
    ],
    title: "Reading a claim about speed",
    text: ["The release notes for Python 3.11 describe the interpreter as faster than 3.10. They give the speed-up as a range across their benchmark suite, and an average of about a quarter faster, and they say plainly that the result for any one program varies. The notes tie this to the specializing adaptive interpreter, described in PEP 659.", "Later releases carry the same care. The 3.13 notes introduce an experimental JIT compiler, with PEP 744 as the description, and say that it is off by default and not for production. The 3.14 notes describe free-threaded Python as officially supported, with a single-thread cost of roughly 5 to 10 percent.", "Notice how each statement is shaped: a figure with its benchmark, a range and not a promise, a status that says experimental or supported, and a note about the cost. That is the shape of an honest performance claim, and the shape that your own measurements should have."],
    takeaway: "A performance claim means something only with its workload, its range and its cost. Make your own claims in that form, and treat the claims of others the same way.",
    tryIt: ["Read the faster CPython section of the 3.11 release notes, and note how the figures are qualified.", "Time one of your own programs on two Python versions, if you have them.", "Rewrite a statement such as this is 10x faster so that it names the data, the machine and the method."],
  },
  takeaways: ["Algorithm and data structure choices decide how work grows.", "Measure fairly, profile to find the bottleneck, and change one thing at a time.", "Check the answers, and test speed with relations.", "Know the escape hatches, and what is changing in Python.", "Make and read performance claims with their workload and their range."],
  next: { id: "m31-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas." },
  references: [
    { title: "What’s New In Python 3.11: faster CPython", author: "Python Software Foundation", url: "https://docs.python.org/3/whatsnew/3.11.html", note: "The speed claims, with their qualifications." },
    { title: "PEP 659: specializing adaptive interpreter", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0659/", note: "How 3.11 got faster." },
  ],
  quiz: [
    q("concept", "What does O(n²) mean for doubling n?", ["Same work", "Twice the work", "Four times the work", "Eight times"], 2, "Nested loops over the same data."),
    q("concept", "Which has O(1) average lookup?", ["list", "set", "tuple", "str"], 1, "Hashing."),
    q("concept", "Which is best for removing from the front?", ["list.pop(0)", "deque.popleft()", "del list[0]", "list.remove"], 1, "deque is O(1) at both ends."),
    q("concept", "Which clock suits short intervals?", ["time.time", "time.perf_counter", "datetime.now", "time.ctime"], 1, "Monotonic and precise."),
    q("concept", "Why take the minimum of repeated timings?", ["It is the average", "Noise only adds time", "It is the median", "It is required"], 1, "The least disturbed run."),
    q("concept", "What does tottime measure?", ["Time with callees", "Time in the function itself", "Number of calls", "Memory"], 1, "cumtime includes callees."),
    q("concept", "Which module shows memory allocation by line?", ["cProfile", "tracemalloc", "timeit", "gc only"], 1, "Snapshots and statistics."),
    qs("A loop checks each of a million items against a list of banned words.", "What is the quick fix?", ["A faster CPU", "Make the banned words a set", "Use while", "Sort the items"], 1, "O(1) membership."),
    qs("A recursive function recomputes the same values again and again.", "Which tool helps?", ["threading", "functools.lru_cache", "a profiler only", "a bigger stack"], 1, "Memoization."),
    qs("A program is slow, and you have no idea why.", "What comes first?", ["Rewrite in C", "Profile it", "Add threads", "Use slots"], 1, "Measure first."),
    qs("A test fails on a slow machine because it requires under 10 ms.", "What is a better test?", ["Raise the limit", "Compare relations, with wide margins", "Delete it", "Run it twice"], 1, "Absolute times do not transfer."),
    q("advanced", "What do the Python 3.11 notes say about speed?", ["Every program is twice as fast", "A range of speed-ups with an average, and results vary by program", "Nothing changed", "It is slower"], 1, "Specializing adaptive interpreter."),
    q("advanced", "What is the status of the JIT in Python 3.13?", ["Default and stable", "Experimental, optional and off by default", "Removed", "Only for Windows"], 1, "PEP 744."),
    q("advanced", "Why can an optimisation be wrong even if it is faster?", ["It cannot", "It may change the answers, for example on edge cases", "Faster is always right", "It uses more lines"], 1, "Verify the answers."),
    q("advanced", "What limits the speed-up of making one part faster?", ["Nothing", "The share of time that part takes", "The CPU", "The language"], 1, "Amdahl’s law."),
  ],
});
