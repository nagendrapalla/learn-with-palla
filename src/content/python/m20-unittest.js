// Module 20, Lesson 110: Testing with unittest.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m20-unittest", n: 110, module: 20,
  title: "Automated tests with unittest",
  subtitle: "Introduction to testing, the unittest module, test cases, assertions, fixtures and discovery",
  intro: "A test is a small program that checks that another program does what it should, and says so with a pass or a fail. Once you have written one, you can run it again in a second, after every change, and know at once if you broke something. That is the single most useful habit in professional programming. You have used tests all through this course, in the practice packs, and this lesson shows you how to write them yourself with the unittest module, which comes with Python.",
  objectives: ["Explain why automated tests are worth writing", "Write a TestCase with test methods and assertions", "Use setUp, tearDown and addCleanup for fixtures", "Run tests, find them by discovery, and read the result", "Test for an expected exception, and use subTest, skip and expectedFailure"],
  parts: [
    part("first", "A first test", 4,
      p("A test case is a class that inherits from unittest.TestCase. Each method whose name starts with test is one test. Inside, you call the code under test, and check the result with an assertion method such as assertEqual. If an assertion is false, the test fails, and if the code raises an unexpected error, the test has an error."),
      code(`import io
import unittest

def add(a, b):
    return a + b

class AddTests(unittest.TestCase):
    def test_positive(self):
        self.assertEqual(add(2, 3), 5)

    def test_negative(self):
        self.assertEqual(add(-1, -1), -2)

    def test_wrong_on_purpose(self):
        self.assertEqual(add(2, 2), 5)

    def test_error(self):
        add(1)

suite = unittest.defaultTestLoader.loadTestsFromTestCase(AddTests)
result = unittest.TextTestRunner(stream=io.StringIO()).run(suite)

print(result.testsRun, len(result.failures), len(result.errors), result.wasSuccessful())
print(result.failures[0][1].splitlines()[-1])
print(result.errors[0][1].splitlines()[-1])`, `4 1 1 False
AssertionError: 4 != 5
TypeError: add() missing 1 required positional argument: 'b'`, { filename: "first_test.py", note: "A failure means an assertion was false. An error means that the code raised an exception that the test did not expect. The runner here writes into memory so that the example can print the counts. Normally it prints to the screen." }),
      p("In a real project, tests go in their own files, and you run them from the terminal."),
      sh("python -m unittest\npython -m unittest -v\npython -m unittest tests.test_calc.AddTests.test_positive", "Runs in the terminal.", { note: "On macOS and Linux, use python3. The first command finds and runs every test. -v lists each test by name, and the last form runs a single test." }),
    ),
    part("assertions", "Assertions", 3,
      p("There is an assertion method for each kind of check, and they give a more helpful message than a bare assert, because they show both values."),
      table(["Checks that"], ["assertEqual(a, b), assertNotEqual", "a == b, or a != b"], ["assertTrue(x), assertFalse(x)", "x is true, or false"], ["assertIs(a, b), assertIsNone(x)", "The same object, or None"], ["assertIn(a, b), assertNotIn", "a is in the container b"], ["assertIsInstance(x, Type)", "x is an instance of the type"], ["assertAlmostEqual(a, b, places=7)", "Two floats are equal to some places"], ["assertRaises(Error)", "Code inside a with block raises that error"], ["assertCountEqual(a, b)", "The same items, in any order"]),
      code(`import io
import unittest

class FloatAndErrors(unittest.TestCase):
    def test_float(self):
        self.assertAlmostEqual(0.1 + 0.2, 0.3)

    def test_errors(self):
        with self.assertRaises(ZeroDivisionError):
            1 / 0
        with self.assertRaisesRegex(ValueError, "invalid literal"):
            int("x")

    def test_order_does_not_matter(self):
        self.assertCountEqual([1, 2, 3], [3, 1, 2])

result = unittest.TextTestRunner(stream=io.StringIO()).run(
    unittest.defaultTestLoader.loadTestsFromTestCase(FloatAndErrors))
print(result.testsRun, result.wasSuccessful())`, "3 True", { filename: "assertions_demo.py", note: "assertEqual(0.1 + 0.2, 0.3) would fail, because of how floats work, and assertAlmostEqual is the right tool. assertRaises used as a context manager checks that the code raises the error." }),
    ),
    part("fixtures", "Fixtures: set-up and clean-up", 3,
      p("Tests need a known starting situation, such as an object, a temporary folder or a connection, and should leave nothing behind. A fixture is that set-up. setUp runs before each test and tearDown after it. setUpClass and tearDownClass run once for the whole class. addCleanup registers a function that is called after the test, even if setUp fails halfway, and is often better than tearDown."),
      code(`import io
import unittest

events = []

class Demo(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        events.append("class set up")

    def setUp(self):
        events.append("set up")
        self.addCleanup(events.append, "cleanup")

    def tearDown(self):
        events.append("tear down")

    @classmethod
    def tearDownClass(cls):
        events.append("class tear down")

    def test_a(self):
        events.append("test a")

    def test_b(self):
        events.append("test b")

unittest.TextTestRunner(stream=io.StringIO()).run(
    unittest.defaultTestLoader.loadTestsFromTestCase(Demo))
print(events)`, "['class set up', 'set up', 'test a', 'tear down', 'cleanup', 'set up', 'test b', 'tear down', 'cleanup', 'class tear down']", { filename: "fixtures_demo.py", note: "Tests run in alphabetical order. Each one gets a fresh set-up, so that tests cannot affect each other. This independence is the most important property of good tests." }),
    ),
    part("discovery", "Discovery, subTest and skipping", 3,
      p("python -m unittest, with no names, looks in the current folder for files whose names match test*.py, loads the test classes in them, and runs everything. A usual layout keeps the code and a tests folder side by side. To check several cases in one test without stopping at the first failure, use subTest. To leave a test out, use skip, or expectedFailure for a known bug."),
      code(`import io
import sys
import unittest

class Cases(unittest.TestCase):
    def test_squares(self):
        for n, expected in [(2, 4), (3, 9), (4, 17)]:
            with self.subTest(n=n):
                self.assertEqual(n * n, expected)

    @unittest.skip("not written yet")
    def test_later(self):
        pass

    @unittest.skipIf(sys.version_info < (3, 0), "needs Python 3")
    def test_version(self):
        pass

    @unittest.expectedFailure
    def test_known_bug(self):
        self.assertEqual(1, 2)

result = unittest.TextTestRunner(stream=io.StringIO()).run(
    unittest.defaultTestLoader.loadTestsFromTestCase(Cases))
print(result.testsRun, len(result.failures), len(result.skipped), len(result.expectedFailures))
print("n=4" in str(result.failures[0][0]))`, `4 1 1 1
True`, { filename: "subtest_demo.py", note: "The loop checked three cases, and only the third failed. The report names the one that failed, n=4, and did not stop at it. An expected failure counts as a pass, and an unexpected success counts as a failure." }),
      code("project/\n    calc.py\n    tests/\n        test_calc.py", undefined, { lang: "text", verify: false, reason: "A folder layout, not a program.", note: "From the project folder, python -m unittest discover -s tests finds test_calc.py. If the tests folder is a package, with an __init__.py file, plain python -m unittest also works." }),
    ),
  ],
  mistakes: [
    t("Tests that depend on each other", "A test that needs another to run first breaks when the order changes, or when it is run alone. Build what each test needs in setUp."),
    t("Testing with assertEqual on floats", "Use assertAlmostEqual, which allows for the small errors in floating-point arithmetic."),
    t("A test with no assertion", "It can only fail by an error. Check something."),
    t("Test method names that do not start with test", "The runner ignores them silently."),
    t("Writing the test to match the code, not the requirement", "A test that repeats the code’s own logic proves nothing. State the expected answer from the specification."),
  ],
  exercises: [
    ex("predict-results", "predict", "Pass, fail or error?", "What does this print?",
      `import io
import unittest

class T(unittest.TestCase):
    def test_pass(self):
        self.assertTrue(1 < 2)

    def test_fail(self):
        self.assertEqual(2 + 2, 5)

    def test_error(self):
        {}["missing"]

result = unittest.TextTestRunner(stream=io.StringIO()).run(
    unittest.defaultTestLoader.loadTestsFromTestCase(T))
print(result.testsRun, len(result.failures), len(result.errors))`, "3 1 1", ["A failed assertion is a failure, and an unexpected exception is an error."],
      `import io
import unittest

class T(unittest.TestCase):
    def test_pass(self):
        self.assertTrue(1 < 2)

    def test_fail(self):
        self.assertEqual(2 + 2, 5)

    def test_error(self):
        {}["missing"]

result = unittest.TextTestRunner(stream=io.StringIO()).run(
    unittest.defaultTestLoader.loadTestsFromTestCase(T))
print(result.testsRun, len(result.failures), len(result.errors))`, "Three tests ran. The assertion made one failure, and the KeyError made one error.", { filename: "e1.py" }),
    ex("predict-fixture", "predict", "How often does setUp run?", "What does this print?",
      `import io
import unittest

count = []

class T(unittest.TestCase):
    def setUp(self):
        count.append("s")

    def test_a(self):
        pass

    def test_b(self):
        pass

    def test_c(self):
        pass

unittest.TextTestRunner(stream=io.StringIO()).run(
    unittest.defaultTestLoader.loadTestsFromTestCase(T))
print(len(count))`, "3", ["setUp runs before every test method."],
      `import io
import unittest

count = []

class T(unittest.TestCase):
    def setUp(self):
        count.append("s")

    def test_a(self):
        pass

    def test_b(self):
        pass

    def test_c(self):
        pass

unittest.TextTestRunner(stream=io.StringIO()).run(
    unittest.defaultTestLoader.loadTestsFromTestCase(T))
print(len(count))`, "setUp runs once for each of the three tests, and not once for the class.", { filename: "e2.py" }),
    ex("fix-float", "fix", "A test that fails for the wrong reason", "This test fails because of the way that floats work, and not because the code is wrong. Fix the assertion so that the program prints True.",
      `import io
import unittest

class T(unittest.TestCase):
    def test_sum(self):
        self.assertEqual(0.1 + 0.2, 0.3)

result = unittest.TextTestRunner(stream=io.StringIO()).run(
    unittest.defaultTestLoader.loadTestsFromTestCase(T))
print(result.wasSuccessful())`, "True", ["The two floats are not exactly equal, but are almost equal.", "Use the assertion that allows a small difference."],
      `import io
import unittest

class T(unittest.TestCase):
    def test_sum(self):
        self.assertAlmostEqual(0.1 + 0.2, 0.3)

result = unittest.TextTestRunner(stream=io.StringIO()).run(
    unittest.defaultTestLoader.loadTestsFromTestCase(T))
print(result.wasSuccessful())`, "assertAlmostEqual rounds the difference to seven places by default, so a tiny floating-point error passes.", { filename: "e3.py", verify: false, reason: "The starting code prints False on purpose." }),
    ex("complete-raises", "complete", "Expect the error", "Replace the underscores with the assertion method that checks that the code in the block raises the error. It should print True.",
      `import io
import unittest

class T(unittest.TestCase):
    def test_zero(self):
        with self.___(ZeroDivisionError):
            1 / 0

result = unittest.TextTestRunner(stream=io.StringIO()).run(
    unittest.defaultTestLoader.loadTestsFromTestCase(T))
print(result.wasSuccessful())`, "True", ["It starts with assert and names the thing that it expects to happen."],
      `import io
import unittest

class T(unittest.TestCase):
    def test_zero(self):
        with self.assertRaises(ZeroDivisionError):
            1 / 0

result = unittest.TextTestRunner(stream=io.StringIO()).run(
    unittest.defaultTestLoader.loadTestsFromTestCase(T))
print(result.wasSuccessful())`, "assertRaises passes when the block raises the error, and fails if it raises nothing, or another error.", { filename: "e4.py" }),
    ex("build-fizzbuzz", "build", "A function that is easy to test", "Write fizzbuzz(n) that returns the text Fizz for multiples of 3, Buzz for multiples of 5, FizzBuzz for multiples of both, and otherwise the number as text. It raises ValueError for n below 1. fizzbuzz(15) is FizzBuzz.",
      `def fizzbuzz(n):
    ...

print([fizzbuzz(n) for n in (1, 3, 5, 15)])`, "['1', 'Fizz', 'Buzz', 'FizzBuzz']", ["Test the multiple of both first.", "Check the range before anything else."],
      `def fizzbuzz(n):
    """Return Fizz, Buzz, FizzBuzz or the number as text."""
    if n < 1:
        raise ValueError("n must be at least 1")
    if n % 15 == 0:
        return "FizzBuzz"
    if n % 3 == 0:
        return "Fizz"
    if n % 5 == 0:
        return "Buzz"
    return str(n)

print([fizzbuzz(n) for n in (1, 3, 5, 15)])`, "A pure function with clear rules is a joy to test. The case for 15 comes first, because it is also a multiple of 3 and of 5.", { filename: "e5.py", starter: `def fizzbuzz(n):\n    """Return Fizz, Buzz, FizzBuzz or the number as text."""\n    ...`, tests: `def test_plain_number(self):\n    self.assertEqual(ex.fizzbuzz(1), "1")\n    self.assertEqual(ex.fizzbuzz(7), "7")\n\ndef test_fizz_and_buzz(self):\n    self.assertEqual(ex.fizzbuzz(3), "Fizz")\n    self.assertEqual(ex.fizzbuzz(10), "Buzz")\n\ndef test_both(self):\n    self.assertEqual(ex.fizzbuzz(15), "FizzBuzz")\n    self.assertEqual(ex.fizzbuzz(30), "FizzBuzz")\n\ndef test_invalid(self):\n    for n in (0, -3):\n        with self.subTest(n=n):\n            with self.assertRaises(ValueError):\n                ex.fizzbuzz(n)` }),
    ex("challenge-write-tests", "challenge", "Write the tests", "This time you write the tests. Complete the TestCase class TestLeap with at least four test methods for is_leap, so that they pass for the correct function, and would fail for each of three buggy versions: one that only checks divisibility by 4, one that ignores the 400 rule, and one that ignores the 100 rule. A leap year is divisible by 4, except for years divisible by 100, unless they are also divisible by 400. The demonstration runs your tests and prints how many ran, and whether they all passed.",
      `import io
import unittest

def is_leap(year):
    return year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)

class TestLeap(unittest.TestCase):
    pass

result = unittest.TextTestRunner(stream=io.StringIO()).run(
    unittest.defaultTestLoader.loadTestsFromTestCase(TestLeap))
print(result.testsRun >= 4, result.wasSuccessful())`, "True True", ["Choose years that tell the rules apart: an ordinary year, a multiple of 4, a century such as 1900, and a multiple of 400 such as 2000.", "Write one test for each kind of year, with the answer from the rule above."],
      `import io
import unittest

def is_leap(year):
    return year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)

class TestLeap(unittest.TestCase):
    def test_ordinary_year(self):
        self.assertFalse(is_leap(2023))

    def test_multiple_of_four(self):
        self.assertTrue(is_leap(2024))

    def test_century_is_not_leap(self):
        self.assertFalse(is_leap(1900))

    def test_multiple_of_400_is_leap(self):
        self.assertTrue(is_leap(2000))

result = unittest.TextTestRunner(stream=io.StringIO()).run(
    unittest.defaultTestLoader.loadTestsFromTestCase(TestLeap))
print(result.testsRun >= 4, result.wasSuccessful())`, "Each test pins down one rule, so that a function that gets any rule wrong fails at least one of them. Good tests are chosen to expose different mistakes, not to repeat the same one.", { filename: "e6.py", starter: `import unittest\n\n\ndef is_leap(year):\n    return year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)\n\n\nclass TestLeap(unittest.TestCase):\n    """Write at least four tests here."""\n    pass`, tests: `def _run(self):\n    import io\n    import unittest\n    suite = unittest.defaultTestLoader.loadTestsFromTestCase(ex.TestLeap)\n    return unittest.TextTestRunner(stream=io.StringIO()).run(suite)\n\ndef test_passes_for_the_correct_function(self):\n    result = self._run()\n    self.assertGreaterEqual(result.testsRun, 4)\n    self.assertTrue(result.wasSuccessful())\n\ndef test_catches_a_function_that_only_checks_four(self):\n    from unittest import mock\n    with mock.patch.object(ex, "is_leap", lambda y: y % 4 == 0):\n        self.assertFalse(self._run().wasSuccessful())\n\ndef test_catches_a_function_that_ignores_the_400_rule(self):\n    from unittest import mock\n    with mock.patch.object(ex, "is_leap", lambda y: y % 4 == 0 and y % 100 != 0):\n        self.assertFalse(self._run().wasSuccessful())\n\ndef test_catches_a_function_that_ignores_the_100_rule(self):\n    from unittest import mock\n    with mock.patch.object(ex, "is_leap", lambda y: y % 4 == 0 or y % 400 == 0):\n        self.assertFalse(self._run().wasSuccessful())` }),
  ],
  takeaways: ["An automated test checks that code does what it should, and runs in a moment, as often as you like.", "A TestCase class has test_ methods that call the code and use assertion methods such as assertEqual, assertRaises and assertAlmostEqual.", "setUp, tearDown and addCleanup give each test a fresh start, and tests must not depend on one another.", "python -m unittest discovers test*.py files, -v lists each test, and subTest, skip and expectedFailure handle special cases.", "Choose test cases that expose different mistakes, from the specification and not from the code."],
  next: { id: "m20-mocking-doctest", connection: "You can test code that stands alone. Next you test code that depends on other things, with mocks, and meet doctest and coverage." },
  references: [{ title: "unittest: unit testing framework", author: "Python Software Foundation", url: "https://docs.python.org/3/library/unittest.html", note: "TestCase, assertions, fixtures and test discovery." }],
});
