// Module 16, Lesson 91: itertools and operator.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m16-itertools-operator", n: 91, module: 16,
  title: "itertools and operator: building blocks for iterators and functions",
  subtitle: "The itertools module, the operator module and function composition",
  intro: "Two standard-library modules complete the functional toolbox. itertools is a collection of fast, lazy tools for looping: joining, slicing, combining and grouping iterators, which you can chain just as you chained generators. operator turns Python’s operators and attribute lookups into functions, so that you need fewer lambdas. Together they let you write many loops as a single readable line.",
  objectives: ["Use chain, islice, count, accumulate and pairwise", "Generate product, permutations and combinations", "Group items with groupby, and know why the input must be sorted", "Replace simple lambdas with itemgetter, attrgetter and operator functions", "Compose functions with reduce"],
  parts: [
    part("basic", "Joining, slicing and running totals", 3,
      p("chain joins iterables end to end. islice takes a slice of an iterator. count makes an endless counter. accumulate gives running totals, and pairwise gives each item with the next one. All of them are lazy, so wrap them in list() to look."),
      code(`from itertools import accumulate, chain, count, islice, pairwise

print(list(chain([1, 2], "ab", (3,))))
print(list(islice(count(10, 5), 4)))
print(list(accumulate([1, 2, 3, 4])))
print(list(pairwise([1, 4, 9, 16])))`, `[1, 2, 'a', 'b', 3]
[10, 15, 20, 25]
[1, 3, 6, 10]
[(1, 4), (4, 9), (9, 16)]`, { filename: "basic.py", note: "pairwise needs Python 3.10, and is handy for finding the differences between neighbours. accumulate takes a function as well, and uses addition by default.", since: "3.10" }),
      code(`from itertools import cycle, islice, repeat, takewhile, dropwhile

print(list(islice(cycle("ab"), 5)))
print(list(repeat("x", 3)))
print(list(takewhile(lambda n: n < 4, [1, 2, 5, 3])))
print(list(dropwhile(lambda n: n < 4, [1, 2, 5, 3])))`, `['a', 'b', 'a', 'b', 'a']
['x', 'x', 'x']
[1, 2]
[5, 3]`, { filename: "more_basic.py", note: "takewhile stops at the first item that fails the test, and dropwhile skips until the first one does." }),
    ),
    part("combinatorics", "Combinations of items", 3,
      p("product gives every pairing, as nested loops would. permutations gives every ordering, and combinations gives every choice without regard to order."),
      code(`from itertools import combinations, permutations, product

print(list(product("ab", [1, 2])))
print(list(permutations("abc", 2)))
print(list(combinations("abc", 2)))
print(len(list(combinations(range(5), 3))))`, `[('a', 1), ('a', 2), ('b', 1), ('b', 2)]
[('a', 'b'), ('a', 'c'), ('b', 'a'), ('b', 'c'), ('c', 'a'), ('c', 'b')]
[('a', 'b'), ('a', 'c'), ('b', 'c')]
10`, { filename: "combinatorics.py", note: "The last line counts the ways to choose three items from five. These tools grow very quickly, so use them lazily on big inputs." }),
    ),
    part("groupby", "groupby: runs of equal keys", 4,
      p("groupby gathers consecutive items that share a key. It only groups neighbours, so the input must already be sorted by the same key, or the same key will appear in several groups."),
      code(`from itertools import groupby

words = ["apple", "avocado", "banana", "blueberry", "cherry"]
for letter, group in groupby(words, key=lambda word: word[0]):
    print(letter, list(group))

mixed = ["a1", "b1", "a2"]
print([key for key, _ in groupby(mixed, key=lambda s: s[0])])`, `a ['apple', 'avocado']
b ['banana', 'blueberry']
c ['cherry']
['a', 'b', 'a']`, { filename: "groupby.py", note: "The second example is the trap: a appears twice, because the two a items were not next to each other. Sort first with the same key." }),
      p("Each group is itself an iterator, shared with the main one, so use it, or turn it into a list, before you move on to the next group."),
    ),
    part("operator", "operator: operators as functions", 3,
      p("The operator module has a function for every operator, such as add, mul and lt, and three more that make keys easy. itemgetter picks items, attrgetter reads attributes, and methodcaller calls a method. They are faster than a lambda, and often easier to read."),
      code(`from operator import attrgetter, itemgetter, methodcaller, mul
from collections import namedtuple
from functools import reduce

people = [("Asha", 30), ("Ravi", 25), ("Mei", 28)]
print(sorted(people, key=itemgetter(1)))
print(max(people, key=itemgetter(1)))

Person = namedtuple("Person", ["name", "age"])
group = [Person("Asha", 30), Person("Ravi", 25)]
print(sorted(group, key=attrgetter("age"))[0].name)

print(list(map(methodcaller("upper"), ["a", "b"])))
print(reduce(mul, [1, 2, 3, 4]))`, `[('Ravi', 25), ('Mei', 28), ('Asha', 30)]
('Asha', 30)
Ravi
['A', 'B']
24`, { filename: "operator_demo.py", note: "itemgetter(1) is the same as lambda x: x[1]. It also accepts several indexes, or dictionary keys, and returns a tuple." }),
    ),
    part("compose", "Composing functions", 3,
      p("With reduce, composing a whole list of functions into one takes a few lines. This version runs them from first to last, as a pipeline."),
      code(`from functools import reduce

def compose(*functions):
    return reduce(lambda f, g: lambda x: g(f(x)), functions)

clean = compose(str.strip, str.lower, str.title)
print(clean("  aDA lOVELACE  "))`, "Ada Lovelace", { filename: "compose.py", note: "reduce combines the first two functions into one, then that one with the third, and so on." }),
      note("A word of caution", "A chain of five tools on one line is a puzzle for the next reader. Name the steps, or split the pipeline over several lines. Clarity beats cleverness."),
    ),
  ],
  mistakes: [
    t("Using groupby on unsorted data", "Equal keys that are apart end up in separate groups. Sort by the same key first."),
    t("Reading a group after moving on", "The groups share one iterator. Make a list of each group as you go."),
    t("Listing a huge product or permutation", "The number of results grows very fast. Loop over them lazily, or count them first."),
    t("Writing a lambda where itemgetter will do", "key=itemgetter(1) is shorter, faster and says what it does."),
    t("Printing an itertools object", "It shows an iterator. Use list(), or loop."),
  ],
  exercises: [
    ex("predict-chain", "predict", "Joined and sliced", "What does this print?",
      `from itertools import chain, islice

print(list(islice(chain("ab", "cd"), 1, 3)))`, "['b', 'c']", ["chain gives a, b, c, d. Then islice takes positions 1 and 2."],
      `from itertools import chain, islice

print(list(islice(chain("ab", "cd"), 1, 3)))`, "The joined sequence is a, b, c, d, and the slice from 1 up to but not including 3 is b and c.", { filename: "e1.py" }),
    ex("predict-groupby", "predict", "How many groups?", "What does this print?",
      `from itertools import groupby

data = [1, 1, 2, 1, 1]
print([(key, len(list(group))) for key, group in groupby(data)])`, "[(1, 2), (2, 1), (1, 2)]", ["Only neighbours are grouped."],
      `from itertools import groupby

data = [1, 1, 2, 1, 1]
print([(key, len(list(group))) for key, group in groupby(data)])`, "The ones are not all together, so there are three runs, and not two groups. This is also a neat way to find runs.", { filename: "e2.py" }),
    ex("fix-groupby", "fix", "Group the letters properly", "This should print each distinct first letter once, in order, as a b c, but it prints a b a c. Fix it without changing the groupby call.",
      `from itertools import groupby

words = ["apple", "banana", "avocado", "cherry"]
print(" ".join(key for key, _ in groupby(words, key=lambda w: w[0])))`, "a b c", ["The words must be sorted by the same key first.", "Sort the list before the call."],
      `from itertools import groupby

words = sorted(["apple", "banana", "avocado", "cherry"])
print(" ".join(key for key, _ in groupby(words, key=lambda w: w[0])))`, "Sorting puts the words of one letter next to each other, so each letter makes one group.", { filename: "e3.py", verify: false, reason: "The starting code prints the wrong thing on purpose." }),
    ex("complete-getter", "complete", "Sort by the second item", "Replace the underscores with the operator-module function that picks an item by position. It should print the pair with the smallest number first.",
      `from operator import ___

pairs = [("b", 2), ("a", 1)]
print(sorted(pairs, key=___(1))[0])`, "('a', 1)", ["It is the same as lambda pair: pair[1]."],
      `from operator import itemgetter

pairs = [("b", 2), ("a", 1)]
print(sorted(pairs, key=itemgetter(1))[0])`, "itemgetter(1) builds a function that returns the item at position 1.", { filename: "e4.py" }),
    ex("build-running-max", "build", "A running maximum", "Write running_max(numbers) that returns the list of the largest number seen so far at each position, using itertools.accumulate with max. running_max([3, 1, 4, 1, 5]) is [3, 3, 4, 4, 5].",
      `from itertools import accumulate

def running_max(numbers):
    ...

print(running_max([3, 1, 4, 1, 5]))`, "[3, 3, 4, 4, 5]", ["accumulate takes a function as its second argument.", "max works on two values."],
      `from itertools import accumulate

def running_max(numbers):
    """Return the largest number seen so far at each position."""
    return list(accumulate(numbers, max))

print(running_max([3, 1, 4, 1, 5]))`, "accumulate applies the function to the running result and the next item, so max keeps the biggest so far.", { filename: "e5.py", starter: `from itertools import accumulate\n\n\ndef running_max(numbers):\n    """Return the largest number seen so far at each position."""\n    ...`, tests: `def test_running_max(self):\n    self.assertEqual(ex.running_max([3, 1, 4, 1, 5]), [3, 3, 4, 4, 5])\n\ndef test_empty(self):\n    self.assertEqual(ex.running_max([]), [])\n\ndef test_decreasing(self):\n    self.assertEqual(ex.running_max([5, 4, 3]), [5, 5, 5])` }),
    ex("challenge-pairs-sum", "challenge", "Pairs that add up", "Write pairs_with_sum(numbers, target) that returns the list of pairs of numbers, taken from different positions in the list and without repeating a pair, that add up to target. Use itertools.combinations. pairs_with_sum([1, 2, 3, 4, 5], 6) is [(1, 5), (2, 4)].",
      `from itertools import combinations

def pairs_with_sum(numbers, target):
    ...

print(pairs_with_sum([1, 2, 3, 4, 5], 6))`, "[(1, 5), (2, 4)]", ["combinations(numbers, 2) gives each pair of positions once.", "Keep the pairs whose sum is the target."],
      `from itertools import combinations

def pairs_with_sum(numbers, target):
    """Return the pairs of numbers that add up to target."""
    return [pair for pair in combinations(numbers, 2) if sum(pair) == target]

print(pairs_with_sum([1, 2, 3, 4, 5], 6))`, "combinations never pairs an item with itself, and never gives the same two positions in both orders.", { filename: "e6.py", starter: `from itertools import combinations\n\n\ndef pairs_with_sum(numbers, target):\n    """Return the pairs of numbers that add up to target."""\n    ...`, tests: `def test_pairs(self):\n    self.assertEqual(ex.pairs_with_sum([1, 2, 3, 4, 5], 6), [(1, 5), (2, 4)])\n\ndef test_no_pairs(self):\n    self.assertEqual(ex.pairs_with_sum([1, 2], 10), [])\n\ndef test_item_not_paired_with_itself(self):\n    self.assertEqual(ex.pairs_with_sum([3], 6), [])\n\ndef test_repeated_values_in_different_positions(self):\n    self.assertEqual(ex.pairs_with_sum([3, 3], 6), [(3, 3)])` }),
  ],
  takeaways: ["itertools offers lazy building blocks: chain, islice, count, accumulate, pairwise, takewhile and more.", "product, permutations and combinations enumerate pairings, orderings and choices.", "groupby only groups neighbours, so sort by the same key first.", "operator’s itemgetter, attrgetter and methodcaller replace simple lambdas.", "reduce can join a list of functions into one, but name steps when it gets hard to read."],
  next: { id: "m16-fp-vs-oop", connection: "You now have every tool. The last lesson steps back to ask when the functional style is the right one, and when the object-oriented style is." },
  references: [{ title: "itertools: functions creating iterators for efficient looping", author: "Python Software Foundation", url: "https://docs.python.org/3/library/itertools.html", note: "Every tool, with equivalent code and recipes." }, { title: "operator: standard operators as functions", author: "Python Software Foundation", url: "https://docs.python.org/3/library/operator.html", note: "itemgetter, attrgetter, methodcaller and the operator functions." }],
});
