// Module 20, Lesson 112: Debugging common application problems.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m20-debug-issues", n: 112, module: 20,
  title: "A field guide to common bugs, and finding what is slow",
  subtitle: "Debugging common application issues, finding the source of a module, timing and profiling",
  intro: "Most bugs are not new. The same dozen mistakes account for most of the errors in beginners’ programs and a surprising share of experienced programmers’. Knowing them by sight turns an hour of puzzlement into a minute of recognition. This lesson is a field guide to them, with the quick checks that confirm each one, and then it deals with a different kind of problem: code that is correct but slow, and how to find out why before changing anything.",
  objectives: ["Recognise the usual causes of the most common errors", "Check where a module or an interpreter really comes from", "Reduce a bug to a small example that others can run", "Time a piece of code with timeit", "Find where a program spends its time with cProfile"],
  parts: [
    part("symptoms", "Symptoms and their usual causes", 4,
      table(["Usual cause", "Quick check"], ["TypeError: 'NoneType' object is not subscriptable", "A function returned None, because return was forgotten, or the result of a method such as sort() that changes in place was used", "Print the value before the failing line"], ["UnboundLocalError", "A name is assigned somewhere in the function, so it is local everywhere in it", "Look for an assignment, or a missing global or nonlocal"], ["KeyError, IndexError", "The data is not what you assumed, such as an empty list or a missing key", "Print the key, or len(), and use get or a check"], ["AttributeError: module has no attribute", "Your own file has the name of a standard module, such as json.py or random.py, and hides it", "Print module.__file__, and rename your file"], ["ModuleNotFoundError", "The package is installed for another Python, or the virtual environment is not active", "Print sys.executable, and run python -m pip"], ["A value changes by itself", "Two names refer to one object, or a mutable default is shared", "Compare id(), or check for an alias or a default"], ["Different results on another machine", "Another Python version, working folder, encoding or time zone", "Print the version, the folder and the encoding"]),
      code(`names = ["b", "a"]
result = names.sort()
print(result, names)

def add_item(item, items=[]):
    items.append(item)
    return items

print(add_item(1), add_item(2))`, `None ['a', 'b']
[1, 2] [1, 2]`, { filename: "usual_suspects.py", note: "The first is a method that changes the list and returns None, a classic cause of a NoneType error. The second is the mutable default of Module 6, which gives the same list on every call, and so both results show both items." }),
    ),
    part("where", "Where did that come from?", 3,
      p("Several bugs turn out to be the wrong file or the wrong interpreter. Two checks settle them at once. A module remembers the file that it was loaded from, in __file__, and sys.executable is the Python that is running."),
      code(`import json
import sys
from pathlib import Path

print(Path(json.__file__).name)
print(Path(sys.executable).exists())
print(sys.version_info >= (3, 11))`, `__init__.py
True
True`, { filename: "where_demo.py", note: "The json module of the standard library is a package, so its file is called __init__.py. If a file of your own called json.py were found first, __file__ would name that instead, and the problem would be plain." }),
      sh("python -c \"import sys; print(sys.executable)\"\npython -m pip --version", "Runs in the terminal.", { note: "Using python -m pip, and not bare pip, makes sure that the package goes to the Python that you are running. On macOS and Linux, use python3." }),
    ),
    part("small", "Make the problem small", 3,
      p("A bug that you can show in ten lines is half solved. Cut everything out that does not matter: use fixed data in place of the real input, remove the other features, and keep going until the bug disappears, then put back the last thing you removed. This reduced example is also what you give to someone else when you ask for help, and it is worth more than a description. Often, in making it, you find the cause yourself."),
      ul(
        t("Reproduce first", "If you cannot make it fail on demand, you cannot be sure that you fixed it."),
        t("Search by halves", "Check the state in the middle of the program. The bug is in the half where it first goes wrong. Tools such as git bisect do the same over a history of changes."),
        t("Write a test", "A test that fails because of the bug is the best reproduction, and stays to guard against its return."),
        t("Look for what changed", "If it worked yesterday, what did you change, update or install since?"),
      ),
    ),
    part("slow", "When the code is correct but slow", 4,
      p("The cardinal rule of speed is to measure before you change anything, because programmers are very bad at guessing where the time goes. timeit runs a small piece of code many times and gives the total time. cProfile records every function call, and shows where the program spends its time."),
      code(`import cProfile
import pstats
import timeit

slow = timeit.timeit("sum([i * i for i in range(1000)])", number=200)
fast = timeit.timeit("sum(i * i for i in range(1000))", number=200)
print(isinstance(slow, float), slow > 0, fast > 0)

def helper(n):
    return sum(range(n))

def work():
    return [helper(n) for n in range(300)]

profiler = cProfile.Profile()
profiler.runcall(work)
profile = pstats.Stats(profiler).get_stats_profile()
print(sorted(name for name in profile.func_profiles if name in ("work", "helper")))`, `True True True
['helper', 'work']`, { filename: "measure_demo.py", note: "The times themselves differ on every machine, so the example prints only checks that always hold. Normally you would compare slow with fast, and read the table that Stats.print_stats prints, which lists each function, its number of calls and its time." }),
      sh("python -m cProfile -s cumulative myscript.py", "Runs in the terminal.", { note: "Runs the whole program under the profiler, and prints a table sorted by the total time spent in each function and the functions it called. On macOS and Linux, use python3." }),
      p("When the profile points at one function, look for a better algorithm or data structure first, such as a set in place of a list for membership tests, a dictionary lookup in place of a search, or a result computed once and kept. A change of that kind gains far more than polishing the code, and Module 31 returns to this."),
      warn("Measure after the change too", "A change that you believe is faster might not be. Time it again, on the same input, and keep it only if the numbers agree."),
    ),
  ],
  mistakes: [
    t("Guessing where the time goes", "Profile, and the answer is often a surprise."),
    t("Fixing a bug without a test", "It may come back. Write the failing test first."),
    t("Debugging in the wrong Python", "Check sys.executable when an import fails, or a package seems missing."),
    t("Naming your file after a standard module", "A file called random.py or json.py hides the real one. Rename it, and delete its __pycache__ folder."),
    t("Changing many things at once while debugging", "You will not know which change had the effect. One change per run."),
  ],
  exercises: [
    ex("predict-none", "predict", "What does sort return?", "What does this print?",
      `numbers = [3, 1, 2]
a = numbers.sort()
b = sorted([3, 1, 2])
print(a, b, numbers)`, "None [1, 2, 3] [1, 2, 3]", ["list.sort changes the list and returns None, and sorted returns a new list."],
      `numbers = [3, 1, 2]
a = numbers.sort()
b = sorted([3, 1, 2])
print(a, b, numbers)`, "The method sorted the list in place and returned None. The function sorted made a new list.", { filename: "e1.py" }),
    ex("predict-shared", "predict", "Who changed the list?", "What does this print?",
      `row = [0, 0]
grid = [row, row]
grid[0][0] = 9
print(grid)

other = [[0, 0] for _ in range(2)]
other[0][0] = 9
print(other)`, "[[9, 0], [9, 0]]\n[[9, 0], [0, 0]]", ["The first grid holds the same list twice."],
      `row = [0, 0]
grid = [row, row]
grid[0][0] = 9
print(grid)

other = [[0, 0] for _ in range(2)]
other[0][0] = 9
print(other)`, "In the first grid both rows are one list, so the change shows twice. The comprehension makes a separate list for each row.", { filename: "e2.py" }),
    ex("fix-return", "fix", "The missing return", "Calling total_price(3, 2.5) should give 7.5, but the program prints None. Find the cause, and fix it so that it prints 7.5.",
      `def total_price(quantity, unit_price):
    total = quantity * unit_price

print(total_price(3, 2.5))`, "7.5", ["Look at what the function gives back.", "A function without return gives None."],
      `def total_price(quantity, unit_price):
    total = quantity * unit_price
    return total

print(total_price(3, 2.5))`, "The function computed the value and threw it away. return sends it to the caller.", { filename: "e3.py", verify: false, reason: "The starting code prints None on purpose." }),
    ex("complete-file", "complete", "Where was it loaded from?", "Replace the underscores with the module attribute that holds the path of the file that it was loaded from. It should print __init__.py.",
      `import json
from pathlib import Path

print(Path(json.___).name)`, "__init__.py", ["It is a dunder name, and has the word file in it."],
      `import json
from pathlib import Path

print(Path(json.__file__).name)`, "__file__ names the source file of a module, which is how you find out whether Python loaded the module you expected.", { filename: "e4.py" }),
    ex("build-called", "build", "Which functions ran?", "Write called_functions(func) that runs func under cProfile, and returns the sorted list of the names of the plain Python functions that were called, which means the names that are valid identifiers. If a calls b, called_functions(a) includes both a and b.",
      `import cProfile
import pstats

def called_functions(func):
    ...

def b():
    return 1

def a():
    return b() + b()

names = called_functions(a)
print("a" in names, "b" in names)`, "True True", ["profiler.runcall(func) runs the function under the profiler.", "pstats.Stats(profiler).get_stats_profile().func_profiles is a dictionary keyed by function name."],
      `import cProfile
import pstats

def called_functions(func):
    """Return the sorted names of the Python functions called while func runs."""
    profiler = cProfile.Profile()
    profiler.runcall(func)
    profile = pstats.Stats(profiler).get_stats_profile()
    return sorted(name for name in profile.func_profiles if name.isidentifier())

def b():
    return 1

def a():
    return b() + b()

names = called_functions(a)
print("a" in names, "b" in names)`, "A profile records every call. Filtering for identifiers leaves out the built-in methods, which are named with angle brackets.", { filename: "e5.py", starter: `import cProfile\nimport pstats\n\n\ndef called_functions(func):\n    """Return the sorted names of the Python functions called while func runs."""\n    ...`, tests: `def test_finds_nested_calls(self):\n    def b():\n        return 1\n\n    def a():\n        return b() + b()\n\n    names = ex.called_functions(a)\n    self.assertIn("a", names)\n    self.assertIn("b", names)\n\ndef test_result_is_sorted(self):\n    def helper():\n        return 1\n\n    def main():\n        return helper()\n\n    names = ex.called_functions(main)\n    self.assertEqual(names, sorted(names))\n\ndef test_excludes_built_in_names(self):\n    def uses_len():\n        return len([1, 2])\n\n    names = ex.called_functions(uses_len)\n    self.assertTrue(all(name.isidentifier() for name in names))` }),
    ex("challenge-moving-average", "challenge", "Debug it against the specification", "This function should return the average of each full window of values, as floats, and raise ValueError if the window is less than 1. It has three bugs. Fix them so that moving_average([1, 2, 3, 4, 5], 3) is [2.0, 3.0, 4.0], a window that is longer than the data gives an empty list, and a window of 0 raises ValueError.",
      `def moving_average(values, window):
    result = []
    for i in range(len(values) - window):
        chunk = values[i:i + window]
        result.append(sum(chunk) // window)
    return result

print(moving_average([1, 2, 3, 4, 5], 3))`, "[2.0, 3.0, 4.0]", ["The last window is missing, so look at the end of the range.", "// divides and rounds down. The average of whole numbers can have a fraction.", "Nothing checks the window. Add the check first."],
      `def moving_average(values, window):
    """Return the average of each full window of values."""
    if window < 1:
        raise ValueError("window must be at least 1")
    result = []
    for i in range(len(values) - window + 1):
        chunk = values[i:i + window]
        result.append(sum(chunk) / window)
    return result

print(moving_average([1, 2, 3, 4, 5], 3))`, "The three bugs were an off-by-one in the range, which lost the last window, floor division where true division was meant, and a missing check on the window. A window longer than the data makes the range empty, so it gives an empty list with no special case.", { filename: "e6.py", verify: false, reason: "The starting code has three bugs on purpose.", starter: `def moving_average(values, window):\n    """Return the average of each full window of values."""\n    result = []\n    for i in range(len(values) - window):\n        chunk = values[i:i + window]\n        result.append(sum(chunk) // window)\n    return result`, tests: `def test_spec_example(self):\n    self.assertEqual(ex.moving_average([1, 2, 3, 4, 5], 3), [2.0, 3.0, 4.0])\n\ndef test_fractions_are_kept(self):\n    self.assertEqual(ex.moving_average([1, 2], 2), [1.5])\n\ndef test_window_longer_than_data(self):\n    self.assertEqual(ex.moving_average([1, 2], 5), [])\n\ndef test_window_of_one(self):\n    self.assertEqual(ex.moving_average([4, 6], 1), [4.0, 6.0])\n\ndef test_zero_window(self):\n    with self.assertRaises(ValueError):\n        ex.moving_average([1, 2, 3], 0)` }),
  ],
  takeaways: ["Most errors come from a short list of usual causes: None from a forgotten return or a method that works in place, local names, shared mutable objects, shadowed module names, and the wrong Python.", "module.__file__ and sys.executable tell you what Python is really using.", "Make the problem small, reproduce it, search by halves, and turn the bug into a test.", "Measure before you change anything: timeit for small pieces, and cProfile for a whole program.", "Improve the algorithm or the data structure first, and time again afterwards."],
  next: { id: "m20-review", connection: "That completes the lessons. The review checks the whole module, with a mini project, a real-world case and a quiz." },
  references: [{ title: "The Python Profilers", author: "Python Software Foundation", url: "https://docs.python.org/3/library/profile.html", note: "cProfile and pstats." }, { title: "timeit: measure execution time of small code snippets", author: "Python Software Foundation", url: "https://docs.python.org/3/library/timeit.html", note: "Timing code, and what the number means." }],
});
