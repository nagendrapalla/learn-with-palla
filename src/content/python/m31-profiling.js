// Module 31, Lesson 160: Profiling time and memory.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m31-profiling", n: 160, module: 31,
  title: "Profiling: finding where the time and the memory go",
  subtitle: "cProfile and pstats, reading a profile, call counts and cumulative time, tracemalloc snapshots and finding the bottleneck",
  intro: "Programmers are famously bad at guessing which part of a program is slow. A profiler removes the guessing: it records how many times each function was called and how long was spent in it. The usual finding is that a tiny part of the code takes nearly all of the time, and that is the only part worth changing. This lesson teaches you to read a profile, and to look at memory in the same way.",
  objectives: ["Profile a function with cProfile, and read ncalls, tottime and cumtime", "Sort and filter a profile with pstats", "Tell the difference between time in a function and time in what it calls", "Find the lines that allocate most memory with tracemalloc", "Follow the loop: measure, find the bottleneck, change one thing, measure again"],
  parts: [
    part("cprofile", "cProfile and pstats", 4,
      p("cProfile records every function call. Profile.runcall(function) runs a function under the profiler. pstats.Stats then lets you sort and print: ncalls is how many times a function was called, tottime is time spent in the function itself, and cumtime includes the time of everything it called. Sorting by cumulative time shows which top-level steps are expensive, and sorting by tottime shows which function does the work itself. The numbers change on every run, so the example reads the structure, and not the times."),
      code(`import cProfile
import pstats

def slow():
    return sum(i * i for i in range(2000))

def fast():
    return 1

def main():
    for _ in range(20):
        slow()
    fast()

profile = cProfile.Profile()
profile.runcall(main)
stats = {key[2]: value for key, value in pstats.Stats(profile).stats.items()}

print(stats["slow"][0], stats["fast"][0])
print(stats["slow"][3] > stats["fast"][3])

report = pstats.Stats(profile).sort_stats("cumulative")
print(type(report).__name__)`, `20 1
True
Stats`, { filename: "profile_demo.py", note: "The first two numbers of each entry are the call counts: slow was called twenty times, fast once. Entry [3] is the cumulative time. Calling report.print_stats(3) would write a table with the columns ncalls, tottime, cumtime and the function name, but its numbers change on every run, so the example does not print it." }),
      sh(`python -m cProfile -s cumulative myprogram.py`, "You can also profile a whole program from the command line, sorted by cumulative time."),
    ),
    part("reading", "Reading a profile", 4,
      ul(
        t("ncalls", "How many times the function ran. A cheap function called millions of times can be the bottleneck."),
        t("tottime", "Time inside the function body, not counting its callees. A large value means the function itself is slow."),
        t("cumtime", "Time including everything the function called. Use it to find the expensive branch of the call tree."),
        t("Start at the top, by cumulative time", "Find the expensive step, then look inside it by tottime."),
        t("Profiling slows the program", "Each call is recorded, so a profile shows proportions, and not real timings."),
      ),
      note("The 80/20 rule is real", "Usually a few functions account for most of the time. Make those faster, and leave the rest alone. Optimising code that takes two percent of the time cannot make the program more than two percent faster."),
    ),
    part("memory", "Memory with tracemalloc", 4,
      p("tracemalloc, from Module 23, also answers where memory goes. Start it, run the code, take a snapshot, and ask for statistics by line number. Each entry has the size in bytes, and the number of allocations, for a line of source. To find growth, take two snapshots and compare them."),
      code(`import tracemalloc

tracemalloc.start()
data = [bytes(1000) for _ in range(100)]
snapshot = tracemalloc.take_snapshot()
top = snapshot.statistics("lineno")[0]
print(top.size >= 100_000, top.count >= 100)
tracemalloc.stop()`, "True True", { filename: "memory_profile.py", note: "The hundred byte strings of a thousand bytes each show as one line with more than a hundred thousand bytes and at least a hundred allocations. Which file and line it points at is in top.traceback." }),
    ),
  ],
  mistakes: [
    t("Optimising by guessing", "Profile first. The slow part is rarely where you expect."),
    t("Confusing tottime with cumtime", "tottime is the function itself, and cumtime includes its callees."),
    t("Trusting profile timings as real timings", "The profiler adds overhead. Use it for proportions, and use timeit for real times."),
    t("Profiling with tiny inputs", "Use the sizes that your program really sees."),
    t("Changing many things at once", "Change one thing, and measure again, so you know what helped."),
  ],
  exercises: [
    ex("predict-calls", "predict", "How many calls?", "What does this print?",
      `import cProfile
import pstats

def helper():
    pass

def main():
    for _ in range(7):
        helper()

p = cProfile.Profile()
p.runcall(main)
stats = {k[2]: v for k, v in pstats.Stats(p).stats.items()}
print(stats["helper"][0], stats["main"][0])`, "7 1", ["The first value is the call count."],
      `import cProfile
import pstats

def helper():
    pass

def main():
    for _ in range(7):
        helper()

p = cProfile.Profile()
p.runcall(main)
stats = {k[2]: v for k, v in pstats.Stats(p).stats.items()}
print(stats["helper"][0], stats["main"][0])`, "The profiler counted each call, seven to helper and one to main.", { filename: "e1.py" }),
    ex("predict-cumulative", "predict", "A caller costs at least its callee", "What does this print?",
      `import cProfile
import pstats

def inner():
    return sum(range(50000))

def outer():
    return inner()

p = cProfile.Profile()
p.runcall(outer)
stats = {k[2]: v for k, v in pstats.Stats(p).stats.items()}
print(stats["outer"][3] >= stats["inner"][3])`, "True", ["Cumulative time includes the callee."],
      `import cProfile
import pstats

def inner():
    return sum(range(50000))

def outer():
    return inner()

p = cProfile.Profile()
p.runcall(outer)
stats = {k[2]: v for k, v in pstats.Stats(p).stats.items()}
print(stats["outer"][3] >= stats["inner"][3])`, "outer calls inner, so its cumulative time includes inner’s.", { filename: "e2.py" }),
    ex("fix-guess", "fix", "Fix the real bottleneck", "This program has two steps. The profile in the comment shows that build_report takes almost all the time because it uses a list for membership tests. Fix build_report with a set, so that it prints 1000.",
      `# profile: build_report 98 percent, load_names 2 percent
def load_names():
    return [f"n{i}" for i in range(2000)]

def build_report(names, wanted):
    return len([n for n in names if n in wanted])

names = load_names()
wanted = [f"n{i}" for i in range(0, 2000, 2)]
print(build_report(names, wanted))`, "1000", ["Convert wanted to a set inside build_report."],
      `# profile: build_report 98 percent, load_names 2 percent
def load_names():
    return [f"n{i}" for i in range(2000)]

def build_report(names, wanted):
    wanted = set(wanted)
    return len([n for n in names if n in wanted])

names = load_names()
wanted = [f"n{i}" for i in range(0, 2000, 2)]
print(build_report(names, wanted))`, "The change goes where the profile points. Making load_names faster could never gain more than two percent.", { filename: "e3.py", verify: false, reason: "Both versions print the same." }),
    ex("complete-sort", "complete", "Sort a profile", "Replace the underscores with the pstats sort key that orders functions by the time spent in the function itself. It should print True.",
      `import pstats

print("___" in [k.value for k in pstats.SortKey])`, "True", ["One short word that means the time of the function itself."],
      `import pstats

print("time" in [k.value for k in pstats.SortKey])`, "pstats.SortKey lists the keys. The key named time sorts by the time inside the function body, which the table shows as tottime.", { filename: "e4.py" }),
    ex("build-profile-calls", "build", "Count calls with the profiler", "Write call_counts(function) that runs the function under cProfile, and returns a dictionary of function name to number of calls, only for functions defined in the file of the function (their code file name equal to function.__code__.co_filename). call_counts(main) for the sample is {'main': 1, 'helper': 3}, in any order.",
      `import cProfile
import pstats

def call_counts(function):
    ...

def helper():
    pass

def main():
    for _ in range(3):
        helper()

print(sorted(call_counts(main).items()))`, "[('helper', 3), ('main', 1)]", ["Stats(profile).stats has keys (file, line, name).", "Value[0] is the call count."],
      `import cProfile
import pstats

def call_counts(function):
    """Number of calls of each function defined in the same file as function."""
    profile = cProfile.Profile()
    profile.runcall(function)
    path = function.__code__.co_filename
    counts = {}
    for (filename, _line, name), value in pstats.Stats(profile).stats.items():
        if filename == path:
            counts[name] = value[0]
    return counts

def helper():
    pass

def main():
    for _ in range(3):
        helper()

print(sorted(call_counts(main).items()))`, "Filtering by file name keeps the library and built-in entries out of the answer.", { filename: "e5.py", starter: `import cProfile\nimport pstats\n\n\ndef call_counts(function):\n    """Number of calls of each function defined in the same file as function."""\n    ...\n\n\ndef helper():\n    pass\n\n\ndef main():\n    for _ in range(3):\n        helper()`, tests: `def test_counts(self):\n    self.assertEqual(ex.call_counts(ex.main), {"main": 1, "helper": 3})\n\ndef test_no_helper_calls(self):\n    def lonely():\n        pass\n    counts = ex.call_counts(lonely)\n    self.assertEqual(counts.get("lonely"), 1)\n\ndef test_returns_dict(self):\n    self.assertIsInstance(ex.call_counts(ex.main), dict)` }),
    ex("challenge-top-allocation", "challenge", "Which line allocates the most?", "Write biggest_allocation(function) that runs the function with tracemalloc running, takes a snapshot, and returns the number of bytes of the line of source that holds the most memory at the end. For a function that builds a list of 1000 byte-strings of 1000 bytes, it is at least 1,000,000. Stop tracemalloc before returning, even on an error.",
      `import tracemalloc

def biggest_allocation(function):
    ...

keep = []

def build():
    keep.append([bytes(1000) for _ in range(1000)])

print(biggest_allocation(build) >= 1_000_000)`, "True", ["Keep the result alive, or it is freed before the snapshot.", "snapshot.statistics(\"lineno\")[0].size"],
      `import tracemalloc

def biggest_allocation(function):
    """Bytes held by the biggest allocating line after the function has run."""
    tracemalloc.start()
    try:
        function()
        snapshot = tracemalloc.take_snapshot()
        statistics = snapshot.statistics("lineno")
        return statistics[0].size if statistics else 0
    finally:
        tracemalloc.stop()

keep = []

def build():
    keep.append([bytes(1000) for _ in range(1000)])

print(biggest_allocation(build) >= 1_000_000)`, "The result stays alive in a list outside the function, so it is still allocated when the snapshot is taken. try and finally make sure that tracing is always switched off.", { filename: "e6.py", starter: `import tracemalloc\n\nkeep = []\n\n\ndef build():\n    keep.append([bytes(1000) for _ in range(1000)])\n\n\ndef biggest_allocation(function):\n    """Bytes held by the biggest allocating line after the function has run."""\n    ...`, tests: `def test_big(self):\n    self.assertGreaterEqual(ex.biggest_allocation(ex.build), 1_000_000)\n\ndef test_tracing_stopped(self):\n    import tracemalloc\n    ex.biggest_allocation(ex.build)\n    self.assertFalse(tracemalloc.is_tracing())\n\ndef test_stopped_after_error(self):\n    import tracemalloc\n    def boom():\n        raise RuntimeError\n    with self.assertRaises(RuntimeError):\n        ex.biggest_allocation(boom)\n    self.assertFalse(tracemalloc.is_tracing())\n\ndef test_nothing_allocated(self):\n    self.assertGreaterEqual(ex.biggest_allocation(lambda: None), 0)` }),
  ],
  takeaways: ["A profile shows how many times each function was called and how long was spent in it.", "ncalls, tottime and cumtime answer different questions: how often, how slow itself, and how slow with callees.", "Start at the top by cumulative time, then look inside by total time.", "A few functions usually take nearly all the time, and only they are worth changing.", "tracemalloc statistics by line show where memory goes, and snapshot comparison shows growth."],
  next: { id: "m31-optimizing", connection: "Once you know the bottleneck, you need techniques to fix it. Next you meet the main ones." },
  references: [{ title: "The Python Profilers", author: "Python Software Foundation", url: "https://docs.python.org/3/library/profile.html", note: "cProfile and pstats." }, { title: "tracemalloc: trace memory allocations", author: "Python Software Foundation", url: "https://docs.python.org/3/library/tracemalloc.html", note: "Snapshots and statistics." }],
});
