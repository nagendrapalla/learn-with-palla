// Module 14, Lesson 78: Iterables and iterators.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m14-iterables-iterators", n: 78, module: 14,
  title: "Iterables and iterators: how a for loop really works",
  subtitle: "Introduction to iterables, the iterator protocol, iter() and next()",
  intro: "You have written hundreds of for loops, over lists, strings, ranges and dictionaries, and they all worked the same way. Behind that sameness is a small agreement called the iterator protocol, and it is worth understanding, because generators, comprehensions, zip, map and files all use it. This lesson takes a for loop apart.",
  objectives: ["Tell an iterable from an iterator", "Use iter() and next() by hand", "Explain what StopIteration signals", "Write the loop that a for statement stands for", "Recognise that an iterator is used up after one pass"],
  parts: [
    part("two", "Two roles", 3,
      p("An iterable is anything you can loop over: a list, a string, a dictionary, a range, a file. An iterator is the object that does the actual stepping, and remembers where it is. Calling iter() on an iterable gives you an iterator, and calling next() on the iterator gives you the next item."),
      code(`numbers = [10, 20, 30]
iterator = iter(numbers)

print(type(iterator).__name__)
print(next(iterator), next(iterator), next(iterator))

try:
    next(iterator)
except StopIteration:
    print("no more items")`, `list_iterator
10 20 30
no more items`, { filename: "iter_next.py", note: "When the items run out, next raises StopIteration. That is the signal, and not an error in your program." }),
      analogy("An iterable is like a book, and an iterator is like a bookmark placed in it. You can put many bookmarks in one book, and each remembers its own page. The analogy breaks because the bookmark only moves forwards and cannot go back."),
    ),
    part("for", "What a for loop does", 3,
      p("A for statement asks the iterable for an iterator once, and then keeps calling next until StopIteration appears, which it quietly catches. This while loop does exactly what for item in numbers does."),
      code(`numbers = [10, 20, 30]

iterator = iter(numbers)
while True:
    try:
        item = next(iterator)
    except StopIteration:
        break
    print(item)`, `10
20
30`, { filename: "for_by_hand.py" }),
      p("Because the for loop only needs iter and next, anything that provides them can be looped over, and this is why one syntax works for so many different kinds of object."),
    ),
    part("rules", "The rules of the protocol", 3,
      p("Two methods make up the agreement. An iterable has __iter__, which returns an iterator. An iterator has __next__, which returns the next item or raises StopIteration, and it also has __iter__ that returns itself, so that an iterator can be used wherever an iterable is expected."),
      code(`numbers = [1, 2, 3]
iterator = iter(numbers)

print(iter(numbers) is numbers)
print(iter(iterator) is iterator)

from collections.abc import Iterable, Iterator
print(isinstance(numbers, Iterable), isinstance(numbers, Iterator))
print(isinstance(iterator, Iterable), isinstance(iterator, Iterator))`, `False
True
True False
True True`, { filename: "protocol.py", note: "A list is iterable but not an iterator, since it does not remember a position. Its iterator is both." }),
      table(["Has __iter__", "Has __next__"], ["list, str, dict, range", "yes", "no"], ["list_iterator, enumerate, zip, map", "yes", "yes"]),
      p("Many everyday values are already iterators: enumerate, zip, map, filter and reversed objects, and an open file. They compute their items as you ask for them, and do not hold them all."),
    ),
    part("once", "An iterator is used up", 3,
      p("An iterator only moves forwards, and when it has reached the end, it stays at the end. A second loop over the same iterator finds nothing. An iterable such as a list hands out a new iterator for each loop, so it can be looped over again and again."),
      code(`squares = map(lambda n: n * n, [1, 2, 3])
print(list(squares))
print(list(squares))

numbers = [1, 2, 3]
print(list(numbers), list(numbers))`, `[1, 4, 9]
[]
[1, 2, 3] [1, 2, 3]`, { filename: "used_up.py", note: "map returns an iterator, so the second list(squares) is empty. If you need the values twice, store them in a list first." }),
      p("next also takes a default to return instead of raising an error when the iterator is empty, which is handy for asking for just the first item."),
      code(`items = iter([])
print(next(items, "empty"))

first_even = next((n for n in [3, 5, 6, 8] if n % 2 == 0), None)
print(first_even)`, `empty
6`, { filename: "next_default.py", note: "The second example is a common idiom: the first item that matches, or None. It stops at the first match, and does not look at the rest." }),
      under("Not everything iterable is an iterator", p("range(3) is iterable, but it is not an iterator, so next(range(3)) is a TypeError. Wrap it with iter() first: next(iter(range(3))) is 0. The same is true for lists, strings, tuples, sets and dictionaries.")),
    ),
  ],
  mistakes: [
    t("Looping twice over an iterator", "The second loop sees nothing. Keep the values in a list if you need them again."),
    t("Calling next on an iterable", "next([1, 2, 3]) is a TypeError. Call iter() first."),
    t("Treating StopIteration as a bug", "It is the normal way for an iterator to say it is finished, and for catches it."),
    t("Printing an iterator and expecting its items", "print(map(...)) shows an object. Use list() to see the items, at the cost of using them up."),
    t("Changing a list while looping over it", "The iterator keeps a position in the list, and adding or removing items under it gives surprising results. Loop over a copy."),
  ],
  exercises: [
    ex("predict-next", "predict", "Step by step", "What does this print?",
      `it = iter("abc")
print(next(it))
print(next(it))
print(list(it))
print(list(it))`, "a\nb\n['c']\n[]", ["Each next and each list uses up what it reads."],
      `it = iter("abc")
print(next(it))
print(next(it))
print(list(it))
print(list(it))`, "Two next calls take a and b. list(it) takes what is left, which is c, and then nothing is left.", { filename: "e1.py" }),
    ex("predict-zip", "predict", "A partly used iterator", "What does this print?",
      `pairs = zip([1, 2, 3], "abc")
print(next(pairs))
print(list(pairs))`, "(1, 'a')\n[(2, 'b'), (3, 'c')]", ["zip returns an iterator, so the first next uses up one pair."],
      `pairs = zip([1, 2, 3], "abc")
print(next(pairs))
print(list(pairs))`, "next takes the first pair. list then collects the two that are left.", { filename: "e2.py" }),
    ex("fix-reuse", "fix", "The vanishing results", "The program should print the sum and the largest of the doubled numbers, 12 and 6, but it prints 12 and an error. Fix it.",
      `doubled = map(lambda n: n * 2, [1, 2, 3])
print(sum(doubled))
print(max(doubled))`, "12\n6", ["The first call used up the iterator.", "Turn the map into a list, so that it can be read twice."],
      `doubled = list(map(lambda n: n * 2, [1, 2, 3]))
print(sum(doubled))
print(max(doubled))`, "A list can be read as many times as you like, and a map object only once.", { filename: "e3.py", verify: false, reason: "The starting code fails on purpose." }),
    ex("complete-iter", "complete", "Step through by hand", "Replace the underscores so that the program prints 1 and then 2.",
      `numbers = [1, 2, 3]
it = ___(numbers)
print(___(it))
print(___(it))`, "1\n2", ["One built-in makes the iterator, and another takes the next item."],
      `numbers = [1, 2, 3]
it = iter(numbers)
print(next(it))
print(next(it))`, "iter(numbers) makes the iterator, and each next(it) takes one item.", { filename: "e4.py" }),
    ex("build-first", "build", "The first item that matches", "Write first(iterable, test, default=None) that returns the first item for which test(item) is true, or default if there is none. Use next with a generator expression. first([1, 4, 6], lambda n: n % 2 == 0) is 4.",
      `def first(iterable, test, default=None):
    ...

print(first([1, 4, 6], lambda n: n % 2 == 0), first([1, 3], lambda n: n > 5, "none"))`, "4 none", ["next(generator, default) returns the default when nothing is left.", "The generator expression is (item for item in iterable if test(item))."],
      `def first(iterable, test, default=None):
    """Return the first item for which test(item) is true, else default."""
    return next((item for item in iterable if test(item)), default)

print(first([1, 4, 6], lambda n: n % 2 == 0), first([1, 3], lambda n: n > 5, "none"))`, "The generator is lazy, so it stops at the first match and never looks at 6.", { filename: "e5.py", starter: `def first(iterable, test, default=None):\n    """Return the first item for which test(item) is true, else default."""\n    ...`, tests: `def test_found(self):\n    self.assertEqual(ex.first([1, 4, 6], lambda n: n % 2 == 0), 4)\n\ndef test_default(self):\n    self.assertEqual(ex.first([1, 3], lambda n: n > 5, "none"), "none")\n\ndef test_works_on_an_iterator(self):\n    self.assertEqual(ex.first(iter("abc"), lambda c: c > "a"), "b")\n\ndef test_stops_early(self):\n    seen = []\n\n    def source():\n        for n in (1, 2, 3):\n            seen.append(n)\n            yield n\n\n    ex.first(source(), lambda n: n == 2)\n    self.assertEqual(seen, [1, 2])` }),
    ex("challenge-sum", "challenge", "A for loop by hand", "Write total(iterable) that adds up the items of any iterable using only iter, next and a while loop, with no for loop and no sum. total([1, 2, 3]) is 6, and total(range(4)) is 6.",
      `def total(iterable):
    ...

print(total([1, 2, 3]), total(range(4)))`, "6 6", ["Make the iterator first.", "Catch StopIteration to leave the loop."],
      `def total(iterable):
    """Add up the items using iter and next."""
    iterator = iter(iterable)
    result = 0
    while True:
        try:
            result += next(iterator)
        except StopIteration:
            return result

print(total([1, 2, 3]), total(range(4)))`, "This is what a for loop does for you: ask for an iterator once, then call next until StopIteration.", { filename: "e6.py", starter: `def total(iterable):\n    """Add up the items using iter and next."""\n    ...`, tests: `def test_list(self):\n    self.assertEqual(ex.total([1, 2, 3]), 6)\n\ndef test_range(self):\n    self.assertEqual(ex.total(range(4)), 6)\n\ndef test_empty(self):\n    self.assertEqual(ex.total([]), 0)\n\ndef test_iterator(self):\n    self.assertEqual(ex.total(iter([5, 5])), 10)` }),
  ],
  takeaways: ["An iterable can be looped over. An iterator does the stepping and remembers its place.", "iter() turns an iterable into an iterator, and next() takes the next item, raising StopIteration at the end.", "A for loop calls iter once and then next until StopIteration, which it catches for you.", "An iterator has __next__ and an __iter__ that returns itself, and an iterable has __iter__ alone.", "An iterator is used up after one pass, and a list gives a fresh iterator each time."],
  next: { id: "m14-custom-iterators", connection: "You know the protocol from outside. Next you write your own iterator class, which makes your objects work in a for loop." },
  references: [{ title: "Python tutorial: iterators", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/classes.html#iterators", note: "How for works behind the scenes." }, { title: "Iterator types", author: "Python Software Foundation", url: "https://docs.python.org/3/library/stdtypes.html#iterator-types", note: "The iterator protocol." }],
});
