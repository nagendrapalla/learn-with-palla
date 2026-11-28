// Module 24, Lesson 129: Abstract base class and dataclass internals.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m24-abc-dataclass-internals", n: 129, module: 24,
  title: "Inside abstract base classes and dataclasses",
  subtitle: "Abstract base class internals, register and __subclasshook__, and how dataclasses generate their methods",
  intro: "Two tools that you have used since Level 2 are built from the pieces of this module. An abstract base class is a class whose metaclass, ABCMeta, checks for abstract methods and answers isinstance and issubclass questions. A dataclass is a class decorator that reads your annotations and generates methods. Looking inside them shows the data model, descriptors and class creation at work in the standard library.",
  objectives: ["Explain how ABCMeta refuses to instantiate an incomplete class", "Use register and __subclasshook__ to make virtual subclasses", "Describe what the dataclass decorator reads, and what it generates", "Inspect the fields of a dataclass, and build one at run time", "Say why dataclasses create their methods from source text"],
  parts: [
    part("abc", "How an ABC refuses incomplete classes", 3,
      p("An abstract base class has ABCMeta as its metaclass, which deriving from ABC arranges. When the class is created, ABCMeta collects the names of all methods marked with @abstractmethod, in the class and in its parents, whose implementation has not been replaced, and stores them in __abstractmethods__. When you then try to make an instance, the check that object.__new__ makes finds the non-empty set, and raises a TypeError that lists the names."),
      code(`from abc import ABC, abstractmethod

class Shape(ABC):
    @abstractmethod
    def area(self): ...

    @abstractmethod
    def name(self): ...

class Square(Shape):
    def area(self):
        return 4

print(sorted(Shape.__abstractmethods__), sorted(Square.__abstractmethods__))
print(type(Shape).__name__)

try:
    Square()
except TypeError as error:
    print("cannot make Square: name is missing:", "name" in str(error))`, `['area', 'name'] ['name']
ABCMeta
cannot make Square: name is missing: True`, { filename: "abc_internals.py", note: "Square replaced area but not name, so one name is left in its set. The error is raised when an instance is made, and not when the class is defined, which is the behaviour that Module 12 showed." }),
    ),
    part("virtual", "Virtual subclasses and subclass hooks", 4,
      p("ABCMeta also answers isinstance and issubclass, through the methods __instancecheck__ and __subclasscheck__, and that opens two ways to make a class count as a subclass without inheriting. register adds a class to the ABC explicitly. __subclasshook__ lets the ABC decide for itself, by looking at what a class can do. That is how collections.abc.Iterable recognises any class that has __iter__."),
      code(`from abc import ABC

class Walker(ABC):
    @classmethod
    def __subclasshook__(cls, candidate):
        if cls is Walker:
            return hasattr(candidate, "walk") or NotImplemented
        return NotImplemented

class Dog:
    def walk(self):
        pass

print(issubclass(Dog, Walker), isinstance(Dog(), Walker), issubclass(int, Walker))

class Virtual(ABC):
    pass

Virtual.register(list)
print(issubclass(list, Virtual), isinstance([], Virtual))
print(Virtual in list.__mro__)`, `True True False
True True
False`, { filename: "virtual_subclass.py", note: "Dog never mentions Walker, but has walk, so the hook says yes. list was registered as a virtual subclass of Virtual, so the checks succeed, though Virtual is not in its MRO, and none of Virtual’s methods are inherited." }),
    ),
    part("dataclass", "What the dataclass decorator does", 4,
      p("@dataclass is a class decorator. It reads the class’s __annotations__ to find the fields, in order, with their defaults, and collects them in a Field object each, stored in the class attribute __dataclass_fields__. Then it generates methods from those fields, and attaches them to the class: __init__, __repr__, __eq__, and, depending on the options, ordering methods, __hash__ and the rest. It also sets __match_args__ for pattern matching."),
      code(`from dataclasses import dataclass, field, fields

@dataclass
class D:
    a: int
    b: int = 2
    tags: list = field(default_factory=list)

print(list(D.__dataclass_fields__))
f = D.__dataclass_fields__["b"]
print(f.name, f.type.__name__, f.default, f.init, f.repr)
print([x.name for x in fields(D)], D.__match_args__)
print(D.__init__.__code__.co_varnames[:4])
print(D.__eq__.__qualname__, D.__repr__.__qualname__)`, `['a', 'b', 'tags']
b int 2 True True
['a', 'b', 'tags'] ('a', 'b', 'tags')
('self', 'a', 'b', 'tags')
D.__eq__ D.__repr__`, { filename: "dataclass_internals.py", note: "Each Field records the name, the type, the default and the options. The generated __init__ is an ordinary function whose parameters are the fields. Its qualified name shows that it was made for D." }),
      p("The decorator builds each method as a piece of source text, and compiles it with exec. The standard library’s own source shows a class that assembles the functions as strings and executes them, in a wrapper that lets the generated methods use the field defaults and the helper objects as local names. The reason is speed and exactness: a hand-written, flat __init__ with one parameter for each field is as fast as one that you would write yourself, whereas a generic version that loops over a list of fields on every call would be slower."),
      under("Making a dataclass at run time", p("dataclasses.make_dataclass builds a class from a list of names and types, which is the same as writing the class statement, and applies the decorator."), code(`import dataclasses

Point = dataclasses.make_dataclass("Point", [("x", int), ("y", int, dataclasses.field(default=0))])
print(Point(1), Point(1) == Point(1, 0), dataclasses.is_dataclass(Point))`, "Point(x=1, y=0) True True", { filename: "make_dataclass.py" })),
    ),
    part("compare", "Building your own", 3,
      p("Understanding the pieces, you can write a small decorator of your own that does a little of what dataclass does. It reads annotations, and sets an __init__ and a __repr__. This version builds closures instead of source text, which is simpler, though slower than the generated code."),
      code(`def record(cls):
    names = list(cls.__annotations__)

    def __init__(self, *args):
        if len(args) != len(names):
            raise TypeError(f"expected {len(names)} arguments")
        for name, value in zip(names, args):
            setattr(self, name, value)

    def __repr__(self):
        fields = ", ".join(f"{name}={getattr(self, name)!r}" for name in names)
        return f"{cls.__name__}({fields})"

    cls.__init__ = __init__
    cls.__repr__ = __repr__
    return cls

@record
class Pair:
    left: int
    right: int

print(Pair(1, 2))`, "Pair(left=1, right=2)", { filename: "own_record.py", note: "A class decorator can only use what a class statement gives it: the namespace, including __annotations__. A real dataclass adds defaults, options, the other methods, and many checks." }),
    ),
  ],
  mistakes: [
    t("Thinking that an abstract method stops class creation", "The class is created. The error comes when you try to instantiate it."),
    t("Expecting register to add methods", "A virtual subclass is only recognised by isinstance and issubclass. It inherits nothing."),
    t("Relying on __abstractmethods__ for a class with a custom metaclass", "Only ABCMeta, or a subclass of it, sets it."),
    t("Reading dataclass annotations and forgetting ClassVar", "A field annotated as ClassVar is not a field. Use it for class-level constants."),
    t("Copying the generated code by hand", "Let the decorator do it. If you need other behaviour, use __post_init__ or the options."),
  ],
  exercises: [
    ex("predict-abstract", "predict", "What is still abstract?", "What does this print?",
      `from abc import ABC, abstractmethod

class A(ABC):
    @abstractmethod
    def x(self): ...

    @abstractmethod
    def y(self): ...

class B(A):
    def x(self):
        return 1

class C(B):
    def y(self):
        return 2

print(sorted(B.__abstractmethods__), sorted(C.__abstractmethods__))
print(C().x() + C().y())`, "['y'] []\n3", ["Each subclass removes the names that it implements."],
      `from abc import ABC, abstractmethod

class A(ABC):
    @abstractmethod
    def x(self): ...

    @abstractmethod
    def y(self): ...

class B(A):
    def x(self):
        return 1

class C(B):
    def y(self):
        return 2

print(sorted(B.__abstractmethods__), sorted(C.__abstractmethods__))
print(C().x() + C().y())`, "B implements x only, so y is left. C implements y, so nothing is left, and C can be instantiated.", { filename: "e1.py" }),
    ex("predict-register", "predict", "A virtual subclass", "What does this print?",
      `from abc import ABC

class Sized2(ABC):
    pass

Sized2.register(tuple)
print(issubclass(tuple, Sized2), isinstance((), Sized2), issubclass(list, Sized2))
print(hasattr(Sized2, "count"))`, "True True False\nFalse", ["Registering adds the class to the checks only."],
      `from abc import ABC

class Sized2(ABC):
    pass

Sized2.register(tuple)
print(issubclass(tuple, Sized2), isinstance((), Sized2), issubclass(list, Sized2))
print(hasattr(Sized2, "count"))`, "tuple was registered, so it counts as a subclass. list was not. Nothing was inherited, so Sized2 has no count method.", { filename: "e2.py" }),
    ex("fix-abstract", "fix", "An abstract class made a concrete one", "Square can be made, although Shape is supposed to force it to define area. Fix Shape so that the program prints cannot make.",
      `from abc import abstractmethod

class Shape:
    @abstractmethod
    def area(self): ...

class Square(Shape):
    pass

try:
    Square()
    print("made")
except TypeError:
    print("cannot make")`, "cannot make", ["@abstractmethod only works with the right metaclass.", "Derive Shape from ABC."],
      `from abc import ABC, abstractmethod

class Shape(ABC):
    @abstractmethod
    def area(self): ...

class Square(Shape):
    pass

try:
    Square()
    print("made")
except TypeError:
    print("cannot make")`, "Without ABCMeta nothing collects the abstract names, so the decorator is only a label.", { filename: "e3.py", verify: false, reason: "The starting code prints made on purpose." }),
    ex("complete-fields", "complete", "Read the fields", "Replace the underscores with the dataclasses function that returns the fields of a dataclass. It should print ['a', 'b'].",
      `from dataclasses import dataclass, ___

@dataclass
class D:
    a: int
    b: int = 0

print([f.name for f in ___(D)])`, "['a', 'b']", ["It is the plural of the thing that it returns."],
      `from dataclasses import dataclass, fields

@dataclass
class D:
    a: int
    b: int = 0

print([f.name for f in fields(D)])`, "fields returns the Field objects in the order that they were declared.", { filename: "e4.py" }),
    ex("build-record", "build", "Your own record decorator", "Write a decorator record that reads the class’s annotations and gives it an __init__ taking one argument for each, in order, a __repr__ like Pair(left=1, right=2), and an __eq__ that compares the field values. Pair(1, 2) == Pair(1, 2) is True.",
      `def record(cls):
    ...

@record
class Pair:
    left: int
    right: int

print(Pair(1, 2), Pair(1, 2) == Pair(1, 2), Pair(1, 2) == Pair(2, 1))`, "Pair(left=1, right=2) True False", ["names = list(cls.__annotations__) gives the fields.", "Compare tuples of the values in __eq__."],
      `def record(cls):
    """Give a class an __init__, __repr__ and __eq__ from its annotations."""
    names = list(cls.__annotations__)

    def __init__(self, *args):
        if len(args) != len(names):
            raise TypeError(f"expected {len(names)} arguments")
        for name, value in zip(names, args):
            setattr(self, name, value)

    def values(self):
        return tuple(getattr(self, name) for name in names)

    def __repr__(self):
        return f"{cls.__name__}(" + ", ".join(f"{n}={getattr(self, n)!r}" for n in names) + ")"

    def __eq__(self, other):
        if other.__class__ is not self.__class__:
            return NotImplemented
        return values(self) == values(other)

    cls.__init__ = __init__
    cls.__repr__ = __repr__
    cls.__eq__ = __eq__
    return cls

@record
class Pair:
    left: int
    right: int

print(Pair(1, 2), Pair(1, 2) == Pair(1, 2), Pair(1, 2) == Pair(2, 1))`, "The decorator does at a small scale what dataclass does. Setting __eq__ on a class leaves __hash__ as it was inherited, so a real implementation would also handle hashing.", { filename: "e5.py", starter: `def record(cls):\n    """Give a class an __init__, __repr__ and __eq__ from its annotations."""\n    ...`, tests: `def test_repr_and_init(self):\n    @ex.record\n    class Pair:\n        left: int\n        right: int\n\n    self.assertEqual(repr(Pair(1, 2)), "Pair(left=1, right=2)")\n\ndef test_equality(self):\n    @ex.record\n    class Pair:\n        left: int\n        right: int\n\n    self.assertEqual(Pair(1, 2), Pair(1, 2))\n    self.assertNotEqual(Pair(1, 2), Pair(2, 1))\n\ndef test_wrong_argument_count(self):\n    @ex.record\n    class Pair:\n        left: int\n        right: int\n\n    with self.assertRaises(TypeError):\n        Pair(1)` }),
    ex("challenge-hook", "challenge", "An ABC that recognises by behaviour", "Write an abstract class Closeable whose __subclasshook__ says that any class with a callable close attribute is a subclass. issubclass(open_file_like, Closeable) is True for a class with close, and False for int. Then write close_all(items) that calls close on every item that is an instance of Closeable and returns the count.",
      `from abc import ABC

class Closeable(ABC):
    ...

def close_all(items):
    ...

class Door:
    def close(self):
        print("door closed")

print(issubclass(Door, Closeable), issubclass(int, Closeable))
print(close_all([Door(), 5, Door()]))`, "True False\ndoor closed\ndoor closed\n2", ["Return True or NotImplemented from the hook, only when cls is Closeable itself.", "callable(getattr(candidate, \"close\", None)) tests the attribute."],
      `from abc import ABC

class Closeable(ABC):
    """Any class with a close method."""

    @classmethod
    def __subclasshook__(cls, candidate):
        if cls is Closeable:
            return callable(getattr(candidate, "close", None)) or NotImplemented
        return NotImplemented

def close_all(items):
    """Close everything that can be closed, and return how many."""
    closed = 0
    for item in items:
        if isinstance(item, Closeable):
            item.close()
            closed += 1
    return closed

class Door:
    def close(self):
        print("door closed")

print(issubclass(Door, Closeable), issubclass(int, Closeable))
print(close_all([Door(), 5, Door()]))`, "The hook lets the ABC recognise classes by what they can do, which is how the abstract classes in collections.abc work. Returning NotImplemented, and not False, lets the normal checks continue.", { filename: "e6.py", starter: `from abc import ABC\n\n\nclass Closeable(ABC):\n    """Any class with a close method."""\n    ...\n\n\ndef close_all(items):\n    """Close everything that can be closed, and return how many."""\n    ...`, tests: `def test_subclass_checks(self):\n    class Door:\n        def close(self):\n            pass\n\n    self.assertTrue(issubclass(Door, ex.Closeable))\n    self.assertFalse(issubclass(int, ex.Closeable))\n\ndef test_close_all(self):\n    closed = []\n\n    class Box:\n        def close(self):\n            closed.append(1)\n\n    self.assertEqual(ex.close_all([Box(), 5, Box(), "x"]), 2)\n    self.assertEqual(len(closed), 2)\n\ndef test_non_callable_close(self):\n    class Odd:\n        close = 5\n\n    self.assertFalse(issubclass(Odd, ex.Closeable))` }),
  ],
  takeaways: ["ABCMeta collects the abstract method names in __abstractmethods__, and instantiation fails while any is left.", "register adds a virtual subclass, and __subclasshook__ lets the ABC recognise classes by their behaviour. Neither adds inheritance.", "The dataclass decorator reads __annotations__, makes a Field for each, stores them in __dataclass_fields__, and generates methods.", "dataclasses builds its methods from source text with exec, for the speed of flat, hand-written code.", "Writing a small version of a tool shows how class decorators, descriptors and the data model fit together."],
  next: { id: "m24-review", connection: "That completes the lessons. The review checks the whole module, with a mini project, a real-world case and a quiz." },
  references: [{ title: "abc: abstract base classes", author: "Python Software Foundation", url: "https://docs.python.org/3/library/abc.html", note: "ABCMeta, register and __subclasshook__." }, { title: "dataclasses source code", author: "Python Software Foundation", url: "https://github.com/python/cpython/blob/main/Lib/dataclasses.py", note: "The decorator’s implementation, including the code that assembles and executes the generated functions." }],
});
