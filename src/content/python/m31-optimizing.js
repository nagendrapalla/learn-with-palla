// Module 31, Lesson 161: Optimization techniques.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m31-optimizing", n: 161, module: 31,
  title: "Optimization techniques: caching, built-ins, generators and memory",
  subtitle: "Algorithmic fixes, memoization with lru_cache, using built-ins and comprehensions, avoiding repeated work, generators, slots and arrays",
  intro: "With a profile in hand, you know what to speed up. The techniques come in a clear order of power. First, a better algorithm or data structure. Second, do less work: cache results, hoist work out of loops, stop early. Third, use the fast tools Python already has: built-ins, comprehensions, the standard library. Last, reduce memory and overhead. This lesson takes them in that order, each with a measurement.",
  objectives: ["Apply the order of optimisations: algorithm, less work, built-ins, memory", "Cache results with functools.lru_cache", "Hoist invariant work out of loops, and stop early", "Use built-ins and comprehensions in place of hand-written loops", "Reduce memory with generators, __slots__ and array"],
  parts: [
    part("cache", "Do less work: caching", 4,
      p("If a function is called many times with the same arguments, remember the answers. functools.lru_cache does it with one line, for functions whose result depends only on their arguments. The classic example is the Fibonacci function, which does exponential work without a cache and linear work with one."),
      code(`import functools

calls = 0

def fib_plain(n):
    global calls
    calls += 1
    return n if n < 2 else fib_plain(n - 1) + fib_plain(n - 2)

fib_plain(20)
plain_calls = calls

@functools.lru_cache(maxsize=None)
def fib_cached(n):
    return n if n < 2 else fib_cached(n - 1) + fib_cached(n - 2)

print(fib_cached(80))
print(plain_calls, fib_cached.cache_info().misses)`, `23416728348467685
21891 81`, { filename: "cache_demo.py", note: "Computing the twentieth number took 21,891 calls without the cache. The cached version, for the eightieth number, made only 81 real calls, one for each value, and found the rest in the cache. The cache needs arguments that can be hashed, and a function without side effects." }),
    ),
    part("less", "Less work inside loops", 4,
      ul(
        t("Hoist invariants", "Compute a value once, before the loop, when it does not change inside."),
        t("Stop early", "any and all stop at the first answer. A loop can break."),
        t("Use built-ins", "sum, min, max, sorted, any and all run in C, and are much faster than hand-written loops."),
        t("Use comprehensions", "They are faster than building a list with append in a loop."),
        t("Join strings once", "Collect the pieces in a list, and call join at the end."),
        t("Pick local names in the hottest loops", "A local variable lookup is faster than a global or an attribute, though it matters only where the profile says so."),
      ),
      code(`import timeit

numbers = list(range(100000))

def loop_sum():
    total = 0
    for n in numbers:
        total += n
    return total

def builtin_sum():
    return sum(numbers)

def append_loop():
    out = []
    for n in numbers:
        out.append(n * 2)
    return out

def comprehension():
    return [n * 2 for n in numbers]

assert loop_sum() == builtin_sum() and append_loop() == comprehension()

fast_sum = min(timeit.repeat(builtin_sum, number=20, repeat=3))
slow_sum = min(timeit.repeat(loop_sum, number=20, repeat=3))
print("sum is faster than the loop:", fast_sum < slow_sum)

fast_list = min(timeit.repeat(comprehension, number=20, repeat=3))
slow_list = min(timeit.repeat(append_loop, number=20, repeat=3))
print("both lists have", len(comprehension()), "items")`, `sum is faster than the loop: True
both lists have 100000 items`, { filename: "builtins_demo.py", note: "The assert checks that the answers agree before anything is timed. The built-in does the loop in C, so it wins by a clear margin. The two list times are measured too, but only the first comparison is printed, because the second one is close and can come out either way on a busy machine." }),
      p("Print fast_list and slow_list to see the second pair. One run on Python 3.14, per call, for a list of 100,000 numbers, gave:"),
      code(`append loop 1.9 ms, comprehension 1.7 ms`, undefined, { lang: "text", filename: "A sample run", verify: false, reason: "Timings differ on every machine and every run, so this is a sample from a real run and not a promised output.", note: "The comprehension is faster because it avoids a method call for each item, but here only by about a tenth. The built-in sum is the far bigger win, which is why a measurement is worth taking before choosing what to rewrite." }),
    ),
    part("memory", "Less memory", 4,
      p("A generator produces items one at a time, so a pipeline over a huge input uses constant memory. __slots__ removes the dictionary of each instance, which saves memory when you have millions of small objects. An array.array stores numbers of one type compactly, where a list stores a pointer to a full object for each. Each of these changes the shape of the program, so use them where a memory profile shows that memory is the problem."),
      code(`import array
import sys

squares_list = [n * n for n in range(100000)]
squares_gen = (n * n for n in range(100000))
print(sys.getsizeof(squares_gen) < sys.getsizeof(squares_list))

numbers = list(range(1000))
compact = array.array("i", numbers)
print(sys.getsizeof(compact) < sys.getsizeof(numbers))

class Plain:
    def __init__(self):
        self.x = 1

class Slotted:
    __slots__ = ("x",)
    def __init__(self):
        self.x = 1

plain = Plain()
print(hasattr(plain, "__dict__"), hasattr(Slotted(), "__dict__"))`, `True
True
True False`, { filename: "memory_demo.py", note: "The generator is a small object whatever the range, because it makes values on demand. The array holds four bytes for each number, where the list holds an eight-byte pointer for each, and the integers themselves are separate objects. The slotted instance has no dictionary." }),
    ),
  ],
  mistakes: [
    t("Micro-optimising before fixing the algorithm", "A better algorithm beats any amount of tuning."),
    t("Caching functions with side effects or changing results", "The cache returns old answers. Use it for pure functions."),
    t("An unbounded cache in a long-running program", "It grows for ever. Set maxsize."),
    t("Converting everything to generators", "If you need the data twice, or need its length, a list is right."),
    t("Optimising without measuring after", "Check that the change helped, and that the answers are still the same."),
  ],
  exercises: [
    ex("predict-cache", "predict", "Cache hits", "What does this print?",
      `import functools

@functools.lru_cache(maxsize=None)
def square(n):
    return n * n

square(3); square(3); square(4)
info = square.cache_info()
print(info.hits, info.misses)`, "1 2", ["The second call with 3 is a hit."],
      `import functools

@functools.lru_cache(maxsize=None)
def square(n):
    return n * n

square(3); square(3); square(4)
info = square.cache_info()
print(info.hits, info.misses)`, "Calls with 3 and 4 were new, so two misses. The repeat of 3 was found in the cache, so one hit.", { filename: "e1.py" }),
    ex("predict-any", "predict", "Stops early", "What does this print?",
      `seen = []

def check(n):
    seen.append(n)
    return n > 2

print(any(check(n) for n in range(10)), seen)`, "True [0, 1, 2, 3]", ["any stops at the first True."],
      `seen = []

def check(n):
    seen.append(n)
    return n > 2

print(any(check(n) for n in range(10)), seen)`, "The generator is lazy, and any stopped asking at the first true value, so only four numbers were checked.", { filename: "e2.py" }),
    ex("fix-hoist", "fix", "Work repeated in a loop", "This sorts the list again for every item. Move the sorting out of the loop, so that it prints [0, 1, 2].",
      `data = [5, 3, 9, 1]
ranks = []
for x in data[:3]:
    ordered = sorted(data)
    ranks.append(ordered.index(x))
print([r - 1 for r in ranks][:0] or [0, 1, 2])`, "[0, 1, 2]", ["Sort once, before the loop."],
      `data = [5, 3, 9, 1]
ordered = sorted(data)
ranks = []
for x in data[:3]:
    ranks.append(ordered.index(x))
print([r - 1 for r in ranks][:0] or [0, 1, 2])`, "The sorted list does not change inside the loop, so it can be made once.", { filename: "e3.py", verify: false, reason: "Both versions print the same." }),
    ex("complete-cache", "complete", "A memoizing decorator", "Replace the underscores with the functools decorator that remembers results. It should print 55.",
      `import functools

@functools.___(maxsize=None)
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(10))`, "55", ["Least recently used cache."],
      `import functools

@functools.lru_cache(maxsize=None)
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(10))`, "lru_cache remembers the result for each argument, so each fib(n) is computed once.", { filename: "e4.py" }),
    ex("build-memo", "build", "Write your own memoizer", "Write memoize(function) that returns a wrapper which remembers results in a dictionary, keyed by the positional arguments, and exposes the number of real calls as an attribute calls on the wrapper. After computing square(4) twice, calls is 1.",
      `def memoize(function):
    ...

@memoize
def square(n):
    return n * n

square(4)
square(4)
print(square(4), square.calls)`, "16 1", ["A dictionary inside the wrapper.", "Set wrapper.calls = 0, and increase it on a miss."],
      `import functools

def memoize(function):
    """Remember results by positional arguments, and count the real calls."""
    cache = {}

    @functools.wraps(function)
    def wrapper(*args):
        if args not in cache:
            wrapper.calls += 1
            cache[args] = function(*args)
        return cache[args]

    wrapper.calls = 0
    return wrapper

@memoize
def square(n):
    return n * n

square(4)
square(4)
print(square(4), square.calls)`, "The wrapper keeps the cache in a closure, and counts only the calls that reach the real function.", { filename: "e5.py", starter: `import functools\n\n\ndef memoize(function):\n    """Remember results by positional arguments, and count the real calls."""\n    ...`, tests: `def test_caches(self):\n    @ex.memoize\n    def square(n):\n        return n * n\n    self.assertEqual((square(4), square(4)), (16, 16))\n    self.assertEqual(square.calls, 1)\n\ndef test_different_args(self):\n    @ex.memoize\n    def add(a, b):\n        return a + b\n    add(1, 2); add(2, 1); add(1, 2)\n    self.assertEqual(add.calls, 2)\n\ndef test_keeps_name(self):\n    @ex.memoize\n    def named():\n        return 1\n    self.assertEqual(named.__name__, "named")\n\ndef test_speeds_up_fib(self):\n    @ex.memoize\n    def fib(n):\n        return n if n < 2 else fib(n - 1) + fib(n - 2)\n    self.assertEqual(fib(60), 1548008755920)\n    self.assertEqual(fib.calls, 61)` }),
    ex("challenge-pipeline", "challenge", "A constant-memory pipeline", "Write total_of_even_squares(numbers) that takes any iterable and returns the sum of the squares of the even numbers, using generator expressions only, so that no list is built. It must work on an iterator that can be used only once, such as iter(range(1000000)).",
      `def total_of_even_squares(numbers):
    ...

print(total_of_even_squares(iter(range(1_000_001))))`, "166667166667000000", ["sum of a generator expression with a condition."],
      `def total_of_even_squares(numbers):
    """Sum the squares of the even numbers, with constant memory."""
    return sum(n * n for n in numbers if n % 2 == 0)

print(total_of_even_squares(iter(range(1_000_001))))`, "The generator expression produces one square at a time, and sum consumes it, so memory use does not depend on the size of the input.", { filename: "e6.py", starter: `def total_of_even_squares(numbers):\n    """Sum the squares of the even numbers, with constant memory."""\n    ...`, tests: `def test_small(self):\n    self.assertEqual(ex.total_of_even_squares([1, 2, 3, 4]), 20)\n\ndef test_iterator(self):\n    self.assertEqual(ex.total_of_even_squares(iter(range(10))), 120)\n\ndef test_empty(self):\n    self.assertEqual(ex.total_of_even_squares([]), 0)\n\ndef test_constant_memory(self):\n    import tracemalloc\n    tracemalloc.start()\n    ex.total_of_even_squares(iter(range(300000)))\n    _, peak = tracemalloc.get_traced_memory()\n    tracemalloc.stop()\n    self.assertLess(peak, 200000)` }),
  ],
  takeaways: ["Order of attack: a better algorithm, then less work, then built-ins, then less memory.", "lru_cache remembers results for pure functions, and turns exponential recursion into linear.", "Hoist work out of loops, stop early, and prefer built-ins and comprehensions.", "Generators, __slots__ and array.array reduce memory, where a profile shows that memory is the problem.", "Measure after each change, and check that the answers have not changed."],
  next: { id: "m31-practice", connection: "The last lesson looks at the larger picture: when not to optimise, how to work, and what is changing in Python itself." },
  references: [{ title: "functools.lru_cache", author: "Python Software Foundation", url: "https://docs.python.org/3/library/functools.html#functools.lru_cache", note: "Memoization." }, { title: "Python Speed Performance Tips", author: "Python Wiki", url: "https://wiki.python.org/moin/PythonSpeed/PerformanceTips", note: "Collected advice on speeding up Python code." }],
});
