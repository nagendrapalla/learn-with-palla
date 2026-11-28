// Module 34, Project 4: Custom caching engine.
import { project, p, h3, ul, ol, t, note, warn, code, table } from "./_kit.js";

export default project({
  id: "m34-cache-engine", n: 175, base: 171, module: 34,
  title: "Project 4: a custom caching engine",
  subtitle: "Custom caching engine",
  intro: "A cache keeps answers that were expensive to get, so that asking again is cheap. But memory is limited, and old answers go stale, so a cache needs rules: what to throw out when it is full, and how long an answer may live. This project builds a cache with least-recently-used eviction and an expiry time, with statistics, and a decorator that puts it in front of a function. A clock that you control makes the time rules testable.",
  uses: "Modules 13, 15, 23, 31: OrderedDict, decorators, classes, time, and performance",
  minutes: 40,
  objectives: ["Implement least-recently-used eviction with an OrderedDict", "Expire entries after a time to live", "Inject a clock, so that time can be tested", "Keep statistics: hits, misses, evictions and expiries", "Write a decorator that uses the cache"],
  plan: [
    p("Decide the rules before the code. When the cache is full and a new item arrives, the item that was used least recently goes. An item older than its time to live counts as absent, and is removed when found."), h3("The pieces"), table(["What it does"], ["FakeClock", "A callable that returns a number that the program sets by hand."], ["Cache.get(key, default)", "Counts a miss for an unknown or expired key, and otherwise moves the key to the end, and counts a hit."], ["Cache.put(key, value)", "Stores the value with its deadline, moves it to the end, and removes the oldest entries while the cache is too big."], ["Cache.stats()", "Returns hits, misses, evictions, expired entries and the hit rate."], ["cached(cache)", "A decorator for a function of one hashable argument."]), note("Inject the clock", "A cache that calls time.monotonic directly can only be tested by waiting. A cache that is given a clock can be tested in a millisecond, at any time you like."),
  ],
  project: {
    title: "Custom caching engine",
    goal: "A cache that holds at most three items for at most ten seconds each, evicts the least recently used, counts what it does, and can be used as a decorator, shown by a run in which time is moved by hand.",
    requirements: ["Starts with a docstring, and every class and function has one", "Cache takes max_size, ttl and a clock", "get moves a found key to the end, and removes an expired one", "put evicts from the front while the cache is too big", "Statistics are kept, and the hit rate is rounded to two places", "The decorator makes a marker object to tell a cache miss from a stored None", "main shows eviction, expiry, the statistics and the decorator"],
    steps: ["Write FakeClock.", "Write get and put without expiry, and test eviction.", "Add the deadline and the expiry rule.", "Add the statistics.", "Write the decorator, and compare the real calls with the number of requests."],
    starter: { filename: "cache_engine.py", code: "\"\"\"...\"\"\"\nfrom collections import OrderedDict\n\n\nclass FakeClock:\n    def __init__(self):\n        self.now = 0.0\n\n    def __call__(self):\n        return self.now\n\n\nclass Cache:\n    ...\n" },
    stretch: ["Make the cache thread-safe with a lock.", "Add a function that removes all expired entries at once.", "Support functions of several arguments in the decorator."],
    solution: { filename: "cache_engine.py", output: `a: A
b evicted: True
a expired: True
{'hits': 1, 'misses': 2, 'evictions': 1, 'expired': 1, 'hit rate': 0.33}
[4, 9, 4, 9, 16, 4] real calls: [2, 3, 4, 2]`, code: `"""A caching engine: least-recently-used eviction, expiry times, statistics and a decorator."""
from collections import OrderedDict


class FakeClock:
    """A clock that tests can move by hand."""

    def __init__(self):
        self.now = 0.0

    def __call__(self):
        return self.now


class Cache:
    """Keeps at most max_size items, each for at most ttl seconds."""

    def __init__(self, max_size=3, ttl=10.0, clock=None):
        self.max_size, self.ttl, self.clock = max_size, ttl, clock or FakeClock()
        self.items = OrderedDict()
        self.hits = self.misses = self.evictions = self.expired = 0

    def get(self, key, default=None):
        entry = self.items.get(key)
        if entry is None:
            self.misses += 1
            return default
        value, deadline = entry
        if self.clock() >= deadline:
            del self.items[key]
            self.expired += 1
            self.misses += 1
            return default
        self.items.move_to_end(key)
        self.hits += 1
        return value

    def put(self, key, value):
        self.items[key] = (value, self.clock() + self.ttl)
        self.items.move_to_end(key)
        while len(self.items) > self.max_size:
            self.items.popitem(last=False)
            self.evictions += 1

    def stats(self):
        total = self.hits + self.misses
        return {"hits": self.hits, "misses": self.misses, "evictions": self.evictions,
                "expired": self.expired, "hit rate": round(self.hits / total, 2) if total else 0.0}


def cached(cache):
    """Decorator: use a Cache for the results of a function of one hashable argument."""
    def decorate(function):
        def wrapper(argument):
            marker = object()
            value = cache.get(argument, marker)
            if value is marker:
                value = function(argument)
                cache.put(argument, value)
            return value
        return wrapper
    return decorate


def main():
    clock = FakeClock()
    cache = Cache(max_size=3, ttl=10, clock=clock)
    for key in "abc":
        cache.put(key, key.upper())
    print("a:", cache.get("a"))
    cache.put("d", "D")
    print("b evicted:", cache.get("b") is None)
    clock.now = 11
    print("a expired:", cache.get("a") is None)
    print(cache.stats())

    calls = []
    fast = Cache(max_size=2, ttl=100, clock=clock)

    @cached(fast)
    def square(n):
        calls.append(n)
        return n * n

    print([square(n) for n in (2, 3, 2, 3, 4, 2)], "real calls:", calls)


if __name__ == "__main__":
    main()` },
    solutionNote: "An OrderedDict keeps entries in the order of use, so the front is always the least recently used, and move_to_end makes use cheap. The decorator uses a private marker object, because None can be a real stored value. Compare it with functools.lru_cache, which does the eviction part for you. There are many correct answers.",
  },
  extend: ["Compare your cache with functools.lru_cache on the same function.", "Add a method that reports the size in bytes, using sys.getsizeof.", "Log each eviction at debug level."],
  takeaways: ["A cache needs rules for eviction and for staleness.", "OrderedDict with move_to_end gives least-recently-used in a few lines.", "Inject the clock, to test time rules without waiting.", "A private marker tells a miss from a stored None.", "Statistics show whether the cache is worth having."],
  next: { id: "m34-kv-store", connection: "The next project builds a small database in memory, with transactions and a snapshot on disk." },
  references: [{ title: "collections.OrderedDict", author: "Python Software Foundation", url: "https://docs.python.org/3/library/collections.html#collections.OrderedDict", note: "move_to_end and popitem." }, { title: "functools.lru_cache", author: "Python Software Foundation", url: "https://docs.python.org/3/library/functools.html#functools.lru_cache", note: "The standard cache for functions." }],
});
