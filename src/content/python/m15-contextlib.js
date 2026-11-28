// Module 15, Lesson 87: contextlib and resource management.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m15-contextlib", n: 87, module: 15,
  title: "contextlib: context managers from a single function",
  subtitle: "The contextlib module, the contextmanager decorator and resource management",
  intro: "Writing a class with __enter__ and __exit__ for every small job is more ceremony than most jobs deserve. The contextlib module in the standard library has a shorter way: a generator with one yield, wrapped in a decorator. It also supplies ready-made managers for the situations that come up most. This lesson shows both, and ends with the habits of managing resources well.",
  objectives: ["Write a context manager with @contextmanager and a single yield", "Make sure clean-up runs even when the block fails", "Use suppress, redirect_stdout and closing", "Combine a changing number of managers with ExitStack", "Recognise the resources that need a with statement"],
  parts: [
    part("contextmanager", "@contextmanager", 4,
      p("Write a generator that does the set-up, yields once, and then does the clean-up. Put @contextmanager above it, and it becomes a context manager. The code before the yield plays the part of __enter__, and the code after it plays the part of __exit__. Whatever you yield is what goes after as."),
      code(`from contextlib import contextmanager

@contextmanager
def tag(name):
    print(f"<{name}>")
    try:
        yield
    finally:
        print(f"</{name}>")

with tag("p"):
    print("text")`, `<p>
text
</p>`, { filename: "contextmanager.py", note: "If the block raises an error, it is raised inside the generator at the yield. The try and finally make sure that the closing tag is still printed." }),
      warn("Always use try and finally around the yield", "Without them, an error in the block stops the generator at the yield, and the clean-up after it never runs, which defeats the purpose."),
      code(`from contextlib import contextmanager

@contextmanager
def opened(name):
    print("open", name)
    try:
        yield name.upper()
    finally:
        print("close", name)

with opened("data") as shown:
    print("using", shown)`, `open data
using DATA
close data`, { filename: "yield_value.py", note: "The value after yield goes to the name after as." }),
    ),
    part("temporary", "Changing something temporarily", 3,
      p("A very common use is to change a setting for the length of a block, and put it back after. This manager sets an environment variable, and restores it whatever happens."),
      code(`import os
from contextlib import contextmanager

@contextmanager
def env(name, value):
    old = os.environ.get(name)
    os.environ[name] = value
    try:
        yield
    finally:
        if old is None:
            del os.environ[name]
        else:
            os.environ[name] = old

with env("LWP_DEMO_MODE", "test"):
    print(os.environ["LWP_DEMO_MODE"])
print(os.environ.get("LWP_DEMO_MODE"))`, `test
None`, { filename: "temporary.py", note: "The same shape fits changing the current folder, a timeout, a decimal precision or a logging level." }),
    ),
    part("ready", "Ready-made managers", 3,
      p("contextlib has several. suppress ignores the errors you name, which is neater than a try with an empty except. redirect_stdout sends what print writes into another place, which is useful for capturing output in a test. closing makes any object with a close method work with with."),
      code(`import io
import os
from contextlib import redirect_stdout, suppress

with suppress(FileNotFoundError):
    os.remove("does-not-exist.txt")
print("carried on")

buffer = io.StringIO()
with redirect_stdout(buffer):
    print("captured")
print(repr(buffer.getvalue()))`, `carried on
'captured\\n'`, { filename: "ready_made.py", note: "The second print shows the text that the first print wrote into the buffer, including its new line." }),
      code(`from contextlib import closing

class Connection:
    def close(self):
        print("connection closed")

with closing(Connection()) as conn:
    print("using the connection")`, `using the connection
connection closed`, { filename: "closing.py" }),
    ),
    part("exitstack", "ExitStack: any number of managers", 3,
      p("with can only hold the managers you wrote in the statement. When the number is decided at run time, say one per file in a list, ExitStack collects them and closes them all, in reverse order, even if one fails."),
      code(`from contextlib import ExitStack, contextmanager

@contextmanager
def opened(name):
    print("open", name)
    try:
        yield name
    finally:
        print("close", name)

with ExitStack() as stack:
    for name in ["a", "b"]:
        stack.enter_context(opened(name))
    print("working")`, `open a
open b
working
close b
close a`, { filename: "exitstack.py" }),
    ),
    part("resources", "What needs a with statement", 3,
      table(["Why it needs care", "Tool"], ["A file", "An open file holds a system handle, and unwritten data may stay in a buffer", "with open(...)"], ["A lock", "An unreleased lock freezes other threads", "with lock:"], ["A network or database connection", "Connections are limited, and a transaction should commit or roll back", "with connection:, or closing"], ["A temporary folder", "It should be removed when done", "tempfile.TemporaryDirectory()"], ["A changed setting", "It should be restored", "your own @contextmanager"]),
      p("The rule of thumb is simple. If something is acquired and must be released, put it in a with. And when you write a function that acquires such a thing for its caller, return a context manager, so that the caller can use with."),
    ),
  ],
  mistakes: [
    t("No try and finally around the yield", "An error in the block skips the clean-up. Wrap the yield."),
    t("Yielding more than once", "A generator context manager must yield exactly once, or Python raises a RuntimeError."),
    t("Suppressing too much", "suppress(Exception) hides real bugs. Name the particular error you expect."),
    t("Forgetting that the value after yield is what as receives", "with tag() as x gives None unless you write yield something."),
    t("Opening a file without with", "If an error happens before close, the file stays open. Use with open(...)."),
  ],
  exercises: [
    ex("predict-cm", "predict", "Before and after", "What does this print?",
      `from contextlib import contextmanager

@contextmanager
def wrap():
    print("before")
    yield
    print("after")

with wrap():
    print("inside")`, "before\ninside\nafter", ["The code before the yield is the set-up, and the code after it is the clean-up."],
      `from contextlib import contextmanager

@contextmanager
def wrap():
    print("before")
    yield
    print("after")

with wrap():
    print("inside")`, "The with block runs at the yield, between the two prints.", { filename: "e1.py" }),
    ex("predict-error", "predict", "The clean-up after an error", "What does this print?",
      `from contextlib import contextmanager

@contextmanager
def guard():
    try:
        yield
    finally:
        print("cleaned")

try:
    with guard():
        raise ValueError
except ValueError:
    print("caught")`, "cleaned\ncaught", ["The finally block runs first, and then the error carries on to the outer try."],
      `from contextlib import contextmanager

@contextmanager
def guard():
    try:
        yield
    finally:
        print("cleaned")

try:
    with guard():
        raise ValueError
except ValueError:
    print("caught")`, "The error is raised at the yield, the finally block cleans up, and the error continues to the try outside.", { filename: "e2.py" }),
    ex("fix-finally", "fix", "The clean-up that never runs", "When the block fails, cleaned is never printed. Fix the manager so that it prints cleaned and then caught.",
      `from contextlib import contextmanager

@contextmanager
def guard():
    yield
    print("cleaned")

try:
    with guard():
        raise ValueError
except ValueError:
    print("caught")`, "cleaned\ncaught", ["An error raised at the yield skips the line after it.", "Put the yield in a try, and the clean-up in finally."],
      `from contextlib import contextmanager

@contextmanager
def guard():
    try:
        yield
    finally:
        print("cleaned")

try:
    with guard():
        raise ValueError
except ValueError:
    print("caught")`, "finally runs whether or not the block raised an error.", { filename: "e3.py", verify: false, reason: "The starting code prints the wrong thing on purpose." }),
    ex("complete-suppress", "complete", "Ignore one error", "Replace the underscores so that the missing key is ignored. It should print survived.",
      `from contextlib import ___

data = {}
with ___(KeyError):
    data["missing"]
print("survived")`, "survived", ["It is the context manager that ignores the named errors."],
      `from contextlib import suppress

data = {}
with suppress(KeyError):
    data["missing"]
print("survived")`, "suppress(KeyError) hides that one kind of error, and the program carries on after the block.", { filename: "e4.py" }),
    ex("build-timer", "build", "A timer as a generator", "Write a context manager function timer(results) with @contextmanager. When the block ends, it appends the number of seconds that it took, from time.perf_counter, to the list results. After a with block, len(results) is 1 and results[0] is not negative.",
      `import time
from contextlib import contextmanager

def timer(results):
    ...

results = []
with timer(results):
    sum(range(1000))
print(len(results), results[0] >= 0)`, "1 True", ["Record the start before the yield.", "Append in a finally block, so that it is recorded even if the block fails."],
      `import time
from contextlib import contextmanager

@contextmanager
def timer(results):
    """Append the time the block took to results."""
    start = time.perf_counter()
    try:
        yield
    finally:
        results.append(time.perf_counter() - start)

results = []
with timer(results):
    sum(range(1000))
print(len(results), results[0] >= 0)`, "The finally block makes sure that a duration is recorded, even for a block that raised an error.", { filename: "e5.py", starter: `import time\nfrom contextlib import contextmanager\n\n\n@contextmanager\ndef timer(results):\n    """Append the time the block took to results."""\n    ...`, tests: `def test_records_a_duration(self):\n    results = []\n    with ex.timer(results):\n        sum(range(1000))\n    self.assertEqual(len(results), 1)\n    self.assertGreaterEqual(results[0], 0)\n\ndef test_records_even_on_error(self):\n    results = []\n    with self.assertRaises(ValueError):\n        with ex.timer(results):\n            raise ValueError\n    self.assertEqual(len(results), 1)\n\ndef test_each_block_adds_one(self):\n    results = []\n    for _ in range(3):\n        with ex.timer(results):\n            pass\n    self.assertEqual(len(results), 3)` }),
    ex("challenge-cwd", "challenge", "Work in another folder", "Write a context manager function working_in(path) with @contextmanager that changes the current folder to path for the block, and puts it back afterwards, even after an error. Use os.chdir and os.getcwd. After a with block, os.getcwd() is as it was before, and inside it, os.getcwd() ends with the path’s last part.",
      `import os
import tempfile
from contextlib import contextmanager

def working_in(path):
    ...

before = os.getcwd()
with tempfile.TemporaryDirectory() as folder:
    with working_in(folder):
        inside = os.getcwd()
    print(os.path.basename(inside) == os.path.basename(folder), os.getcwd() == before)`, "True True", ["Save os.getcwd() before changing.", "Restore it in a finally block."],
      `import os
import tempfile
from contextlib import contextmanager

@contextmanager
def working_in(path):
    """Change the current folder for the length of the block."""
    old = os.getcwd()
    os.chdir(path)
    try:
        yield
    finally:
        os.chdir(old)

before = os.getcwd()
with tempfile.TemporaryDirectory() as folder:
    with working_in(folder):
        inside = os.getcwd()
    print(os.path.basename(inside) == os.path.basename(folder), os.getcwd() == before)`, "The folder is restored by the finally block, so a failure inside does not leave the program in the wrong place. Python 3.11 also has contextlib.chdir, which does the same.", { filename: "e6.py", starter: `import os\nfrom contextlib import contextmanager\n\n\n@contextmanager\ndef working_in(path):\n    """Change the current folder for the length of the block."""\n    ...`, tests: `def test_changes_and_restores(self):\n    import tempfile\n    before = os.getcwd()\n    with tempfile.TemporaryDirectory() as folder:\n        with ex.working_in(folder):\n            inside = os.getcwd()\n        self.assertEqual(os.path.basename(inside), os.path.basename(folder))\n    self.assertEqual(os.getcwd(), before)\n\ndef test_restores_after_error(self):\n    import tempfile\n    before = os.getcwd()\n    with tempfile.TemporaryDirectory() as folder:\n        with self.assertRaises(ValueError):\n            with ex.working_in(folder):\n                raise ValueError\n    self.assertEqual(os.getcwd(), before)` }),
  ],
  takeaways: ["@contextmanager turns a generator with one yield into a context manager: set-up before the yield, clean-up after it.", "Wrap the yield in try and finally so that the clean-up runs when the block fails.", "contextlib supplies suppress, redirect_stdout, closing and ExitStack.", "ExitStack combines a number of managers that is only known at run time.", "Anything acquired that must be released, such as files, locks, connections and settings, belongs in a with."],
  next: { id: "m15-review", connection: "That completes the lessons. The review checks the whole module, with a mini project, a real-world case and a quiz." },
  references: [{ title: "contextlib: utilities for with-statement contexts", author: "Python Software Foundation", url: "https://docs.python.org/3/library/contextlib.html", note: "contextmanager, suppress, redirect_stdout, closing and ExitStack." }, { title: "PEP 343: the with statement", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0343/", note: "Including the generator-based opened example." }],
});
