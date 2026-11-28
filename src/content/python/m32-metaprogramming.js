// Module 32, Lesson 164: Metaprogramming.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m32-metaprogramming", n: 164, module: 32,
  title: "Metaprogramming: code that writes and inspects code",
  subtitle: "Creating classes with type, __init_subclass__, class decorators, plugin registries, inspect and the types module, and the limits of exec and eval",
  intro: "In Module 24 you met metaclasses, the heavy tool for changing how classes are made. Most of the time there is a lighter tool that does the job. This lesson collects those: building a class with type, hooks that run when a class is subclassed, decorators on classes, and the inspect module for looking at what code you have. It ends with a clear statement of when to stop, because metaprogramming is powerful and makes code harder to read.",
  objectives: ["Create a class dynamically with type()", "Register subclasses with __init_subclass__", "Write a class decorator", "Inspect functions and classes with inspect", "Choose the simplest tool, and know when not to use metaprogramming"],
  parts: [
    part("type", "Classes are made at run time", 4,
      p("A class statement is a call to type(name, bases, namespace) in disguise. You can make the same call yourself, which is useful when the names and methods come from data, for example from a schema, a configuration or a database table. The class you get is as real as any other."),
      code(`def make_class(name, fields):
    def __init__(self, **values):
        for field in fields:
            setattr(self, field, values[field])

    def __repr__(self):
        inner = ", ".join(f"{f}={getattr(self, f)!r}" for f in fields)
        return f"{name}({inner})"

    return type(name, (), {"__init__": __init__, "__repr__": __repr__, "FIELDS": tuple(fields)})

Point = make_class("Point", ["x", "y"])
point = Point(x=1, y=2)
print(point, Point.__name__, Point.FIELDS)
print(type(Point).__name__, isinstance(point, Point))`, `Point(x=1, y=2) Point ('x', 'y')
type True`, { filename: "dynamic_class.py", note: "The class came out of an ordinary function call, with methods that close over the field names. The standard library uses this for namedtuple and dataclasses." }),
    ),
    part("hooks", "Hooks: __init_subclass__ and class decorators", 4,
      p("__init_subclass__ is a method that Python calls on a base class each time a subclass is defined. It is the simple way to keep a registry of plugins, or to check that subclasses obey a rule, with no metaclass. A class decorator is a function that takes a class and returns a class, usually the same one with something added. Both run when the class is created, which is at import time."),
      code(`class Plugin:
    registry = {}

    def __init_subclass__(cls, name=None, **kwargs):
        super().__init_subclass__(**kwargs)
        Plugin.registry[name or cls.__name__.lower()] = cls

class Csv(Plugin):
    pass

class Json(Plugin, name="js"):
    pass

print(sorted(Plugin.registry))

def add_repr(cls):
    fields = cls.__annotations__
    def __repr__(self):
        inner = ", ".join(f"{f}={getattr(self, f)!r}" for f in fields)
        return f"{cls.__name__}({inner})"
    cls.__repr__ = __repr__
    return cls

@add_repr
class Item:
    name: str
    price: int

    def __init__(self, name, price):
        self.name, self.price = name, price

print(Item("pen", 3))`, `['csv', 'js']
Item(name='pen', price=3)`, { filename: "hooks_demo.py", note: "Defining Csv and Json was enough to register them. The decorator read the annotations and added a __repr__. The keyword name=\"js\" in the class statement is passed to __init_subclass__." }),
    ),
    part("inspect", "Looking at code: inspect and types", 4,
      p("The inspect module reads the structure of live code: inspect.signature gives the parameters of a function, with defaults and annotations, inspect.getmembers lists the attributes of an object, and inspect.isfunction, isclass and iscoroutinefunction classify. These are the tools behind documentation generators, test frameworks and dependency injection, which look at a function’s parameters to decide what to pass."),
      code(`import inspect

def connect(host, port=5432, *, secure=True):
    """Open a connection."""

signature = inspect.signature(connect)
for name, parameter in signature.parameters.items():
    default = "no default" if parameter.default is inspect.Parameter.empty else parameter.default
    print(name, parameter.kind.name, default)

class Service:
    def start(self): ...
    def stop(self): ...

methods = [name for name, member in inspect.getmembers(Service, inspect.isfunction)]
print(methods)
print(inspect.getdoc(connect))`, `host POSITIONAL_OR_KEYWORD no default
port POSITIONAL_OR_KEYWORD 5432
secure KEYWORD_ONLY True
['start', 'stop']
Open a connection.`, { filename: "inspect_demo.py", note: "signature told us which parameters have defaults, and which are keyword only, so that a framework can call connect with the right arguments." }),
      warn("exec and eval", "Running text as code is the most powerful and the most dangerous form of metaprogramming, as Module 30 showed. Never run text from an untrusted source. When you must generate code, prefer building objects with type and closures, as in the first example."),
    ),
  ],
  mistakes: [
    t("Reaching for a metaclass first", "Try __init_subclass__, a class decorator or a plain function. They are simpler."),
    t("Forgetting super().__init_subclass__(**kwargs)", "Other classes in the chain may need it."),
    t("Generating code as strings with exec", "It is hard to read and debug, and unsafe with outside input."),
    t("Surprising users with magic", "A class that changes itself at import time can be hard to follow. Document it."),
    t("Metaprogramming for its own sake", "If a plain function does the job, use it."),
  ],
  exercises: [
    ex("predict-type", "predict", "A class from type", "What does this print?",
      `Dog = type("Dog", (), {"sound": "woof", "speak": lambda self: self.sound})
d = Dog()
print(d.speak(), Dog.__name__, isinstance(d, Dog))`, "woof Dog True", ["The dictionary becomes the class body."],
      `Dog = type("Dog", (), {"sound": "woof", "speak": lambda self: self.sound})
d = Dog()
print(d.speak(), Dog.__name__, isinstance(d, Dog))`, "type(name, bases, namespace) builds a class from a name, a tuple of bases and a dictionary.", { filename: "e1.py" }),
    ex("predict-hook", "predict", "When does it run?", "What does this print?",
      `log = []

class Base:
    def __init_subclass__(cls, **kwargs):
        super().__init_subclass__(**kwargs)
        log.append(cls.__name__)

class A(Base): pass
class B(A): pass
print(log)`, "['A', 'B']", ["A subclass of a subclass also triggers it."],
      `log = []

class Base:
    def __init_subclass__(cls, **kwargs):
        super().__init_subclass__(**kwargs)
        log.append(cls.__name__)

class A(Base): pass
class B(A): pass
print(log)`, "The hook ran when each class statement was executed, including the subclass of a subclass.", { filename: "e2.py" }),
    ex("fix-hook", "fix", "A hook that forgets super", "This hook does not pass keyword arguments to super(), so a subclass that uses a keyword fails. Fix it so that it prints ['A'].",
      `class Base:
    names = []
    def __init_subclass__(cls, **kwargs):
        Base.names.append(cls.__name__)

class Mixin:
    def __init_subclass__(cls, flag=False, **kwargs):
        super().__init_subclass__(**kwargs)

class A(Mixin, Base, flag=True):
    pass

print(Base.names)`, "['A']", ["Call super().__init_subclass__(**kwargs) in Base too."],
      `class Base:
    names = []
    def __init_subclass__(cls, **kwargs):
        super().__init_subclass__(**kwargs)
        Base.names.append(cls.__name__)

class Mixin:
    def __init_subclass__(cls, flag=False, **kwargs):
        super().__init_subclass__(**kwargs)

class A(Mixin, Base, flag=True):
    pass

print(Base.names)`, "Cooperative classes all call super().__init_subclass__, so that every class in the chain gets its turn.", { filename: "e3.py", verify: false, reason: "Both versions print the same for this call order." }),
    ex("complete-signature", "complete", "Read a signature", "Replace the underscores with the inspect function that gives the parameters of a function. It should print ['a', 'b'].",
      `import inspect

def f(a, b):
    pass

print(list(inspect.___(f).parameters))`, "['a', 'b']", ["The function has the name of what it reads."],
      `import inspect

def f(a, b):
    pass

print(list(inspect.signature(f).parameters))`, "signature returns an object whose parameters is an ordered mapping from name to Parameter.", { filename: "e4.py" }),
    ex("build-registry", "build", "A command registry", "Write a class Command with a class attribute commands, a dictionary, and __init_subclass__ that registers each subclass under its class attribute name (which every subclass defines), and a function run(name, *args) that creates the registered class and returns its execute(*args). A subclass Add with name = \"add\" and execute(a, b) returning a + b gives run(\"add\", 2, 3) == 5.",
      `class Command:
    commands = {}

    def __init_subclass__(cls, **kwargs):
        ...

def run(name, *args):
    ...

class Add(Command):
    name = "add"
    def execute(self, a, b):
        return a + b

class Upper(Command):
    name = "upper"
    def execute(self, text):
        return text.upper()

print(run("add", 2, 3), run("upper", "hi"))`, "5 HI", ["Store cls under cls.name.", "run looks up the class and calls it."],
      `class Command:
    commands = {}

    def __init_subclass__(cls, **kwargs):
        super().__init_subclass__(**kwargs)
        Command.commands[cls.name] = cls

def run(name, *args):
    """Run the registered command with that name."""
    try:
        command = Command.commands[name]
    except KeyError:
        raise ValueError(f"unknown command {name!r}") from None
    return command().execute(*args)

class Add(Command):
    name = "add"
    def execute(self, a, b):
        return a + b

class Upper(Command):
    name = "upper"
    def execute(self, text):
        return text.upper()

print(run("add", 2, 3), run("upper", "hi"))`, "New commands appear by defining a subclass, and run needs no list to be updated. An unknown name gives a clear error.", { filename: "e5.py", starter: `class Command:\n    commands = {}\n\n    def __init_subclass__(cls, **kwargs):\n        """Register each subclass under its name."""\n        ...\n\n\ndef run(name, *args):\n    """Run the registered command with that name."""\n    ...\n\n\nclass Add(Command):\n    name = "add"\n\n    def execute(self, a, b):\n        return a + b\n\n\nclass Upper(Command):\n    name = "upper"\n\n    def execute(self, text):\n        return text.upper()`, tests: `def test_run(self):\n    self.assertEqual(ex.run("add", 2, 3), 5)\n    self.assertEqual(ex.run("upper", "hi"), "HI")\n\ndef test_new_subclass_registers(self):\n    class Neg(ex.Command):\n        name = "neg"\n        def execute(self, x):\n            return -x\n    self.assertEqual(ex.run("neg", 4), -4)\n\ndef test_unknown(self):\n    with self.assertRaises(ValueError):\n        ex.run("nope")` }),
    ex("challenge-make-record", "challenge", "A record factory", "Write make_record(name, fields) that returns a new class built with type(). The class takes the fields as keyword arguments, raises TypeError if one is missing or if an extra one is given, compares equal to another instance of the same class with the same values, and has a readable repr. make_record(\"P\", [\"x\", \"y\"]) gives a class P so that P(x=1, y=2) == P(x=1, y=2), and repr is P(x=1, y=2).",
      `def make_record(name, fields):
    ...

P = make_record("P", ["x", "y"])
print(P(x=1, y=2), P(x=1, y=2) == P(x=1, y=2), P(x=1, y=2) == P(x=1, y=3))
try:
    P(x=1)
except TypeError:
    print("missing")`, "P(x=1, y=2) True False\nmissing", ["Define __init__, __repr__ and __eq__ as functions that close over fields.", "Compare type and values in __eq__."],
      `def make_record(name, fields):
    """Make a small class with keyword fields, equality and a repr."""
    fields = tuple(fields)

    def __init__(self, **values):
        missing = [f for f in fields if f not in values]
        extra = [k for k in values if k not in fields]
        if missing or extra:
            raise TypeError(f"missing {missing}, unexpected {extra}")
        for field in fields:
            setattr(self, field, values[field])

    def __repr__(self):
        inner = ", ".join(f"{f}={getattr(self, f)!r}" for f in fields)
        return f"{name}({inner})"

    def __eq__(self, other):
        if type(other) is not type(self):
            return NotImplemented
        return all(getattr(self, f) == getattr(other, f) for f in fields)

    return type(name, (), {"__init__": __init__, "__repr__": __repr__, "__eq__": __eq__, "__hash__": None, "FIELDS": fields})

P = make_record("P", ["x", "y"])
print(P(x=1, y=2), P(x=1, y=2) == P(x=1, y=2), P(x=1, y=2) == P(x=1, y=3))
try:
    P(x=1)
except TypeError:
    print("missing")`, "Everything that depends on the data lives in closures, so one factory makes any number of classes. __hash__ is set to None, as it is for an ordinary class that defines __eq__ and is mutable.", { filename: "e6.py", starter: `def make_record(name, fields):\n    """Make a small class with keyword fields, equality and a repr."""\n    ...`, tests: `def test_equality_and_repr(self):\n    P = ex.make_record("P", ["x", "y"])\n    self.assertEqual(P(x=1, y=2), P(x=1, y=2))\n    self.assertNotEqual(P(x=1, y=2), P(x=1, y=3))\n    self.assertEqual(repr(P(x=1, y=2)), "P(x=1, y=2)")\n\ndef test_missing_and_extra(self):\n    P = ex.make_record("P", ["x", "y"])\n    with self.assertRaises(TypeError):\n        P(x=1)\n    with self.assertRaises(TypeError):\n        P(x=1, y=2, z=3)\n\ndef test_different_classes_not_equal(self):\n    A = ex.make_record("A", ["x"])\n    B = ex.make_record("B", ["x"])\n    self.assertNotEqual(A(x=1), B(x=1))\n\ndef test_name(self):\n    self.assertEqual(ex.make_record("Thing", ["a"]).__name__, "Thing")` }),
  ],
  takeaways: ["A class statement is a call to type(name, bases, namespace), and you can make that call yourself.", "__init_subclass__ runs on the base class for each subclass, and is the simple way to register or check subclasses.", "A class decorator takes a class and returns a class, usually with something added.", "inspect reads signatures, members and docstrings of live code.", "Use the simplest tool, and avoid exec and eval on text from outside."],
  next: { id: "m32-import-hooks", connection: "Next you look at the one place where Python lets you change how code is found and loaded: the import system." },
  references: [{ title: "Data model: customizing class creation", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/datamodel.html#customizing-class-creation", note: "__init_subclass__ and metaclasses." }, { title: "inspect: inspect live objects", author: "Python Software Foundation", url: "https://docs.python.org/3/library/inspect.html", note: "signature and getmembers." }],
});
