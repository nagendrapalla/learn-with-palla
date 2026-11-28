// Module 16, Lesson 90: functools, memoization and caching.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m16-functools-caching", n: 90, module: 16,
  title: "functools: partial functions, caching and memoization",
  subtitle: "The functools module, partial functions, memoization, lru_cache, cache and cached_property",
  intro: "The functools module is the standard library’s toolbox for working with functions. You have already met pieces of it: partial, reduce and wraps. This lesson completes the picture, with the tool that makes the biggest practical difference: a cache that remembers a function’s results, so that the same question is never answered twice. It only works safely for pure functions, which is where the last lesson led.",
  objectives: ["Fix arguments in advance with functools.partial", "Explain memoization, and write a simple one by hand", "Cache a pure function with lru_cache and cache, and read cache_info", "Compute a property once with cached_property", "Know the limits of caching: pure functions and hashable arguments"],
  parts: [
    part("partial", "partial, reduce and total_ordering", 3,
      p("Module 11 showed partial, which fixes some arguments of a function, and the last lesson showed reduce. Here is a third useful member of the toolbox. total_ordering is a class decorator: define __eq__ and one of __lt__, __le__, __gt__ or __ge__, and it supplies the other comparison methods."),
      code(`from functools import partial, total_ordering

@total_ordering
class Version:
    def __init__(self, number):
        self.number = number

    def __eq__(self, other):
        return self.number == other.number

    def __lt__(self, other):
        return self.number < other.number

print(Version(1) <= Version(2), Version(3) > Version(2), Version(2) >= Version(2))

hex_to_int = partial(int, base=16)
print(hex_to_int("ff"))`, `True True True
255`, { filename: "toolbox.py", note: "Only __eq__ and __lt__ were written, and total_ordering built <=, > and >= from them." }),
    ),
    part("memo", "Memoization", 3,
      p("Memoization means keeping the results of a function, keyed by the arguments, and returning the stored answer when the same arguments come again. It trades memory for time. You wrote one by hand in Module 11. Here is the idea as a decorator, with a dictionary in a closure."),
      code(`from functools import wraps

def memoize(func):
    cache = {}

    @wraps(func)
    def wrapper(*args):
        if args not in cache:
            cache[args] = func(*args)
        return cache[args]

    return wrapper

calls = 0

@memoize
def square(n):
    global calls
    calls += 1
    return n * n

print(square(4), square(4), square(5))
print(calls)`, `16 16 25
2`, { filename: "memoize.py", note: "square(4) was worked out once, and its second use came from the dictionary. The arguments are used as a key, so they must be hashable." }),
      p("A cache is only correct when the function is pure: if its result can change for the same arguments, the stored answer will be wrong."),
    ),
    part("lru", "lru_cache and cache", 4,
      p("You do not have to write that decorator. functools.lru_cache does it, and does it better: it is fast, safe with several threads, and can limit the number of results kept by dropping the least recently used. functools.cache, from Python 3.9, is the same with no limit."),
      code(`from functools import lru_cache

@lru_cache(maxsize=None)
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(50))
print(fib.cache_info())
fib.cache_clear()
print(fib.cache_info())`, `12586269025
CacheInfo(hits=48, misses=51, maxsize=None, currsize=51)
CacheInfo(hits=0, misses=0, maxsize=None, currsize=0)`, { filename: "lru.py", note: "Without the cache, fib(50) would take billions of calls. With it, each of the 51 values is worked out once. cache_info shows hits, misses and the size, and cache_clear empties it." }),
      code(`from functools import lru_cache

@lru_cache(maxsize=2)
def square(n):
    return n * n

square(1)
square(2)
square(3)
square(1)
print(square.cache_info())`, "CacheInfo(hits=0, misses=4, maxsize=2, currsize=2)", { filename: "bounded.py", note: "With room for two results, calling square(3) pushed out the oldest, 1, so the later square(1) had to be worked out again. All four calls were misses." }),
      table(["Use it for"], ["lru_cache(maxsize=N)", "A bounded cache, where memory must stay small"], ["cache", "An unbounded cache, when the number of different arguments is small (Python 3.9 and later)"]),
    ),
    part("more", "cached_property and singledispatch", 3,
      p("cached_property turns a method into an attribute that is worked out the first time it is read, and kept in the object after that. It suits an expensive value that does not change."),
      code(`from functools import cached_property

class Circle:
    def __init__(self, radius):
        self.radius = radius

    @cached_property
    def area(self):
        print("computing")
        return 3.14159 * self.radius ** 2

c = Circle(2)
print(round(c.area, 2))
print(round(c.area, 2))`, `computing
12.57
12.57`, { filename: "cached_property.py", note: "computing was printed once. If the radius changes later, the stored area is not updated." }),
      p("singledispatch gives a function different behaviour depending on the type of its first argument, which is a tidy replacement for a chain of isinstance tests."),
      code(`from functools import singledispatch

@singledispatch
def describe(value):
    return f"object {value}"

@describe.register
def _(value: int):
    return f"int {value}"

@describe.register(list)
def _(value):
    return f"list of {len(value)}"

print(describe(5), describe([1, 2]), describe("s"))`, "int 5 list of 2 object s", { filename: "singledispatch.py", note: "The version for the right type is chosen by the first argument. Anything unregistered uses the plain function." }),
    ),
    part("limits", "When not to cache", 3,
      ul(
        t("Impure functions", "A function that reads the clock, a file or a random number must not be cached, because the stored answer would be stale."),
        t("Unhashable arguments", "Lists and dictionaries cannot be keys, so lru_cache raises a TypeError. Pass tuples."),
        t("Unbounded growth", "cache keeps every result, so a function called with ever new arguments fills memory. Use lru_cache(maxsize=N)."),
        t("Caching methods", "The cache holds a reference to self, so the objects stay alive as long as the cache does."),
      ),
    ),
  ],
  mistakes: [
    t("Caching a function that is not pure", "If the result can differ for the same arguments, the cache returns a stale answer."),
    t("Calling a cached function with a list", "TypeError: unhashable type. Convert the argument to a tuple."),
    t("Using an unlimited cache for endless arguments", "Memory grows without end. Set maxsize."),
    t("Expecting cached_property to update", "It is computed once. Change the underlying value, and the property stays the same."),
    t("Writing your own cache when the library has one", "lru_cache is tested, fast and safe across threads."),
  ],
  exercises: [
    ex("predict-cache", "predict", "How many real calls?", "What does this print?",
      `from functools import lru_cache

calls = []

@lru_cache(maxsize=None)
def double(n):
    calls.append(n)
    return n * 2

print(double(2), double(3), double(2), double(3))
print(calls)`, "4 6 4 6\n[2, 3]", ["A repeated argument comes from the cache."],
      `from functools import lru_cache

calls = []

@lru_cache(maxsize=None)
def double(n):
    calls.append(n)
    return n * 2

print(double(2), double(3), double(2), double(3))
print(calls)`, "Only the first call with each argument ran the body, so calls holds two entries.", { filename: "e1.py" }),
    ex("predict-info", "predict", "Hits and misses", "What does this print?",
      `from functools import lru_cache

@lru_cache(maxsize=None)
def f(x):
    return x

f(1)
f(1)
f(2)
info = f.cache_info()
print(info.hits, info.misses)`, "1 2", ["A miss is a new argument, and a hit is a repeat."],
      `from functools import lru_cache

@lru_cache(maxsize=None)
def f(x):
    return x

f(1)
f(1)
f(2)
info = f.cache_info()
print(info.hits, info.misses)`, "f(1) and f(2) were misses, since they were new, and the second f(1) was a hit.", { filename: "e2.py" }),
    ex("fix-unhashable", "fix", "A list cannot be cached", "The cached function raises a TypeError when called with a list. Fix the call, not the function, so that it prints 6.",
      `from functools import lru_cache

@lru_cache(maxsize=None)
def total(numbers):
    return sum(numbers)

print(total([1, 2, 3]))`, "6", ["Arguments to a cached function must be hashable.", "A tuple of the same numbers is hashable."],
      `from functools import lru_cache

@lru_cache(maxsize=None)
def total(numbers):
    return sum(numbers)

print(total((1, 2, 3)))`, "The cache uses the arguments as a key, and a tuple can be one where a list cannot.", { filename: "e3.py", verify: false, reason: "The starting code fails on purpose." }),
    ex("complete-cache", "complete", "Remember the answers", "Replace the underscores with the decorator, from Python 3.9, that caches without a limit. It should print 55.",
      `from functools import ___

@___
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(10))`, "55", ["It is a short, one-word name."],
      `from functools import cache

@cache
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(10))`, "functools.cache is lru_cache(maxsize=None), with less typing.", { filename: "e4.py", since: "3.9" }),
    ex("build-memoize", "build", "Your own memoize", "Write a decorator memoize that caches results in a dictionary keyed by the positional arguments, and keeps the function’s name with wraps. The decorated function must also have an attribute cache that exposes the dictionary. After square(4) twice, the function body ran once.",
      `from functools import wraps

def memoize(func):
    ...

runs = []

@memoize
def square(n):
    runs.append(n)
    return n * n

square(4)
square(4)
print(len(runs), square.cache)`, "1 {(4,): 16}", ["The key is the tuple of arguments, args.", "Store the dictionary on the wrapper as wrapper.cache."],
      `from functools import wraps

def memoize(func):
    """Cache the results of func by its positional arguments."""
    cache = {}

    @wraps(func)
    def wrapper(*args):
        if args not in cache:
            cache[args] = func(*args)
        return cache[args]

    wrapper.cache = cache
    return wrapper

runs = []

@memoize
def square(n):
    runs.append(n)
    return n * n

square(4)
square(4)
print(len(runs), square.cache)`, "The dictionary lives in the closure, and sharing it as an attribute lets callers see or clear it.", { filename: "e5.py", starter: `from functools import wraps\n\n\ndef memoize(func):\n    """Cache the results of func by its positional arguments."""\n    ...`, tests: `def test_runs_once(self):\n    runs = []\n\n    @ex.memoize\n    def square(n):\n        runs.append(n)\n        return n * n\n\n    self.assertEqual((square(4), square(4)), (16, 16))\n    self.assertEqual(len(runs), 1)\n\ndef test_cache_attribute(self):\n    @ex.memoize\n    def double(n):\n        return n * 2\n\n    double(3)\n    self.assertEqual(double.cache, {(3,): 6})\n\ndef test_keeps_name(self):\n    @ex.memoize\n    def named(n):\n        return n\n\n    self.assertEqual(named.__name__, "named")` }),
    ex("challenge-paths", "challenge", "Count the routes", "A robot moves on a grid, and may only go right or down. Write routes(rows, cols) that returns the number of different routes from the top-left to the bottom-right of a grid that has that many rows and columns. Use recursion and lru_cache. routes(3, 3) is 6, and routes(18, 18) must be quick.",
      `from functools import lru_cache

def routes(rows, cols):
    ...

print(routes(3, 3), routes(18, 18))`, "6 2333606220", ["There is one route when you are on the first row or the first column.", "Otherwise the routes to a cell are the routes from the cell above plus the routes from the cell to its left."],
      `from functools import lru_cache

@lru_cache(maxsize=None)
def routes(rows, cols):
    """Count the right-and-down routes across a grid."""
    if rows == 1 or cols == 1:
        return 1
    return routes(rows - 1, cols) + routes(rows, cols - 1)

print(routes(3, 3), routes(18, 18))`, "Without the cache the same smaller grids are counted again and again. With it, each grid size is computed once.", { filename: "e6.py", starter: `from functools import lru_cache\n\n\n@lru_cache(maxsize=None)\ndef routes(rows, cols):\n    """Count the right-and-down routes across a grid."""\n    ...`, tests: `def test_small(self):\n    self.assertEqual(ex.routes(3, 3), 6)\n\ndef test_edges(self):\n    self.assertEqual(ex.routes(1, 5), 1)\n    self.assertEqual(ex.routes(5, 1), 1)\n\ndef test_large_is_quick(self):\n    self.assertEqual(ex.routes(18, 18), 2333606220)` }),
  ],
  takeaways: ["functools holds partial, reduce, wraps, total_ordering, cached_property, singledispatch and the caches.", "Memoization stores a function’s results by its arguments, and trades memory for time.", "lru_cache(maxsize=N) bounds the cache, cache is the unbounded one, and cache_info shows hits and misses.", "Only cache pure functions, with hashable arguments, and bound the cache when arguments are endless.", "cached_property computes an attribute once, and singledispatch chooses a version by type."],
  next: { id: "m16-itertools-operator", connection: "You have the toolbox for functions. Next comes the toolbox for iterators: itertools and operator." },
  references: [{ title: "functools: higher-order functions and operations on callable objects", author: "Python Software Foundation", url: "https://docs.python.org/3/library/functools.html", note: "lru_cache, cache, cached_property, partial, singledispatch and total_ordering." }, { title: "Python HOWTO: functional programming", author: "Python Software Foundation", url: "https://docs.python.org/3/howto/functional.html", note: "The functools module and the functional style." }],
});
