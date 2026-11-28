// Module 14, Lesson 80: Generator functions.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m14-generators", n: 80, module: 14,
  title: "Generators: functions that pause and resume",
  subtitle: "Generator functions, the yield keyword, yield from and generator expressions",
  intro: "A generator is the easy way to write an iterator. You write an ordinary-looking function, but wherever it should hand out a value, you write yield instead of return. Python turns the function into an iterator for you, and takes care of the position, of StopIteration and of everything else the last lesson did by hand. It is one of the most useful features in the language.",
  objectives: ["Write a generator function with yield", "Explain how a generator pauses and resumes", "Compare a generator with an iterator class", "Delegate to another iterable with yield from", "Write a generator expression, and know when to use one"],
  parts: [
    part("yield", "yield: handing out a value and waiting", 3,
      p("A function that contains yield is not an ordinary function. Calling it does not run the body. It returns a generator object, which is an iterator. Each next() runs the body until the next yield, hands out that value and pauses with all its local variables intact. The next next() carries on from that point."),
      code(`def countdown(n):
    while n > 0:
        yield n
        n -= 1

print(list(countdown(3)))

gen = countdown(2)
print(type(gen).__name__)
print(next(gen), next(gen))`, `[3, 2, 1]
generator
2 1`, { filename: "countdown.py", note: "Compare this with the 12-line iterator class of the last lesson. It does the same job, and nothing is written about StopIteration or __next__." }),
      p("To see the pausing, put prints around the yields. Nothing at all happens until the first next."),
      code(`def noisy():
    print("start")
    yield 1
    print("middle")
    yield 2
    print("end")

g = noisy()
print("created")
print(next(g))
print(next(g))
try:
    next(g)
except StopIteration:
    print("finished")`, `created
start
1
middle
2
end
finished`, { filename: "pausing.py", note: "created appears first because calling noisy() ran none of its body. When the function body ends, Python raises StopIteration for you." }),
    ),
    part("compare", "Generator or ordinary function", 3,
      table(["An ordinary function", "A generator function"], ["Calling it", "Runs the body to the end", "Returns a generator and runs nothing yet"], ["Giving values", "return, once", "yield, as many times as you like"], ["Local variables", "Gone when it returns", "Kept between yields"], ["Result", "A value", "An iterator"]),
      p("A return in a generator ends it. The value you return is not an item of the iteration. It is attached to the StopIteration, and is rarely used."),
      code(`def one_then_done():
    yield 1
    return "finished"

it = one_then_done()
print(next(it))
try:
    next(it)
except StopIteration as stop:
    print(stop.value)`, `1
finished`, { filename: "return_value.py" }),
    ),
    part("yield-from", "yield from: handing over to another iterable", 3,
      p("When a generator wants to produce everything that another iterable produces, yield from does it in one line, in place of a for loop that yields each item."),
      code(`def chain(*iterables):
    for iterable in iterables:
        yield from iterable

print(list(chain([1, 2], "ab", range(2))))`, "[1, 2, 'a', 'b', 0, 1]", { filename: "yield_from.py", note: "The standard library has itertools.chain, which does this. Writing it yourself shows that it is only a few lines." }),
      p("yield from is also how a generator calls another generator, which makes it a good fit for walking nested data."),
      code(`def walk(items):
    for item in items:
        if isinstance(item, list):
            yield from walk(item)
        else:
            yield item

print(list(walk([1, [2, [3, 4]], 5])))`, "[1, 2, 3, 4, 5]", { filename: "walk.py", note: "This is the recursive flatten from Module 11, rewritten as a generator. It produces the items one at a time, and does not build a list." }),
    ),
    part("expression", "Generator expressions", 3,
      p("A generator expression looks like a list comprehension in round brackets. It builds nothing now. It makes an iterator that computes each item when it is asked for."),
      code(`squares = (n * n for n in range(1000000))
print(type(squares).__name__)
print(next(squares), next(squares), next(squares))

print(sum(n * n for n in range(5)))
print(max(len(word) for word in ["a", "bcd", "ef"]))`, `generator
0 1 4
30
3`, { filename: "genexp.py", note: "When a generator expression is the only argument of a function, its own round brackets can be left out." }),
      p("Use a list comprehension when you need the list itself, to index it, to loop over it twice or to see its length. Use a generator expression when you only loop over the items once, especially if there are many, because no list is built."),
    ),
  ],
  mistakes: [
    t("Expecting the body to run when you call the function", "Nothing runs until the first next(), or until a for loop asks. Put a print at the top to see it."),
    t("Using a generator twice", "It is an iterator, so it is used up after one pass. Call the function again to get a new one."),
    t("Writing return value and expecting an item", "A return in a generator ends it. Use yield for items."),
    t("Using a generator when you need a list", "You cannot index or len a generator. Convert with list() if you need to."),
    t("Hiding a bug inside a long generator expression", "If it is hard to read, write a def with yield."),
  ],
  exercises: [
    ex("predict-pause", "predict", "When does it run?", "What does this print?",
      `def gen():
    print("a")
    yield 1
    print("b")

g = gen()
print("made")
next(g)
print("after")`, "made\na\nafter", ["Calling gen() runs no code. The first next runs up to the first yield."],
      `def gen():
    print("a")
    yield 1
    print("b")

g = gen()
print("made")
next(g)
print("after")`, "b is never printed, because the generator is paused at the yield and nobody asks it to continue.", { filename: "e1.py" }),
    ex("predict-reuse", "predict", "A second pass", "What does this print?",
      `def three():
    yield 1
    yield 2
    yield 3

g = three()
print(sum(g), sum(g))
print(sum(three()), sum(three()))`, "6 0\n6 6", ["A generator object is used up by the first sum.", "Each call to three() makes a new generator."],
      `def three():
    yield 1
    yield 2
    yield 3

g = three()
print(sum(g), sum(g))
print(sum(three()), sum(three()))`, "The same generator can only be read once. Calling the function again gives a fresh one.", { filename: "e2.py" }),
    ex("fix-return", "fix", "A generator that returns a list", "This function was meant to produce the squares one at a time, but it only gives back the first. Fix it so that list(squares(3)) is [0, 1, 4].",
      `def squares(n):
    for i in range(n):
        return i * i

print(list(squares(3)))`, "[0, 1, 4]", ["return ends the function at once.", "Use the keyword that hands out a value and pauses."],
      `def squares(n):
    for i in range(n):
        yield i * i

print(list(squares(3)))`, "yield hands out each square and pauses. return would end the function on the first pass.", { filename: "e3.py", verify: false, reason: "The starting code fails on purpose." }),
    ex("complete-yield-from", "complete", "Delegate", "Replace the underscores so that both lists are produced in turn. It should print [1, 2, 3, 4].",
      `def both(a, b):
    ___ ___ a
    ___ ___ b

print(list(both([1, 2], [3, 4])))`, "[1, 2, 3, 4]", ["Two words, the same in each line, that hand over to another iterable."],
      `def both(a, b):
    yield from a
    yield from b

print(list(both([1, 2], [3, 4])))`, "yield from produces every item of the iterable, one at a time.", { filename: "e4.py" }),
    ex("build-evens", "build", "Even numbers, lazily", "Write evens(limit) as a generator that yields the even numbers from 0 up to but not including limit. list(evens(7)) is [0, 2, 4, 6].",
      `def evens(limit):
    ...

print(list(evens(7)))`, "[0, 2, 4, 6]", ["Use a loop with yield, or yield from range with a step."],
      `def evens(limit):
    """Yield the even numbers below limit."""
    n = 0
    while n < limit:
        yield n
        n += 2

print(list(evens(7)))`, "The generator keeps n between yields, and ends when the loop does.", { filename: "e5.py", starter: `def evens(limit):\n    """Yield the even numbers below limit."""\n    ...`, tests: `def test_evens(self):\n    self.assertEqual(list(ex.evens(7)), [0, 2, 4, 6])\n\ndef test_zero(self):\n    self.assertEqual(list(ex.evens(0)), [])\n\ndef test_is_a_generator(self):\n    import types\n    self.assertIsInstance(ex.evens(3), types.GeneratorType)\n\ndef test_lazy(self):\n    g = ex.evens(10 ** 12)\n    self.assertEqual(next(g), 0)` }),
    ex("challenge-words", "challenge", "Words from lines", "Write words(lines) as a generator that takes an iterable of lines of text and yields each word of each line, lower-cased, one at a time. list(words([\"Hello World\", \"Bye\"])) is ['hello', 'world', 'bye'].",
      `def words(lines):
    ...

print(list(words(["Hello World", "Bye"])))`, "['hello', 'world', 'bye']", ["A line can be split into words with split().", "Two loops, or one yield from with a generator expression."],
      `def words(lines):
    """Yield each lower-case word of each line."""
    for line in lines:
        for word in line.split():
            yield word.lower()

print(list(words(["Hello World", "Bye"])))`, "The generator never holds all the words. It can run over a file of any size, one line at a time.", { filename: "e6.py", starter: `def words(lines):\n    """Yield each lower-case word of each line."""\n    ...`, tests: `def test_words(self):\n    self.assertEqual(list(ex.words(["Hello World", "Bye"])), ["hello", "world", "bye"])\n\ndef test_empty(self):\n    self.assertEqual(list(ex.words([])), [])\n\ndef test_blank_lines(self):\n    self.assertEqual(list(ex.words(["", "  ", "a"])), ["a"])\n\ndef test_accepts_an_iterator(self):\n    self.assertEqual(list(ex.words(iter(["x y"]))), ["x", "y"])` }),
  ],
  takeaways: ["A function with yield returns a generator, which is an iterator, and runs nothing until it is asked.", "Each next() runs to the next yield and pauses, keeping the local variables.", "yield from hands over to another iterable, and suits recursive walks.", "A generator expression is a list comprehension in round brackets that computes items as they are needed.", "A generator is used up after one pass. Call the function again for a new one."],
  next: { id: "m14-lazy-pipelines", connection: "You can write generators. Next you see what their laziness is good for: huge or endless data, and pipelines of small steps." },
  references: [{ title: "Python tutorial: generators", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/classes.html#generators", note: "Generators and generator expressions." }, { title: "The yield statement", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/simple_stmts.html#the-yield-statement", note: "The exact meaning of yield and yield from." }],
});
