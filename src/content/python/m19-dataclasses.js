// Module 19, Lesson 105: Dataclasses in depth.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m19-dataclasses", n: 105, module: 19,
  title: "Dataclasses: records without the boilerplate",
  subtitle: "The dataclass decorator, fields and defaults, frozen and ordered classes, post-init and keyword-only fields",
  intro: "In Module 12 you wrote __init__, __repr__ and __eq__ for every class that was only a bundle of values, and it was the same code every time. A dataclass writes it for you, from the type hints that you already have. It is the modern way to write a record in Python, and it ties together much of this module: type hints, special methods, immutability and hashing. This lesson goes through the features that you will use.",
  objectives: ["Write a dataclass and say what methods it generates", "Give fields defaults, and use default_factory for mutable ones", "Make a dataclass frozen, ordered or slotted", "Compute a field after creation with __post_init__ and field(init=False)", "Convert a dataclass with asdict and astuple, and copy it with replace"],
  parts: [
    part("basics", "What you get from @dataclass", 3,
      p("Put @dataclass above a class, and list the fields as annotated names. Python generates an __init__ that takes them in order, a __repr__ that shows them, and an __eq__ that compares them as a tuple. The annotation is required, but the type is not enforced."),
      code(`from dataclasses import dataclass

@dataclass
class Point:
    x: int
    y: int = 0

p = Point(1)
print(p)
print(p == Point(1, 0), p is Point(1, 0))
p.y = 5
print(p)`, `Point(x=1, y=0)
True False
Point(x=1, y=5)`, { filename: "basics.py", note: "A default makes a field optional, and fields with defaults must come after those without. By default, a dataclass can be changed, like any other object." }),
    ),
    part("fields", "Defaults and field()", 4,
      p("A mutable default such as an empty list would be shared between all objects, so dataclasses refuse it, with an error. Use field(default_factory=list), which calls list for each new object. field also lets you leave a value out of the repr or the comparison."),
      code(`from dataclasses import dataclass, field

@dataclass
class Item:
    name: str
    tags: list[str] = field(default_factory=list)
    secret: str = field(default="x", repr=False, compare=False)

a = Item("n", ["a"], "zzz")
b = Item("n", ["a"], "other")
print(a)
print(a == b)
print(Item("m").tags is Item("m").tags)`, `Item(name='n', tags=['a'])
True
False`, { filename: "fields_demo.py", note: "secret is hidden from the repr, and ignored in ==. Each Item without tags gets its own empty list." }),
    ),
    part("options", "Frozen, ordered and slotted", 4,
      p("Options in the decorator’s brackets change what is generated. frozen=True makes the objects unchangeable, which also makes them hashable, so they can be dictionary keys or set members. order=True adds <, <=, > and >=, which compare the fields as a tuple in order. slots=True stores the fields in a smaller fixed layout, and forbids new attributes."),
      code(`from dataclasses import dataclass, replace, asdict, astuple, fields

@dataclass(order=True)
class Version:
    major: int
    minor: int = 0

print(Version(1, 2) < Version(1, 10))
print(sorted([Version(2), Version(1, 5)]))

@dataclass(frozen=True, slots=True)
class P:
    x: int
    y: int

p = P(1, 2)
print(replace(p, x=5), asdict(p), astuple(p))
print([f.name for f in fields(p)], hash(p) == hash(P(1, 2)))

try:
    p.x = 3
except Exception as error:
    print(type(error).__name__)`, `True
[Version(major=1, minor=5), Version(major=2, minor=0)]
P(x=5, y=2) {'x': 1, 'y': 2} (1, 2)
['x', 'y'] True
FrozenInstanceError`, { filename: "options_demo.py", note: "replace makes a modified copy, which is how you change a frozen object. asdict and astuple convert to a dictionary or a tuple. fields lists the fields. This is the functional style of Module 16, with a class." }),
    ),
    part("post-init", "Computing a field after creation", 3,
      p("__post_init__ runs right after the generated __init__, and is the place to check values or to work out fields from the others. A field that is not an argument is declared with field(init=False). Fields can also be made keyword-only, with kw_only=True on the decorator, or with a KW_ONLY marker, which makes calls easier to read."),
      code(`from dataclasses import dataclass, field, KW_ONLY

@dataclass
class Circle:
    radius: float
    area: float = field(init=False)

    def __post_init__(self):
        if self.radius < 0:
            raise ValueError("radius must not be negative")
        self.area = round(3.14159 * self.radius ** 2, 2)

print(Circle(2))

@dataclass
class Options:
    name: str
    _: KW_ONLY
    colour: str = "red"
    size: int = 1

print(Options("a", size=3))`, `Circle(radius=2, area=12.57)
Options(name='a', colour='red', size=3)`, { filename: "post_init_demo.py", note: "Everything after the KW_ONLY marker must be passed by name, as in Options(\"a\", size=3)." }),
      table(["Use it when"], ["A plain class", "The object has behaviour and rules, and its state is private"], ["@dataclass", "The object is mainly its data, and you want __init__, __repr__ and __eq__ for free"], ["@dataclass(frozen=True)", "The record should not change, or must be hashable"], ["namedtuple, NamedTuple", "You need a tuple, such as to unpack, or an immutable record with a tuple’s speed"], ["TypedDict", "The data is a dictionary, as from JSON, and you only want to describe it"]),
    ),
  ],
  mistakes: [
    t("A mutable default", "items: list = [] raises an error. Use field(default_factory=list)."),
    t("A field with a default before one without", "Python raises a TypeError, since the arguments could not be in order. Put the required fields first, or use KW_ONLY."),
    t("Expecting the hints to be enforced", "Point(\"a\", \"b\") is accepted. The types are for checkers and readers."),
    t("Changing a frozen object", "It raises FrozenInstanceError. Make a modified copy with replace."),
    t("Defining __eq__ by hand and forgetting the hash", "A dataclass with eq=True and not frozen sets __hash__ to None, so its objects are unhashable. Use frozen=True for a hashable record."),
  ],
  exercises: [
    ex("predict-dataclass", "predict", "Equal records", "What does this print?",
      `from dataclasses import dataclass

@dataclass
class Card:
    rank: str
    suit: str

print(Card("A", "spades") == Card("A", "spades"), Card("A", "spades"))`, "True Card(rank='A', suit='spades')", ["The generated __eq__ compares the fields."],
      `from dataclasses import dataclass

@dataclass
class Card:
    rank: str
    suit: str

print(Card("A", "spades") == Card("A", "spades"), Card("A", "spades"))`, "Two cards with the same fields are equal, and the generated repr shows the field names.", { filename: "e1.py" }),
    ex("predict-replace", "predict", "A modified copy", "What does this print?",
      `from dataclasses import dataclass, replace

@dataclass(frozen=True)
class Config:
    host: str
    port: int = 80

a = Config("localhost")
b = replace(a, port=8080)
print(a.port, b.port, a == b)`, "80 8080 False", ["replace does not change the original."],
      `from dataclasses import dataclass, replace

@dataclass(frozen=True)
class Config:
    host: str
    port: int = 80

a = Config("localhost")
b = replace(a, port=8080)
print(a.port, b.port, a == b)`, "replace builds a new object with one field changed, so the frozen original keeps its port.", { filename: "e2.py" }),
    ex("fix-default", "fix", "The list that is shared", "Defining this dataclass raises a ValueError. Fix the field so that it prints [1] and then [].",
      `from dataclasses import dataclass

@dataclass
class Basket:
    items: list[int] = []

a = Basket()
b = Basket()
a.items.append(1)
print(a.items, b.items)`, "[1] []", ["A dataclass needs a factory that makes a new list for each object."],
      `from dataclasses import dataclass, field

@dataclass
class Basket:
    items: list[int] = field(default_factory=list)

a = Basket()
b = Basket()
a.items.append(1)
print(a.items, b.items)`, "default_factory is called for each new Basket, so the two baskets have separate lists.", { filename: "e3.py", verify: false, reason: "The starting code raises an error on purpose." }),
    ex("complete-frozen", "complete", "A record that cannot change", "Replace the underscores with the option that makes the dataclass unchangeable. It should print True, then FrozenInstanceError.",
      `from dataclasses import dataclass

@dataclass(___=True)
class Coordinates:
    lat: float
    lon: float

c = Coordinates(1.0, 2.0)
print(hash(c) == hash(Coordinates(1.0, 2.0)))
try:
    c.lat = 5.0
except Exception as error:
    print(type(error).__name__)`, "True\nFrozenInstanceError", ["The option is named after the state of a thing that is stuck."],
      `from dataclasses import dataclass

@dataclass(frozen=True)
class Coordinates:
    lat: float
    lon: float

c = Coordinates(1.0, 2.0)
print(hash(c) == hash(Coordinates(1.0, 2.0)))
try:
    c.lat = 5.0
except Exception as error:
    print(type(error).__name__)`, "frozen=True forbids assignment, and also makes the object hashable, because its fields cannot change.", { filename: "e4.py" }),
    ex("build-rectangle", "build", "A Rectangle dataclass", "Write a dataclass Rectangle with width and height as floats, and a method area(). Add a __post_init__ that raises ValueError if either is not positive. Rectangle(3, 4).area() is 12.",
      `from dataclasses import dataclass

@dataclass
class Rectangle:
    ...

print(Rectangle(3, 4).area())`, "12", ["List the two fields with their hints.", "__post_init__ runs after __init__, so the values are set already."],
      `from dataclasses import dataclass

@dataclass
class Rectangle:
    """A rectangle with a positive width and height."""

    width: float
    height: float

    def __post_init__(self):
        if self.width <= 0 or self.height <= 0:
            raise ValueError("width and height must be positive")

    def area(self) -> float:
        return self.width * self.height

print(Rectangle(3, 4).area())`, "The generated __init__ stores the values, and __post_init__ checks them, so an invalid rectangle can never exist.", { filename: "e5.py", starter: `from dataclasses import dataclass\n\n\n@dataclass\nclass Rectangle:\n    """A rectangle with a positive width and height."""\n    ...`, tests: `def test_area(self):\n    self.assertEqual(ex.Rectangle(3, 4).area(), 12)\n\ndef test_repr_and_equality(self):\n    self.assertEqual(ex.Rectangle(1, 2), ex.Rectangle(1, 2))\n    self.assertEqual(repr(ex.Rectangle(1, 2)), "Rectangle(width=1, height=2)")\n\ndef test_rejects_zero(self):\n    with self.assertRaises(ValueError):\n        ex.Rectangle(0, 5)\n\ndef test_rejects_negative(self):\n    with self.assertRaises(ValueError):\n        ex.Rectangle(5, -1)` }),
    ex("challenge-inventory", "challenge", "A small inventory of dataclasses", "Write a frozen dataclass Product with name (str), price (float) and quantity (int, default 0). Write a function restock(product, amount) that returns a new Product with the quantity increased, without changing the original, and total_value(products) that returns the sum of price times quantity, rounded to two places. restock(Product(\"pen\", 1.5, 10), 5) has a quantity of 15.",
      `from dataclasses import dataclass, replace

@dataclass(frozen=True)
class Product:
    ...

def restock(product, amount):
    ...

def total_value(products):
    ...

pen = Product("pen", 1.5, 10)
more = restock(pen, 5)
print(pen.quantity, more.quantity, total_value([more, Product("book", 12.0, 2)]))`, "10 15 46.5", ["replace(product, quantity=...) makes the modified copy.", "sum with a generator expression adds the values."],
      `from dataclasses import dataclass, replace

@dataclass(frozen=True)
class Product:
    """An item for sale."""

    name: str
    price: float
    quantity: int = 0

def restock(product, amount):
    """Return a copy of the product with amount more in stock."""
    return replace(product, quantity=product.quantity + amount)

def total_value(products):
    """Return the total value of the stock, rounded to two places."""
    return round(sum(p.price * p.quantity for p in products), 2)

pen = Product("pen", 1.5, 10)
more = restock(pen, 5)
print(pen.quantity, more.quantity, total_value([more, Product("book", 12.0, 2)]))`, "A frozen dataclass and pure functions, as in Module 16: nothing is changed, and every step returns a new value.", { filename: "e6.py", starter: `from dataclasses import dataclass, replace\n\n\n@dataclass(frozen=True)\nclass Product:\n    """An item for sale."""\n    ...\n\n\ndef restock(product, amount):\n    """Return a copy of the product with amount more in stock."""\n    ...\n\n\ndef total_value(products):\n    """Return the total value of the stock, rounded to two places."""\n    ...`, tests: `def test_restock(self):\n    pen = ex.Product("pen", 1.5, 10)\n    self.assertEqual(ex.restock(pen, 5).quantity, 15)\n    self.assertEqual(pen.quantity, 10)\n\ndef test_default_quantity(self):\n    self.assertEqual(ex.Product("x", 1.0).quantity, 0)\n\ndef test_total_value(self):\n    items = [ex.Product("pen", 1.5, 15), ex.Product("book", 12.0, 2)]\n    self.assertEqual(ex.total_value(items), 46.5)\n\ndef test_frozen(self):\n    with self.assertRaises(Exception):\n        ex.Product("a", 1.0).quantity = 3` }),
  ],
  takeaways: ["@dataclass generates __init__, __repr__ and __eq__ from annotated fields.", "A mutable default needs field(default_factory=...), and field can also hide a value from the repr or the comparison.", "frozen=True makes it unchangeable and hashable, order=True adds comparisons, and slots=True saves memory.", "__post_init__ checks or computes after creation, field(init=False) declares a computed field, and KW_ONLY makes later fields keyword-only.", "replace, asdict and astuple copy and convert, and fit the functional style of immutable records."],
  next: { id: "m19-pattern-matching", connection: "You can model data. Next you take it apart with the most striking feature added to Python in recent years: structural pattern matching." },
  references: [{ title: "dataclasses: data classes", author: "Python Software Foundation", url: "https://docs.python.org/3/library/dataclasses.html", note: "The decorator, field, replace, asdict and the options." }],
});
