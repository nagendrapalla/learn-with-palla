// Module 31, Lesson 159: Measuring and benchmarking.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m31-measuring", n: 159, module: 31,
  title: "Measuring speed correctly: timeit, perf_counter and benchmarks",
  subtitle: "Timing code, timeit and repeat, the pitfalls of benchmarking, warm-up, noise, comparing implementations and regression checks",
  intro: "You cannot improve what you cannot measure, and measuring badly is worse than not measuring, because it gives you confidence in the wrong answer. A single timing of a single run is nearly useless: the machine is doing other things, caches are cold, and Python itself changes speed as it runs. This lesson shows the standard tools, and the rules that make a measurement worth trusting.",
  objectives: ["Time code with time.perf_counter and timeit", "Use repeat and take the minimum", "Avoid the common benchmarking mistakes", "Compare two implementations fairly", "Write a performance check that does not fail by chance"],
  parts: [
    part("timeit", "perf_counter and timeit", 4,
      p("time.perf_counter() is the clock for measuring short intervals: it is monotonic and has the highest resolution. timeit.timeit(statement, number=n) runs a statement n times and returns the total seconds, with the garbage collector paused, and it takes care to avoid the usual traps. timeit.repeat runs the whole measurement several times, and the minimum of the results is the best estimate of the cost, since noise only ever adds time."),
      code(`import time
import timeit

start = time.perf_counter()
total = sum(range(1_000_000))
elapsed = time.perf_counter() - start
print(elapsed > 0)

runs = timeit.repeat("sum(range(1000))", number=2000, repeat=5)
print(len(runs), min(runs) <= max(runs), min(runs) > 0)

setup_cost = timeit.timeit("sorted(data)", setup="import random; data = [random.random() for _ in range(1000)]", number=200)
print(setup_cost > 0)`, `True
5 True True
True`, { filename: "timeit_demo.py", note: "The numbers themselves differ on every machine, so the example prints only facts that always hold. The setup string runs once and is not timed, so building the data does not count." }),
    ),
    part("rules", "Rules for a fair benchmark", 4,
      ul(
        t("Repeat, and take the minimum", "Other programs and the system add noise but never subtract it."),
        t("Time one thing", "Do not include setup, printing or input and output in the timed part."),
        t("Use realistic data and sizes", "A test on ten items says nothing about ten million."),
        t("Compare on the same machine, in the same run", "Results from two computers, or two days, cannot be compared."),
        t("Check that both versions give the same answer", "A fast wrong answer is not a win."),
        t("Watch for caches", "A second run can be faster because of caches in Python, in the system or in the processor."),
        t("Do not time in a loop that Python can optimise away", "Make the result used, or the work may not be what you think."),
      ),
      code(`import timeit

def join_version(n):
    return "".join(str(i) for i in range(n))

def concat_version(n):
    text = ""
    for i in range(n):
        text += str(i)
    return text

assert join_version(100) == concat_version(100)

join_time = min(timeit.repeat(lambda: join_version(2000), number=50, repeat=5))
concat_time = min(timeit.repeat(lambda: concat_version(2000), number=50, repeat=5))
print("both measured:", join_time > 0 and concat_time > 0)`, "both measured: True", { filename: "fair_benchmark.py", note: "The assert checks the answers first. The code does not claim which is faster, because on current CPython the answer depends on the version and on how much is concatenated. Measure on your own system, for your own sizes." }),
    ),
    part("regression", "Performance checks that do not flake", 3,
      p("A test that says a function must take under 0.01 seconds will fail on a slow machine. Better checks compare relations that hold anywhere: that one version is much faster than another, that doubling the input does not more than triple the time, that a count of steps is below a bound. Leave a wide margin, so that noise cannot trip the check."),
      code(`import timeit

def linear(n):
    return sum(range(n))

small = min(timeit.repeat(lambda: linear(20_000), number=20, repeat=5))
large = min(timeit.repeat(lambda: linear(80_000), number=20, repeat=5))
ratio = large / small
print("grows roughly in proportion:", 1.5 < ratio < 10)`, "grows roughly in proportion: True", { filename: "ratio_check.py", note: "Four times the input should take roughly four times as long. The bounds are very wide, so that a noisy machine does not fail the check, but a quadratic function, with a ratio near sixteen, would." }),
    ),
  ],
  mistakes: [
    t("Timing a single run", "Noise dominates. Repeat, and take the minimum."),
    t("Including setup in the timed part", "You measure the wrong thing."),
    t("Using time.time for short intervals", "perf_counter is monotonic, with finer resolution."),
    t("Trusting a benchmark on tiny data", "Test at the sizes of your real data."),
    t("Hard limits in tests", "Absolute times fail on slow machines. Compare relations, with a margin."),
  ],
  exercises: [
    ex("predict-repeat", "predict", "How many results?", "What does this print?",
      `import timeit

runs = timeit.repeat("pass", number=10, repeat=4)
print(len(runs), all(r >= 0 for r in runs))`, "4 True", ["One result for each repeat."],
      `import timeit

runs = timeit.repeat("pass", number=10, repeat=4)
print(len(runs), all(r >= 0 for r in runs))`, "repeat returns a list with one total time for each repeat.", { filename: "e1.py" }),
    ex("predict-order", "predict", "Which is faster?", "What does this print?",
      `import timeit

a = timeit.timeit("x in s", "s = set(range(10000)); x = 9999", number=2000)
b = timeit.timeit("x in l", "l = list(range(10000)); x = 9999", number=2000)
print(a < b)`, "True", ["Hashing against scanning."],
      `import timeit

a = timeit.timeit("x in s", "s = set(range(10000)); x = 9999", number=2000)
b = timeit.timeit("x in l", "l = list(range(10000)); x = 9999", number=2000)
print(a < b)`, "The set lookup is constant time and the list scan looks at ten thousand items, so the difference is far larger than any noise.", { filename: "e2.py" }),
    ex("fix-setup", "fix", "Setup inside the timing", "This times the building of the list as well as the sorting. Move the building into setup, so that only the sorting is timed, and it prints True.",
      `import timeit

t = timeit.timeit("data = list(range(1000, 0, -1)); sorted(data)", number=100)
print(t > 0)`, "True", ["The setup argument runs once and is not timed."],
      `import timeit

t = timeit.timeit("sorted(data)", setup="data = list(range(1000, 0, -1))", number=100)
print(t > 0)`, "Only the statement is timed. The setup runs once before the loop.", { filename: "e3.py", verify: false, reason: "Both versions print the same." }),
    ex("complete-counter", "complete", "The right clock", "Replace the underscores with the time function for measuring short intervals. It should print True.",
      `import time

a = time.___()
b = time.___()
print(b >= a)`, "True", ["perf and counter."],
      `import time

a = time.perf_counter()
b = time.perf_counter()
print(b >= a)`, "perf_counter never goes backwards, which makes it safe for measuring intervals.", { filename: "e4.py" }),
    ex("build-best-time", "build", "A benchmark helper", "Write best_time(function, repeats=5, number=10) that calls the function with no arguments number times, repeats times, using perf_counter, and returns the smallest total time divided by number, which is the time of one call. The result must be positive.",
      `import time

def best_time(function, repeats=5, number=10):
    ...

print(best_time(lambda: sum(range(1000))) > 0)`, "True", ["Time a loop of number calls, repeats times.", "min of the totals, divided by number."],
      `import time

def best_time(function, repeats=5, number=10):
    """The best observed time of one call, in seconds."""
    best = None
    for _ in range(repeats):
        start = time.perf_counter()
        for _ in range(number):
            function()
        total = time.perf_counter() - start
        best = total if best is None or total < best else best
    return best / number

print(best_time(lambda: sum(range(1000))) > 0)`, "The minimum of several runs is the least disturbed measurement. Dividing by number gives the cost of one call.", { filename: "e5.py", starter: `import time\n\n\ndef best_time(function, repeats=5, number=10):\n    """The best observed time of one call, in seconds."""\n    ...`, tests: `def test_positive(self):\n    self.assertGreater(ex.best_time(lambda: sum(range(1000))), 0)\n\ndef test_calls_the_function(self):\n    calls = []\n    ex.best_time(lambda: calls.append(1), repeats=3, number=4)\n    self.assertEqual(len(calls), 12)\n\ndef test_slower_function_measures_slower(self):\n    fast = ex.best_time(lambda: None, repeats=3, number=5)\n    slow = ex.best_time(lambda: sum(range(100000)), repeats=3, number=5)\n    self.assertGreater(slow, fast)` }),
    ex("challenge-compare", "challenge", "Which version wins?", "Write faster(a, b, repeats=5, number=20) that returns \"a\" or \"b\" for the function that is faster, comparing the best times of the two, and returns \"same\" if the best times are within 10 percent of each other. Compare a sum over a range with a loop that adds one at a time, over a million numbers, to show the first is clearly faster.",
      `import time

def best(function, repeats, number):
    ...

def faster(a, b, repeats=5, number=20):
    ...

def builtin_sum():
    return sum(range(100000))

def manual_loop():
    total = 0
    for i in range(100000):
        total += i
    return total

print(faster(builtin_sum, manual_loop))`, "a", ["best_time from the last exercise, in two functions.", "Compare ratio bounds: 0.9 and 1.1."],
      `import time

def best(function, repeats, number):
    result = None
    for _ in range(repeats):
        start = time.perf_counter()
        for _ in range(number):
            function()
        total = time.perf_counter() - start
        result = total if result is None or total < result else result
    return result / number

def faster(a, b, repeats=5, number=20):
    """Return "a", "b" or "same" for the quicker function."""
    time_a = best(a, repeats, number)
    time_b = best(b, repeats, number)
    if time_a < time_b * 0.9:
        return "a"
    if time_b < time_a * 0.9:
        return "b"
    return "same"

def builtin_sum():
    return sum(range(100000))

def manual_loop():
    total = 0
    for i in range(100000):
        total += i
    return total

print(faster(builtin_sum, manual_loop))`, "A margin of ten percent stops noise from deciding. The built-in sum does the loop in C, so it wins by a large factor, which the margin cannot hide.", { filename: "e6.py", starter: `import time\n\n\ndef best(function, repeats, number):\n    """Best time of one call."""\n    ...\n\n\ndef faster(a, b, repeats=5, number=20):\n    """Return "a", "b" or "same" for the quicker function."""\n    ...\n\n\ndef builtin_sum():\n    return sum(range(100000))\n\n\ndef manual_loop():\n    total = 0\n    for i in range(100000):\n        total += i\n    return total`, tests: `def test_builtin_wins(self):\n    self.assertEqual(ex.faster(ex.builtin_sum, ex.manual_loop), "a")\n\ndef test_swapped(self):\n    self.assertEqual(ex.faster(ex.manual_loop, ex.builtin_sum), "b")\n\ndef test_same_function(self):\n    self.assertEqual(ex.faster(ex.builtin_sum, ex.builtin_sum), "same")` }),
  ],
  takeaways: ["perf_counter measures short intervals, and timeit runs a statement many times with the right precautions.", "Repeat, and take the minimum, since noise only adds time.", "Time one thing, with realistic data, and check that the answers match.", "Test performance with relations and wide margins, and never with absolute times.", "Measure on your own system, because speeds change between versions and machines."],
  next: { id: "m31-profiling", connection: "Timing tells you how long. Profiling tells you where the time goes. Next you meet cProfile and tracemalloc." },
  references: [{ title: "timeit: measure execution time of small code snippets", author: "Python Software Foundation", url: "https://docs.python.org/3/library/timeit.html", note: "timeit, repeat and the advice on the minimum." }, { title: "time.perf_counter", author: "Python Software Foundation", url: "https://docs.python.org/3/library/time.html#time.perf_counter", note: "The clock for short intervals." }],
});
