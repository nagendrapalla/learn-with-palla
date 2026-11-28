// Module 14, Lesson 81: Lazy evaluation and generator pipelines.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m14-lazy-pipelines", n: 81, module: 14,
  title: "Lazy evaluation: infinite streams and generator pipelines",
  subtitle: "Lazy evaluation, infinite generators, generator pipelines and memory-efficient iteration",
  intro: "A list holds all its values at once. A generator holds almost nothing, and produces each value only at the moment it is wanted. This is called lazy evaluation, and it changes what a program can do: it can process a file bigger than memory, work with a sequence that never ends, and stop early without wasted effort. This lesson shows those three benefits, and how to chain generators into pipelines.",
  objectives: ["Explain lazy evaluation and when it helps", "Write an infinite generator and use part of it", "Chain generators into a pipeline of small steps", "Show with prints that values flow through a pipeline one at a time", "Choose between a list and a generator"],
  parts: [
    part("infinite", "Sequences that never end", 3,
      p("A generator can run forever, because it only ever works out the next value. Taking just what you need keeps it safe: islice takes the first few, and next with a generator expression finds the first match."),
      code(`from itertools import islice

def naturals():
    n = 1
    while True:
        yield n
        n += 1

print(list(islice(naturals(), 5)))
print(next(n for n in naturals() if n * n > 200))
print(sum(islice(naturals(), 100)))`, `[1, 2, 3, 4, 5]
15
5050`, { filename: "infinite.py", note: "The sequence of all positive integers could never be held in a list. As a generator it takes no space, and each search stops at the point it finds what it wants." }),
    ),
    part("pipeline", "A pipeline of small steps", 4,
      p("A generator can take another iterable as input, so you can chain them like pieces of pipe. Each does one small job and passes its results on. The whole chain handles one item at a time from start to finish."),
      code(`def read_lines(text):
    for line in text.splitlines():
        yield line

def non_blank(lines):
    for line in lines:
        if line.strip():
            yield line.strip()

def shout(lines):
    for line in lines:
        yield line.upper()

text = "a\\n\\n b \\nc"
print(list(shout(non_blank(read_lines(text)))))`, "['A', 'B', 'C']", { filename: "pipeline.py", note: "Each step is a few lines that can be tested alone. They are joined by passing one generator to the next." }),
      p("To see the flow, put a print in each step. The values do not travel in batches. Each one goes through the whole chain before the next is produced."),
      code(`def source():
    for n in range(3):
        print("produce", n)
        yield n

def double(items):
    for n in items:
        print("double", n)
        yield n * 2

for value in double(source()):
    print("got", value)`, `produce 0
double 0
got 0
produce 1
double 1
got 2
produce 2
double 2
got 4`, { filename: "flow.py", note: "Only one item is alive at any moment, however long the source is." }),
    ),
    part("memory", "Processing more than fits in memory", 3,
      p("The usual case is a file. Iterating over an open file gives its lines one at a time, so a generator pipeline over it needs memory for a line and not for the whole file. Here the same shape is shown with a small text standing in for a file."),
      code(`def long_lines(lines, limit):
    for line in lines:
        if len(line) > limit:
            yield line

log = ["ok", "a very long message here", "fine", "another long message again"]
print(sum(1 for _ in long_lines(log, 10)))
print(next(long_lines(log, 10)))`, `2
a very long message here`, { filename: "filter_lines.py", note: "Passing an open file instead of the list would work without any other change, because both are iterables." }),
      p("A list comprehension of a million items builds all of them before you can use the first. A generator expression over the same range produces the first at once, and never holds more than one. When you only add up, count, search or write out the values, the generator does the same job with almost no memory."),
    ),
    part("choose", "List or generator?", 3,
      table(["Choose a list when", "Choose a generator when"], ["You need", "To index, take the length, loop more than once or change the items", "To loop once, in order, and the data is large or endless"], ["Memory", "All the items are held", "One item at a time"], ["Start-up", "Everything is computed first", "The first item is ready at once"], ["Errors", "Found when the list is built", "Found when the item is reached"]),
      note("Laziness hides the time of the work", "Because a generator does nothing until it is asked, an error inside it, or a slow step, appears later than the line that created it. When debugging, wrap it in list() to force the work, and then look."),
    ),
  ],
  mistakes: [
    t("Calling list() on an infinite generator", "It never returns. Bound it with islice, or stop with break."),
    t("Reading a generator twice", "It is used up. Build the pipeline again, or keep the results in a list."),
    t("Expecting len() or indexing on a generator", "A generator has neither. Convert it to a list if you must."),
    t("Turning every pipeline into a list for debugging, and leaving it", "The memory benefit is lost. Remove the list() when you are done."),
    t("A step that modifies shared data as a side effect", "Because of the delay, the order of effects is harder to follow. Keep each step pure when you can."),
  ],
  exercises: [
    ex("predict-pipeline", "predict", "What comes out?", "What does this print?",
      `def numbers():
    yield from [1, 2, 3, 4]

def odd(items):
    for n in items:
        if n % 2:
            yield n

def square(items):
    for n in items:
        yield n * n

print(list(square(odd(numbers()))))`, "[1, 9]", ["Work from the inside out: numbers, then odd, then square."],
      `def numbers():
    yield from [1, 2, 3, 4]

def odd(items):
    for n in items:
        if n % 2:
            yield n

def square(items):
    for n in items:
        yield n * n

print(list(square(odd(numbers()))))`, "numbers gives 1 to 4, odd keeps 1 and 3, and square gives 1 and 9.", { filename: "e1.py" }),
    ex("predict-lazy", "predict", "How much was done?", "What does this print?",
      `calls = []

def noisy(n):
    calls.append(n)
    return n

gen = (noisy(n) for n in range(5))
next(gen)
next(gen)
print(calls)`, "[0, 1]", ["A generator expression does only the work that is asked for."],
      `calls = []

def noisy(n):
    calls.append(n)
    return n

gen = (noisy(n) for n in range(5))
next(gen)
next(gen)
print(calls)`, "Only two next calls were made, so noisy ran twice. A list comprehension would have called it five times.", { filename: "e2.py" }),
    ex("fix-infinite", "fix", "The loop that never ends", "This program hangs. Fix it so that it prints [1, 2, 3, 4, 5] without changing the generator.",
      `def naturals():
    n = 1
    while True:
        yield n
        n += 1

print(list(naturals()))`, "[1, 2, 3, 4, 5]", ["list() tries to read every item.", "Take only five of them with islice."],
      `from itertools import islice

def naturals():
    n = 1
    while True:
        yield n
        n += 1

print(list(islice(naturals(), 5)))`, "islice stops after five items, so the endless generator is never read to the end.", { filename: "e3.py", verify: false, reason: "The starting code never finishes." }),
    ex("complete-pipeline", "complete", "Join the steps", "Replace the underscores so that the pipeline strips each line and drops the empty ones. It should print ['a', 'b'].",
      `def clean(lines):
    for line in lines:
        line = line.strip()
        if line:
            ___ line

print(list(clean([" a ", "", "b "])))`, "['a', 'b']", ["It is the keyword that makes a function a generator."],
      `def clean(lines):
    for line in lines:
        line = line.strip()
        if line:
            yield line

print(list(clean([" a ", "", "b "])))`, "yield hands out each cleaned line and skips the blank ones.", { filename: "e4.py" }),
    ex("build-take-while", "build", "Take while it holds", "Write take_while(test, items) as a generator that yields items for as long as test(item) is true, and stops at the first item for which it is false. list(take_while(lambda n: n < 4, [1, 2, 5, 3])) is [1, 2].",
      `def take_while(test, items):
    ...

print(list(take_while(lambda n: n < 4, [1, 2, 5, 3])))`, "[1, 2]", ["Return from the generator, which ends it, as soon as the test fails."],
      `def take_while(test, items):
    """Yield items while test(item) is true."""
    for item in items:
        if not test(item):
            return
        yield item

print(list(take_while(lambda n: n < 4, [1, 2, 5, 3])))`, "A return in a generator ends it. The 3 after the 5 is never looked at. The standard library has the same idea as itertools.takewhile.", { filename: "e5.py", starter: `def take_while(test, items):\n    """Yield items while test(item) is true."""\n    ...`, tests: `def test_stops_at_first_failure(self):\n    self.assertEqual(list(ex.take_while(lambda n: n < 4, [1, 2, 5, 3])), [1, 2])\n\ndef test_all_pass(self):\n    self.assertEqual(list(ex.take_while(lambda n: n > 0, [1, 2])), [1, 2])\n\ndef test_works_on_infinite_input(self):\n    from itertools import count\n    self.assertEqual(list(ex.take_while(lambda n: n < 3, count())), [0, 1, 2])` }),
    ex("challenge-primes", "challenge", "Primes without end", "Write primes() as an infinite generator of the prime numbers, 2, 3, 5, 7, and so on. Use a helper that tests a number by trial division. list(islice(primes(), 6)) is [2, 3, 5, 7, 11, 13].",
      `from itertools import islice

def primes():
    ...

print(list(islice(primes(), 6)))`, "[2, 3, 5, 7, 11, 13]", ["Test each number n from 2 upwards.", "n is prime if no number from 2 up to its square root divides it."],
      `from itertools import islice

def is_prime(n):
    return n > 1 and all(n % d for d in range(2, int(n ** 0.5) + 1))

def primes():
    """Yield the prime numbers forever."""
    n = 2
    while True:
        if is_prime(n):
            yield n
        n += 1

print(list(islice(primes(), 6)))`, "The generator does no work beyond the primes that the caller asks for, and keeps only the current n.", { filename: "e6.py", starter: `from itertools import islice\n\n\ndef primes():\n    """Yield the prime numbers forever."""\n    ...`, tests: `def test_first_primes(self):\n    from itertools import islice\n    self.assertEqual(list(islice(ex.primes(), 6)), [2, 3, 5, 7, 11, 13])\n\ndef test_tenth_prime(self):\n    from itertools import islice\n    self.assertEqual(list(islice(ex.primes(), 10))[-1], 29)` }),
  ],
  takeaways: ["Lazy evaluation means a value is worked out only when it is asked for.", "A generator can be infinite, as long as the caller takes only part of it.", "Generators that take other generators as input chain into pipelines of small, testable steps.", "Each item passes through the whole pipeline before the next is produced, so memory use stays tiny.", "Use a list when you need to index, measure or reread, and a generator when you loop once over a lot of data."],
  next: { id: "m14-generator-methods", connection: "Generators so far only hand out values. Next you see how they can also receive values, and how to stop them cleanly." },
  references: [{ title: "itertools", author: "Python Software Foundation", url: "https://docs.python.org/3/library/itertools.html", note: "islice, count, takewhile and the other iterator tools." }, { title: "Python HOWTO: functional programming (generators)", author: "Python Software Foundation", url: "https://docs.python.org/3/howto/functional.html#generators", note: "Generators and what they are good for." }],
});
