// Module 20, Lesson 108: Debugging and pdb.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m20-debugging", n: 108, module: 20,
  title: "Debugging: finding out why code does not do what you meant",
  subtitle: "Debugging fundamentals, reading errors, print-based debugging, breakpoints and the pdb debugger",
  intro: "Every program has bugs, and finding them is a skill that improves with a method more than with cleverness. This lesson gives you the method: reproduce the problem, shrink it, form a guess about the cause and test the guess. Then it shows the tools, from the humble print statement to the pdb debugger that stops a running program and lets you look around inside it.",
  objectives: ["Follow a method for debugging: reproduce, isolate, hypothesise, test", "Read a traceback from the bottom up", "Use print and assertions to see what a program is doing", "Stop a program with breakpoint() and use the main pdb commands", "Debug a program after it has crashed, with post-mortem debugging"],
  parts: [
    part("method", "A method", 3,
      p("Debugging goes faster when you do not guess at random. Work in four steps. First, reproduce the bug reliably, with the smallest input that shows it. Second, find where the program’s state stops being what you expect, by narrowing down the place, as in a search: check the middle, decide which half the problem is in, and repeat. Third, say in a sentence what you think the cause is. Fourth, change one thing to test that, and see whether the bug moves."),
      ul(
        t("Read the error first", "A traceback names the exact line and the type of error. Most bugs are found in the last three lines."),
        t("Change one thing at a time", "If you change three things and the bug goes, you do not know which one fixed it."),
        t("Explain it to someone", "Describing the problem aloud, even to a rubber duck, often shows the mistake. It forces you to say what you assumed."),
        t("Suspect your own code first", "A bug in Python or in a well-used library is far less likely than a bug in the code that you wrote today."),
      ),
    ),
    part("traceback", "Reading a traceback", 3,
      p("A traceback lists the calls that were active when the error happened, from the outermost at the top to the innermost at the bottom. The last line says what went wrong. The line above it is the exact place. Read from the bottom up, and stop at the first line that is in your code and not in a library."),
      code(`import traceback

def ratio(a, b):
    return a / b

def report(values):
    return [ratio(1, v) for v in values]

try:
    report([1, 2, 0])
except ZeroDivisionError:
    lines = traceback.format_exc().splitlines()
    print(lines[-1])
    print([line.strip() for line in lines if "File" in line][-1].startswith("File"))`, `ZeroDivisionError: division by zero
True`, { filename: "reading_demo.py", note: "The last line names the error. The frames above it show that report called ratio. The real traceback also shows the line of source for each frame." }),
    ),
    part("print", "Print-based debugging", 3,
      p("The simplest tool is a print statement that shows a value at a point where you are unsure. It is quick, and works everywhere. Make the output say what it is, with a label, and show the type when it matters. The f-string form f\"{value=}\" does both. Remove the prints afterwards, or change them into logging, which Module 18 introduced, and the next lesson takes further."),
      code(`def average(numbers):
    total = 0
    for n in numbers:
        total += n
        print(f"{n=} {total=}")
    return total / len(numbers)

print(average([2, 4, 6]))`, `n=2 total=2
n=4 total=6
n=6 total=12
4.0`, { filename: "print_debug.py", note: "Seeing the values at each step shows at once whether the loop does what you meant." }),
      p("An assert is a print that stops the program when something is wrong. Put assertions at the places where you are sure of a fact, and a failure points straight to the first place where the fact is false, as Module 17 showed."),
    ),
    part("pdb", "pdb: stopping a program and looking inside", 4,
      p("The built-in function breakpoint() stops the program at that line and opens the Python debugger, pdb. You get a (Pdb) prompt, where you can look at variables and step through the code one line at a time. Here is a session at a breakpoint put inside a loop. The lines that you type follow the (Pdb) prompt."),
      code(`def average(numbers):
    total = 0
    for n in numbers:
        breakpoint()
        total += n
    return total / len(numbers)


print(average([2, 4, 6]))`, `> inside.py(4)average()
-> breakpoint()
(Pdb) p total, n
(0, 2)
(Pdb) n
> inside.py(5)average()
-> total += n
(Pdb) n
> inside.py(3)average()
-> for n in numbers:
(Pdb) p total
2
(Pdb) c`, { filename: "inside.py", outputLabel: "A pdb session", verify: false, reason: "The debugger waits for typed commands, so this transcript was recorded by running the program, and is shown with the file path shortened.", note: "p printed the values, n ran the next line and stopped, and c continued until the next breakpoint, which comes on the next pass of the loop." }),
      table(["Does"], ["p expression", "Prints a value. pp prints it in a tidy form"], ["n (next)", "Runs the current line, and stops at the next one in this function"], ["s (step)", "Steps into a function that the line calls"], ["c (continue)", "Runs on until the next breakpoint, or the end"], ["l (list)", "Shows the source around the current line"], ["w (where), u, d", "Shows the call stack, and moves up and down it"], ["b 12, b file.py:12", "Sets a breakpoint at a line"], ["q (quit)", "Ends the debugger and the program"]),
      p("You can type any Python expression at the prompt, and see its value, which makes it a good way to test an idea. Most editors, such as VS Code and PyCharm, have a graphical debugger that does the same, with clickable breakpoints, and it is worth learning."),
    ),
    part("postmortem", "After a crash", 3,
      p("Sometimes you only learn about a bug when the program has already crashed. Running the program with python -m pdb script.py makes pdb stop at the line where an uncaught error happened, and leaves you inside the crashed frame, with all its variables."),
      sh("python -m pdb crash.py", "Runs in the terminal.", { note: "On macOS and Linux, use python3. At the end, pdb says that it is entering post mortem debugging, and the (Pdb) prompt shows the frame where the error occurred. There, p a, b prints the arguments." }),
      p("From a Python session or a test, import pdb and call pdb.pm() after a failure, or pdb.post_mortem(error.__traceback__) inside an except block. And setting the environment variable PYTHONBREAKPOINT to 0 makes every breakpoint() call do nothing, which is a safe way to leave them in while you work."),
    ),
  ],
  mistakes: [
    t("Guessing instead of observing", "Add a print or a breakpoint, and look at the real value. The mistake is usually in a value that you assumed."),
    t("Changing several things at once", "You cannot tell which change mattered. Change one, run, and look."),
    t("Leaving breakpoint() or debug prints in", "They stop or clutter the program for other people. Remove them, or use logging, before you commit."),
    t("Reading the top of a traceback first", "The cause is nearest the bottom. Start there, and go up until the code is yours."),
    t("Fixing the symptom", "Catching an error to hide it leaves the cause in place. Find out why the value was wrong."),
  ],
  exercises: [
    ex("predict-trace", "predict", "The last line", "What does this print? Think about which line of the traceback it shows.",
      `import traceback

def inner():
    return int("x")

def outer():
    return inner()

try:
    outer()
except ValueError:
    print(traceback.format_exc().splitlines()[-1])`, "ValueError: invalid literal for int() with base 10: 'x'", ["The last line of a traceback names the error and its message."],
      `import traceback

def inner():
    return int("x")

def outer():
    return inner()

try:
    outer()
except ValueError:
    print(traceback.format_exc().splitlines()[-1])`, "The last line holds the type and the message, however deep the call was.", { filename: "e1.py" }),
    ex("predict-fstring", "predict", "The labelled print", "What does this print?",
      `x = 3
items = [1, 2]
print(f"{x=}")
print(f"{items=} {len(items)=}")`, "x=3\nitems=[1, 2] len(items)=2", ["The = form shows the expression, then its value."],
      `x = 3
items = [1, 2]
print(f"{x=}")
print(f"{items=} {len(items)=}")`, "The text before the equals sign is the expression as it was written, and works for any expression.", { filename: "e2.py" }),
    ex("fix-find", "fix", "Find the bug by looking", "This function should return the largest number, but it returns the wrong answer. Add a print that shows what the loop is doing if you want to, then fix the bug so that the program prints 9.",
      `def largest(numbers):
    best = 0
    for n in numbers:
        if n < best:
            best = n
    return best

print(largest([3, 9, 4]))`, "9", ["Look at the comparison: when should best change?", "It should change when a number is bigger than the best."],
      `def largest(numbers):
    best = numbers[0]
    for n in numbers:
        if n > best:
            best = n
    return best

print(largest([3, 9, 4]))`, "The comparison was the wrong way round, so best never grew. Starting from the first item, and not from 0, also makes it work for negative numbers.", { filename: "e3.py", verify: false, reason: "The starting code prints the wrong thing on purpose." }),
    ex("complete-breakpoint", "complete", "Stop here", "Replace the underscores with the built-in function that stops the program and opens the debugger. For this exercise it is switched off by the first line, so the program should just print 6.",
      `import os
os.environ["PYTHONBREAKPOINT"] = "0"

x = 2 * 3
___()
print(x)`, "6", ["It is a built-in, with a name of one word, and takes no arguments."],
      `import os
os.environ["PYTHONBREAKPOINT"] = "0"

x = 2 * 3
breakpoint()
print(x)`, "breakpoint() normally stops here. Setting PYTHONBREAKPOINT to 0 turns it off, which is how you leave the calls in while working without being stopped.", { filename: "e4.py" }),
    ex("build-trace", "build", "Trace what a function does", "Write traced(func) that returns a function which prints a line such as calling add(2, 3) and then returns what func returns. Keep the name with wraps. It is a debugging decorator made from Module 15.",
      `from functools import wraps

def traced(func):
    ...

@traced
def add(a, b):
    return a + b

print(add(2, 3))`, "calling add(2, 3)\n5", ["Build the text of the arguments with repr and a join.", "Print before calling the function."],
      `from functools import wraps

def traced(func):
    """Print each call to func, with its arguments."""
    @wraps(func)
    def wrapper(*args, **kwargs):
        shown = ", ".join([repr(a) for a in args] + [f"{k}={v!r}" for k, v in kwargs.items()])
        print(f"calling {func.__name__}({shown})")
        return func(*args, **kwargs)

    return wrapper

@traced
def add(a, b):
    return a + b

print(add(2, 3))`, "A decorator like this shows what a function is called with, without editing it, and is easy to remove when the bug is found.", { filename: "e5.py", starter: `from functools import wraps\n\n\ndef traced(func):\n    """Print each call to func, with its arguments."""\n    ...`, tests: `def test_prints_and_returns(self):\n    import contextlib\n    import io\n\n    @ex.traced\n    def add(a, b):\n        return a + b\n\n    out = io.StringIO()\n    with contextlib.redirect_stdout(out):\n        result = add(2, 3)\n    self.assertEqual(result, 5)\n    self.assertEqual(out.getvalue().strip(), "calling add(2, 3)")\n\ndef test_keyword_arguments(self):\n    import contextlib\n    import io\n\n    @ex.traced\n    def greet(name, punct="!"):\n        return name + punct\n\n    out = io.StringIO()\n    with contextlib.redirect_stdout(out):\n        greet("Asha", punct="?")\n    self.assertIn("punct='?'", out.getvalue())\n\ndef test_keeps_name(self):\n    @ex.traced\n    def named():\n        pass\n\n    self.assertEqual(named.__name__, "named")` }),
    ex("challenge-bisect", "challenge", "Find the first bad item", "A list of readings should all be positive, and some fault turns one negative, and every reading after it is also negative. Write first_bad(readings) that returns the index of the first negative reading, or None if there is none, using a binary search, which looks at the middle and halves the range each time, instead of a loop over every item. first_bad([5, 3, 1, -2, -4]) is 3.",
      `def first_bad(readings):
    ...

print(first_bad([5, 3, 1, -2, -4]), first_bad([1, 2, 3]), first_bad([-1]))`, "3 None 0", ["Keep a low and a high index, and look at the middle.", "If the middle one is negative, the first bad is there or before. Otherwise it is after."],
      `def first_bad(readings):
    """Return the index of the first negative reading, or None."""
    low, high = 0, len(readings)
    while low < high:
        middle = (low + high) // 2
        if readings[middle] < 0:
            high = middle
        else:
            low = middle + 1
    return low if low < len(readings) else None

print(first_bad([5, 3, 1, -2, -4]), first_bad([1, 2, 3]), first_bad([-1]))`, "This is the method of the first lesson on debugging as code: halve the range where the fault must be, until it is found. It is how a tool such as git bisect finds the change that broke something.", { filename: "e6.py", starter: `def first_bad(readings):\n    """Return the index of the first negative reading, or None."""\n    ...`, tests: `def test_found(self):\n    self.assertEqual(ex.first_bad([5, 3, 1, -2, -4]), 3)\n\ndef test_none(self):\n    self.assertIsNone(ex.first_bad([1, 2, 3]))\n    self.assertIsNone(ex.first_bad([]))\n\ndef test_first_item(self):\n    self.assertEqual(ex.first_bad([-1]), 0)\n    self.assertEqual(ex.first_bad([-1, -2, -3]), 0)\n\ndef test_last_item(self):\n    self.assertEqual(ex.first_bad([1, 2, 3, -1]), 3)` }),
  ],
  takeaways: ["Debug with a method: reproduce, narrow down, state a guess, change one thing and test it.", "Read a traceback from the bottom up. The last line names the error, and the first line in your own code is the place to look.", "print with f\"{value=}\" and assert show what the program is doing, and should be removed or turned into logging afterwards.", "breakpoint() opens pdb. p prints, n runs a line, s steps into a call, c continues, l lists and q quits.", "python -m pdb script.py stops at the line of an uncaught error, for post-mortem debugging."],
  next: { id: "m20-logging-config", connection: "Print statements are a quick tool. Next you set up logging properly, so that the program can tell you what it is doing at any level of detail." },
  references: [{ title: "pdb: the Python debugger", author: "Python Software Foundation", url: "https://docs.python.org/3/library/pdb.html", note: "The commands, breakpoint() and post-mortem debugging." }, { title: "breakpoint", author: "Python Software Foundation", url: "https://docs.python.org/3/library/functions.html#breakpoint", note: "The built-in, and the PYTHONBREAKPOINT variable." }],
});
