// Module 24, Lesson 126: __new__ and __init__, __slots__ and the MRO.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m24-new-init-slots", n: 126, module: 24,
  title: "Making objects: __new__ and __init__, __slots__ and the MRO",
  subtitle: "__new__ compared with __init__, immutable subclasses, singletons, slots in detail and how super() follows the MRO",
  intro: "Calling a class does two things. __new__ makes the object, and __init__ sets it up. You have written __init__ since Module 12, and almost never needed __new__, but there are jobs that only __new__ can do: making an immutable object that depends on its arguments, returning an object that already exists, and customising how a subclass of a built-in type is made. This lesson shows those jobs, then returns to __slots__ and to the method resolution order, now that you know enough to see how they work.",
  objectives: ["Describe the order in which __new__ and __init__ are called, and what each receives", "Subclass an immutable type, such as int or tuple, with __new__", "Write a singleton and a cache of instances with __new__", "Explain the rules of __slots__ in inheritance", "Describe how C3 linearization builds the MRO, and how super() uses it"],
  parts: [
    part("new", "__new__ makes, __init__ sets up", 4,
      p("Calling Cls(args) runs type.__call__, which calls Cls.__new__(Cls, args), a static method that returns the new object, and then, if the result is an instance of Cls, calls its __init__ with the same arguments. __new__ receives the class and decides what to return. __init__ receives the finished object and fills it in. If __new__ returns an object that is not an instance of the class, __init__ is skipped."),
      code(`class Trace:
    def __new__(cls, *args):
        print("new", args)
        return super().__new__(cls)

    def __init__(self, *args):
        print("init", args)

Trace(1, 2)

class Other:
    pass

class Weird:
    def __new__(cls):
        return Other()

    def __init__(self):
        print("never printed")

print(type(Weird()).__name__)`, `new (1, 2)
init (1, 2)
Other`, { filename: "new_init_demo.py", note: "Both methods got the same arguments, in that order. Weird() returned an Other, which is not a Weird, so __init__ was never called." }),
    ),
    part("immutable", "Subclassing an immutable type", 4,
      p("An int, a str or a tuple cannot be changed after it is made, so its value has to be decided in __new__, and __init__ comes too late. If you want an integer subclass that checks its value, or a tuple that does some work on its arguments, you override __new__ and call the parent’s."),
      code(`class Meters(int):
    def __new__(cls, value):
        if value < 0:
            raise ValueError("negative length")
        return super().__new__(cls, value)

    def __repr__(self):
        return f"Meters({int(self)})"

m = Meters(5)
print(m, m + 1, isinstance(m, int))

try:
    Meters(-1)
except ValueError as error:
    print(error)

class Pair(tuple):
    def __new__(cls, a, b):
        return super().__new__(cls, (a, b))

    @property
    def total(self):
        return self[0] + self[1]

p = Pair(3, 4)
print(p, p.total)`, `Meters(5) 6 True
negative length
(3, 4) 7`, { filename: "immutable_demo.py", note: "Meters is a real int, with a check in front of it, and adding to it gives an ordinary int. Pair is a tuple whose constructor takes two arguments, where tuple itself takes one iterable." }),
    ),
    part("instances", "Controlling which instances exist", 3,
      p("Because __new__ returns the object, it can return one that already exists. A singleton always returns the same one, and a cache of instances, sometimes called the flyweight pattern, returns the existing instance for equal arguments. Be careful: __init__ still runs each time that you call the class, even when __new__ returns an existing object."),
      code(`class Single:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

print(Single() is Single())

class Colour:
    _cache = {}

    def __new__(cls, name):
        if name not in cls._cache:
            obj = super().__new__(cls)
            obj.name = name
            cls._cache[name] = obj
        return cls._cache[name]

print(Colour("red") is Colour("red"), Colour("red") is Colour("blue"))`, `True
True False`, { filename: "instances_demo.py", note: "Here __init__ is not defined, so there is nothing to run again. A module is often a simpler singleton than a class, since a module is imported once." }),
    ),
    part("slots", "__slots__ in detail", 3,
      ul(
        t("What it does", "The class gets a fixed place for each named attribute, and instances have no __dict__ unless you list __dict__ in the slots."),
        t("A parent without slots", "If a parent class has no __slots__, its instances have a __dict__, and the subclass’s slots save nothing."),
        t("A name that is also a class attribute", "A slot name cannot also be a class attribute with a default. Set defaults in __init__."),
        t("Weak references", "Add __weakref__ to the slots if instances need them, as Module 23 showed."),
        t("Multiple inheritance", "At most one parent class may have non-empty slots."),
      ),
      code(`class Base:
    __slots__ = ("a",)

class Child(Base):
    __slots__ = ("b",)

c = Child()
c.a = 1
c.b = 2
print(hasattr(c, "__dict__"), Child.__slots__, Base.__slots__)

class Loose(Base):
    pass

print(hasattr(Loose(), "__dict__"))

try:
    class Bad:
        __slots__ = ("x",)
        x = 1
except ValueError as error:
    print("ValueError")`, `False ('b',) ('a',)
True
ValueError`, { filename: "slots_rules.py", note: "Child adds only its own slot, b, and inherits a from Base. Loose does not define __slots__, so it gains a __dict__ again. A class attribute with the name of a slot conflicts with it." }),
    ),
    part("mro", "The MRO and super()", 4,
      p("Module 12 gave you the MRO as a list, and the rule that it keeps each class before its parents and keeps the order of the parent list. The algorithm is C3 linearization: the MRO of a class is the class itself, followed by a merge of the MROs of its parents and the list of the parents. The merge repeatedly takes the first class that does not appear in the tail of any of the lists, and removes it from them. If no class can be taken, the hierarchy is inconsistent, and Python raises a TypeError."),
      code(`class A: pass
class B(A): pass
class C(A): pass
class D(B, C): pass

print([cls.__name__ for cls in D.__mro__])

class E(B, C):
    def hello(self):
        return "E"

class F(E):
    def hello(self):
        return super().hello() + "F"

print(F().hello())
print(super(E, E()).__thisclass__.__name__)`, `['D', 'B', 'C', 'A', 'object']
EF
E`, { filename: "mro_demo.py", note: "super() with no arguments, inside a method, means super(__class__, self): the next class after the current one in the MRO of type(self). The explicit form super(E, e) shows the pieces. __thisclass__ is the class that the search starts after." }),
    ),
  ],
  mistakes: [
    t("Doing the work of an immutable object in __init__", "By then the object exists, and cannot change. Use __new__."),
    t("A singleton with __init__ that resets it", "__init__ runs every time that the class is called. Guard it, or leave it out."),
    t("Forgetting to call super().__new__", "Without it, no object is made, and __new__ returns None."),
    t("Slots in a subclass of a class without slots", "The parent’s __dict__ is inherited, so there is no saving."),
    t("Believing that super() means the parent class", "It means the next class in the MRO, which may be a sibling."),
  ],
  exercises: [
    ex("predict-order", "predict", "Order of the two methods", "What does this print?",
      `class A:
    def __new__(cls, x):
        print("new", x)
        return super().__new__(cls)

    def __init__(self, x):
        print("init", x)
        self.x = x

a = A(5)
print(a.x)`, "new 5\ninit 5\n5", ["__new__ comes first."],
      `class A:
    def __new__(cls, x):
        print("new", x)
        return super().__new__(cls)

    def __init__(self, x):
        print("init", x)
        self.x = x

a = A(5)
print(a.x)`, "__new__ made the object, then __init__ set x on it.", { filename: "e1.py" }),
    ex("predict-skip", "predict", "When is __init__ skipped?", "What does this print?",
      `class A:
    def __new__(cls):
        return 42

    def __init__(self):
        print("init")

print(A())`, "42", ["__init__ only runs if __new__ returned an instance of the class."],
      `class A:
    def __new__(cls):
        return 42

    def __init__(self):
        print("init")

print(A())`, "__new__ returned an int, which is not an A, so __init__ was never called, and A() is 42.", { filename: "e2.py" }),
    ex("fix-immutable", "fix", "An integer that decides too late", "This class is meant to hold the absolute value of what it is given, but __init__ runs after the integer has been made, so Absolute(-3) is still -3. Move the work into __new__, so that the program prints 3.",
      `class Absolute(int):
    def __init__(self, value):
        value = abs(value)

print(Absolute(-3))`, "3", ["An int gets its value from int.__new__.", "Return super().__new__(cls, abs(value))."],
      `class Absolute(int):
    def __new__(cls, value):
        return super().__new__(cls, abs(value))

print(Absolute(-3))`, "The value of an immutable object is fixed when it is made, so only __new__ can change it. In __init__, the object already exists, and assigning to a local name changes nothing.", { filename: "e3.py", verify: false, reason: "The starting code prints -3 on purpose." }),
    ex("complete-super", "complete", "The next class in line", "Replace the underscores with the built-in that gives access to the next class in the MRO. It should print AB.",
      `class A:
    def name(self):
        return "A"

class B(A):
    def name(self):
        return ___().name() + "B"

print(B().name()[0] + "B")`, "AB", ["It has the same name as a Module 12 lesson topic."],
      `class A:
    def name(self):
        return "A"

class B(A):
    def name(self):
        return super().name() + "B"

print(B().name()[0] + "B")`, "super().name() runs A.name, and B adds its own letter after it.", { filename: "e4.py" }),
    ex("build-flyweight", "build", "One object for each name", "Write a class Symbol where Symbol(\"x\") always gives the same object for the same name, using __new__ and a dictionary on the class. Symbol(\"a\") is Symbol(\"a\"), and Symbol(\"a\") is not Symbol(\"b\"). The name is available as .name.",
      `class Symbol:
    ...

print(Symbol("a") is Symbol("a"), Symbol("a") is Symbol("b"), Symbol("a").name)`, "True False a", ["Keep the existing instances in a class attribute.", "Create the instance with super().__new__(cls), and set the name once."],
      `class Symbol:
    """A named symbol, of which there is one object for each name."""

    _table = {}

    def __new__(cls, name):
        if name not in cls._table:
            obj = super().__new__(cls)
            obj.name = name
            cls._table[name] = obj
        return cls._table[name]

    def __repr__(self):
        return f"Symbol({self.name!r})"

print(Symbol("a") is Symbol("a"), Symbol("a") is Symbol("b"), Symbol("a").name)`, "This is how interning works for your own types. It allows comparison with is, and saves memory when many equal objects would otherwise exist.", { filename: "e5.py", starter: `class Symbol:\n    """A named symbol, of which there is one object for each name."""\n    ...`, tests: `def test_same_name_same_object(self):\n    self.assertIs(ex.Symbol("tx"), ex.Symbol("tx"))\n\ndef test_different_names(self):\n    self.assertIsNot(ex.Symbol("ta"), ex.Symbol("tb"))\n\ndef test_name_attribute(self):\n    self.assertEqual(ex.Symbol("tz").name, "tz")` }),
    ex("challenge-c3", "challenge", "Compute the MRO yourself", "Write linearize(cls) that returns the MRO of a class as a list of classes, using the C3 algorithm on cls.__bases__, without using cls.__mro__ or mro() for cls itself (you may use the __bases__ of other classes). The demonstration compares your answer with the real one for a diamond.",
      `def linearize(cls):
    ...

class A: pass
class B(A): pass
class C(A): pass
class D(B, C): pass

print(linearize(D) == list(D.__mro__), [c.__name__ for c in linearize(D)])`, "True ['D', 'B', 'C', 'A', 'object']", ["The MRO of cls is cls plus the merge of the MROs of its bases and the list of its bases.", "To merge, repeatedly take the first head that is not in the tail of any list."],
      `def linearize(cls):
    """Return the MRO of cls, computed with the C3 algorithm."""
    if cls is object:
        return [object]
    sequences = [linearize(base) for base in cls.__bases__] + [list(cls.__bases__)]
    result = [cls]
    while True:
        sequences = [s for s in sequences if s]
        if not sequences:
            return result
        for sequence in sequences:
            head = sequence[0]
            if not any(head in other[1:] for other in sequences):
                break
        else:
            raise TypeError("inconsistent hierarchy")
        result.append(head)
        for sequence in sequences:
            if sequence[0] is head:
                del sequence[0]

class A: pass
class B(A): pass
class C(A): pass
class D(B, C): pass

print(linearize(D) == list(D.__mro__), [c.__name__ for c in linearize(D)])`, "A candidate may be taken only if it does not appear in the tail of any list, which is what keeps every class before its parents. If no candidate qualifies, the order cannot be satisfied, which is the TypeError of Module 12.", { filename: "e6.py", starter: `def linearize(cls):\n    """Return the MRO of cls, computed with the C3 algorithm."""\n    ...`, tests: `def test_diamond(self):\n    class A: pass\n    class B(A): pass\n    class C(A): pass\n    class D(B, C): pass\n    self.assertEqual(ex.linearize(D), list(D.__mro__))\n\ndef test_single_chain(self):\n    class A: pass\n    class B(A): pass\n    self.assertEqual(ex.linearize(B), [B, A, object])\n\ndef test_built_in_types(self):\n    self.assertEqual(ex.linearize(bool), list(bool.__mro__))\n\ndef test_deeper(self):\n    class O: pass\n    class A(O): pass\n    class B(O): pass\n    class C(O): pass\n    class D(A, B): pass\n    class E(B, C): pass\n    class F(D, E): pass\n    self.assertEqual(ex.linearize(F), list(F.__mro__))` }),
  ],
  takeaways: ["Calling a class runs __new__, which returns the object, and then __init__, which sets it up, unless __new__ returned something that is not an instance.", "Immutable types, such as int, str and tuple, are given their value in __new__.", "__new__ can return an existing object, which makes singletons and instance caches possible.", "__slots__ gives fixed places for attributes, but a parent without slots brings back a __dict__, and a slot name cannot be a class attribute.", "The MRO is built by merging the parents’ MROs with the C3 rule, and super() means the next class in the MRO of the object’s class."],
  next: { id: "m24-dynamic-attributes", connection: "You know how objects are made and found. Next you control what happens when an attribute is not found, or is found at all." },
  references: [{ title: "Data model: basic customization (__new__)", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/datamodel.html#object.__new__", note: "What __new__ receives and returns, and when __init__ is called." }, { title: "The Python 2.3 Method Resolution Order", author: "Python Software Foundation", url: "https://docs.python.org/3/howto/mro.html", note: "The C3 algorithm." }],
});
