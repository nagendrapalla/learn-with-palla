// Module 31, Lesson 158: Complexity and data structures.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m31-complexity", n: 158, module: 31,
  title: "Complexity: how work grows, and which data structure to choose",
  subtitle: "Big-O thinking, counting operations, the cost of list, set, dict and deque operations, and choosing algorithms",
  intro: "A program that is fast for ten items can be hopeless for ten million. Whether it is depends less on how clever the code is than on how the amount of work grows with the size of the input. That growth rate is the complexity, written in big-O notation, and it is the most valuable performance idea there is. This lesson teaches you to count work instead of guessing, and shows the costs of the data structures you use every day.",
  objectives: ["Explain O(1), O(log n), O(n), O(n log n) and O(n²) with examples", "Count operations to show how work grows", "State the cost of the common operations on lists, sets, dicts and deques", "Choose a data structure for a task", "Replace a quadratic algorithm with a linear one"],
  parts: [
    part("growth", "How work grows", 4,
      p("Big-O describes how the number of steps grows as the input size n grows, ignoring constant factors. O(1) is constant: indexing a list. O(log n) grows very slowly: binary search. O(n) is linear: scanning a list. O(n log n) is the cost of good sorting. O(n²) is quadratic: comparing every item with every other. Doubling n doubles the work of an O(n) algorithm and quadruples the work of an O(n²) one. Counting steps is more reliable than timing, because the count does not depend on the machine."),
      code(`def count_pairs(items):
    steps = 0
    for a in items:
        for b in items:
            steps += 1
    return steps

def count_scan(items):
    steps = 0
    for a in items:
        steps += 1
    return steps

for n in (10, 20, 40):
    data = list(range(n))
    print(n, count_scan(data), count_pairs(data))`, `10 10 100
20 20 400
40 40 1600`, { filename: "growth.py", note: "Doubling n doubled the linear count and quadrupled the quadratic count. At n = 1,000,000 the linear scan is a million steps, and the quadratic one is a million million." }),
      table(["Example", "Doubling n"], ["O(1)", "list[i], dict lookup", "Same work"], ["O(log n)", "bisect on a sorted list", "One more step"], ["O(n)", "x in list, sum(list)", "Twice the work"], ["O(n log n)", "sorted(list)", "A little over twice"], ["O(n²)", "Nested loops over the same data", "Four times the work"]),
    ),
    part("structures", "The cost of everyday operations", 4,
      p("Choosing the right container often changes the complexity. Testing membership with in is O(n) for a list and tuple, and O(1) on average for a set or dict, because they use hashing. Inserting or removing at the start of a list is O(n), since all the items must shift, and O(1) for a deque. Appending to a list is O(1) amortised. Searching a sorted list can be O(log n) with bisect. The next example measures these as relations, not as numbers."),
      code(`import bisect
import collections
import timeit

n = 20000
numbers = list(range(n))
as_set = set(numbers)

list_time = timeit.timeit(lambda: (n - 1) in numbers, number=500)
set_time = timeit.timeit(lambda: (n - 1) in as_set, number=500)
print("set lookup faster than list:", set_time < list_time)

def drain_list():
    items = list(range(n))
    while items:
        items.pop(0)

def drain_deque():
    items = collections.deque(range(n))
    while items:
        items.popleft()

print("deque faster at the front:", timeit.timeit(drain_deque, number=1) < timeit.timeit(drain_list, number=1))
print(bisect.bisect_left(numbers, 12345))`, `set lookup faster than list: True
deque faster at the front: True
12345`, { filename: "structures.py", note: "Both comparisons are large enough that they hold on any machine. bisect found the position of a value in a sorted list by halving the range about fifteen times, and not by looking at twelve thousand items." }),
    ),
    part("fix", "From quadratic to linear", 4,
      p("The most common big win is to replace a loop inside a loop with a lookup. Finding the duplicates in a list by comparing every pair is O(n²). Remembering what you have seen in a set makes it O(n). The same idea, trading memory for time with a dictionary or set, fixes a large share of slow programs."),
      code(`def duplicates_slow(items):
    found = []
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            if items[i] == items[j] and items[i] not in found:
                found.append(items[i])
    return found

def duplicates_fast(items):
    seen, found = set(), set()
    for item in items:
        if item in seen:
            found.add(item)
        seen.add(item)
    return sorted(found)

data = [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5]
print(sorted(duplicates_slow(data)), duplicates_fast(data))`, "[1, 3, 5] [1, 3, 5]", { filename: "duplicates.py", note: "Both give the same answer. The first compares every pair, and the second looks at each item once." }),
    ),
  ],
  mistakes: [
    t("Optimising constants before complexity", "A faster loop of an O(n²) algorithm is still O(n²). Fix the algorithm first."),
    t("Using a list for membership tests in a loop", "Each in is O(n). Use a set or dict."),
    t("Removing from the front of a list in a loop", "Each pop(0) shifts everything. Use a deque."),
    t("Concatenating strings in a loop", "It can copy again and again. Collect parts, and join once."),
    t("Believing that big-O is the whole story", "For small n, constants matter, and measurement decides."),
  ],
  exercises: [
    ex("predict-count", "predict", "Counting steps", "What does this print?",
      `steps = 0
for i in range(5):
    for j in range(i):
        steps += 1
print(steps)`, "10", ["0 + 1 + 2 + 3 + 4."],
      `steps = 0
for i in range(5):
    for j in range(i):
        steps += 1
print(steps)`, "The inner loop runs i times, so the total is 0 + 1 + 2 + 3 + 4 = 10, which grows as n² / 2.", { filename: "e1.py" }),
    ex("predict-bisect", "predict", "Binary search", "What does this print?",
      `import bisect

data = [10, 20, 30, 40]
print(bisect.bisect_left(data, 30), bisect.bisect_right(data, 30), bisect.bisect_left(data, 25))`, "2 3 2", ["Left of equals, right of equals, and a gap."],
      `import bisect

data = [10, 20, 30, 40]
print(bisect.bisect_left(data, 30), bisect.bisect_right(data, 30), bisect.bisect_left(data, 25))`, "bisect_left gives the first place where the value could go, bisect_right gives the last, and 25 would be inserted at index 2.", { filename: "e2.py" }),
    ex("fix-membership", "fix", "A slow membership test", "This checks every word of a long list against a list of banned words, which is O(n × m). Change the banned words to a data structure with fast membership, so that it prints ['ok', 'fine'].",
      `banned = ["spam", "scam", "fake"]
words = ["ok", "spam", "fine", "scam"]
print([w for w in words if w not in banned])`, "['ok', 'fine']", ["Build a set once."],
      `banned = {"spam", "scam", "fake"}
words = ["ok", "spam", "fine", "scam"]
print([w for w in words if w not in banned])`, "A set answers in on average constant time, so the check no longer grows with the number of banned words.", { filename: "e3.py", verify: false, reason: "Both versions print the same. The difference is in how the time grows." }),
    ex("complete-deque", "complete", "A queue with fast front removal", "Replace the underscores with the collections class that removes from the front in constant time. It should print 1.",
      `import collections

q = collections.___([1, 2, 3])
print(q.popleft())`, "1", ["Double-ended queue."],
      `import collections

q = collections.deque([1, 2, 3])
print(q.popleft())`, "deque is built for fast appends and pops at both ends.", { filename: "e4.py" }),
    ex("build-two-sum", "build", "Find a pair in linear time", "Write two_sum(numbers, target) that returns a tuple of two different indexes whose numbers add up to the target, or None if there is none, in O(n) time, using a dictionary. two_sum([2, 7, 11, 15], 9) is (0, 1).",
      `def two_sum(numbers, target):
    ...

print(two_sum([2, 7, 11, 15], 9), two_sum([1, 2], 10))`, "(0, 1) None", ["Remember the index of each number you have seen.", "Look for target - number."],
      `def two_sum(numbers, target):
    """Indexes of two numbers that add up to target, in one pass."""
    seen = {}
    for index, number in enumerate(numbers):
        if target - number in seen:
            return seen[target - number], index
        seen[number] = index
    return None

print(two_sum([2, 7, 11, 15], 9), two_sum([1, 2], 10))`, "One pass, with a dictionary lookup at each step, is O(n). Comparing every pair would be O(n²).", { filename: "e5.py", starter: `def two_sum(numbers, target):\n    """Indexes of two numbers that add up to target, in one pass."""\n    ...`, tests: `def test_found(self):\n    self.assertEqual(ex.two_sum([2, 7, 11, 15], 9), (0, 1))\n\ndef test_not_found(self):\n    self.assertIsNone(ex.two_sum([1, 2], 10))\n\ndef test_duplicates(self):\n    self.assertEqual(ex.two_sum([3, 3], 6), (0, 1))\n\ndef test_same_item_not_used_twice(self):\n    self.assertIsNone(ex.two_sum([5], 10))\n\ndef test_large_input_is_fast(self):\n    import time\n    data = list(range(200000))\n    start = time.perf_counter()\n    ex.two_sum(data, -1)\n    self.assertLess(time.perf_counter() - start, 1.0)` }),
    ex("challenge-growth", "challenge", "Measure the growth", "Write growth_ratio(function, small, large) that calls the function with a list of small items and with a list of large items (large is four times small), counting how many steps each takes, where the function receives a counter object with a tick() method it must call once for each basic step. Return the ratio of the large count to the small count. For a linear function the ratio is 4, and for a quadratic function it is 16.",
      `class Counter:
    def __init__(self):
        self.steps = 0

    def tick(self):
        self.steps += 1

def linear(items, counter):
    for _ in items:
        counter.tick()

def quadratic(items, counter):
    for _ in items:
        for _ in items:
            counter.tick()

def growth_ratio(function, small, large):
    ...

print(growth_ratio(linear, 50, 200), growth_ratio(quadratic, 50, 200))`, "4.0 16.0", ["Build lists with range, call the function with a fresh Counter, and divide."],
      `class Counter:
    def __init__(self):
        self.steps = 0

    def tick(self):
        self.steps += 1

def linear(items, counter):
    for _ in items:
        counter.tick()

def quadratic(items, counter):
    for _ in items:
        for _ in items:
            counter.tick()

def growth_ratio(function, small, large):
    """How many times more steps the large input takes than the small one."""
    counts = []
    for size in (small, large):
        counter = Counter()
        function(list(range(size)), counter)
        counts.append(counter.steps)
    return counts[1] / counts[0]

print(growth_ratio(linear, 50, 200), growth_ratio(quadratic, 50, 200))`, "Four times the input gives four times the steps for a linear function and sixteen times for a quadratic one. Counting steps gives exact answers, and does not depend on the speed of the machine.", { filename: "e6.py", starter: `class Counter:\n    def __init__(self):\n        self.steps = 0\n\n    def tick(self):\n        self.steps += 1\n\n\ndef linear(items, counter):\n    for _ in items:\n        counter.tick()\n\n\ndef quadratic(items, counter):\n    for _ in items:\n        for _ in items:\n            counter.tick()\n\n\ndef growth_ratio(function, small, large):\n    """How many times more steps the large input takes than the small one."""\n    ...`, tests: `def test_linear(self):\n    self.assertEqual(ex.growth_ratio(ex.linear, 50, 200), 4.0)\n\ndef test_quadratic(self):\n    self.assertEqual(ex.growth_ratio(ex.quadratic, 50, 200), 16.0)\n\ndef test_constant(self):\n    def constant(items, counter):\n        counter.tick()\n    self.assertEqual(ex.growth_ratio(constant, 10, 40), 1.0)` }),
  ],
  takeaways: ["Complexity describes how work grows with input size, and it matters more than constant factors.", "O(1), O(log n), O(n), O(n log n) and O(n²) are the classes you meet most.", "Sets and dicts give O(1) lookups, lists give O(n) searches, and deques give O(1) at both ends.", "Replace a loop inside a loop with a set or dict lookup, trading memory for time.", "Count steps to compare algorithms without depending on the machine."],
  next: { id: "m31-measuring", connection: "Complexity tells you what grows. Measuring tells you what is slow. Next you learn to time code properly." },
  references: [{ title: "Time complexity of Python operations", author: "Python Wiki", url: "https://wiki.python.org/moin/TimeComplexity", note: "Costs of the operations on built-in types." }, { title: "bisect: array bisection algorithm", author: "Python Software Foundation", url: "https://docs.python.org/3/library/bisect.html", note: "Binary search on sorted lists." }],
});
