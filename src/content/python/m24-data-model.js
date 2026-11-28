// Module 24, Lesson 124: The data model and operator overloading.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m24-data-model", n: 124, module: 24,
  title: "The data model: how operators and built-ins call your methods",
  subtitle: "Special methods, operator overloading, reflected and in-place operators, NotImplemented, __call__ and container protocols",
  intro: "In Module 12 you wrote __repr__, __eq__ and __add__, and saw that Python calls them for you. Here is the whole picture. The Python data model is the set of special methods that the language and the built-in functions call. An operator, a built-in such as len, a for loop and a call are all, underneath, a method call on the object’s type. Understand the model, and you can make your own objects work with every part of the language.",
  objectives: ["Explain that operators and built-ins are calls to special methods on the type", "Write the reflected and in-place versions of an operator", "Use NotImplemented correctly, so that Python can try the other side", "Make an object callable, indexable, iterable and usable with in", "Choose which special methods a class should define"],
  parts: [
    part("calls", "Everything is a method call", 3,
      p("When you write a + b, Python calls type(a).__add__(a, b). len(x) calls type(x).__len__(x). x[i] calls __getitem__, for loops call __iter__, and calling an object calls __call__. Python looks the method up on the type, and not on the instance, which is why putting a function in an instance’s dictionary does not change how an operator behaves."),
      code(`class Box:
    def __init__(self, items):
        self.items = list(items)

    def __len__(self):
        return len(self.items)

    def __getitem__(self, index):
        return self.items[index]

    def __contains__(self, value):
        return value in self.items

    def __bool__(self):
        return bool(self.items)

    def __call__(self, factor):
        return [item * factor for item in self.items]

b = Box([1, 2, 3])
print(len(b), b[0], 2 in b, bool(b), bool(Box([])))
print(b(10), callable(b))
print([x for x in b])`, `3 1 True True False
[10, 20, 30] True
[1, 2, 3]`, { filename: "protocols_demo.py", note: "Because Box has __getitem__, a for loop and the list comprehension work even without __iter__, by asking for item 0, 1, 2 until an IndexError. __bool__ decides truth, and without it Python would use __len__. __call__ makes the instance behave like a function." }),
    ),
    part("reflected", "Both sides of an operator", 4,
      p("For a + b, Python first tries a.__add__(b). If that method is missing, or returns the special value NotImplemented, it tries the reflected method b.__radd__(a). That is what lets 3 + vector work when the integer knows nothing about vectors. A method that does not understand the other operand should return NotImplemented, and not raise an error or give a wrong answer. The in-place forms, such as __iadd__ for +=, may change the object and return it. If they are missing, Python falls back to the ordinary operator and rebinds the name."),
      code(`class Money:
    def __init__(self, cents):
        self.cents = cents

    def __add__(self, other):
        if isinstance(other, Money):
            return Money(self.cents + other.cents)
        if isinstance(other, int):
            return Money(self.cents + other)
        return NotImplemented

    __radd__ = __add__

    def __iadd__(self, other):
        result = self.__add__(other)
        if result is NotImplemented:
            return result
        self.cents = result.cents
        return self

    def __repr__(self):
        return f"Money({self.cents})"

a = Money(100)
print(a + Money(50), a + 5, 5 + a)
print(sum([Money(1), Money(2), Money(3)]))

b = a
a += 25
print(a, b is a)

try:
    a + "x"
except TypeError:
    print("TypeError")`, `Money(150) Money(105) Money(105)
Money(6)
Money(125) True
TypeError`, { filename: "operators_demo.py", note: "5 + a worked because int.__add__ returned NotImplemented, and Python then called a.__radd__(5). sum starts from 0, so it needs __radd__ to work. Adding a string gave NotImplemented on both sides, so Python raised the TypeError." }),
      table(["Used for"], ["__add__, __sub__, __mul__, __truediv__, __floordiv__, __mod__, __pow__", "The binary operators"], ["__radd__ and the others", "The same, when the left operand cannot do it"], ["__iadd__ and the others", "Augmented assignment, such as +="], ["__neg__, __pos__, __abs__, __invert__", "Unary operators"], ["__eq__, __lt__, __le__, __gt__, __ge__", "Comparisons"]),
    ),
    part("rules", "Rules for good operators", 3,
      ul(
        t("Return NotImplemented, do not raise", "It lets Python try the other operand, and lets the other class handle your type."),
        t("Make operators return new objects", "a + b should not change a. Only the in-place forms change an object, and they return it."),
        t("Keep the meaning", "Use + for something that is addition. A surprising meaning makes code hard to read."),
        t("Define __eq__ and __hash__ together", "Equal objects must have equal hashes, as Module 13 explained, so define both, or neither."),
        t("Be consistent between comparisons", "functools.total_ordering fills in the rest from __eq__ and one ordering method."),
      ),
      code(`from functools import total_ordering

@total_ordering
class Version:
    def __init__(self, text):
        self.parts = tuple(int(x) for x in text.split("."))

    def __eq__(self, other):
        if not isinstance(other, Version):
            return NotImplemented
        return self.parts == other.parts

    def __lt__(self, other):
        if not isinstance(other, Version):
            return NotImplemented
        return self.parts < other.parts

    def __hash__(self):
        return hash(self.parts)

print(Version("1.10") > Version("1.9"), Version("2.0") == Version("2.0"))
print(Version("1.0") == "1.0", len({Version("1.0"), Version("1.0")}))`, `True True
False 1`, { filename: "comparison_demo.py", note: "Comparing a Version with a string returned NotImplemented from both sides, and so == gave False. The set kept one object, because equal versions have equal hashes." }),
    ),
    part("other", "More of the model", 3,
      p("The model has many more hooks. __enter__ and __exit__ serve with. __iter__ and __next__ serve for loops. __format__ serves format and f-strings. __index__ lets an object be used as a list index. __bytes__, __int__ and __float__ convert it. The data model chapter of the Python reference lists them all, and the rule for choosing is simple: define the ones that make your object feel like the thing that it models, and no more."),
      code(`class Celsius:
    def __init__(self, degrees):
        self.degrees = degrees

    def __format__(self, spec):
        return format(self.degrees, spec or ".1f") + " C"

    def __float__(self):
        return float(self.degrees)

    def __index__(self):
        return int(self.degrees)

t = Celsius(21.456)
print(f"{t}", f"{t:.2f}", float(t))
print(["a", "b", "c", "d", "e"][Celsius(3)])`, `21.5 C 21.46 C 21.456
d`, { filename: "other_hooks.py", note: "The format specification after the colon is handed to __format__. __index__ made the object usable where Python needs an integer, such as a list index." }),
    ),
  ],
  mistakes: [
    t("Raising TypeError inside __add__ for an unknown type", "Return NotImplemented, so that Python can try the other operand. Python raises the TypeError itself if neither side can do it."),
    t("Changing self in __add__", "Operators should return new objects. Only __iadd__ and its relatives change an object."),
    t("Defining __eq__ and forgetting __hash__", "The class becomes unhashable. Define both from the same values, or neither."),
    t("Putting an operator function on the instance", "Python looks special methods up on the type, so an entry in the instance’s dictionary has no effect."),
    t("Surprising meanings for operators", "An operator that does not mean what it looks like makes code hard to read. Use a named method instead."),
  ],
  exercises: [
    ex("predict-radd", "predict", "Which method runs?", "What does this print?",
      `class V:
    def __init__(self, n):
        self.n = n

    def __add__(self, other):
        return f"add({self.n}, {other})"

    def __radd__(self, other):
        return f"radd({self.n}, {other})"

v = V(1)
print(v + 2)
print(2 + v)`, "add(1, 2)\nradd(1, 2)", ["int cannot add a V, so Python tries the reflected method."],
      `class V:
    def __init__(self, n):
        self.n = n

    def __add__(self, other):
        return f"add({self.n}, {other})"

    def __radd__(self, other):
        return f"radd({self.n}, {other})"

v = V(1)
print(v + 2)
print(2 + v)`, "The first expression calls v.__add__(2). In the second, int.__add__ returned NotImplemented, so Python called v.__radd__(2).", { filename: "e1.py" }),
    ex("predict-bool", "predict", "Truth of an object", "What does this print?",
      `class A:
    def __len__(self):
        return 0

class B:
    def __len__(self):
        return 0

    def __bool__(self):
        return True

print(bool(A()), bool(B()))`, "False True", ["Without __bool__, Python uses __len__."],
      `class A:
    def __len__(self):
        return 0

class B:
    def __len__(self):
        return 0

    def __bool__(self):
        return True

print(bool(A()), bool(B()))`, "A has only __len__, which is zero, so it is false. B defines __bool__, which takes priority.", { filename: "e2.py" }),
    ex("fix-notimplemented", "fix", "A class that raises instead of declining", "Adding a Meters to a plain number raises a TypeError from inside __add__, so 5 + Meters(1) fails too. Fix __add__ so that it returns NotImplemented for other types, and add __radd__, so that the program prints 6.",
      `class Meters:
    def __init__(self, n):
        self.n = n

    def __add__(self, other):
        if not isinstance(other, int):
            raise TypeError("only integers")
        return Meters(self.n + other)

print((5 + Meters(1)).n)`, "6", ["Return NotImplemented for unknown types.", "__radd__ can be the same function as __add__ here."],
      `class Meters:
    def __init__(self, n):
        self.n = n

    def __add__(self, other):
        if not isinstance(other, int):
            return NotImplemented
        return Meters(self.n + other)

    __radd__ = __add__

print((5 + Meters(1)).n)`, "With __radd__ defined, 5 + Meters(1) works through the reflected method. Returning NotImplemented, and not raising, lets Python try the other side.", { filename: "e3.py", verify: false, reason: "The starting code raises an error on purpose." }),
    ex("complete-call", "complete", "Make it callable", "Replace the underscores with the special method that makes an instance callable. It should print 12.",
      `class Multiplier:
    def __init__(self, factor):
        self.factor = factor

    def ___(self, x):
        return x * self.factor

double = Multiplier(2)
print(double(6))`, "12", ["It is the name of the thing that you do to a function."],
      `class Multiplier:
    def __init__(self, factor):
        self.factor = factor

    def __call__(self, x):
        return x * self.factor

double = Multiplier(2)
print(double(6))`, "Calling an instance runs its __call__ method.", { filename: "e4.py" }),
    ex("build-vector", "build", "A vector with the full set of operators", "Write a class Vec with x and y, __add__, __sub__, __mul__ by a number on either side, __neg__, __eq__, __abs__ for the length and __repr__ as Vec(x, y). Vec(1, 2) + Vec(3, 4) is Vec(4, 6), 2 * Vec(1, 2) is Vec(2, 4), and abs(Vec(3, 4)) is 5.0.",
      `class Vec:
    ...

print(Vec(1, 2) + Vec(3, 4), 2 * Vec(1, 2), abs(Vec(3, 4)), -Vec(1, -1))`, "Vec(4, 6) Vec(2, 4) 5.0 Vec(-1, 1)", ["__rmul__ handles 2 * v.", "math.hypot gives the length."],
      `import math

class Vec:
    """A two-dimensional vector."""

    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __add__(self, other):
        if not isinstance(other, Vec):
            return NotImplemented
        return Vec(self.x + other.x, self.y + other.y)

    def __sub__(self, other):
        if not isinstance(other, Vec):
            return NotImplemented
        return Vec(self.x - other.x, self.y - other.y)

    def __mul__(self, k):
        if not isinstance(k, (int, float)):
            return NotImplemented
        return Vec(self.x * k, self.y * k)

    __rmul__ = __mul__

    def __neg__(self):
        return Vec(-self.x, -self.y)

    def __eq__(self, other):
        if not isinstance(other, Vec):
            return NotImplemented
        return (self.x, self.y) == (other.x, other.y)

    def __abs__(self):
        return math.hypot(self.x, self.y)

    def __repr__(self):
        return f"Vec({self.x}, {self.y})"

print(Vec(1, 2) + Vec(3, 4), 2 * Vec(1, 2), abs(Vec(3, 4)), -Vec(1, -1))`, "Each operator returns a new Vec, and the reflected multiplication lets the number come first.", { filename: "e5.py", starter: `import math\n\n\nclass Vec:\n    """A two-dimensional vector."""\n    ...`, tests: `def test_add_sub(self):\n    self.assertEqual(ex.Vec(1, 2) + ex.Vec(3, 4), ex.Vec(4, 6))\n    self.assertEqual(ex.Vec(3, 4) - ex.Vec(1, 1), ex.Vec(2, 3))\n\ndef test_scalar_both_sides(self):\n    self.assertEqual(2 * ex.Vec(1, 2), ex.Vec(2, 4))\n    self.assertEqual(ex.Vec(1, 2) * 3, ex.Vec(3, 6))\n\ndef test_neg_abs_repr(self):\n    self.assertEqual(-ex.Vec(1, -1), ex.Vec(-1, 1))\n    self.assertEqual(abs(ex.Vec(3, 4)), 5.0)\n    self.assertEqual(repr(ex.Vec(1, 2)), "Vec(1, 2)")\n\ndef test_unknown_types(self):\n    with self.assertRaises(TypeError):\n        ex.Vec(1, 2) + 5\n    self.assertNotEqual(ex.Vec(1, 2), (1, 2))` }),
    ex("challenge-matrix", "challenge", "A matrix you can index, iterate and call", "Write a class Matrix built from a list of rows, with m[row, col] indexing through __getitem__ that accepts a tuple, __iter__ over the rows, __len__ as the number of rows, __eq__, and __matmul__ so that a @ b is the matrix product. Matrix([[1, 2], [3, 4]]) @ Matrix([[0, 1], [1, 0]]) gives rows [[2, 1], [4, 3]].",
      `class Matrix:
    ...

a = Matrix([[1, 2], [3, 4]])
b = Matrix([[0, 1], [1, 0]])
c = a @ b
print(c[0, 0], c[1, 1], len(c), list(c))`, "2 3 2 [[2, 1], [4, 3]]", ["__getitem__ receives the tuple (row, col) as one argument.", "The product of rows i of a and columns j of b is the sum of a[i][k] * b[k][j]."],
      `class Matrix:
    """A matrix of numbers, stored as a list of rows."""

    def __init__(self, rows):
        self.rows = [list(row) for row in rows]

    def __getitem__(self, position):
        row, col = position
        return self.rows[row][col]

    def __iter__(self):
        return iter(self.rows)

    def __len__(self):
        return len(self.rows)

    def __eq__(self, other):
        if not isinstance(other, Matrix):
            return NotImplemented
        return self.rows == other.rows

    def __matmul__(self, other):
        if not isinstance(other, Matrix):
            return NotImplemented
        columns = list(zip(*other.rows))
        return Matrix([[sum(a * b for a, b in zip(row, column)) for column in columns] for row in self.rows])

a = Matrix([[1, 2], [3, 4]])
b = Matrix([[0, 1], [1, 0]])
c = a @ b
print(c[0, 0], c[1, 1], len(c), list(c))`, "Indexing with a comma passes a tuple to __getitem__, which is how libraries such as NumPy offer m[i, j]. @ has its own special method, __matmul__.", { filename: "e6.py", starter: `class Matrix:\n    """A matrix of numbers, stored as a list of rows."""\n    ...`, tests: `def test_product(self):\n    a = ex.Matrix([[1, 2], [3, 4]])\n    b = ex.Matrix([[0, 1], [1, 0]])\n    self.assertEqual(a @ b, ex.Matrix([[2, 1], [4, 3]]))\n\ndef test_indexing_and_length(self):\n    m = ex.Matrix([[1, 2, 3], [4, 5, 6]])\n    self.assertEqual((m[1, 2], len(m)), (6, 2))\n\ndef test_iteration(self):\n    self.assertEqual(list(ex.Matrix([[1], [2]])), [[1], [2]])\n\ndef test_not_equal_to_lists(self):\n    self.assertNotEqual(ex.Matrix([[1]]), [[1]])` }),
  ],
  takeaways: ["Operators and built-ins call special methods that are looked up on the type, and not on the instance.", "For a + b, Python tries a.__add__(b), and if that is missing or returns NotImplemented, b.__radd__(a). __iadd__ and its relatives serve +=.", "Return NotImplemented for operands that you do not understand, and make operators return new objects.", "__len__, __getitem__, __contains__, __bool__, __call__, __format__ and __index__ make an object fit with the rest of the language.", "Define __eq__ and __hash__ together, and use total_ordering for comparisons."],
  next: { id: "m24-descriptors", connection: "Special methods are looked up on the type. Next you meet the objects that control how an attribute is read and written: descriptors." },
  references: [{ title: "Data model: special method names", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/datamodel.html#special-method-names", note: "Every special method, and when it is called." }, { title: "Data model: emulating numeric types", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/datamodel.html#emulating-numeric-types", note: "Reflected and in-place operators, and NotImplemented." }],
});
