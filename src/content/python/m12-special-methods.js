// Module 12, Lesson 66: Special methods.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m12-special-methods", n: 66, module: 12,
  title: "Special methods: making objects print, compare and calculate",
  subtitle: "__repr__, __str__, __eq__, __hash__, operators and container methods",
  intro: "Built-in types behave in ways that feel natural: they print readably, compare with ==, add with + and answer to len. Your own classes do none of that until you teach them. Python does it through special methods, whose names begin and end with two underscores, and which the language calls for you. __init__ was the first. This lesson covers the ones that make an object feel like part of the language.",
  objectives: ["Give an object a readable form with __repr__ and __str__", "Define equality with __eq__, and keep hashing consistent", "Make objects add and sort with operator methods", "Make an object work with len, indexing and in", "Explain that special methods are called by Python, not by you"],
  parts: [
    part("repr", "__repr__ and __str__: how an object looks", 3,
      p("By default, printing an object shows something like <__main__.Point object at 0x7f...>, which helps nobody. __repr__ should return an unambiguous text for a programmer, ideally one that looks like the code that would make the object. print and containers use it when there is nothing else."),
      code(`class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __repr__(self):
        return f"Point({self.x}, {self.y})"

p = Point(1, 2)
print(p)
print([p, Point(3, 4)])`, `Point(1, 2)
[Point(1, 2), Point(3, 4)]`, { filename: "repr.py", note: "Writing __repr__ alone is usually enough. print falls back to it, and so does every list that holds the object." }),
      p("Add __str__ when you also want a friendlier text for users. print and str() use it, and repr() and containers still use __repr__."),
      code(`class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __repr__(self):
        return f"Point({self.x}, {self.y})"

    def __str__(self):
        return f"({self.x}, {self.y})"

p = Point(1, 2)
print(p)
print(repr(p))
print(f"{p!r} and {p}")`, `(1, 2)
Point(1, 2)
Point(1, 2) and (1, 2)`, { filename: "str.py", note: "In an f-string, !r asks for the repr instead of the str." }),
    ),
    part("eq", "__eq__ and __hash__: when two objects are equal", 4,
      p("By default, == means the same object, just as is does. To say that two Point objects with the same coordinates are equal, define __eq__. Return NotImplemented for something you do not know how to compare, so that Python can try the other side before it gives up."),
      code(`class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __eq__(self, other):
        if not isinstance(other, Point):
            return NotImplemented
        return (self.x, self.y) == (other.x, other.y)

print(Point(1, 2) == Point(1, 2))
print(Point(1, 2) == (1, 2))
print(Point(1, 2) is Point(1, 2))

try:
    {Point(1, 2)}
except TypeError:
    print("unhashable")`, `True
False
False
unhashable`, { filename: "eq.py", note: "Once you define __eq__, Python removes the default __hash__, so the objects can no longer go in a set or be dictionary keys." }),
      p("Objects that are equal must have the same hash, because sets and dictionaries rely on it. So when you define __eq__ on an object whose value does not change, add a matching __hash__. Module 13 explains hashing in full."),
      code(`class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __eq__(self, other):
        if not isinstance(other, Point):
            return NotImplemented
        return (self.x, self.y) == (other.x, other.y)

    def __hash__(self):
        return hash((self.x, self.y))

print(len({Point(1, 2), Point(1, 2), Point(3, 4)}))`, "2", { filename: "hash.py", note: "The hash is taken from the same values that __eq__ compares." }),
      warn("Only hash what does not change", "If an object’s values can change after it is put in a set, its hash changes and the set can no longer find it. Define __hash__ only for objects you treat as unchangeable."),
    ),
    part("operators", "Operators and sorting", 3,
      p("Every operator is a special method. a + b calls a.__add__(b), and a < b calls a.__lt__(b). Define the ones that make sense for your class, and they work with the built-in tools too: sorted needs only __lt__."),
      code(`class Money:
    def __init__(self, cents):
        self.cents = cents

    def __add__(self, other):
        return Money(self.cents + other.cents)

    def __lt__(self, other):
        return self.cents < other.cents

    def __repr__(self):
        return f"Money({self.cents})"

a = Money(150)
b = Money(275)
print(a + b)
print(a < b, sorted([b, a]))
print(max(a, b))`, `Money(425)
True [Money(150), Money(275)]
Money(275)`, { filename: "money.py", note: "a + b built a new object. Neither a nor b was changed." }),
      table(["Method it calls"], ["a + b", "__add__"], ["a == b", "__eq__"], ["a < b", "__lt__"], ["len(a)", "__len__"], ["a[i]", "__getitem__"], ["x in a", "__contains__, or iteration"]),
    ),
    part("container", "Behaving like a container", 3,
      p("A class that holds a collection can answer to len and indexing. With only these two methods, a for loop and the in test work as well, because Python falls back on asking for item 0, 1, 2 and so on until it meets an IndexError. Module 14 shows the proper way, with __iter__."),
      code(`class Playlist:
    def __init__(self, *songs):
        self.songs = list(songs)

    def __len__(self):
        return len(self.songs)

    def __getitem__(self, index):
        return self.songs[index]

mix = Playlist("a", "b", "c")
print(len(mix), mix[0], mix[-1])
print(list(mix), "b" in mix)
print(bool(Playlist()))`, `3 a c
['a', 'b', 'c'] True
False`, { filename: "container.py", note: "An empty Playlist is false, because truth testing falls back on __len__ when there is no __bool__." }),
      under("Python calls these for you", p("You do not call special methods yourself, except to reach a parent’s version. Write len(x), and not x.__len__(). The two give the same answer, but only the first is the style readers expect, and it also checks the result."), repl(">>> a = 3\n>>> a + 4\n7\n>>> a.__add__(4)\n7")),
    ),
  ],
  mistakes: [
    t("Returning something other than text", "__repr__ and __str__ must return a str. Returning a number raises a TypeError."),
    t("Defining __eq__ and expecting sets to work", "The default __hash__ is removed. Add a __hash__ for unchangeable objects."),
    t("Comparing with an unknown type", "Return NotImplemented, and not False, for a type you do not handle. It lets Python try the other operand."),
    t("Changing an operand in __add__", "a + b should make a new object. Changing a surprises every reader."),
    t("Calling special methods by hand", "Use len(x), x + y and x == y."),
  ],
  exercises: [
    ex("predict-repr", "predict", "str or repr?", "What does this print?",
      `class Tag:
    def __init__(self, name):
        self.name = name

    def __repr__(self):
        return f"Tag({self.name!r})"

    def __str__(self):
        return self.name

t = Tag("python")
print(t)
print([t])
print(repr(t))`, `python
[Tag('python')]
Tag('python')`, ["print uses __str__. A list uses __repr__ for what it holds."],
      `class Tag:
    def __init__(self, name):
        self.name = name

    def __repr__(self):
        return f"Tag({self.name!r})"

    def __str__(self):
        return self.name

t = Tag("python")
print(t)
print([t])
print(repr(t))`, "print(t) uses __str__. The list shows its contents with __repr__, and repr(t) asks for it directly.", { filename: "e1.py" }),
    ex("predict-eq", "predict", "Equal or the same?", "What does this print?",
      `class Card:
    def __init__(self, rank):
        self.rank = rank

    def __eq__(self, other):
        return self.rank == other.rank

a = Card(5)
b = Card(5)
print(a == b, a is b, a != Card(6))`, "True False True", ["== uses __eq__, and is compares identity.", "!= is the opposite of ==, unless you define it separately."],
      `class Card:
    def __init__(self, rank):
        self.rank = rank

    def __eq__(self, other):
        return self.rank == other.rank

a = Card(5)
b = Card(5)
print(a == b, a is b, a != Card(6))`, "a and b are two objects with the same rank, so they are equal but not identical. Python makes != the opposite of == on its own.", { filename: "e2.py" }),
    ex("fix-str", "fix", "A str that is not text", "Printing the object fails with a TypeError. Fix __str__ so that it prints 5 apples.",
      `class Basket:
    def __init__(self, count):
        self.count = count

    def __str__(self):
        return self.count

print(Basket(5))`, "5 apples", ["__str__ must return a string.", "Build the text with an f-string."],
      `class Basket:
    def __init__(self, count):
        self.count = count

    def __str__(self):
        return f"{self.count} apples"

print(Basket(5))`, "An f-string produces text, and __str__ must always return text.", { filename: "e3.py", verify: false, reason: "The starting code fails on purpose." }),
    ex("complete-lt", "complete", "Make it sortable", "Replace the underscores with the name of the special method that sorted uses to compare two objects. It should print the lowest age first: [18, 30, 45].",
      `class Person:
    def __init__(self, age):
        self.age = age

    def ___(self, other):
        return self.age < other.age

    def __repr__(self):
        return str(self.age)

print(sorted([Person(30), Person(45), Person(18)]))`, "[18, 30, 45]", ["It is the method behind the < operator.", "Its name is two underscores, three letters and two underscores."],
      `class Person:
    def __init__(self, age):
        self.age = age

    def __lt__(self, other):
        return self.age < other.age

    def __repr__(self):
        return str(self.age)

print(sorted([Person(30), Person(45), Person(18)]))`, "sorted compares with <, and a < b calls a.__lt__(b).", { filename: "e4.py" }),
    ex("build-vector", "build", "A Vector you can add", "Write a class Vector with x and y, a __repr__ that gives Vector(x, y), __eq__, and __add__ that returns a new Vector with the sums. Vector(1, 2) + Vector(3, 4) is Vector(4, 6).",
      `class Vector:
    ...

print(Vector(1, 2) + Vector(3, 4))`, "Vector(4, 6)", ["__add__ returns a new Vector, built from the sums of the coordinates.", "__eq__ compares x and y."],
      `class Vector:
    """A two-dimensional vector."""

    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __repr__(self):
        return f"Vector({self.x}, {self.y})"

    def __eq__(self, other):
        if not isinstance(other, Vector):
            return NotImplemented
        return (self.x, self.y) == (other.x, other.y)

    def __add__(self, other):
        return Vector(self.x + other.x, self.y + other.y)

print(Vector(1, 2) + Vector(3, 4))`, "Each special method lets Vector work with +, == and print, without a method name the user must learn.", { filename: "e5.py", starter: `class Vector:\n    """A two-dimensional vector."""\n    ...`, tests: `def test_repr(self):\n    self.assertEqual(repr(ex.Vector(1, 2)), "Vector(1, 2)")\n\ndef test_add(self):\n    self.assertEqual(ex.Vector(1, 2) + ex.Vector(3, 4), ex.Vector(4, 6))\n\ndef test_add_makes_new_object(self):\n    a = ex.Vector(1, 1)\n    b = a + ex.Vector(1, 1)\n    self.assertEqual((a.x, b.x), (1, 2))\n\ndef test_not_equal_to_other_types(self):\n    self.assertNotEqual(ex.Vector(1, 2), (1, 2))` }),
    ex("challenge-version", "challenge", "Sort version numbers", "Write a class Version built from text such as 1.10.2. It needs __lt__, __eq__ and __repr__ so that sorting [Version(\"1.10\"), Version(\"1.2\"), Version(\"1.9\")] gives 1.2, 1.9 and 1.10, which is numeric and not alphabetical. The repr should show the text as Version('1.10').",
      `class Version:
    ...

versions = [Version("1.10"), Version("1.2"), Version("1.9")]
print(sorted(versions))`, "[Version('1.2'), Version('1.9'), Version('1.10')]", ["Split the text on dots and convert each part to an integer, giving a tuple such as (1, 10).", "Tuples compare item by item, so compare the tuples."],
      `class Version:
    def __init__(self, text):
        self.text = text
        self.parts = tuple(int(part) for part in text.split("."))

    def __lt__(self, other):
        return self.parts < other.parts

    def __eq__(self, other):
        if not isinstance(other, Version):
            return NotImplemented
        return self.parts == other.parts

    def __repr__(self):
        return f"Version({self.text!r})"

versions = [Version("1.10"), Version("1.2"), Version("1.9")]
print(sorted(versions))`, "Comparing tuples of integers gives the numeric order. Compared as text, \"1.10\" would come before \"1.2\".", { filename: "e6.py", starter: `class Version:\n    """A version number such as 1.10.2."""\n    ...`, tests: `def test_numeric_order(self):\n    items = [ex.Version("1.10"), ex.Version("1.2"), ex.Version("1.9")]\n    self.assertEqual([v.text for v in sorted(items)], ["1.2", "1.9", "1.10"])\n\ndef test_equal(self):\n    self.assertEqual(ex.Version("2.0"), ex.Version("2.0"))\n\ndef test_less_than(self):\n    self.assertTrue(ex.Version("1.2") < ex.Version("1.10"))\n\ndef test_repr(self):\n    self.assertEqual(repr(ex.Version("1.10")), "Version('1.10')")` }),
  ],
  takeaways: ["Special methods, with names such as __repr__ and __add__, are how Python lets your classes act like built-in types.", "__repr__ is for programmers and __str__ is for users. Write __repr__ first.", "__eq__ defines ==, and equal objects must have equal hashes, so add __hash__ only for unchangeable objects.", "Operators call methods: a + b is a.__add__(b), and sorted needs only __lt__.", "__len__ and __getitem__ make an object answer to len, indexing, in and for."],
  next: { id: "m12-encapsulation", connection: "Your objects now behave nicely from outside. Next you decide what to keep inside them, and how to guard it with properties." },
  references: [{ title: "Data model: special method names", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/datamodel.html#special-method-names", note: "Every special method and when Python calls it." }, { title: "object.__hash__", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/datamodel.html#object.__hash__", note: "The rule that equal objects must hash equally, and what defining __eq__ does to __hash__." }],
});
