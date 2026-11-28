// Module 31, Lesson 162: Performance in practice.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m31-practice", n: 162, module: 31,
  title: "Performance in practice: workflow, limits of Python and what is changing",
  subtitle: "The optimisation workflow, premature optimisation, when Python is the wrong tool, native code, the experimental JIT, free threading and regression tests",
  intro: "The techniques are the easy part. The hard part is judgement: what to optimise, when to stop, and when the answer is a different tool. This lesson gives you the workflow that experienced programmers follow, a list of the escape hatches for when Python itself is the limit, and an honest account of what the language developers are doing to make Python faster.",
  objectives: ["Follow the workflow: define, measure, profile, change, verify, repeat", "Say when optimisation is premature, and when it is needed", "Name the ways to go faster than pure Python", "Describe, accurately, the status of the JIT compiler and free-threaded Python", "Protect performance with tests that do not flake"],
  parts: [
    part("workflow", "The workflow", 3,
      ul(
        t("1. Define", "Say how fast is fast enough, for example a page in under 200 milliseconds. Without a goal, you never know when to stop."),
        t("2. Measure", "Record the current time on realistic data, on a stated machine."),
        t("3. Profile", "Find the part that takes the time."),
        t("4. Change one thing", "The best change is usually a better algorithm or data structure."),
        t("5. Verify", "The answers must be unchanged, and the time must really have improved."),
        t("6. Repeat or stop", "Stop when the goal is met. More speed has a cost in readability."),
      ),
      note("Premature optimisation", "Donald Knuth wrote that premature optimization is the root of all evil, in a passage that goes on to say that we should not pass up our opportunities in the critical three percent. Write clear code first, and optimise the part that the profile shows, when the goal is not met."),
    ),
    part("escape", "When pure Python is not enough", 4,
      table(["Cost"], ["Better algorithm or structure", "Often the biggest win, and free"], ["Libraries that do the loop in C or Rust, such as NumPy", "A dependency, and a style of thinking in whole arrays"], ["Processes, from Module 26", "Copying, and more memory"], ["Cython, or extensions in C, C++ or Rust", "A build step, and more code to maintain"], ["Another implementation, such as PyPy", "Some libraries may not work, and results vary"], ["A different language for the hot part", "Two languages in the project"]),
      p("Most programs never need more than the first row. When one does, the pattern is the same: keep Python for the structure of the program, and move the single hot loop, the one that the profile found, into something faster."),
    ),
    part("changing", "What is changing in Python", 4,
      p("The language developers are working on speed too, and it is worth knowing where things stand, and being careful to say only what is established. Python 3.11 made the interpreter noticeably faster in many programs through the specializing adaptive interpreter, described in PEP 659. Python 3.13 added an experimental just-in-time compiler, described in PEP 744, which is off by default and not meant for production. The free-threaded build, which removes the GIL, was experimental in 3.13 and is officially supported in 3.14, as Module 25 explained. These change how fast ordinary code runs, but none of them replaces a better algorithm."),
      code(`import sys
import sysconfig

print(sys.version_info >= (3, 11))
print(isinstance(bool(sysconfig.get_config_var("Py_GIL_DISABLED")), bool))`, `True
True`, { filename: "status_check.py", note: "You can ask the interpreter what it is. The way to find out whether a speed-up matters to your program is the same as always: measure your own code, on your own machine." }),
      warn("Do not rely on claims you have not measured", "Speed-ups reported for a version are averages over benchmarks. Your program may gain much more, or nothing. Measure it."),
    ),
  ],
  mistakes: [
    t("Optimising with no goal", "You will not know when to stop. Define fast enough."),
    t("Writing clever code before measuring", "It costs readability and may gain nothing."),
    t("Assuming a new Python version makes your program faster by a fixed amount", "It depends on the program. Measure."),
    t("Jumping to another language first", "A better algorithm in Python often beats a worse one in C."),
    t("No regression check", "A speed-up can be lost silently by a later change. Test with a relation."),
  ],
  exercises: [
    ex("predict-knuth", "predict", "Where to optimise", "A profile says that a program spends 90 percent of its time in function A, and 5 percent each in B and C. If you make B ten times faster and leave A alone, roughly what is the best total speed-up? Print the speed-up rounded to 2 places.",
      `total_after = 0.90 + 0.05 / 10 + 0.05
print(round(1 / total_after, 2))`, "1.05", ["Amdahl’s law again: only five percent was sped up."],
      `total_after = 0.90 + 0.05 / 10 + 0.05
print(round(1 / total_after, 2))`, "Making a five percent part ten times faster saves only 4.5 percent of the time, so the program is about five percent faster.", { filename: "e1.py" }),
    ex("predict-cache-limit", "predict", "A bounded cache", "What does this print?",
      `import functools

@functools.lru_cache(maxsize=2)
def f(n):
    return n

f(1); f(2); f(3); f(1)
print(f.cache_info().misses)`, "4", ["maxsize 2 forgot the oldest."],
      `import functools

@functools.lru_cache(maxsize=2)
def f(n):
    return n

f(1); f(2); f(3); f(1)
print(f.cache_info().misses)`, "When 3 was added, the cache dropped 1, so the second call with 1 was a miss again.", { filename: "e2.py" }),
    ex("fix-claim", "fix", "A claim without a measurement", "This function claims to be an optimisation, but the two versions give different answers for an empty list. Fix fast_mean so that it agrees with slow_mean for an empty list, and prints True.",
      `def slow_mean(values):
    return sum(values) / len(values) if values else 0.0

def fast_mean(values):
    return sum(values) / len(values)

print(fast_mean([]) == slow_mean([]))`, "True", ["Handle the empty list."],
      `def slow_mean(values):
    return sum(values) / len(values) if values else 0.0

def fast_mean(values):
    return sum(values) / len(values) if values else 0.0

print(fast_mean([]) == slow_mean([]))`, "A faster version is only a win if it gives the same answers, including for edge cases such as the empty list.", { filename: "e3.py", verify: false, reason: "The starting code raises ZeroDivisionError." }),
    ex("complete-version", "complete", "Which version?", "Replace the underscores with the number that completes this check of the interpreter version, in which the specializing interpreter arrived. It should print True.",
      `import sys

print(sys.version_info >= (3, ___))`, "True", ["The release that made Python noticeably faster, in 2022."],
      `import sys

print(sys.version_info >= (3, 11))`, "Python 3.11 introduced the specializing adaptive interpreter of PEP 659.", { filename: "e4.py" }),
    ex("build-regression", "build", "A regression check", "Write assert_scales_linearly(function, small, large, limit=10) that times function(small_size) and function(large_size), where large is four times small, with the minimum of several repeats, and returns True if the large time is under limit times the small time, and False otherwise. A linear function should give True, and a function that does quadratic work should give False when limit is 10 and the sizes are 500 and 2000.",
      `import time

def assert_scales_linearly(function, small, large, limit=10):
    ...

def linear(n):
    return sum(range(n))

def quadratic(n):
    return sum(i * j for i in range(n) for j in range(n))

print(assert_scales_linearly(linear, 20000, 80000), assert_scales_linearly(quadratic, 50, 200))`, "True False", ["Take the best of three runs, to reduce noise.", "A quadratic function takes about sixteen times longer for four times the size."],
      `import time

def _best(function, size, repeats=3):
    best = None
    for _ in range(repeats):
        start = time.perf_counter()
        function(size)
        elapsed = time.perf_counter() - start
        best = elapsed if best is None or elapsed < best else best
    return best

def assert_scales_linearly(function, small, large, limit=10):
    """True if the time for the large size is under limit times the small one."""
    return _best(function, large) < limit * _best(function, small)

def linear(n):
    return sum(range(n))

def quadratic(n):
    return sum(i * j for i in range(n) for j in range(n))

print(assert_scales_linearly(linear, 20000, 80000), assert_scales_linearly(quadratic, 50, 200))`, "A linear function takes about four times as long for four times the size, which is under the limit of ten. A quadratic one takes about sixteen times, which is over it. The wide margin keeps noise from deciding.", { filename: "e5.py", starter: `import time\n\n\ndef assert_scales_linearly(function, small, large, limit=10):\n    """True if the time for the large size is under limit times the small one."""\n    ...\n\n\ndef linear(n):\n    return sum(range(n))\n\n\ndef quadratic(n):\n    return sum(i * j for i in range(n) for j in range(n))`, tests: `def test_linear(self):\n    self.assertTrue(ex.assert_scales_linearly(ex.linear, 20000, 80000))\n\ndef test_quadratic(self):\n    self.assertFalse(ex.assert_scales_linearly(ex.quadratic, 50, 200))\n\ndef test_returns_bool(self):\n    self.assertIsInstance(ex.assert_scales_linearly(ex.linear, 1000, 4000), bool)` }),
    ex("challenge-optimise", "challenge", "Make it faster, and prove it", "slow_unique_sorted removes duplicates from a list and sorts it by checking membership in a list, which is O(n²). Write fast_unique_sorted with the same result in O(n log n), and write prove(slow, fast, data) that returns a tuple (same_answer, fast_is_faster) for the given data, timing each with the best of three runs. For 3000 numbers with many duplicates, both should be True.",
      `import random
import time

def slow_unique_sorted(items):
    seen = []
    for item in items:
        if item not in seen:
            seen.append(item)
    return sorted(seen)

def fast_unique_sorted(items):
    ...

def prove(slow, fast, data):
    ...

random.seed(1)
data = [random.randrange(2000) for _ in range(3000)]
print(prove(slow_unique_sorted, fast_unique_sorted, data))`, "(True, True)", ["sorted(set(items)).", "Time both on the same data, and compare the outputs."],
      `import random
import time

def slow_unique_sorted(items):
    seen = []
    for item in items:
        if item not in seen:
            seen.append(item)
    return sorted(seen)

def fast_unique_sorted(items):
    """The same result, with a set in place of a list for membership."""
    return sorted(set(items))

def _best(function, data, repeats=3):
    best = None
    for _ in range(repeats):
        start = time.perf_counter()
        function(data)
        elapsed = time.perf_counter() - start
        best = elapsed if best is None or elapsed < best else best
    return best

def prove(slow, fast, data):
    """Return (same_answer, fast_is_faster) for the data."""
    same = slow(data) == fast(data)
    return same, _best(fast, data) < _best(slow, data)

random.seed(1)
data = [random.randrange(2000) for _ in range(3000)]
print(prove(slow_unique_sorted, fast_unique_sorted, data))`, "The workflow in miniature: change the algorithm, check that the answers are the same, and show with a measurement that it is faster.", { filename: "e6.py", starter: `import time\n\n\ndef slow_unique_sorted(items):\n    seen = []\n    for item in items:\n        if item not in seen:\n            seen.append(item)\n    return sorted(seen)\n\n\ndef fast_unique_sorted(items):\n    """The same result, with a set in place of a list for membership."""\n    ...\n\n\ndef prove(slow, fast, data):\n    """Return (same_answer, fast_is_faster) for the data."""\n    ...`, tests: `def _data(self):\n    import random\n    r = random.Random(1)\n    return [r.randrange(2000) for _ in range(3000)]\n\ndef test_same_result(self):\n    data = self._data()\n    self.assertEqual(ex.fast_unique_sorted(data), ex.slow_unique_sorted(data))\n\ndef test_edge_cases(self):\n    self.assertEqual(ex.fast_unique_sorted([]), [])\n    self.assertEqual(ex.fast_unique_sorted([2, 2, 1]), [1, 2])\n\ndef test_prove(self):\n    self.assertEqual(ex.prove(ex.slow_unique_sorted, ex.fast_unique_sorted, self._data()), (True, True))\n\ndef test_prove_detects_wrong_answer(self):\n    same, _ = ex.prove(ex.slow_unique_sorted, lambda d: [], self._data())\n    self.assertFalse(same)` }),
  ],
  takeaways: ["Follow the workflow: define a goal, measure, profile, change one thing, verify, and repeat or stop.", "Premature optimisation costs clarity. Optimise what the profile shows, when the goal is not met.", "Before leaving Python, try a better algorithm, then libraries that run in C, then processes.", "Python 3.11 sped up the interpreter, 3.13 added an experimental JIT, and free-threaded Python is supported in 3.14, and none of them replaces a better algorithm.", "Protect speed with tests that compare relations, with wide margins."],
  next: { id: "m31-review", connection: "That completes the lessons. The review checks the module with a mini project, a real-world case and a quiz." },
  references: [{ title: "PEP 659: specializing adaptive interpreter", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0659/", note: "The interpreter speed-ups in 3.11." }, { title: "PEP 744: JIT compilation", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0744/", note: "The experimental JIT compiler." }],
});
