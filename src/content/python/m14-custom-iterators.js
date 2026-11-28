// Module 14, Lesson 79: Writing your own iterators.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m14-custom-iterators", n: 79, module: 14,
  title: "Writing your own iterators",
  subtitle: "Custom iterators, iterator classes, iterable classes and infinite iterators",
  intro: "The protocol from the last lesson is only two methods, so you can make any of your own classes work in a for loop, with list(), with sum() and with everything else that expects an iterable. This lesson builds an iterator class, separates the thing you loop over from the thing that does the stepping, and ends with iterators that never finish.",
  objectives: ["Write a class with __iter__ and __next__", "Raise StopIteration to end the iteration", "Separate an iterable from its iterator so it can be looped over again", "Write an infinite iterator and take part of it safely", "Use iter(function, sentinel) to loop until a value appears"],
  parts: [
    part("iterator", "An iterator class", 4,
      p("An iterator needs __next__ to produce the next value or raise StopIteration, and __iter__ to return itself. It keeps its position in an attribute."),
      code(`class Countdown:
    def __init__(self, start):
        self.current = start

    def __iter__(self):
        return self

    def __next__(self):
        if self.current <= 0:
            raise StopIteration
        value = self.current
        self.current -= 1
        return value

for n in Countdown(3):
    print(n)

print(list(Countdown(3)))
c = Countdown(2)
print(list(c), list(c))`, `3
2
1
[3, 2, 1]
[2, 1] []`, { filename: "countdown.py", note: "The class works with a for loop and with list. Like the built-in iterators, it is used up after one pass." }),
      warn("Remember to raise StopIteration", "A __next__ that never raises it makes a loop that never ends, unless you meant that. A __next__ that is missing makes the class an iterable that fails with a TypeError."),
    ),
    part("iterable", "Separating the iterable from the iterator", 3,
      p("An iterator that returns itself can only be used once. When you want an object that can be looped over many times, like a list, make it an iterable instead. Its __iter__ returns a fresh iterator each time, and the iterator is a small separate class."),
      code(`class CountdownIterator:
    def __init__(self, start):
        self.current = start

    def __iter__(self):
        return self

    def __next__(self):
        if self.current <= 0:
            raise StopIteration
        value = self.current
        self.current -= 1
        return value

class Countdown:
    def __init__(self, start):
        self.start = start

    def __iter__(self):
        return CountdownIterator(self.start)

c = Countdown(3)
print(list(c), list(c))`, "[3, 2, 1] [3, 2, 1]", { filename: "iterable.py", note: "Each loop gets its own CountdownIterator, with its own position, so the loops do not interfere." }),
      p("The next lesson shows a much shorter way to write the same thing, with a generator. Knowing the long way tells you what the short way does for you."),
    ),
    part("infinite", "Iterators that never end", 3,
      p("An iterator does not need an end. One that produces values forever is perfectly good, as long as the code that uses it stops by some other means. itertools.islice takes a fixed number of items from any iterator."),
      code(`from itertools import islice

class Naturals:
    def __init__(self):
        self.n = 0

    def __iter__(self):
        return self

    def __next__(self):
        self.n += 1
        return self.n

print(list(islice(Naturals(), 5)))

for n in Naturals():
    if n * n > 30:
        print(n)
        break`, `[1, 2, 3, 4, 5]
6`, { filename: "infinite.py", note: "list(Naturals()) on its own would never finish and would use all your memory. Always bound an infinite iterator." }),
    ),
    part("sentinel", "iter(function, sentinel)", 2,
      p("iter has a second form. Given a function with no arguments and a stop value, it calls the function again and again, and stops as soon as the function returns the stop value."),
      code(`values = iter([3, 2, 1, 0, 9])
print(list(iter(lambda: next(values), 0)))`, "[3, 2, 1]", { filename: "sentinel.py", note: "The loop stops at 0 and does not include it. The 9 is never read. It is used for reading blocks from a file until an empty one appears." }),
    ),
  ],
  mistakes: [
    t("Forgetting __iter__ on the iterator", "Without it the object cannot be used in a for loop that you hand it to directly."),
    t("Never raising StopIteration", "The loop runs forever. Raise it once the values are used up."),
    t("Making an iterator when you needed an iterable", "A returns-itself iterator is used up after one loop. Return a new iterator from __iter__ if the object should be reusable."),
    t("Keeping the position in the iterable", "If __iter__ returns self and the position lives on the object, two loops share one position."),
    t("Calling list() on an infinite iterator", "It never finishes. Use islice, or a break."),
  ],
  exercises: [
    ex("predict-class", "predict", "What does the loop see?", "What does this print?",
      `class Evens:
    def __init__(self, limit):
        self.n = 0
        self.limit = limit

    def __iter__(self):
        return self

    def __next__(self):
        if self.n >= self.limit:
            raise StopIteration
        value = self.n
        self.n += 2
        return value

print(list(Evens(7)))`, "[0, 2, 4, 6]", ["The loop stops when n reaches or passes the limit."],
      `class Evens:
    def __init__(self, limit):
        self.n = 0
        self.limit = limit

    def __iter__(self):
        return self

    def __next__(self):
        if self.n >= self.limit:
            raise StopIteration
        value = self.n
        self.n += 2
        return value

print(list(Evens(7)))`, "It yields 0, 2, 4 and 6. The next n is 8, which is past the limit of 7.", { filename: "e1.py" }),
    ex("predict-twice", "predict", "Once or twice?", "What does this print?",
      `class Box:
    def __init__(self, items):
        self.items = items

    def __iter__(self):
        return iter(self.items)

b = Box([1, 2])
print(list(b), list(b))`, "[1, 2] [1, 2]", ["Each call to __iter__ makes a fresh iterator."],
      `class Box:
    def __init__(self, items):
        self.items = items

    def __iter__(self):
        return iter(self.items)

b = Box([1, 2])
print(list(b), list(b))`, "__iter__ returns a new list iterator each time, so Box can be looped over repeatedly. It is an iterable, not an iterator.", { filename: "e2.py" }),
    ex("fix-iterable", "fix", "Not iterable", "Looping over this object fails with a TypeError. Add the one missing method so that it prints 1, 2.",
      `class Pair:
    def __init__(self, a, b):
        self.items = [a, b]

for x in Pair(1, 2):
    print(x)`, "1\n2", ["A for loop calls iter() on the object, which needs __iter__.", "It can return an iterator over the list."],
      `class Pair:
    def __init__(self, a, b):
        self.items = [a, b]

    def __iter__(self):
        return iter(self.items)

for x in Pair(1, 2):
    print(x)`, "The class now offers the iterator protocol by returning an iterator over its list.", { filename: "e3.py", verify: false, reason: "The starting code fails on purpose." }),
    ex("complete-stop", "complete", "End the iteration", "Replace the underscores so that the iterator stops after three values. It should print [0, 1, 2].",
      `class Three:
    def __init__(self):
        self.i = 0

    def __iter__(self):
        return self

    def __next__(self):
        if self.i == 3:
            raise ___
        self.i += 1
        return self.i - 1

print(list(Three()))`, "[0, 1, 2]", ["It is the exception that says an iterator is finished."],
      `class Three:
    def __init__(self):
        self.i = 0

    def __iter__(self):
        return self

    def __next__(self):
        if self.i == 3:
            raise StopIteration
        self.i += 1
        return self.i - 1

print(list(Three()))`, "StopIteration tells list and for loops that there is nothing more.", { filename: "e4.py" }),
    ex("build-fib", "build", "Fibonacci numbers up to a limit", "Write a class Fibonacci(limit) that is an iterator over the Fibonacci numbers, starting 0, 1, 1, 2, that stops before any number above limit. list(Fibonacci(20)) is [0, 1, 1, 2, 3, 5, 8, 13].",
      `class Fibonacci:
    ...

print(list(Fibonacci(20)))`, "[0, 1, 1, 2, 3, 5, 8, 13]", ["Keep the current and the next numbers as attributes.", "Stop when the current one is above the limit."],
      `class Fibonacci:
    """The Fibonacci numbers up to a limit."""

    def __init__(self, limit):
        self.limit = limit
        self.current = 0
        self.following = 1

    def __iter__(self):
        return self

    def __next__(self):
        if self.current > self.limit:
            raise StopIteration
        value = self.current
        self.current, self.following = self.following, self.current + self.following
        return value

print(list(Fibonacci(20)))`, "Tuple assignment moves both numbers along in one line.", { filename: "e5.py", starter: `class Fibonacci:\n    """The Fibonacci numbers up to a limit."""\n    ...`, tests: `def test_up_to_20(self):\n    self.assertEqual(list(ex.Fibonacci(20)), [0, 1, 1, 2, 3, 5, 8, 13])\n\ndef test_limit_included(self):\n    self.assertEqual(list(ex.Fibonacci(13))[-1], 13)\n\ndef test_zero(self):\n    self.assertEqual(list(ex.Fibonacci(0)), [0])\n\ndef test_is_an_iterator(self):\n    it = ex.Fibonacci(5)\n    self.assertIs(iter(it), it)` }),
    ex("challenge-chunks", "challenge", "Chunks of a fixed size", "Write a class Chunks(iterable, size) that is an iterator giving lists of size items, with a shorter last list if needed. list(Chunks(\"abcde\", 2)) is [['a', 'b'], ['c', 'd'], ['e']]. Use itertools.islice on an iterator made from the iterable.",
      `from itertools import islice

class Chunks:
    ...

print(list(Chunks("abcde", 2)))`, "[['a', 'b'], ['c', 'd'], ['e']]", ["Make the underlying iterator once, in __init__.", "list(islice(self._it, size)) takes the next chunk, and is empty at the end."],
      `from itertools import islice

class Chunks:
    """Yield lists of size items from an iterable."""

    def __init__(self, iterable, size):
        self._it = iter(iterable)
        self.size = size

    def __iter__(self):
        return self

    def __next__(self):
        chunk = list(islice(self._it, self.size))
        if not chunk:
            raise StopIteration
        return chunk

print(list(Chunks("abcde", 2)))`, "islice takes the next size items from the shared iterator, and an empty chunk means the source is used up.", { filename: "e6.py", starter: `from itertools import islice\n\n\nclass Chunks:\n    """Yield lists of size items from an iterable."""\n    ...`, tests: `def test_chunks(self):\n    self.assertEqual(list(ex.Chunks("abcde", 2)), [["a", "b"], ["c", "d"], ["e"]])\n\ndef test_exact(self):\n    self.assertEqual(list(ex.Chunks([1, 2, 3, 4], 2)), [[1, 2], [3, 4]])\n\ndef test_empty(self):\n    self.assertEqual(list(ex.Chunks([], 3)), [])\n\ndef test_works_on_an_iterator(self):\n    self.assertEqual(list(ex.Chunks(iter(range(5)), 3)), [[0, 1, 2], [3, 4]])` }),
  ],
  takeaways: ["An iterator class has __next__, which returns a value or raises StopIteration, and __iter__, which returns self.", "Separate the iterable from the iterator when the object should be looped over more than once.", "Anything with __iter__ works with for, list, sum, sorted and the rest of the language.", "An infinite iterator is fine if you bound it with islice or a break.", "iter(function, sentinel) calls a function until it returns the stop value."],
  next: { id: "m14-generators", connection: "That was a lot of code for something simple. Next you meet generators, which write all of it for you." },
  references: [{ title: "Python tutorial: iterators", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/classes.html#iterators", note: "Adding iterator behaviour to your classes." }, { title: "itertools.islice", author: "Python Software Foundation", url: "https://docs.python.org/3/library/itertools.html#itertools.islice", note: "Taking part of an iterator." }],
});
