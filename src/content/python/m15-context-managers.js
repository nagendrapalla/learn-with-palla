// Module 15, Lesson 86: The with statement and context-manager classes.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m15-context-managers", n: 86, module: 15,
  title: "The with statement: writing your own context managers",
  subtitle: "Introduction to context managers, with statement internals, __enter__ and __exit__",
  intro: "Some jobs have a beginning and an end that must both happen: open a file and close it, take a lock and release it, start a transaction and commit it. Forgetting the end, especially when an error interrupts the middle, is a classic source of bugs. The with statement is Python’s answer. In this lesson you see what it does step by step, and write your own objects that work with it.",
  objectives: ["Explain what a with statement guarantees", "Write a class with __enter__ and __exit__", "Say what __exit__ receives when an error occurs, and what its return value means", "Use several context managers in one with statement", "Describe a with statement as the try and finally it replaces"],
  parts: [
    part("why", "The problem with statement solves", 3,
      p("Opening a file and closing it afterwards looks easy, until the code in between can fail. The safe way, without with, is a try and finally."),
      code(`import io

f = io.StringIO("some text")
try:
    data = f.read()
finally:
    f.close()

print(data, f.closed)`, "some text True", { filename: "try_finally.py", note: "io.StringIO is a file-like object that lives in memory, so the example needs no files. The finally block closes it whatever happens." }),
      p("The pattern is always the same, so Python gives it a name and a statement. The same job, with with, is shorter and cannot be got wrong by leaving out the finally."),
      code(`import io

with io.StringIO("some text") as f:
    data = f.read()

print(data, f.closed)`, "some text True", { filename: "with_basic.py", note: "The block ended, and the object was closed, even if the code inside had raised an error." }),
    ),
    part("methods", "__enter__ and __exit__", 4,
      p("A context manager is any object with two special methods. __enter__ runs as the with block begins, and whatever it returns is bound to the name after as. __exit__ runs when the block ends, however it ends, and receives the details of any error."),
      code(`class Tracer:
    def __enter__(self):
        print("enter")
        return "the resource"

    def __exit__(self, exc_type, exc_value, traceback):
        print("exit", exc_type.__name__ if exc_type else None)
        return False

with Tracer() as r:
    print("inside", r)

try:
    with Tracer():
        raise ValueError("boom")
except ValueError:
    print("caught outside")`, `enter
inside the resource
exit None
enter
exit ValueError
caught outside`, { filename: "tracer.py", note: "When the block ends normally, the three arguments of __exit__ are all None. When an error ends it, they hold its type, value and traceback." }),
      p("The return value of __exit__ decides what happens to an error. If it returns False, or None, the error carries on out of the with statement. If it returns True, the error is suppressed, as if it never happened. Be careful with True, because it hides bugs."),
      code(`class Quiet:
    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        print("hiding", exc_type.__name__)
        return True

with Quiet():
    raise ValueError("boom")

print("carried on")`, `hiding ValueError
carried on`, { filename: "quiet.py" }),
    ),
    part("internals", "What with really does", 3,
      p("A with statement is shorthand for a try and finally that calls the two methods. This is the idea, simplified."),
      code(`class Tracer:
    def __enter__(self):
        print("enter")
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        print("exit")
        return False

manager = Tracer()
resource = manager.__enter__()
try:
    print("body")
finally:
    manager.__exit__(None, None, None)`, `enter
body
exit`, { filename: "desugared.py", note: "The real statement also passes the error details to __exit__ if there is one, and respects its return value. The point is that __exit__ is always called." }),
      under("Several managers in one with", p("Separate them with commas. They are entered from left to right, and exited from right to left, like nested with statements. From Python 3.10 you can put the list in brackets to spread it over several lines."), code(`class Named:
    def __init__(self, name):
        self.name = name

    def __enter__(self):
        print("enter", self.name)
        return self

    def __exit__(self, *details):
        print("exit", self.name)

with Named("a"), Named("b"):
    print("inside")`, `enter a
enter b
inside
exit b
exit a`, { filename: "two_managers.py" })),
    ),
    part("example", "A useful example: a timer", 3,
      code(`import time

class Timer:
    def __enter__(self):
        self.start = time.perf_counter()
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        self.elapsed = time.perf_counter() - self.start
        return False

with Timer() as timer:
    total = sum(range(100000))

print(total, timer.elapsed >= 0)`, "4999950000 True", { filename: "timer.py", note: "The object returned by __enter__ is still around after the block, so you can read the elapsed time." }),
    ),
  ],
  mistakes: [
    t("Returning True from __exit__ by habit", "It swallows every error in the block. Return False or nothing unless you mean to suppress a specific error."),
    t("Forgetting to return self from __enter__", "with Thing() as t then gives t the value None."),
    t("Writing __exit__ with the wrong arguments", "It must accept the type, value and traceback of the error. *details is a handy way to accept them."),
    t("Doing the clean-up outside with", "The point is that it runs even when an error occurs. Put it in __exit__."),
    t("Using the object after the block", "A closed file or a released lock cannot be used. Keep the work inside the block."),
  ],
  exercises: [
    ex("predict-order", "predict", "Enter and exit", "What does this print?",
      `class M:
    def __init__(self, name):
        self.name = name

    def __enter__(self):
        print("start", self.name)
        return self

    def __exit__(self, *details):
        print("stop", self.name)

with M("x"):
    print("work")
print("after")`, "start x\nwork\nstop x\nafter", ["__exit__ runs when the block ends, before the next statement."],
      `class M:
    def __init__(self, name):
        self.name = name

    def __enter__(self):
        print("start", self.name)
        return self

    def __exit__(self, *details):
        print("stop", self.name)

with M("x"):
    print("work")
print("after")`, "The method pair brackets the body of the block.", { filename: "e1.py" }),
    ex("predict-suppress", "predict", "Is the error hidden?", "What does this print?",
      `class Hide:
    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        return exc_type is KeyError

with Hide():
    {}["missing"]
print("one")

try:
    with Hide():
        int("x")
except ValueError:
    print("two")`, "one\ntwo", ["__exit__ returns True only for a KeyError."],
      `class Hide:
    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        return exc_type is KeyError

with Hide():
    {}["missing"]
print("one")

try:
    with Hide():
        int("x")
except ValueError:
    print("two")`, "The KeyError was suppressed because __exit__ returned True. The ValueError was not, so it reached the try outside.", { filename: "e2.py" }),
    ex("fix-enter", "fix", "The resource that is None", "The program fails with an AttributeError on the second line of the block. Fix the class so that it prints 3.",
      `class Box:
    def __init__(self):
        self.items = [1, 2, 3]

    def __enter__(self):
        print("open")

    def __exit__(self, *details):
        print("closed")

with Box() as box:
    print(len(box.items))`, "open\n3\nclosed", ["The name after as receives what __enter__ returns.", "Return the object itself."],
      `class Box:
    def __init__(self):
        self.items = [1, 2, 3]

    def __enter__(self):
        print("open")
        return self

    def __exit__(self, *details):
        print("closed")

with Box() as box:
    print(len(box.items))`, "Without a return, __enter__ gives None, and box is None.", { filename: "e3.py", verify: false, reason: "The starting code fails on purpose." }),
    ex("complete-exit", "complete", "Accept the error details", "Replace the underscores with the name of the method that runs when the block ends. It should print bye.",
      `class Greeter:
    def __enter__(self):
        return self

    def ___(self, exc_type, exc_value, traceback):
        print("bye")

with Greeter():
    pass`, "bye", ["It is the partner of __enter__."],
      `class Greeter:
    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        print("bye")

with Greeter():
    pass`, "__exit__ is called when the block ends, with or without an error.", { filename: "e4.py" }),
    ex("build-indent", "build", "An indenting printer", "Write a class Indent that is a context manager. Inside a with block, its method say(text) returns the text indented by four spaces for each level of nesting. A with Indent() as i: block gives i.say(\"hi\") equal to four spaces and hi, and outside any block say returns the text as it is.",
      `class Indent:
    ...

indent = Indent()
print(repr(indent.say("a")))
with indent:
    print(repr(indent.say("b")))
    with indent:
        print(repr(indent.say("c")))`, "'a'\n'    b'\n'        c'", ["Keep a counter called level. __enter__ adds one, and __exit__ takes one off.", "Multiply four spaces by the level."],
      `class Indent:
    """A context manager that indents text by nesting level."""

    def __init__(self):
        self.level = 0

    def __enter__(self):
        self.level += 1
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        self.level -= 1
        return False

    def say(self, text):
        return "    " * self.level + text

indent = Indent()
print(repr(indent.say("a")))
with indent:
    print(repr(indent.say("b")))
    with indent:
        print(repr(indent.say("c")))`, "The same object can be entered more than once, and the counter follows how deep the nesting is, restoring itself on the way out.", { filename: "e5.py", starter: `class Indent:\n    """A context manager that indents text by nesting level."""\n    ...`, tests: `def test_levels(self):\n    indent = ex.Indent()\n    self.assertEqual(indent.say("a"), "a")\n    with indent:\n        self.assertEqual(indent.say("b"), "    b")\n        with indent:\n            self.assertEqual(indent.say("c"), "        c")\n        self.assertEqual(indent.say("d"), "    d")\n    self.assertEqual(indent.say("e"), "e")\n\ndef test_restores_after_error(self):\n    indent = ex.Indent()\n    with self.assertRaises(ValueError):\n        with indent:\n            raise ValueError("x")\n    self.assertEqual(indent.say("y"), "y")` }),
    ex("challenge-transaction", "challenge", "Commit or roll back", "Write a class Transaction(data) that works on a dictionary. On entering, it takes a copy of the dictionary. If the block ends normally, nothing more happens, and if it ends with an error, the dictionary is put back as it was and the error is not suppressed. After a block that sets data[\"a\"] = 2 and then raises, data is {'a': 1} again, and the error still reaches the caller.",
      `class Transaction:
    ...

data = {"a": 1}
try:
    with Transaction(data):
        data["a"] = 2
        raise RuntimeError("fail")
except RuntimeError:
    print(data)

with Transaction(data):
    data["b"] = 5
print(data)`, "{'a': 1}\n{'a': 1, 'b': 5}", ["Save a copy with dict(data) in __enter__.", "In __exit__, if exc_type is not None, clear the dictionary and update it from the copy.", "Return False so that the error carries on."],
      `class Transaction:
    """Roll a dictionary back if the block raises an error."""

    def __init__(self, data):
        self.data = data

    def __enter__(self):
        self.saved = dict(self.data)
        return self.data

    def __exit__(self, exc_type, exc_value, traceback):
        if exc_type is not None:
            self.data.clear()
            self.data.update(self.saved)
        return False

data = {"a": 1}
try:
    with Transaction(data):
        data["a"] = 2
        raise RuntimeError("fail")
except RuntimeError:
    print(data)

with Transaction(data):
    data["b"] = 5
print(data)`, "This is the shape of a database transaction. The work is kept if the block succeeds and undone if it fails, and the failure still reaches the caller.", { filename: "e6.py", starter: `class Transaction:\n    """Roll a dictionary back if the block raises an error."""\n    ...`, tests: `def test_rolls_back_on_error(self):\n    data = {"a": 1}\n    with self.assertRaises(RuntimeError):\n        with ex.Transaction(data):\n            data["a"] = 2\n            raise RuntimeError("fail")\n    self.assertEqual(data, {"a": 1})\n\ndef test_keeps_changes_on_success(self):\n    data = {"a": 1}\n    with ex.Transaction(data):\n        data["b"] = 5\n    self.assertEqual(data, {"a": 1, "b": 5})\n\ndef test_removes_new_keys_on_error(self):\n    data = {}\n    try:\n        with ex.Transaction(data):\n            data["x"] = 1\n            raise ValueError\n    except ValueError:\n        pass\n    self.assertEqual(data, {})` }),
  ],
  takeaways: ["with guarantees that clean-up runs, however the block ends, like a try and finally.", "A context manager has __enter__, whose result goes after as, and __exit__, which receives the type, value and traceback of any error.", "__exit__ returning True suppresses the error. Returning False or None lets it continue.", "Several managers in one with are entered left to right and exited right to left.", "Write a context manager whenever a job has a start and an end that must both happen."],
  next: { id: "m15-contextlib", connection: "Writing a class with two methods is the long way. Next you meet contextlib, which makes context managers from a single generator function." },
  references: [{ title: "Context manager types", author: "Python Software Foundation", url: "https://docs.python.org/3/library/stdtypes.html#context-manager-types", note: "__enter__ and __exit__." }, { title: "PEP 343: the with statement", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0343/", note: "The design of the with statement." }],
});
