// Module 16, Lesson 92: Functional or object-oriented?
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m16-fp-vs-oop", n: 92, module: 16,
  title: "Functional or object-oriented? Choosing a style",
  subtitle: "Functional programming compared with object-oriented programming, and mixing the two",
  intro: "You have now learned two ways to organise a program: as classes that hold changing state and offer methods, and as pure functions that transform data. Neither is better in general. They suit different problems, and Python is happy with both in one file. This lesson solves one small problem in each style, compares them honestly, and gives you rules of thumb for choosing, and for mixing.",
  objectives: ["Solve the same problem in a functional and in an object-oriented style", "Describe what each style does well", "Say what Python does and does not support for the functional style", "Combine the two: immutable records with pure functions", "Pick a style for a given problem, and explain the choice"],
  parts: [
    part("same", "One problem, two styles", 4,
      p("A shopping cart holds items with a quantity and a price, and needs a total with tax. First in the functional style: the data is a plain list of tuples, and the work is done by small pure functions."),
      code(`cart = [("pen", 2, 1.5), ("book", 1, 12.0), ("bag", 1, 20.0)]

def line_total(item):
    name, quantity, price = item
    return quantity * price

def total(items):
    return sum(map(line_total, items))

def with_tax(amount, rate):
    return round(amount * (1 + rate), 2)

print(with_tax(total(cart), 0.1))`, "38.5", { filename: "functional.py", note: "Nothing is changed anywhere. Each function can be tested with one call." }),
      p("Now in the object-oriented style: the cart is an object that keeps its items inside, and offers methods to change and to query it."),
      code(`class Cart:
    def __init__(self):
        self._items = []

    def add(self, name, quantity, price):
        self._items.append((name, quantity, price))

    def total(self):
        return sum(quantity * price for _, quantity, price in self._items)

    def total_with_tax(self, rate):
        return round(self.total() * (1 + rate), 2)

cart = Cart()
cart.add("pen", 2, 1.5)
cart.add("book", 1, 12.0)
cart.add("bag", 1, 20.0)
print(cart.total_with_tax(0.1))`, "38.5", { filename: "object_oriented.py", note: "The cart owns its state, and changes it through add. The same result, with the data and the behaviour kept together." }),
    ),
    part("compare", "What each does well", 3,
      table(["Functional", "Object-oriented"], ["Best at", "Transforming data: pipelines, calculations, parsing, reports", "Modelling things that have identity and change over time: accounts, windows, connections"], ["State", "None to track, since values are passed in and returned", "Kept inside objects, protected by methods"], ["Testing", "One call and one comparison", "Set up an object, call methods, check its state"], ["Reuse", "Compose small functions", "Inherit or compose classes"], ["Risk", "Cleverness that is hard to read, and copying large data", "Hidden state that changes in surprising ways, and deep hierarchies"]),
      p("A quick test: if the thing you are modelling has a life, such as an account that is opened, used and closed, objects fit. If you are turning one batch of data into another, functions fit."),
    ),
    part("python", "What Python gives you, and what it does not", 3,
      ul(
        t("Gives you", "First-class functions, closures, lambda, comprehensions, generators, map and filter, and the functools, itertools and operator modules."),
        t("Does not give you", "Guaranteed tail-call optimisation, so deep recursion hits the recursion limit and a loop is often needed. Immutable lists and dictionaries as the default, since the built-in ones can be changed. Multi-line lambdas."),
        t("The mood of the language", "Python is multi-paradigm. It leaves the choice to you, and its community prefers the clear option over the pure one. A comprehension is usually preferred to a map with a lambda."),
      ),
      code(`def fact(n):
    return 1 if n <= 1 else n * fact(n - 1)

try:
    fact(100000)
except RecursionError:
    print("too deep, so use a loop")`, "too deep, so use a loop", { filename: "recursion_limit.py", note: "A language with tail-call optimisation could run this as a loop. CPython does not do that." }),
    ),
    part("mix", "Mixing the two", 4,
      p("The most productive Python often combines them: use objects or records to describe the data, make the records unchangeable, and write the logic as pure functions that take records and return new ones. A namedtuple is a convenient immutable record, and Module 19’s frozen dataclass is the modern one."),
      code(`from collections import namedtuple

Item = namedtuple("Item", ["name", "quantity", "price"])

def add_item(cart, item):
    return cart + (item,)

def total(cart):
    return sum(item.quantity * item.price for item in cart)

empty = ()
one = add_item(empty, Item("pen", 2, 1.5))
two = add_item(one, Item("book", 1, 12.0))

print(len(empty), len(one), len(two))
print(total(two))`, `0 1 2
15.0`, { filename: "mixed.py", note: "Every step returns a new cart, so each older one is still there, unchanged. That makes undo, comparison and testing easy." }),
      note("A rule of thumb", "Use objects for things with state and a lifetime, and keep the logic inside them thin. Use functions for calculations, and let them take plain values and return plain values. Where the two meet, pass the data in, and return the result."),
    ),
  ],
  mistakes: [
    t("Choosing a style for its own sake", "Pick the one that makes this problem easier to understand, not the one that sounds modern."),
    t("A class with one method and no state", "That is a function. Write a function."),
    t("A long chain of map, filter and reduce for something simple", "A loop or a comprehension may be clearer. Readers matter more than style."),
    t("Hidden state in functions", "A function that quietly reads and changes globals is the worst of both styles."),
    t("Expecting deep recursion to work as in functional languages", "Python has no tail-call optimisation. Use a loop for long chains."),
  ],
  exercises: [
    ex("predict-styles", "predict", "Same answer, different style", "What does this print?",
      `numbers = [1, 2, 3, 4]

class Summer:
    def __init__(self):
        self.total = 0

    def add(self, n):
        self.total += n

s = Summer()
for n in numbers:
    s.add(n)

print(s.total == sum(numbers), s.total)`, "True 10", ["Both ways add the same numbers."],
      `numbers = [1, 2, 3, 4]

class Summer:
    def __init__(self):
        self.total = 0

    def add(self, n):
        self.total += n

s = Summer()
for n in numbers:
    s.add(n)

print(s.total == sum(numbers), s.total)`, "The class keeps a running total as state, and sum computes the same value with no state. The built-in is the better tool here.", { filename: "e1.py" }),
    ex("predict-immutable", "predict", "Which cart did we change?", "What does this print?",
      `def add_item(cart, item):
    return cart + (item,)

a = ("pen",)
b = add_item(a, "book")
c = add_item(b, "bag")
print(a, b, c)`, "('pen',) ('pen', 'book') ('pen', 'book', 'bag')", ["Tuples cannot be changed, so each call builds a new one."],
      `def add_item(cart, item):
    return cart + (item,)

a = ("pen",)
b = add_item(a, "book")
c = add_item(b, "bag")
print(a, b, c)`, "Every version of the cart is kept, and none was changed by the calls that followed.", { filename: "e2.py" }),
    ex("fix-class", "fix", "A class that should be a function", "This class has one method and no state. Replace it with a plain function called shout, so that shout(\"hi\") prints HI.",
      `class Shouter:
    def shout(self, text):
        return text.upper()

print(Shouter().shout("hi"))`, "HI", ["A function does the same job with less ceremony."],
      `def shout(text):
    return text.upper()

print(shout("hi"))`, "A class earns its place by holding state or by being one of several interchangeable kinds. This one did neither.", { filename: "e3.py", verify: false, reason: "The starting code already works. The point is the redesign." }),
    ex("complete-record", "complete", "An immutable record", "Replace the underscores so that Point is a namedtuple with the fields x and y. It should print 4.",
      `from collections import ___

Point = namedtuple("Point", ["x", "y"])
p = Point(1, 3)
print(p.x + p.y)`, "4", ["It is the function in the collections module that makes tuple classes."],
      `from collections import namedtuple

Point = namedtuple("Point", ["x", "y"])
p = Point(1, 3)
print(p.x + p.y)`, "A namedtuple is an unchangeable record with readable field names.", { filename: "e4.py" }),
    ex("build-both", "build", "The same thing twice", "Write average(numbers) as a function, and a class Average with add(n) and a property value, that keeps a running list of numbers and gives the same average. average([2, 4, 6]) and the class after three adds both give 4.0.",
      `def average(numbers):
    ...

class Average:
    ...

a = Average()
for n in (2, 4, 6):
    a.add(n)
print(average([2, 4, 6]), a.value)`, "4.0 4.0", ["The function is one line, with sum and len.", "The class keeps a list and uses the same calculation in its property."],
      `def average(numbers):
    """Return the mean of a list of numbers."""
    return sum(numbers) / len(numbers)

class Average:
    """Keeps a running list, and reports its mean."""

    def __init__(self):
        self._numbers = []

    def add(self, n):
        self._numbers.append(n)

    @property
    def value(self):
        return average(self._numbers)

a = Average()
for n in (2, 4, 6):
    a.add(n)
print(average([2, 4, 6]), a.value)`, "The object adds state, a list that grows over time, and reuses the pure function for the calculation. That is a good split.", { filename: "e5.py", starter: `def average(numbers):\n    """Return the mean of a list of numbers."""\n    ...\n\n\nclass Average:\n    """Keeps a running list, and reports its mean."""\n    ...`, tests: `def test_function(self):\n    self.assertEqual(ex.average([2, 4, 6]), 4.0)\n\ndef test_class(self):\n    a = ex.Average()\n    for n in (2, 4, 6):\n        a.add(n)\n    self.assertEqual(a.value, 4.0)\n\ndef test_class_grows(self):\n    a = ex.Average()\n    a.add(10)\n    first = a.value\n    a.add(20)\n    self.assertEqual((first, a.value), (10.0, 15.0))` }),
    ex("challenge-refactor", "challenge", "Pull the calculation out", "This function reads a price list, applies a discount, and prints. Split it into a pure function discounted(prices, percent) that returns the new prices, rounded to two places, and keep show(prices, percent) for the printing. show([100, 50], 10) prints 90.0 and 45.0 on two lines.",
      `def show(prices, percent):
    for price in prices:
        print(round(price * (100 - percent) / 100, 2))

show([100, 50], 10)`, "90.0\n45.0", ["discounted returns a list, and does not print.", "show calls discounted, and prints each result."],
      `def discounted(prices, percent):
    """Return the prices reduced by percent, rounded to two places."""
    return [round(price * (100 - percent) / 100, 2) for price in prices]

def show(prices, percent):
    for price in discounted(prices, percent):
        print(price)

show([100, 50], 10)`, "The calculation is now pure and testable on its own, and the printing is a thin layer around it.", { filename: "e6.py", starter: `def discounted(prices, percent):\n    """Return the prices reduced by percent, rounded to two places."""\n    ...\n\n\ndef show(prices, percent):\n    ...`, tests: `def test_discounted(self):\n    self.assertEqual(ex.discounted([100, 50], 10), [90.0, 45.0])\n\ndef test_input_unchanged(self):\n    prices = [100, 50]\n    ex.discounted(prices, 10)\n    self.assertEqual(prices, [100, 50])\n\ndef test_rounding(self):\n    self.assertEqual(ex.discounted([9.99], 15), [8.49])\n\ndef test_zero_discount(self):\n    self.assertEqual(ex.discounted([5], 0), [5.0])` }),
  ],
  takeaways: ["Functional style suits transforming data with pure functions, and object-oriented style suits things with state and a lifetime.", "Python supports both well, but has no tail-call optimisation and no immutable lists by default.", "A class with no state and one method is a function. A function that hides state is worse than either.", "A good mix is immutable records, such as namedtuples, with pure functions that return new ones.", "Choose by clarity for this problem, and keep side effects at the edges."],
  next: { id: "m16-review", connection: "That completes the lessons. The review checks the whole module, with a mini project, a real-world case and a quiz." },
  references: [{ title: "Python HOWTO: functional programming", author: "Python Software Foundation", url: "https://docs.python.org/3/howto/functional.html", note: "The functional style, and how Python supports it." }, { title: "sys.setrecursionlimit", author: "Python Software Foundation", url: "https://docs.python.org/3/library/sys.html#sys.setrecursionlimit", note: "The recursion limit that deep recursion runs into." }],
});
