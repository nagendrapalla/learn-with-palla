// Module 15, Lesson 83: Function decorators.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m15-decorator-basics", n: 83, module: 15,
  title: "Function decorators: wrapping a function to add behaviour",
  subtitle: "Introduction to decorators, functions as objects, wrappers, the @ syntax and functools.wraps",
  intro: "You have seen lines such as @property and @classmethod above a def. They are decorators, and now you know enough to understand exactly what they are: functions that take a function and return a function. A decorator lets you add behaviour, such as logging, timing or checking, to a function without changing its code, and without repeating the extra code in every function that needs it.",
  objectives: ["Explain a decorator as a function that takes and returns a function", "Write a decorator with a wrapper that forwards *args and **kwargs", "Use the @ syntax, and say what it stands for", "Keep a function’s name and docstring with functools.wraps", "Say when a decorator runs, and when its wrapper runs"],
  parts: [
    part("by-hand", "A decorator by hand", 3,
      p("Module 11 showed that a function can take a function, and return a new one that remembers it. A decorator is exactly that. The new function, the wrapper, usually calls the original, and adds something before or after."),
      code(`def shout(func):
    def wrapper(*args, **kwargs):
        result = func(*args, **kwargs)
        return result.upper()

    return wrapper

def greet(name):
    return f"hello, {name}"

greet = shout(greet)
print(greet("asha"))`, "HELLO, ASHA", { filename: "by_hand.py", note: "greet = shout(greet) replaces the name greet with the wrapper. Calls to greet now go through it." }),
      p("The wrapper takes *args and **kwargs so that it can pass on whatever arguments the original needs. It also returns the original’s result, which is easy to forget."),
    ),
    part("at", "The @ syntax", 3,
      p("Writing @shout on the line above a def is a short way of writing greet = shout(greet) just after it. The two forms mean exactly the same."),
      code(`def logged(func):
    def wrapper(*args, **kwargs):
        print(f"calling {func.__name__}")
        result = func(*args, **kwargs)
        print(f"{func.__name__} returned {result!r}")
        return result

    return wrapper

@logged
def add(a, b):
    return a + b

add(2, 3)`, `calling add
add returned 5`, { filename: "at_syntax.py", note: "add was never changed. The logging came from the decorator, and every other function can have it too with one more line." }),
      p("A decorator runs once, when the def statement is executed, and not when the function is called. The wrapper is what runs on each call. This is easy to see with a decorator that prints."),
      code(`def register(func):
    print("decorating", func.__name__)
    return func

@register
def one():
    pass

print("defined")
one()
print("called")`, `decorating one
defined
called`, { filename: "when.py", note: "This decorator returns the function itself, and so does no wrapping. That is allowed, and it is how decorators that only register or label a function work." }),
    ),
    part("wraps", "The problem of the lost name", 3,
      p("A wrapper is a different function from the one it wraps, so the decorated function reports the wrapper’s name and has the wrapper’s docstring. That breaks help(), logging, and any tool that reads names."),
      code(`def logged(func):
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs)

    return wrapper

@logged
def add(a, b):
    """Add two numbers."""
    return a + b

print(add.__name__, add.__doc__)`, "wrapper None", { filename: "lost_name.py" }),
      p("The fix is a decorator from the functools module, called wraps. Put @wraps(func) on the wrapper, and it copies the name, the docstring and other details across, and adds a __wrapped__ attribute that points to the original."),
      code(`from functools import wraps

def logged(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs)

    return wrapper

@logged
def add(a, b):
    """Add two numbers."""
    return a + b

print(add.__name__, add.__doc__)
print(add.__wrapped__(1, 2))`, `add Add two numbers.
3`, { filename: "wraps.py", note: "__wrapped__ is a way to call the original function directly, without the extra behaviour, which is handy in tests." }),
      note("Always use wraps", "It costs one line, and avoids confusing tracebacks and help output. Make it the first line of every wrapper you write."),
    ),
    part("template", "A template to copy", 2,
      code(`from functools import wraps

def my_decorator(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        # do something before
        result = func(*args, **kwargs)
        # do something after
        return result

    return wrapper

@my_decorator
def hello():
    return "hi"

print(hello())`, "hi", { filename: "template.py", note: "Nearly every function decorator has this shape." }),
    ),
  ],
  mistakes: [
    t("Forgetting to return the result", "A wrapper that calls func(...) but does not return it makes every decorated function give None."),
    t("Forgetting to return the wrapper", "If the decorator ends without return wrapper, the decorated name becomes None."),
    t("Leaving out wraps", "The function’s name and docstring are replaced by the wrapper’s."),
    t("Calling the function in the decorator body", "return wrapper() runs it too early. Return the function without brackets."),
    t("Expecting the decorator to run on every call", "The decorator runs once, at definition. Only the wrapper runs on each call."),
  ],
  exercises: [
    ex("predict-order", "predict", "Decorate, then call", "What does this print?",
      `def tag(func):
    print("decorating")

    def wrapper():
        print("before")
        func()
        print("after")

    return wrapper

@tag
def hello():
    print("hello")

print("defined")
hello()`, "decorating\ndefined\nbefore\nhello\nafter", ["The decorator runs when the def is executed.", "The wrapper runs when hello() is called."],
      `def tag(func):
    print("decorating")

    def wrapper():
        print("before")
        func()
        print("after")

    return wrapper

@tag
def hello():
    print("hello")

print("defined")
hello()`, "decorating is printed at once, as the def runs. Calling hello() runs the wrapper, which runs the original between its two prints.", { filename: "e1.py" }),
    ex("predict-name", "predict", "Name and docstring", "What does this print?",
      `from functools import wraps

def deco(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs)
    return wrapper

@deco
def double(n):
    """Double n."""
    return n * 2

print(double.__name__, double.__doc__, double(4))`, "double Double n. 8", ["wraps copies the name and docstring."],
      `from functools import wraps

def deco(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs)
    return wrapper

@deco
def double(n):
    """Double n."""
    return n * 2

print(double.__name__, double.__doc__, double(4))`, "Thanks to wraps, the decorated function still reports its own name and docstring.", { filename: "e2.py" }),
    ex("fix-return", "fix", "The decorator that eats the result", "Adding the decorator makes add(2, 3) print None. Fix the wrapper so that it prints 5.",
      `def logged(func):
    def wrapper(*args, **kwargs):
        func(*args, **kwargs)

    return wrapper

@logged
def add(a, b):
    return a + b

print(add(2, 3))`, "5", ["The wrapper calls the function but throws its answer away.", "Return it."],
      `def logged(func):
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs)

    return wrapper

@logged
def add(a, b):
    return a + b

print(add(2, 3))`, "A wrapper stands in for the function, so it must pass its result on.", { filename: "e3.py", verify: false, reason: "The starting code prints the wrong thing on purpose." }),
    ex("complete-wraps", "complete", "Keep the identity", "Replace the underscores so that the decorated function keeps its name. It should print greet.",
      `from functools import wraps

def deco(func):
    @___(func)
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs)
    return wrapper

@deco
def greet():
    return "hi"

print(greet.__name__)`, "greet", ["It is imported from functools on the first line."],
      `from functools import wraps

def deco(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs)
    return wrapper

@deco
def greet():
    return "hi"

print(greet.__name__)`, "@wraps(func) copies the original’s name and other details onto the wrapper.", { filename: "e4.py" }),
    ex("build-counted", "build", "Count the calls", "Write a decorator counted that counts how often the decorated function is called, in an attribute of the wrapper called calls. After two calls, f.calls is 2. Keep the function’s name with wraps.",
      `from functools import wraps

def counted(func):
    ...

@counted
def f():
    return "x"

f()
f()
print(f.calls, f.__name__)`, "2 f", ["Set wrapper.calls = 0 before returning the wrapper.", "Inside the wrapper, add one to wrapper.calls. The name wrapper is visible there."],
      `from functools import wraps

def counted(func):
    """Count the calls in the wrapper’s calls attribute."""
    @wraps(func)
    def wrapper(*args, **kwargs):
        wrapper.calls += 1
        return func(*args, **kwargs)

    wrapper.calls = 0
    return wrapper

@counted
def f():
    return "x"

f()
f()
print(f.calls, f.__name__)`, "A function is an object, so it can carry an attribute. The wrapper looks itself up by name from inside its own body.", { filename: "e5.py", starter: `from functools import wraps\n\n\ndef counted(func):\n    """Count the calls in the wrapper’s calls attribute."""\n    ...`, tests: `def test_counts(self):\n    @ex.counted\n    def f():\n        return "x"\n\n    f()\n    f()\n    self.assertEqual(f.calls, 2)\n\ndef test_returns_result(self):\n    @ex.counted\n    def add(a, b):\n        return a + b\n\n    self.assertEqual(add(1, 2), 3)\n\ndef test_keeps_name(self):\n    @ex.counted\n    def named():\n        pass\n\n    self.assertEqual(named.__name__, "named")\n\ndef test_separate_counts(self):\n    @ex.counted\n    def a():\n        pass\n\n    @ex.counted\n    def b():\n        pass\n\n    a()\n    self.assertEqual(b.calls, 0)` }),
    ex("challenge-once", "challenge", "Run only once", "Write a decorator once that lets the decorated function run only the first time. Later calls return the result of the first call, without running the function again. After three calls to a function that prints and returns 7, it prints one line and every call gives 7.",
      `from functools import wraps

def once(func):
    ...

@once
def setup():
    print("running")
    return 7

print(setup(), setup(), setup())`, "running\n7 7 7", ["Keep a flag and the stored result in the decorator’s own variables.", "Use nonlocal to change them inside the wrapper."],
      `from functools import wraps

def once(func):
    """Run func only on the first call, and remember its result."""
    done = False
    result = None

    @wraps(func)
    def wrapper(*args, **kwargs):
        nonlocal done, result
        if not done:
            result = func(*args, **kwargs)
            done = True
        return result

    return wrapper

@once
def setup():
    print("running")
    return 7

print(setup(), setup(), setup())`, "The two variables live in the closure of the wrapper, and nonlocal lets the wrapper change them.", { filename: "e6.py", starter: `from functools import wraps\n\n\ndef once(func):\n    """Run func only on the first call, and remember its result."""\n    ...`, tests: `def test_runs_once(self):\n    calls = []\n\n    @ex.once\n    def f():\n        calls.append(1)\n        return 7\n\n    self.assertEqual((f(), f(), f()), (7, 7, 7))\n    self.assertEqual(len(calls), 1)\n\ndef test_each_function_has_its_own(self):\n    @ex.once\n    def a():\n        return "a"\n\n    @ex.once\n    def b():\n        return "b"\n\n    self.assertEqual((a(), b()), ("a", "b"))` }),
  ],
  takeaways: ["A decorator is a function that takes a function and returns a function, usually a wrapper around it.", "@decorator above a def means name = decorator(name) just after it.", "The wrapper takes *args and **kwargs and returns the original’s result.", "The decorator runs once, when the function is defined, and the wrapper runs on every call.", "Use functools.wraps so that the name and docstring survive."],
  next: { id: "m15-decorator-patterns", connection: "You can write a plain decorator. Next you give one options, stack several, and keep state in a class." },
  references: [{ title: "Python glossary: decorator", author: "Python Software Foundation", url: "https://docs.python.org/3/glossary.html#term-decorator", note: "The definition and the equivalence with an assignment." }, { title: "functools.wraps", author: "Python Software Foundation", url: "https://docs.python.org/3/library/functools.html#functools.wraps", note: "What it copies, and the __wrapped__ attribute." }],
});
