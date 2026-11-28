import { review, q, qs } from "./_kit.js";

export default review({
  id: "m15-review", module: 15,
  title: "Module 15 review: check yourself and build an audit log",
  intro: "You have finished the five lessons of Module 15. This page pulls them together: a recap, a small toolkit that uses a decorator with an option and a context manager, a real-world case about why Python gained the with statement, and a quiz.",
  objectives: ["Recall the main ideas of Module 15 without looking back", "Build a program that combines a decorator with an option and a context manager", "See what problem the with statement was added to solve", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m15-decorator-basics", "m15-decorator-patterns", "m15-class-decorators", "m15-context-managers", "m15-contextlib"],
  notes: ["A decorator takes a function and returns a wrapper. @ is shorthand, wraps keeps the name, and the decorator runs once.", "A decorator with options has three layers. Stacked decorators apply bottom up. A class with __call__ can be a decorator.", "A class decorator takes and returns a class. Time with perf_counter, warn with warnings, and keep decorators small.", "with calls __enter__ and always __exit__, and a True return suppresses the error.", "@contextmanager needs one yield inside try and finally. suppress, redirect_stdout, closing and ExitStack are ready made."],
  project: {
    short: "an audit log", block: {
      title: "Audit log",
      goal: "Write a tiny audit toolkit. A decorator with an option records every call to a function in a list, and a context manager records where a section of work starts and ends, even if it fails.",
      requirements: ["Starts with a docstring, and each function has one", "audited(action) is a decorator with an argument, and keeps the function’s name with wraps", "Each call is logged as the action, a colon, the function name and the arguments in brackets, for example read: load('a')", "section(name) is a context manager, made with @contextmanager, that logs start name and end name, and logs the end even if the block raises an error", "The program shows the log after one successful section, and one that fails and whose error is handled"],
      steps: ["Create the list LOG and the decorator audited, and test it on one function.", "Format the arguments with repr, joined with a comma and a space.", "Write section with try and finally around the yield.", "Run a section that succeeds, and a section that raises an error that you catch.", "Print each line of the log, and check that the failed section still has its end line."],
      starter: { filename: "audit.py", code: `"""..."""\nfrom contextlib import contextmanager\nfrom functools import wraps\n\nLOG = []\n\n\ndef audited(action):\n    ...\n\n\n@contextmanager\ndef section(name):\n    ...\n` },
      stretch: ["Log the result of each call as well.", "Make audited log the time each call took.", "Use a class decorator to audit every method of a class."],
      solution: { filename: "audit.py", output: "error handled\nstart import\nread: load('a')\nwrite: save('b', 'xyz')\nend import\nstart broken\nread: load('c')\nend broken", code: `"""A tiny audit toolkit: a decorator with an option, and a context manager."""
from contextlib import contextmanager
from functools import wraps

LOG = []


def audited(action):
    """Record each call to the decorated function in LOG."""
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            shown = ", ".join(repr(arg) for arg in args)
            LOG.append(f"{action}: {func.__name__}({shown})")
            return func(*args, **kwargs)

        return wrapper

    return decorator


@contextmanager
def section(name):
    """Log the start and the end of a section of work."""
    LOG.append(f"start {name}")
    try:
        yield
    finally:
        LOG.append(f"end {name}")


@audited("read")
def load(name):
    return name.upper()


@audited("write")
def save(name, data):
    return len(data)


with section("import"):
    load("a")
    save("b", "xyz")

try:
    with section("broken"):
        load("c")
        raise RuntimeError("boom")
except RuntimeError:
    print("error handled")

for line in LOG:
    print(line)` },
      solutionNote: "The decorator has three layers because it takes an option. The finally block is what makes the end line appear for the section that failed. There are many correct answers.",
    },
  },
  real: {
    lead: "Both of these features exist because the same few lines kept being written by hand, and kept being written wrongly. This module helps in four everyday ways.",
    helps: [
      { title: "Cross-cutting behaviour", text: "Logging, timing, retrying and permission checks can be added to a function by one line, instead of being copied into it." },
      { title: "Guaranteed clean-up", text: "A with statement closes files, releases locks and restores settings even when an error interrupts the work." },
      { title: "Readable intent", text: "A line such as @retry(3) or with open(...) says what happens, and the details live in one place." },
      { title: "Frameworks and libraries", text: "Most Python libraries, from web frameworks to test tools, use decorators and context managers, and now you can read them." },
    ],
    title: "Why Python got the with statement",
    text: ["PEP 343, the proposal that added the with statement, begins with a problem. Code that uses a resource, such as a file, has to release it, and the usual way to do that is a try and finally block, repeated in many places. The proposal’s own summary is that the new statement is meant to factor out the standard uses of try and finally.", "The PEP defines with in exactly those terms: a with statement is explained as a translation into a try and finally that calls __enter__ at the start and __exit__ at the end, passing the details of any exception to it. It also describes an example generator, called opened, that yields an open file inside a try and closes it in a finally. That is the idea behind @contextmanager.", "The PEP is marked for Python 2.5, where the statement needed a special import from the __future__ module. From Python 2.6 it was available without one."],
    takeaway: "A language feature often exists to remove one repeated, error-prone pattern. When you see the same try and finally in several places, a context manager is the tool the language made for it.",
    tryIt: ["Find a try and finally in your own code, and rewrite it as a context manager.", "Search a project for open( calls that are not inside with, and consider them.", "Write a one-line decorator that logs calls, and apply it to three functions."],
  },
  takeaways: ["A decorator wraps a function, runs once, and with wraps keeps the function’s identity.", "A decorator with options has three layers, and stacked decorators apply from the bottom up.", "A context manager guarantees clean-up through __enter__ and __exit__, or through @contextmanager with try and finally.", "Standard tools such as suppress, closing and ExitStack cover the common cases.", "Both features remove repeated boilerplate, and keep the main code short."],
  next: { id: "m15-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas, and practise answering them out loud." },
  references: [{ title: "PEP 343: the with statement", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0343/", note: "The proposal that added the statement, with its motivation and its translation into try and finally." }],
  quiz: [
    q("concept", "What is @shout above a def equivalent to?", ["shout = func", "func = shout(func) after the def", "shout(func)() before the def", "func = func(shout)"], 1, "The decorator is applied to the function, and its result replaces the name."),
    q("concept", "What does functools.wraps do?", ["Makes a function faster", "Copies the wrapped function’s name and docstring onto the wrapper", "Adds a try block", "Makes a function a generator"], 1, "It preserves the identity of the function."),
    q("concept", "How many layers does a decorator with arguments have?", ["One", "Two", "Three", "Four"], 2, "The outer function takes the options, the decorator takes the function, and the wrapper takes the call’s arguments."),
    q("concept", "What does the with statement guarantee?", ["The block is fast", "The clean-up in __exit__ runs however the block ends", "No errors can happen", "The file is copied"], 1, "It works like a try and finally."),
    q("concept", "What does the name after as receive?", ["The class", "What __enter__ returns", "What __exit__ returns", "Always None"], 1, "with Thing() as x binds x to the return value of __enter__."),
    q("concept", "What does @contextmanager require of the function it decorates?", ["A return", "A generator with exactly one yield", "A class", "No arguments"], 1, "Code before the yield is the set-up, and code after it is the clean-up."),
    q("concept", "Which tool ignores one kind of error in a block?", ["contextlib.suppress", "contextlib.closing", "functools.wraps", "warnings.warn"], 0, "suppress(KeyError) skips that error, and carries on after the block."),
    qs("You decorate a function and then print its __name__. It shows wrapper, and its docstring is gone.", "What was left out?", ["return", "@wraps(func) on the wrapper", "*args", "A second decorator"], 1, "Without wraps the wrapper keeps its own name and docstring."),
    qs("Two decorators are stacked: @bold above @italic above def text(). Calling text() gives <b><i>hi</i></b>.", "Which decorator wrapped the function first?", ["bold", "italic", "Both together", "Neither"], 1, "The one nearest the def is applied first. bold then wraps the result."),
    qs("A @contextmanager function has set-up, a bare yield and clean-up after it. The block raises an error, and the clean-up never runs.", "What is the fix?", ["Remove the yield", "Put the yield inside try, and the clean-up in finally", "Use return", "Use a global"], 1, "An error is raised at the yield, so the lines after it are skipped unless they are in a finally."),
    qs("You write @retry on a function, where retry(attempts) is meant to take a number. The program fails with a TypeError.", "What is wrong?", ["retry needs three layers", "A decorator with an option must be called, as in @retry(3)", "retry needs wraps", "The function has no arguments"], 1, "Without the call, retry receives the function as its attempts argument."),
    q("advanced", "What does a True return from __exit__ do?", ["Closes the file", "Suppresses the exception that ended the block", "Raises a new exception", "Restarts the block"], 1, "It tells Python that the error was handled."),
    q("advanced", "When does a decorator itself, not its wrapper, run?", ["On every call", "Once, when the def statement runs, such as at import", "Only in a test", "Never"], 1, "The wrapper runs on each call, and the decorator only when the function is defined."),
    q("advanced", "According to PEP 343, what is the with statement meant to factor out?", ["Class definitions", "The standard uses of try and finally", "Import statements", "Global variables"], 1, "The proposal’s abstract says it factors out standard uses of try and finally."),
  ],
});
