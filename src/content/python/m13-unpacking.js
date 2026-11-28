// Module 13, Lesson 73: Unpacking.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m13-unpacking", n: 73, module: 13,
  title: "Unpacking: taking a collection apart into names",
  subtitle: "Iterable unpacking, extended unpacking with *, nested unpacking and swapping",
  intro: "Pulling the pieces out of a collection and giving each a name is something you do constantly. Python’s unpacking does it in one line, works on any iterable, and can collect the leftovers into a list with a star. Once it becomes a habit, a lot of index-heavy code turns into code that reads like a sentence.",
  objectives: ["Unpack any iterable into the right number of names", "Collect the remaining items with a starred name", "Unpack nested structures and loop variables", "Swap values without a temporary variable", "Recognise the errors that come from the wrong number of values"],
  parts: [
    part("basic", "Unpacking an iterable", 3,
      p("Put several names on the left of an assignment, and an iterable on the right, and Python gives each name one item, in order. You have used this with tuples and with for key, value in d.items(). It works with any iterable, and the number of names must match the number of items."),
      code(`x, y, z = [10, 20, 30]
print(x, y, z)

a, b, c = "abc"
print(a, b, c)

low, high = min(5, 2), max(5, 2)
print(low, high)

a, b = 1, 2
a, b = b, a
print(a, b)`, `10 20 30
a b c
2 5
2 1`, { filename: "basic.py", note: "The last pair is the neat swap. The right side is worked out first, and only then are the names assigned." }),
      code(`try:
    first, second = [1, 2, 3]
except ValueError as error:
    print("ValueError")

try:
    first, second, third = [1, 2]
except ValueError:
    print("ValueError")`, `ValueError
ValueError`, { filename: "mismatch.py", note: "Too many values and too few values are both a ValueError." }),
    ),
    part("star", "Collecting the rest with a star", 3,
      p("One name on the left may carry a star. It collects whatever is left over into a list, which may be empty. This is called extended unpacking."),
      code(`first, *middle, last = [1, 2, 3, 4, 5]
print(first, middle, last)

head, *tail = "abc"
print(head, tail)

*init, final = (7,)
print(init, final)`, `1 [2, 3, 4] 5
a ['b', 'c']
[] 7`, { filename: "star.py", note: "The starred name is always a list, whatever the right side was. Only one starred name is allowed on a side." }),
      p("It replaces slicing code such as items[0] and items[1:], and it reads better. Use a name starting with an underscore, or just _, for a part that you do not need."),
      code(`record = ["Asha", "asha@example.com", 30, "Pune"]
name, email, *_ = record
print(name, email)`, "Asha asha@example.com", { filename: "ignore.py" }),
    ),
    part("nested", "Nested structures and loops", 3,
      p("The left side can have the same shape as the data, with brackets inside brackets, and Python takes it apart level by level. In a for loop, the loop variable itself can be unpacked."),
      code(`(x, y), z = (1, 2), 3
print(x, y, z)

scores = [("Asha", 90), ("Ravi", 80)]
for index, (name, score) in enumerate(scores, start=1):
    print(index, name, score)

for key, value in {"a": 1, "b": 2}.items():
    print(key, value)`, `1 2 3
1 Asha 90
2 Ravi 80
a 1
b 2`, { filename: "nested.py", note: "enumerate gives pairs of an index and an item, and the item is itself a pair, so the loop variable has the shape index, (name, score)." }),
      p("Functions that return several values rely on this too. return a, b makes a tuple, and the caller unpacks it into two names."),
    ),
    part("calls", "Unpacking in calls and displays", 2,
      p("The star also works in the other direction, in a call or in a new list, tuple, set or dictionary. Module 11 showed it in calls. Here is the same idea used to build new collections."),
      code(`a = [1, 2]
b = (3, 4)
print([*a, *b, 5])
print({*a, *b})
print({**{"x": 1}, **{"y": 2}})`, `[1, 2, 3, 4, 5]
{1, 2, 3, 4}
{'x': 1, 'y': 2}`, { filename: "displays.py" }),
    ),
  ],
  mistakes: [
    t("The wrong number of names", "Without a starred name, the counts must match, or you get a ValueError."),
    t("Two starred names", "a, *b, *c = items is a SyntaxError, because it would be ambiguous."),
    t("Expecting a starred name to be a tuple", "It is always a list, even if the right side is a tuple or a string."),
    t("Unpacking a dictionary and expecting values", "a, b = {\"x\": 1, \"y\": 2} gives the keys. Use .values() or .items()."),
    t("Swapping with two separate statements", "a = b followed by b = a loses a’s value. Use a, b = b, a."),
  ],
  exercises: [
    ex("predict-star", "predict", "What did the star take?", "What does this print?",
      `a, *b, c = range(6)
print(a, b, c)`, "0 [1, 2, 3, 4] 5", ["The first name takes the first, the last takes the last, and the star takes the middle."],
      `a, *b, c = range(6)
print(a, b, c)`, "range(6) is 0 to 5. a gets 0, c gets 5, and b collects the four in between into a list.", { filename: "e1.py" }),
    ex("predict-swap", "predict", "After the swap", "What does this print?",
      `x, y, z = 1, 2, 3
x, y, z = z, x, y
print(x, y, z)`, "3 1 2", ["Work out the whole right side first, then assign."],
      `x, y, z = 1, 2, 3
x, y, z = z, x, y
print(x, y, z)`, "The right side becomes (3, 1, 2) before any assignment happens, so there is no value lost.", { filename: "e2.py" }),
    ex("fix-count", "fix", "Too many values", "This fails with a ValueError. Change the left side, keeping the right side, so that it prints [2, 3] for rest.",
      `first, second = [1, 2, 3]
print(rest)`, "[2, 3]", ["Use a starred name to collect the rest.", "The name on the left must be rest."],
      `first, *rest = [1, 2, 3]
print(rest)`, "A starred name takes the remaining items, whatever their number.", { filename: "e3.py", verify: false, reason: "The starting code fails on purpose." }),
    ex("complete-loop", "complete", "Unpack the loop variable", "Replace the underscores so that the loop unpacks each pair. It should print Asha 90 and Ravi 80, one per line.",
      `scores = [("Asha", 90), ("Ravi", 80)]
for ___, ___ in scores:
    print(name, score)`, "Asha 90\nRavi 80", ["The names are the ones used in the print call."],
      `scores = [("Asha", 90), ("Ravi", 80)]
for name, score in scores:
    print(name, score)`, "Each item is a pair, and the loop variable is unpacked into two names.", { filename: "e4.py" }),
    ex("build-split", "build", "Split the first and the rest", "Write head_tail(items) that returns a tuple of the first item and the list of the others. head_tail([1, 2, 3]) is (1, [2, 3]). Use extended unpacking. Raise ValueError for an empty list, which unpacking does by itself.",
      `def head_tail(items):
    ...

print(head_tail([1, 2, 3]))`, "(1, [2, 3])", ["first, *rest = items does the work.", "An empty list has nothing to give the first name, so Python raises ValueError."],
      `def head_tail(items):
    """Return (first item, list of the rest)."""
    first, *rest = items
    return first, rest

print(head_tail([1, 2, 3]))`, "The unpacking does both the split and the check for an empty list.", { filename: "e5.py", starter: `def head_tail(items):\n    """Return (first item, list of the rest)."""\n    ...`, tests: `def test_split(self):\n    self.assertEqual(ex.head_tail([1, 2, 3]), (1, [2, 3]))\n\ndef test_single(self):\n    self.assertEqual(ex.head_tail("a"), ("a", []))\n\ndef test_empty(self):\n    with self.assertRaises(ValueError):\n        ex.head_tail([])` }),
    ex("challenge-stats", "challenge", "Min, max and the middle", "Write summary(numbers) for a list of at least two numbers that returns (smallest, largest, middle) where middle is the list of the others in sorted order. summary([5, 1, 9, 3]) is (1, 9, [3, 5]).",
      `def summary(numbers):
    ...

print(summary([5, 1, 9, 3]))`, "(1, 9, [3, 5])", ["Sort a copy first, then unpack it with a star in the middle."],
      `def summary(numbers):
    """Return (smallest, largest, the others in order)."""
    smallest, *middle, largest = sorted(numbers)
    return smallest, largest, middle

print(summary([5, 1, 9, 3]))`, "Sorting puts the extremes at the ends, and the star collects what lies between.", { filename: "e6.py", starter: `def summary(numbers):\n    """Return (smallest, largest, the others in order)."""\n    ...`, tests: `def test_summary(self):\n    self.assertEqual(ex.summary([5, 1, 9, 3]), (1, 9, [3, 5]))\n\ndef test_two_numbers(self):\n    self.assertEqual(ex.summary([2, 1]), (1, 2, []))\n\ndef test_input_unchanged(self):\n    data = [3, 1, 2]\n    ex.summary(data)\n    self.assertEqual(data, [3, 1, 2])` }),
  ],
  takeaways: ["a, b = iterable gives each name one item, and the counts must match or a ValueError follows.", "One starred name collects the leftovers into a list, which may be empty.", "The left side can mirror nested data, and a for loop’s variable can be unpacked.", "a, b = b, a swaps without a temporary variable.", "In a call or display, * and ** do the opposite and spread a collection out."],
  next: { id: "m13-copying", connection: "You can take collections apart. Next you look at what happens when you copy one, and why a copy is sometimes not a copy at all." },
  references: [{ title: "Python tutorial: tuples and sequences", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/datastructures.html#tuples-and-sequences", note: "Sequence unpacking." }, { title: "PEP 3132: extended iterable unpacking", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-3132/", note: "The proposal that added the starred name." }],
});
