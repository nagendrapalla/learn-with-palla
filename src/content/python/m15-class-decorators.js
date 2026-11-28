// Module 15, Lesson 85: Class decorators, practical decorators and best practices.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m15-class-decorators", n: 85, module: 15,
  title: "Decorating classes, useful decorators and good habits",
  subtitle: "Class decorators, practical decorator examples and decorator best practices",
  intro: "Decorators are not only for functions. The same idea works on a class: a function takes a class, and returns it, changed or not. This lesson shows that, and then collects the decorators that turn up most often in real programs, with the habits that keep them easy to live with. By the end you can read most decorators you meet, and write the common ones with confidence.",
  objectives: ["Write a decorator that takes and returns a class", "Use a class decorator to register or extend classes", "Recognise the decorators in the standard library", "Write a timing decorator and a deprecation decorator", "Apply a short list of best practices to decorators"],
  parts: [
    part("class", "A decorator for a class", 3,
      p("@something above a class statement means ClassName = something(ClassName). The decorator receives the class itself, and returns a class, which is most often the same class with a change made to it."),
      code(`registry = {}

def register(cls):
    registry[cls.__name__] = cls
    return cls

@register
class Dog:
    pass

@register
class Cat:
    pass

print(sorted(registry))`, "['Cat', 'Dog']", { filename: "register.py", note: "This is a plug-in pattern: each class lists itself in one place, and the rest of the program looks it up by name." }),
      p("A class decorator can add a method or change an attribute. This one gives a class a readable __repr__ built from its instance attributes, so you do not have to write one by hand."),
      code(`def add_repr(cls):
    def __repr__(self):
        fields = ", ".join(f"{k}={v!r}" for k, v in vars(self).items())
        return f"{cls.__name__}({fields})"

    cls.__repr__ = __repr__
    return cls

@add_repr
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

print(Point(1, 2))`, "Point(x=1, y=2)", { filename: "add_repr.py", note: "The standard library’s dataclass, which you will meet in Module 19, is a class decorator that does a good deal more of this." }),
    ),
    part("builtin", "Decorators you already have", 3,
      table(["What it does"], ["@property", "Makes a method read like an attribute"], ["@classmethod and @staticmethod", "Change what the first parameter is"], ["@abstractmethod", "Marks a method that subclasses must provide"], ["@functools.wraps", "Copies a function’s identity onto a wrapper"], ["@functools.lru_cache and @functools.cache", "Remember the results of calls (Module 16)"], ["@dataclass", "Writes the boilerplate of a class (Module 19)"], ["@contextlib.contextmanager", "Turns a generator into a context manager (this module)"]),
      p("Knowing these makes a lot of real code readable. A line starting with @ is always a function that was applied to what comes next."),
    ),
    part("timing", "Practical: timing and deprecation", 4,
      p("Two decorators come up in nearly every large project. The first measures how long a call takes. It uses time.perf_counter, a clock made for measuring short spans, and keeps the last duration on the wrapper so that other code can read it."),
      code(`import time
from functools import wraps

def timed(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        try:
            return func(*args, **kwargs)
        finally:
            wrapper.last_duration = time.perf_counter() - start

    wrapper.last_duration = None
    return wrapper

@timed
def total(n):
    return sum(range(n))

print(total(1000))
print(total.last_duration >= 0)`, `499500
True`, { filename: "timed.py", note: "The finally block records the time even if the function raises an error. The actual number differs on every run, so the example prints only that it is not negative." }),
      p("The second warns that a function is going away. The warnings module is the standard way to do this, and it prints to standard error rather than to the normal output."),
      code(`import warnings
from functools import wraps

def deprecated(message):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            warnings.warn(f"{func.__name__} is deprecated: {message}", DeprecationWarning, stacklevel=2)
            return func(*args, **kwargs)

        return wrapper

    return decorator

@deprecated("use new_total instead")
def old_total(items):
    return sum(items)

with warnings.catch_warnings(record=True) as caught:
    warnings.simplefilter("always")
    print(old_total([1, 2, 3]))
print(caught[0].message)`, `6
old_total is deprecated: use new_total instead`, { filename: "deprecated.py", note: "catch_warnings(record=True) collects the warning in a list so that the example can show it. By default Python would print it, or hide it, depending on where it came from." }),
    ),
    part("habits", "Good habits", 3,
      ul(
        t("Use functools.wraps", "Every wrapper should preserve the name and docstring."),
        t("Accept *args and **kwargs, and return the result", "A decorator should work for any signature, and should never swallow a return value."),
        t("Do one job", "A decorator that times, logs and retries is hard to reuse. Write three and stack them."),
        t("Keep the decorator body light", "It runs at import time, so slow work there slows every start-up."),
        t("Document the order", "If order matters, say so in the docstring. The bottom decorator is applied first."),
        t("Test the original", "Use func.__wrapped__ to call the undecorated function in a test."),
        t("Do not hide surprises", "A decorator that changes the arguments or the result should be named for it, so that a reader is not misled."),
      ),
    ),
  ],
  mistakes: [
    t("Returning nothing from a class decorator", "If the decorator forgets return cls, the class name becomes None."),
    t("Doing slow work when the decorator is applied", "It runs when the module is imported. Put expensive work in the wrapper, or run it lazily."),
    t("Changing a function’s signature silently", "A wrapper that adds or removes arguments confuses readers and tools. Document it, or avoid it."),
    t("Stacking too many decorators", "Four deep makes it hard to say what runs when. Combine or simplify."),
    t("Measuring time with time.time", "Use time.perf_counter for measuring short spans, because it is made for it."),
  ],
  exercises: [
    ex("predict-register", "predict", "What did the decorator keep?", "What does this print?",
      `names = []

def track(cls):
    names.append(cls.__name__)
    return cls

@track
class A:
    pass

@track
class B:
    pass

print(names, A.__name__)`, "['A', 'B'] A", ["The decorator returns the class unchanged."],
      `names = []

def track(cls):
    names.append(cls.__name__)
    return cls

@track
class A:
    pass

@track
class B:
    pass

print(names, A.__name__)`, "Each class statement runs track, which records the name and hands back the same class.", { filename: "e1.py" }),
    ex("predict-attr", "predict", "A class that gains a method", "What does this print?",
      `def add_hello(cls):
    cls.hello = lambda self: "hello from " + type(self).__name__
    return cls

@add_hello
class Robot:
    pass

print(Robot().hello())`, "hello from Robot", ["A function stored on a class becomes a method."],
      `def add_hello(cls):
    cls.hello = lambda self: "hello from " + type(self).__name__
    return cls

@add_hello
class Robot:
    pass

print(Robot().hello())`, "The decorator adds a function as an attribute of the class, and instances can call it as a method.", { filename: "e2.py" }),
    ex("fix-class-decorator", "fix", "The class that became None", "Using the decorator makes the class disappear, and Dog() fails. Fix the decorator so that it prints Dog.",
      `def label(cls):
    cls.label = "animal"

@label
class Dog:
    pass

print(Dog().__class__.__name__)`, "Dog", ["A decorator replaces the name with whatever it returns.", "It returns None here."],
      `def label(cls):
    cls.label = "animal"
    return cls

@label
class Dog:
    pass

print(Dog().__class__.__name__)`, "Without return cls the decorator hands back None, and the name Dog is replaced by it.", { filename: "e3.py", verify: false, reason: "The starting code fails on purpose." }),
    ex("complete-timed", "complete", "Measure with the right clock", "Replace the underscores with the function of the time module that is designed for measuring short intervals. It should print True.",
      `import time

start = time.___()
total = sum(range(1000))
print(time.___() - start >= 0)`, "True", ["Its name has a word for performance and a word for a counter."],
      `import time

start = time.perf_counter()
total = sum(range(1000))
print(time.perf_counter() - start >= 0)`, "perf_counter is a clock that only goes forwards and has high resolution, which suits measuring.", { filename: "e4.py" }),
    ex("build-register", "build", "A registry of handlers", "Write a decorator handler(name) that registers the decorated function in a dictionary HANDLERS under that name, and returns the function unchanged. After registering two, HANDLERS[\"add\"](2, 3) is 5.",
      `HANDLERS = {}

def handler(name):
    ...

@handler("add")
def add(a, b):
    return a + b

@handler("mul")
def mul(a, b):
    return a * b

print(HANDLERS["add"](2, 3), HANDLERS["mul"](2, 3))`, "5 6", ["This is a decorator with an option, so it needs three layers.", "The inner decorator stores the function and returns it."],
      `HANDLERS = {}

def handler(name):
    """Register the decorated function under name."""
    def decorator(func):
        HANDLERS[name] = func
        return func

    return decorator

@handler("add")
def add(a, b):
    return a + b

@handler("mul")
def mul(a, b):
    return a * b

print(HANDLERS["add"](2, 3), HANDLERS["mul"](2, 3))`, "The decorator does not wrap anything. It only files the function, which is how many frameworks let you register a function for a command or a route.", { filename: "e5.py", starter: `HANDLERS = {}\n\n\ndef handler(name):\n    """Register the decorated function under name."""\n    ...`, tests: `def test_registers_by_name(self):\n    @ex.handler("double")\n    def double(n):\n        return n * 2\n\n    self.assertEqual(ex.HANDLERS["double"](4), 8)\n\ndef test_function_unchanged(self):\n    @ex.handler("same")\n    def same(n):\n        return n\n\n    self.assertEqual(same.__name__, "same")\n    self.assertIs(ex.HANDLERS["same"], same)` }),
    ex("challenge-add-fields", "challenge", "A class decorator with an option", "Write a class decorator with_defaults(**defaults) that sets each keyword as a class attribute, but only if the class does not already have an attribute of that name. For @with_defaults(colour=\"red\", size=1) on a class that already sets size = 5, the class ends with colour red and size 5.",
      `def with_defaults(**defaults):
    ...

@with_defaults(colour="red", size=1)
class Widget:
    size = 5

print(Widget.colour, Widget.size)`, "red 5", ["Three layers again: options, decorator, then the class itself is returned.", "hasattr tells whether the class already has the name."],
      `def with_defaults(**defaults):
    """Give a class default attributes it does not already have."""
    def decorator(cls):
        for name, value in defaults.items():
            if not hasattr(cls, name):
                setattr(cls, name, value)
        return cls

    return decorator

@with_defaults(colour="red", size=1)
class Widget:
    size = 5

print(Widget.colour, Widget.size)`, "setattr adds an attribute by name, and hasattr stops it overwriting what the class already defines.", { filename: "e6.py", starter: `def with_defaults(**defaults):\n    """Give a class default attributes it does not already have."""\n    ...`, tests: `def test_adds_missing_and_keeps_existing(self):\n    @ex.with_defaults(colour="red", size=1)\n    class Widget:\n        size = 5\n\n    self.assertEqual((Widget.colour, Widget.size), ("red", 5))\n\ndef test_instances_see_defaults(self):\n    @ex.with_defaults(level=3)\n    class Thing:\n        pass\n\n    self.assertEqual(Thing().level, 3)\n\ndef test_returns_the_class(self):\n    @ex.with_defaults(x=1)\n    class Thing:\n        pass\n\n    self.assertEqual(Thing.__name__, "Thing")` }),
  ],
  takeaways: ["A class decorator takes a class and returns a class, so it can register it or add to it.", "A line starting with @ is a function applied to what follows, and many standard tools are decorators.", "A timing decorator uses time.perf_counter, and a deprecation decorator uses warnings.warn.", "Use wraps, forward *args and **kwargs, return the result, and do one job.", "A decorator runs at definition time, so keep its body light and put the work in the wrapper."],
  next: { id: "m15-context-managers", connection: "That completes decorators. Next is the other half of the module: the with statement, and how to write objects that work with it." },
  references: [{ title: "Compound statements: class definitions", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/compound_stmts.html#class-definitions", note: "Decorators on classes." }, { title: "time.perf_counter", author: "Python Software Foundation", url: "https://docs.python.org/3/library/time.html#time.perf_counter", note: "A clock for measuring short durations." }, { title: "warnings.warn", author: "Python Software Foundation", url: "https://docs.python.org/3/library/warnings.html#warnings.warn", note: "Issuing warnings, and the stacklevel argument." }],
});
