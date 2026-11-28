// Module 16, Lesson 89: map, filter, reduce, zip, enumerate, any and all.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m16-map-filter-reduce", n: 89, module: 16,
  title: "Transforming collections: map, filter, reduce, zip, any and all",
  subtitle: "map(), filter(), reduce(), zip(), enumerate(), any() and all()",
  intro: "Most of what a program does to a collection is one of a few things: change every item, keep some of them, combine them into one value, pair them up, or ask whether some or all of them satisfy a rule. Python has a built-in for each, and using them says what you mean in one word. This lesson goes through all of them, and gives honest advice on when a comprehension reads better.",
  objectives: ["Use map and filter, and know that they return iterators", "Combine items into one value with functools.reduce", "Pair and number items with zip and enumerate, and unzip with zip(*)", "Ask questions of a collection with any and all", "Choose between these functions and a comprehension"],
  parts: [
    part("map", "map and filter", 3,
      p("map(function, iterable) applies the function to every item, and filter(function, iterable) keeps the items for which the function is true. Both return lazy iterators, as you saw in Module 14, so wrap them in list() to see the result."),
      code(`words = ["apple", "fig", "banana"]

print(list(map(len, words)))
print(list(map(str.upper, words)))
print(list(map(pow, [2, 3], [3, 2])))

print(list(filter(lambda w: len(w) > 3, words)))
print(list(filter(None, [0, 1, "", "a", None, 2])))`, `[5, 3, 6]
['APPLE', 'FIG', 'BANANA']
[8, 9]
['apple', 'banana']
[1, 'a', 2]`, { filename: "map_filter.py", note: "map can take several iterables, and passes one item of each to the function. filter(None, items) keeps the truthy items." }),
      p("A comprehension does the same job, and is often easier to read. [len(w) for w in words] and [w for w in words if len(w) > 3] say it directly. The built-ins shine when the function already has a name, such as map(len, words), and no lambda is needed."),
    ),
    part("reduce", "reduce: many values into one", 3,
      p("reduce(function, iterable, start) combines the items from left to right. It takes the first two, applies the function, then combines that result with the third, and so on, until one value is left. It lives in functools, and not among the built-ins."),
      code(`from functools import reduce
from operator import mul

print(reduce(lambda a, b: a + b, [1, 2, 3, 4]))
print(reduce(mul, [1, 2, 3, 4]))
print(reduce(mul, [], 1))
print(reduce(lambda total, word: total + len(word), ["a", "bcd"], 0))`, `10
24
1
4`, { filename: "reduce.py", note: "The third argument is the starting value. Without it, reduce fails on an empty sequence. operator.mul is the function for * and avoids a lambda." }),
      warn("Often a built-in is clearer", "sum, max, min, any, all and str.join already do the most common reductions, and a for loop with a running total is often easier to read than a clever reduce. Use reduce when no built-in fits, and the function is simple."),
    ),
    part("zip-enumerate", "zip and enumerate", 3,
      p("zip walks several iterables side by side, and stops at the shortest. enumerate pairs each item with its position. Both return iterators of tuples."),
      code(`names = ["Asha", "Ravi", "Mei"]
scores = [90, 80, 95]

print(list(zip(names, scores)))
print(dict(zip(names, scores)))

for position, name in enumerate(names, start=1):
    print(position, name)

pairs = [(1, "a"), (2, "b")]
numbers, letters = zip(*pairs)
print(numbers, letters)`, `[('Asha', 90), ('Ravi', 80), ('Mei', 95)]
{'Asha': 90, 'Ravi': 80, 'Mei': 95}
1 Asha
2 Ravi
3 Mei
(1, 2) ('a', 'b')`, { filename: "zip_enumerate.py", note: "zip(*pairs) spreads the pairs as arguments, and zip then regroups them by position. It turns a list of pairs into two sequences, the reverse of zip." }),
      p("From Python 3.10, zip(a, b, strict=True) raises an error if the lengths differ, which catches a quiet mistake."),
    ),
    part("any-all", "any and all", 3,
      p("any(iterable) is true if at least one item is true, and all(iterable) is true if every item is. They stop as soon as the answer is known, so with a generator expression they do no more work than needed."),
      code(`numbers = [2, 4, 6, 7]

print(any(n % 2 for n in numbers))
print(all(n % 2 == 0 for n in numbers))
print(all([]), any([]))

def noisy(n):
    print("checking", n)
    return n > 1

print(any(noisy(n) for n in [0, 5, 9]))`, `True
False
True False
checking 0
checking 5
True`, { filename: "any_all.py", note: "The empty cases follow logic: nothing is false in an empty collection, so all is true, and nothing is true, so any is false. The last call stopped after 5, and never looked at 9." }),
    ),
  ],
  mistakes: [
    t("Printing a map or filter object", "It shows an iterator. Wrap it in list(), or loop over it."),
    t("Using reduce without a start value", "On an empty list it raises a TypeError. Give the neutral start, such as 0 for a sum and 1 for a product."),
    t("A lambda where a name exists", "map(lambda s: s.upper(), words) is longer than map(str.upper, words)."),
    t("Forgetting zip stops at the shortest", "The extra items of the longer one are silently ignored. Use strict=True, or itertools.zip_longest."),
    t("Reaching for reduce for everything", "Many reductions are built in. A loop is also fine."),
  ],
  exercises: [
    ex("predict-map", "predict", "What comes out?", "What does this print?",
      `print(list(map(lambda n: n + 1, filter(lambda n: n % 2, range(6)))))`, "[2, 4, 6]", ["Work out the filter first: which of 0 to 5 are odd?"],
      `print(list(map(lambda n: n + 1, filter(lambda n: n % 2, range(6)))))`, "filter keeps 1, 3 and 5. map then adds one to each.", { filename: "e1.py" }),
    ex("predict-zip", "predict", "Uneven lengths", "What does this print?",
      `print(list(zip("abc", [1, 2])))
print(list(enumerate("ab", start=10)))`, "[('a', 1), ('b', 2)]\n[(10, 'a'), (11, 'b')]", ["zip stops when the shortest ends."],
      `print(list(zip("abc", [1, 2])))
print(list(enumerate("ab", start=10)))`, "c has no partner, so it is dropped. enumerate counts from the value of start.", { filename: "e2.py" }),
    ex("fix-reduce", "fix", "Reducing nothing", "This fails with a TypeError on an empty list. Fix it so that it prints 0 for an empty list and 6 for [1, 2, 3].",
      `from functools import reduce
from operator import add

print(reduce(add, []), reduce(add, [1, 2, 3]))`, "0 6", ["reduce needs something to start from when there may be no items.", "Pass a third argument."],
      `from functools import reduce
from operator import add

print(reduce(add, [], 0), reduce(add, [1, 2, 3], 0))`, "The start value is what reduce returns for an empty sequence, and it begins the running total otherwise.", { filename: "e3.py", verify: false, reason: "The starting code fails on purpose." }),
    ex("complete-any", "complete", "Is there a negative?", "Replace the underscores with the built-in that is true when at least one item is true. It should print True, then False.",
      `print(___(n < 0 for n in [3, -1, 2]))
print(___(n < 0 for n in [3, 1, 2]))`, "True\nFalse", ["It is the one that stops at the first true item."],
      `print(any(n < 0 for n in [3, -1, 2]))
print(any(n < 0 for n in [3, 1, 2]))`, "any is true when at least one item passes. all would need every item to pass.", { filename: "e4.py" }),
    ex("build-transpose", "build", "Swap rows and columns", "Write transpose(matrix) that turns a list of rows into a list of columns, as lists, using zip. transpose([[1, 2, 3], [4, 5, 6]]) is [[1, 4], [2, 5], [3, 6]].",
      `def transpose(matrix):
    ...

print(transpose([[1, 2, 3], [4, 5, 6]]))`, "[[1, 4], [2, 5], [3, 6]]", ["zip(*matrix) pairs up the first items, the second items, and so on.", "zip gives tuples, so convert each to a list."],
      `def transpose(matrix):
    """Return the columns of a list of rows."""
    return [list(column) for column in zip(*matrix)]

print(transpose([[1, 2, 3], [4, 5, 6]]))`, "The star spreads the rows as separate arguments to zip, which regroups them by position.", { filename: "e5.py", starter: `def transpose(matrix):\n    """Return the columns of a list of rows."""\n    ...`, tests: `def test_transpose(self):\n    self.assertEqual(ex.transpose([[1, 2, 3], [4, 5, 6]]), [[1, 4], [2, 5], [3, 6]])\n\ndef test_single_row(self):\n    self.assertEqual(ex.transpose([[1, 2]]), [[1], [2]])\n\ndef test_twice_gives_original(self):\n    matrix = [[1, 2], [3, 4], [5, 6]]\n    self.assertEqual(ex.transpose(ex.transpose(matrix)), matrix)` }),
    ex("challenge-pipeline", "challenge", "Sum of squares of the odd numbers", "Write odd_square_sum(numbers) that returns the sum of the squares of the odd numbers, using filter, map and sum with no loop and no comprehension. odd_square_sum([1, 2, 3, 4, 5]) is 35.",
      `def odd_square_sum(numbers):
    ...

print(odd_square_sum([1, 2, 3, 4, 5]))`, "35", ["Filter the odd numbers, map the squaring function over them, and sum the result.", "pow(n, 2) or n * n can be written as a lambda."],
      `def odd_square_sum(numbers):
    """Return the sum of the squares of the odd numbers."""
    return sum(map(lambda n: n * n, filter(lambda n: n % 2, numbers)))

print(odd_square_sum([1, 2, 3, 4, 5]))`, "1 + 9 + 25 is 35. Each stage is lazy, so no intermediate list is built. A generator expression is a clear alternative: sum(n * n for n in numbers if n % 2).", { filename: "e6.py", starter: `def odd_square_sum(numbers):\n    """Return the sum of the squares of the odd numbers."""\n    ...`, tests: `def test_odd_squares(self):\n    self.assertEqual(ex.odd_square_sum([1, 2, 3, 4, 5]), 35)\n\ndef test_no_odds(self):\n    self.assertEqual(ex.odd_square_sum([2, 4]), 0)\n\ndef test_empty(self):\n    self.assertEqual(ex.odd_square_sum([]), 0)\n\ndef test_negative_odds(self):\n    self.assertEqual(ex.odd_square_sum([-1, -3]), 10)` }),
  ],
  takeaways: ["map changes every item and filter keeps some. Both return lazy iterators.", "reduce, from functools, folds many items into one, and takes a start value for the empty case.", "zip pairs items by position and stops at the shortest, enumerate numbers them, and zip(*pairs) unzips.", "any and all answer yes-or-no questions and stop as soon as they know.", "A comprehension is often clearer, and the built-ins are best when a named function already does the work."],
  next: { id: "m16-functools-caching", connection: "You can transform collections. Next you meet functools more fully, and learn to remember the results of a function." },
  references: [{ title: "Built-in functions: map, filter, zip, enumerate, any, all", author: "Python Software Foundation", url: "https://docs.python.org/3/library/functions.html", note: "The reference for each of these." }, { title: "functools.reduce", author: "Python Software Foundation", url: "https://docs.python.org/3/library/functools.html#functools.reduce", note: "How reduce combines items, and the initial value." }],
});
