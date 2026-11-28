// Module 20, Lesson 111: Mocking, doctest, coverage and good testing habits.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m20-mocking-doctest", n: 111, module: 20,
  title: "Mocks, doctest, coverage and the habits of good tests",
  subtitle: "Mocking fundamentals, doctest, code coverage concepts and testing best practices",
  intro: "Some code is hard to test because it depends on something that you do not control: a web service, the clock, a database, a random number. A mock is a stand-in object that you control, which gives the answers that you choose and records how it was used. This lesson shows mocks and patching, then two more tools, doctest, which checks the examples in your documentation, and coverage, which shows what your tests did not reach, and ends with the habits that make a test suite worth keeping.",
  objectives: ["Replace a dependency with a Mock, and check how it was called", "Make a mock raise errors or return a series of values with side_effect", "Use patch to replace a name for the length of a test", "Write and run doctest examples in a docstring", "Read a coverage report, and say what coverage does and does not tell you"],
  parts: [
    part("mock", "Mock objects", 4,
      p("A Mock accepts any call and any attribute, returns what you tell it to, and remembers every call. You pass it in place of the real dependency, which is easiest when the function takes its dependency as an argument, as in the composition lesson of Module 12."),
      code(`from unittest.mock import Mock

fetch = Mock(return_value={"temp": 21})

def report(fetch_function, city):
    data = fetch_function(city)
    return f"{city}: {data['temp']} degrees"

print(report(fetch, "Pune"))
fetch.assert_called_once_with("Pune")
print(fetch.call_count, fetch.call_args)`, `Pune: 21 degrees
1 call('Pune')`, { filename: "mock_demo.py", note: "assert_called_once_with raises an AssertionError if the mock was called any other way. A real fetch function would have used the network." }),
      p("side_effect makes a mock raise an error, or return a different value on each call, which lets you test the unhappy paths that are hard to cause for real."),
      code(`from unittest.mock import Mock

flaky = Mock(side_effect=[ConnectionError("down"), "ok"])

try:
    flaky()
except ConnectionError:
    print("first call failed")
print(flaky())

broken = Mock(side_effect=ValueError("bad"))
try:
    broken()
except ValueError as error:
    print(error)`, `first call failed
ok
bad`, { filename: "side_effect_demo.py", note: "A list gives one value or error for each call. A single exception makes every call raise it." }),
    ),
    part("patch", "patch: replacing a name for a while", 4,
      p("When the code under test reaches out for its dependency by itself, you cannot pass a mock in. patch replaces a named object with a mock while a with block runs, and puts the original back afterwards, even if there is an error. The golden rule is to patch the name where it is looked up, and not where it was defined."),
      code(`import time
from unittest.mock import patch

def greeting():
    return "Good morning" if time.localtime().tm_hour < 12 else "Good afternoon"

with patch("time.localtime") as fake:
    fake.return_value.tm_hour = 9
    print(greeting())
    fake.return_value.tm_hour = 15
    print(greeting())`, `Good morning
Good afternoon`, { filename: "patch_demo.py", note: "The test controls the clock, so that its result does not depend on the time of the day on which it runs. The real time.localtime is restored when the block ends." }),
      code(`from unittest.mock import patch

class Weather:
    def fetch(self, city):
        raise RuntimeError("no network in tests")

    def report(self, city):
        return f"{city}: {self.fetch(city)['temp']}"

with patch.object(Weather, "fetch", return_value={"temp": 21}) as fake:
    print(Weather().report("Pune"))
    fake.assert_called_once_with("Pune")`, "Pune: 21", { filename: "patch_object_demo.py", note: "patch.object replaces one attribute of an object or a class. Adding autospec=True would make the mock check that it is called with the real function’s signature, which catches mistakes." }),
      warn("Do not over-mock", "A test that mocks everything checks only that the code calls the mocks as you wrote it, and not that the program works. Mock the edges, such as the network, the clock and the disk, and test your own code for real. A test that must change whenever you restructure the code is a sign of too much mocking."),
    ),
    part("doctest", "doctest: examples that are tests", 3,
      p("A doctest is an example in a docstring, written as it would look at the Python prompt, with the expected output below. The doctest module finds them, runs them and compares. They serve as documentation and as a test, and cannot go out of date without being noticed."),
      code(`def double(n):
    """Return n doubled.

    >>> double(4)
    8
    >>> double("ab")
    'abab'
    """
    return n * 2

import doctest
print(doctest.testmod())`, "TestResults(failed=0, attempted=2)", { filename: "doctest_demo.py", note: "testmod looks for examples in the docstrings of the current module. From the terminal, python -m doctest -v file.py does the same. If an example is wrong, testmod prints the expected and the actual output." }),
    ),
    part("coverage", "Coverage: what did the tests reach?", 4,
      p("Code coverage means recording which lines of the program ran while the tests did. A line that no test reaches is a place where a bug can hide with nothing to catch it. The usual tool is coverage.py, which you install with pip, and run in place of python. With the --branch option, it also reports which sides of an if were taken."),
      sh("python -m pip install coverage\ncoverage run -m unittest\ncoverage report -m", "Installs and runs a third-party tool.", { note: "On macOS and Linux, use python3. coverage html makes a web page that shades the lines that were missed." }),
      code(`Name           Stmts   Miss  Cover   Missing
--------------------------------------------
calc.py            6      1    83%   3
test_calc.py       7      0   100%
--------------------------------------------
TOTAL             13      1    92%`, undefined, { lang: "text", filename: "coverage report", verify: false, reason: "The output of coverage.py, run on a small example in which no test passes a negative number to the function.", note: "Line 3 of calc.py, the return for a negative number, was never run, so the report lists it as missing. That tells you which test to write next." }),
      note("A number to read with care", "High coverage shows what has not been tested, and little more. A test that runs a line but asserts nothing counts as covering it. Treat coverage as a map of the gaps, and not as a score to maximise."),
    ),
    part("habits", "Habits of good tests", 3,
      ul(
        t("Arrange, act, assert", "Set up the data, call the code, then check one outcome. A reader can see the three parts."),
        t("One behaviour per test, with a name that says it", "test_withdraw_more_than_balance_raises is a better name than test_withdraw_2, and tells you what broke."),
        t("Test the edges", "Empty input, one item, the largest and smallest values, and the invalid cases are where bugs live."),
        t("Keep tests fast and independent", "A suite that takes a second gets run all the time. A test must not depend on another, or on the order."),
        t("Do not depend on the clock, the network or chance", "Pass them in, or mock them. A test that sometimes fails costs more than no test."),
        t("Test behaviour, not implementation", "If renaming a private helper breaks a test, the test knows too much."),
        t("Write a test when you find a bug", "First make a test that fails because of the bug, then fix the code. The bug cannot come back unseen."),
      ),
    ),
  ],
  mistakes: [
    t("Patching where the name is defined", "Patch it where the code under test looks it up. If a module does from time import localtime, patch that module’s name."),
    t("Mocking the code under test", "A mock replaces a dependency, not the thing that you are testing."),
    t("Chasing 100 percent coverage", "It does not prove the tests check anything. Cover the important behaviour well."),
    t("Tests that depend on the real clock or network", "They fail at random. Inject or mock them."),
    t("Skipping the test for a bug", "Without it, the bug can return, and no one will notice until a user does."),
  ],
  exercises: [
    ex("predict-mock", "predict", "What was called?", "What does this print?",
      `from unittest.mock import Mock

send = Mock(return_value=True)
print(send("a@example.com", "hi"))
print(send("b@example.com", "yo"))
print(send.call_count, send.call_args_list[0].args[0])`, "True\nTrue\n2 a@example.com", ["A mock records every call, in order."],
      `from unittest.mock import Mock

send = Mock(return_value=True)
print(send("a@example.com", "hi"))
print(send("b@example.com", "yo"))
print(send.call_count, send.call_args_list[0].args[0])`, "The mock returned True each time, and remembered both calls and their arguments.", { filename: "e1.py" }),
    ex("predict-side-effect", "predict", "A series of answers", "What does this print?",
      `from unittest.mock import Mock

roll = Mock(side_effect=[3, 5, 1])
print(roll(), roll(), roll())
try:
    roll()
except StopIteration:
    print("no more answers")`, "3 5 1\nno more answers", ["A list of side effects is used up, one item per call."],
      `from unittest.mock import Mock

roll = Mock(side_effect=[3, 5, 1])
print(roll(), roll(), roll())
try:
    roll()
except StopIteration:
    print("no more answers")`, "A mock with a list of side effects gives them out in order, and raises StopIteration when they are all used.", { filename: "e2.py" }),
    ex("fix-clock", "fix", "A test that depends on the clock", "This function gives a different answer depending on when it runs. Wrap the call in a patch of time.localtime so that the hour is 20 and the program always prints Good evening.",
      `import time

def period():
    hour = time.localtime().tm_hour
    return "Good morning" if hour < 12 else "Good afternoon" if hour < 18 else "Good evening"

print(period())`, "Good evening", ["Patch the name where it is looked up: time.localtime.", "fake.return_value.tm_hour = 20 sets the hour."],
      `import time
from unittest.mock import patch

def period():
    hour = time.localtime().tm_hour
    return "Good morning" if hour < 12 else "Good afternoon" if hour < 18 else "Good evening"

with patch("time.localtime") as fake:
    fake.return_value.tm_hour = 20
    print(period())`, "With the clock replaced by a mock that you control, the result is the same every time, which is what a test needs.", { filename: "e3.py", verify: false, reason: "The starting code gives a different answer at different times of day." }),
    ex("complete-assert-called", "complete", "Check the call", "Replace the underscores with the mock method that checks that it was called exactly once, with the given argument. It should print checked.",
      `from unittest.mock import Mock

notify = Mock()
notify("disk full")
notify.___("disk full")
print("checked")`, "checked", ["The name says called once with. It starts with assert."],
      `from unittest.mock import Mock

notify = Mock()
notify("disk full")
notify.assert_called_once_with("disk full")
print("checked")`, "assert_called_once_with raises an AssertionError if the mock was called twice, or with other arguments.", { filename: "e4.py" }),
    ex("build-injected", "build", "A function with its dependency passed in", "Write get_temperature(fetch, city) that calls fetch(city), which returns a dictionary with the key celsius, and returns the temperature in Fahrenheit, rounded to one place. If fetch raises ConnectionError, return None. With a fetch that gives 20 degrees, the answer is 68.0.",
      `def get_temperature(fetch, city):
    ...

print(get_temperature(lambda city: {"celsius": 20}, "Pune"))`, "68.0", ["Fahrenheit is celsius * 9 / 5 + 32.", "Wrap the call to fetch in try and except."],
      `def get_temperature(fetch, city):
    """Return the temperature in Fahrenheit, or None if the service is down."""
    try:
        data = fetch(city)
    except ConnectionError:
        return None
    return round(data["celsius"] * 9 / 5 + 32, 1)

print(get_temperature(lambda city: {"celsius": 20}, "Pune"))`, "Because the fetching function is a parameter, a test can pass a simple function or a mock, and never needs the network.", { filename: "e5.py", starter: `def get_temperature(fetch, city):\n    """Return the temperature in Fahrenheit, or None if the service is down."""\n    ...`, tests: `def test_converts(self):\n    from unittest.mock import Mock\n    fetch = Mock(return_value={"celsius": 20})\n    self.assertEqual(ex.get_temperature(fetch, "Pune"), 68.0)\n    fetch.assert_called_once_with("Pune")\n\ndef test_service_down(self):\n    from unittest.mock import Mock\n    fetch = Mock(side_effect=ConnectionError("down"))\n    self.assertIsNone(ex.get_temperature(fetch, "Pune"))\n\ndef test_rounding(self):\n    self.assertEqual(ex.get_temperature(lambda c: {"celsius": 21.5}, "x"), 70.7)` }),
    ex("challenge-doctest", "challenge", "Write the examples", "Write the docstring of clamp(value, low, high) so that it holds at least three doctest examples, which pass for the correct function: one with a value inside the range, one below it, and one above it. The demonstration runs the doctests and prints the number of failures, and checks that you wrote enough examples.",
      `import doctest

def clamp(value, low, high):
    """Return value, limited to the range low to high."""
    return max(low, min(value, high))

finder = doctest.DocTestFinder()
runner = doctest.DocTestRunner(verbose=False)
for test in finder.find(clamp, "clamp", globs={"clamp": clamp}):
    runner.run(test)
results = runner.summarize(verbose=False)
print(results.failed, results.attempted >= 3)`, "0 True", ["An example is a line that starts with >>>, and the next line is the expected result.", "Choose values such as 5, -3 and 99 with the range 0 to 10."],
      `import doctest

def clamp(value, low, high):
    """Return value, limited to the range low to high.

    >>> clamp(5, 0, 10)
    5
    >>> clamp(-3, 0, 10)
    0
    >>> clamp(99, 0, 10)
    10
    """
    return max(low, min(value, high))

finder = doctest.DocTestFinder()
runner = doctest.DocTestRunner(verbose=False)
for test in finder.find(clamp, "clamp", globs={"clamp": clamp}):
    runner.run(test)
results = runner.summarize(verbose=False)
print(results.failed, results.attempted >= 3)`, "The examples show how to call the function, and are checked every time that the doctests run, so the documentation and the code cannot drift apart.", { filename: "e6.py", starter: `def clamp(value, low, high):\n    """Return value, limited to the range low to high."""\n    return max(low, min(value, high))`, tests: `def _check(self, func):\n    import contextlib\n    import doctest\n    import io\n    finder = doctest.DocTestFinder()\n    runner = doctest.DocTestRunner(verbose=False)\n    with contextlib.redirect_stdout(io.StringIO()):\n        for test in finder.find(func, "clamp", globs={"clamp": func}):\n            runner.run(test)\n        return runner.summarize(verbose=False)\n\ndef test_enough_examples_and_all_pass(self):\n    results = self._check(ex.clamp)\n    self.assertGreaterEqual(results.attempted, 3)\n    self.assertEqual(results.failed, 0)\n\ndef test_examples_catch_a_broken_function(self):\n    def broken(value, low, high):\n        return value\n    broken.__doc__ = ex.clamp.__doc__\n    results = self._check(broken)\n    self.assertGreater(results.failed, 0)` }),
  ],
  takeaways: ["A Mock stands in for a dependency, returns what you set, and records its calls, so that you can check them.", "side_effect makes a mock raise errors or give a series of values. patch replaces a name for the length of a block, where the code looks it up.", "doctest runs the examples in docstrings, which makes documentation a test.", "Coverage shows which lines the tests never ran. It is a map of gaps, and not a measure of quality.", "Good tests are small, fast, independent and named for the behaviour, they test the edges, and they come first when you fix a bug."],
  next: { id: "m20-debug-issues", connection: "The last lesson is a field guide: the problems that turn up again and again in real applications, and how to find each one." },
  references: [{ title: "unittest.mock: mock object library", author: "Python Software Foundation", url: "https://docs.python.org/3/library/unittest.mock.html", note: "Mock, MagicMock, patch, side_effect and autospec." }, { title: "doctest: test interactive Python examples", author: "Python Software Foundation", url: "https://docs.python.org/3/library/doctest.html", note: "Writing and running examples in docstrings." }, { title: "Coverage.py", author: "Coverage.py project", url: "https://coverage.readthedocs.io/", note: "The documentation of the coverage tool." }],
});
