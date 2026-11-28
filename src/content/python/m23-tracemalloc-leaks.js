// Module 23, Lesson 123: tracemalloc, memory leaks and good habits.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m23-tracemalloc-leaks", n: 123, module: 23,
  title: "Measuring memory and finding leaks with tracemalloc",
  subtitle: "tracemalloc, memory profiling, memory leaks, the usual causes and memory management best practices",
  intro: "A Python program can leak memory even though the language has garbage collection. A leak in Python is not memory that is lost, it is memory that something still points to, so that it can never be freed. The way to find it is to measure: take a picture of the memory in use, run the suspect code, take another, and see which lines of source account for the difference. The standard library has a tool for that, tracemalloc, and this lesson shows how to use it, and what to look for.",
  objectives: ["Measure current and peak memory with tracemalloc", "Take snapshots and compare them to find where memory grew", "Say what a leak is in Python, and list its usual causes", "Find the line of code that allocated an object", "Apply a short list of habits that keep memory under control"],
  parts: [
    part("measure", "Current and peak", 3,
      p("tracemalloc records every allocation that Python makes while it is switched on. tracemalloc.start() begins, and get_traced_memory gives the memory in use now and the highest point so far. The peak is often the number that matters, because it decides how much memory a machine needs."),
      code(`import tracemalloc

tracemalloc.start()

data = bytearray(1_000_000)
current, peak = tracemalloc.get_traced_memory()
print(current >= 1_000_000, peak >= current)

del data
current_after, peak_after = tracemalloc.get_traced_memory()
print(current_after < 1_000_000, peak_after >= 1_000_000)

tracemalloc.stop()`, `True True
True True`, { filename: "measure_demo.py", note: "After the bytearray was deleted, the current figure fell, and the peak kept the highest value. The program prints checks, because the byte counts differ between versions and platforms." }),
      p("Tracing slows a program down and uses memory of its own, so use it to investigate, and not in production by default."),
    ),
    part("snapshots", "Snapshots: where did the memory go?", 4,
      p("take_snapshot records which lines allocated the memory that is in use. Comparing two snapshots, taken before and after the code that you suspect, gives the lines whose allocations grew, in order of size. That is how a leak is found: the line near the top of the difference is where the growing data was made."),
      code(`import tracemalloc

tracemalloc.start()
keep = []

before = tracemalloc.take_snapshot()
keep.extend(bytes(1000) for _ in range(100))
after = tracemalloc.take_snapshot()

difference = after.compare_to(before, "lineno")
top = difference[0]
print(top.size_diff >= 100_000, top.count_diff >= 100)
print(top.traceback[0].lineno)

tracemalloc.stop()`, `True True
7`, { filename: "snapshot_demo.py", note: "The first line of the difference is the line that made the hundred byte strings, which is line 7 of this file. A real report gives the file name too, and you can print each entry to see its text. The second argument, lineno, groups the allocations by source line, and filename groups them by file." }),
      p("To trace an object back to the line that made it, start tracemalloc with a number of frames to keep, as in tracemalloc.start(5), and then call get_object_traceback(obj), which gives the stack at the point of allocation, or None if the object was made before tracing began."),
    ),
    part("leaks", "What a leak is, and the usual causes", 4,
      p("In Python, a leak is memory that is still referenced, and so cannot be freed, although the program no longer needs it. Whatever holds the reference is the cause, and the usual holders are few."),
      table(["How to find it"], ["A cache or dictionary that only grows", "Compare snapshots, and look for a dictionary or list at the top. Bound it with functools.lru_cache(maxsize=N) or a weak collection."], ["A global list, or a log, that collects results", "Look for a module-level list that is appended to. Write to a file, or keep a fixed number with collections.deque(maxlen=N)."], ["A closure or a callback that keeps its context alive", "Check what the function refers to. Lesson 121’s weak references help with listeners."], ["Reference cycles with __del__, or in a program with the collector switched off", "Call gc.collect and see whether the memory is freed. Use weak references for back-links."], ["A stored exception or traceback", "A traceback holds every frame and local variable. Do not keep it. Use a copy of the message."], ["An unclosed resource", "Use a with statement for files, sockets and connections."]),
      code(`import functools

@functools.lru_cache(maxsize=None)
def unbounded(n):
    return [n] * 100

@functools.lru_cache(maxsize=32)
def bounded(n):
    return [n] * 100

for n in range(1000):
    unbounded(n)
    bounded(n)

print(unbounded.cache_info().currsize, bounded.cache_info().currsize)`, "1000 32", { filename: "cache_leak.py", note: "Both functions made a thousand results. The unbounded cache kept all of them, which is a leak in a program that runs for a long time, and the bounded cache kept the thirty-two most recent." }),
    ),
    part("habits", "Habits that keep memory under control", 3,
      ul(
        t("Prefer generators and iterators for big data", "Process one item at a time, as in Module 14, instead of building a list of everything."),
        t("Bound every cache and every buffer", "A cache without a limit is a leak waiting for enough time to pass."),
        t("Release references when you are done", "Set a big object to None, or delete it, as soon as you no longer need it, in a long function."),
        t("Use with for resources", "The context manager releases the resource at a known moment."),
        t("Use __slots__ and compact types for very many objects", "Only after a measurement shows a benefit."),
        t("Measure before and after", "Use tracemalloc to find the cause, and to check that your change fixed it."),
        t("Remember that freed memory may stay with the process", "A process’s size in the task manager can stay high after a peak, which is not always a leak."),
      ),
    ),
  ],
  mistakes: [
    t("Guessing where the memory goes", "Take two snapshots and compare them. The answer is often not the line that you suspect."),
    t("Leaving tracemalloc on", "It slows the program down and uses more memory. Switch it off when you have finished."),
    t("Comparing snapshots of different code", "Take the first snapshot after the set-up and just before the code that you are testing."),
    t("Keeping exceptions", "Storing a caught exception in a long-lived list keeps its traceback, and so all the frames and their variables."),
    t("Assuming that high memory means a leak", "Memory can stay with the process after a legitimate peak. A leak grows with time or with the number of requests."),
  ],
  exercises: [
    ex("predict-peak", "predict", "Current and peak", "What does this print?",
      `import tracemalloc

tracemalloc.start()
big = bytearray(2_000_000)
del big
current, peak = tracemalloc.get_traced_memory()
tracemalloc.stop()
print(current < 1_000_000, peak >= 2_000_000)`, "True True", ["The peak remembers the high point."],
      `import tracemalloc

tracemalloc.start()
big = bytearray(2_000_000)
del big
current, peak = tracemalloc.get_traced_memory()
tracemalloc.stop()
print(current < 1_000_000, peak >= 2_000_000)`, "The object was freed, so the current memory is small, and the peak still records the two million bytes.", { filename: "e1.py" }),
    ex("predict-cache", "predict", "How many results are kept?", "What does this print?",
      `import functools

@functools.lru_cache(maxsize=3)
def f(n):
    return n

for n in range(10):
    f(n)
print(f.cache_info().currsize, f.cache_info().misses)`, "3 10", ["The cache keeps the three most recent results."],
      `import functools

@functools.lru_cache(maxsize=3)
def f(n):
    return n

for n in range(10):
    f(n)
print(f.cache_info().currsize, f.cache_info().misses)`, "Every call was a new argument, so there were ten misses. The cache kept only three entries.", { filename: "e2.py" }),
    ex("fix-log", "fix", "A log that grows forever", "This keeps every message in a list, so memory grows without end. Change it so that only the last five are kept, and the program prints ['m5', 'm6', 'm7', 'm8', 'm9'].",
      `log = []
for i in range(10):
    log.append(f"m{i}")
print(list(log))`, "['m5', 'm6', 'm7', 'm8', 'm9']", ["A deque can have a maximum length.", "Use collections.deque(maxlen=5)."],
      `from collections import deque

log = deque(maxlen=5)
for i in range(10):
    log.append(f"m{i}")
print(list(log))`, "A deque with a maxlen drops the oldest item when a new one arrives, so its size is bounded.", { filename: "e3.py", verify: false, reason: "The starting code prints all ten messages on purpose." }),
    ex("complete-snapshot", "complete", "Take the picture", "Replace the underscores with the tracemalloc function that records the current allocations. It should print True.",
      `import tracemalloc

tracemalloc.start()
snapshot = tracemalloc.___()
print(len(snapshot.statistics("lineno")) >= 0)
tracemalloc.stop()`, "True", ["It has snapshot in its name, and a verb in front."],
      `import tracemalloc

tracemalloc.start()
snapshot = tracemalloc.take_snapshot()
print(len(snapshot.statistics("lineno")) >= 0)
tracemalloc.stop()`, "take_snapshot gives a picture of the allocations at that moment, which can be listed or compared.", { filename: "e4.py" }),
    ex("build-growth", "build", "Did the function grow memory?", "Write memory_growth(function) that runs function once under tracemalloc, with the result kept alive until the end of the measurement, and returns how many bytes of memory were in use afterwards, minus those before. A function that returns a list of 100000 integers grows memory by well over 100000 bytes, and one that returns None by very little.",
      `import tracemalloc

def memory_growth(function):
    ...

print(memory_growth(lambda: list(range(100000))) > 100000)
print(memory_growth(lambda: None) < 10000)`, "True\nTrue", ["Start tracing, read the memory, call the function and keep the result, read again, then stop."],
      `import tracemalloc

def memory_growth(function):
    """Return how many more bytes are in use after function runs, with its result kept."""
    tracemalloc.start()
    try:
        before, _ = tracemalloc.get_traced_memory()
        result = function()
        after, _ = tracemalloc.get_traced_memory()
        del result
        return after - before
    finally:
        tracemalloc.stop()

print(memory_growth(lambda: list(range(100000))) > 100000)
print(memory_growth(lambda: None) < 10000)`, "Keeping the result alive until after the second reading is what makes its memory count. The try and finally make sure that tracing is switched off again.", { filename: "e5.py", starter: `import tracemalloc\n\n\ndef memory_growth(function):\n    """Return how many more bytes are in use after function runs, with its result kept."""\n    ...`, tests: `def test_big_result(self):\n    self.assertGreater(ex.memory_growth(lambda: list(range(100000))), 100000)\n\ndef test_no_result(self):\n    self.assertLess(ex.memory_growth(lambda: None), 10000)\n\ndef test_tracing_is_stopped_afterwards(self):\n    import tracemalloc\n    ex.memory_growth(lambda: [1])\n    self.assertFalse(tracemalloc.is_tracing())` }),
    ex("challenge-leak-line", "challenge", "Name the leaking line", "Write biggest_growth_line(function) that takes two snapshots around a call to function, whose result is kept alive, and returns the line number, within the file of the function, that allocated the most new memory, using compare_to by lineno. The demonstration function allocates a big list on a known line, and the program prints True when the line returned is that line.",
      `import tracemalloc

def biggest_growth_line(function):
    ...

keep = []

def leaky():
    small = [1, 2, 3]
    keep.append(bytes(500_000))
    return small

import inspect
leaky_start = inspect.getsourcelines(leaky)[1]
line = biggest_growth_line(leaky)
print(line == leaky_start + 2)`, "True", ["Start tracemalloc before the first snapshot.", "compare_to returns the biggest differences first. Use the first one’s traceback[0].lineno."],
      `import tracemalloc

def biggest_growth_line(function):
    """Return the line number where function allocated the most memory that was kept."""
    tracemalloc.start()
    try:
        before = tracemalloc.take_snapshot()
        result = function()
        after = tracemalloc.take_snapshot()
        top = after.compare_to(before, "lineno")[0]
        del result
        return top.traceback[0].lineno
    finally:
        tracemalloc.stop()

keep = []

def leaky():
    small = [1, 2, 3]
    keep.append(bytes(500_000))
    return small

import inspect
leaky_start = inspect.getsourcelines(leaky)[1]
line = biggest_growth_line(leaky)
print(line == leaky_start + 2)`, "The snapshot difference puts the line that made the half-megabyte string at the top, which is the third line of the function. This is how a leak is traced to its source in a real program.", { filename: "e6.py", starter: `import tracemalloc\n\n\ndef biggest_growth_line(function):\n    """Return the line number where function allocated the most memory that was kept."""\n    ...`, tests: `def test_finds_the_line(self):\n    import inspect\n    keep = []\n\n    def leaky():\n        small = [1, 2, 3]\n        keep.append(bytes(500_000))\n        return small\n\n    start = inspect.getsourcelines(leaky)[1]\n    self.assertEqual(ex.biggest_growth_line(leaky), start + 2)\n\ndef test_stops_tracing(self):\n    import tracemalloc\n    ex.biggest_growth_line(lambda: [1])\n    self.assertFalse(tracemalloc.is_tracing())` }),
  ],
  takeaways: ["tracemalloc records allocations, and get_traced_memory gives the current and peak memory.", "Comparing two snapshots by line number shows where memory grew.", "A leak in Python is memory that something still references. The usual holders are unbounded caches, global lists, closures, stored exceptions and unclosed resources.", "Bound caches and buffers, use generators, release references and use with for resources.", "Measure before and after, and remember that a high figure after a peak is not always a leak."],
  next: { id: "m23-review", connection: "That completes the lessons. The review checks the whole module, with a mini project, a real-world case and a quiz." },
  references: [{ title: "tracemalloc: trace memory allocations", author: "Python Software Foundation", url: "https://docs.python.org/3/library/tracemalloc.html", note: "start, snapshots, compare_to and get_object_traceback." }, { title: "gc.get_referrers", author: "Python Software Foundation", url: "https://docs.python.org/3/library/gc.html#gc.get_referrers", note: "Finding what holds an object alive." }],
});
