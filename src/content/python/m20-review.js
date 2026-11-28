import { review, q, qs } from "./_kit.js";

export default review({
  id: "m20-review", module: 20,
  title: "Module 20 review: check yourself and test a small toolkit",
  intro: "You have finished the five lessons of Module 20. This page pulls them together: a recap, a small function with unit tests, a mock and a doctest, a real-world case about what happened when software was deployed without enough testing and checking, and a quiz.",
  objectives: ["Recall the main ideas of Module 20 without looking back", "Write unit tests, a test with a mock, and a doctest for a small program", "See what the investigators found when untested code reached a live trading system", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m20-debugging", "m20-logging-config", "m20-unittest", "m20-mocking-doctest", "m20-debug-issues"],
  notes: ["Debug with a method: reproduce, narrow down, guess, test. Read tracebacks from the bottom, and use print, assert and pdb.", "Loggers form a tree. Levels apply to loggers and to handlers, handlers choose the place, and dictConfig sets it up from data.", "A TestCase has test methods and assertions. Fixtures give each test a fresh start, and tests must be independent.", "A Mock stands in for a dependency, and patch replaces a name where it is looked up. doctest checks examples, and coverage shows the gaps.", "Learn the common causes of bugs, check where modules come from, and measure with timeit and cProfile."],
  project: {
    short: "a tested slug maker", block: {
      title: "Tested slug maker",
      goal: "Write a small function that turns a title into a web-friendly slug, with unit tests, a doctest, and a second function whose test uses a mock for the clock. Run all of them from the program, and report the results.",
      requirements: ["Starts with a docstring, and each function has one", "slugify(text) lower-cases the text and joins its letters and digits with dashes, using re.findall", "slugify has a docstring with two doctest examples", "SlugTests has at least three tests, including an empty string, punctuation and digits", "greeting(name) uses time.localtime(), and GreetingTests uses mock.patch to test the morning and the afternoon", "The program runs both test classes with a runner that writes to memory, prints the count of tests and of failures and errors, and then prints the result of doctest.testmod()"],
      steps: ["Write slugify, and try it at the prompt.", "Add the doctest examples to its docstring.", "Write SlugTests, with one test for each kind of input.", "Write greeting, and a test class that patches time.localtime for two hours.", "Build a suite from both classes, run it, and print the counts and the doctest result."],
      starter: { filename: "toolkit.py", code: `"""..."""\nimport doctest\nimport io\nimport re\nimport time\nimport unittest\nfrom unittest import mock\n\n\ndef slugify(text):\n    ...\n\n\ndef greeting(name):\n    ...\n` },
      stretch: ["Add a test for text that is only punctuation.", "Run coverage on the file, and look at the missing lines.", "Use subTest to run several inputs in one test."],
      solution: { filename: "toolkit.py", output: "tests run: 5 failures and errors: 0\nTestResults(failed=0, attempted=2)", code: `"""A small function with unit tests, a mock and a doctest."""
import doctest
import io
import re
import time
import unittest
from unittest import mock


def slugify(text):
    """Turn text into a lower-case, dash-separated slug.

    >>> slugify("Hello, World!")
    'hello-world'
    >>> slugify("  Many   spaces ")
    'many-spaces'
    """
    return "-".join(re.findall(r"[a-z0-9]+", text.lower()))


def greeting(name):
    """Greet by the time of day."""
    part = "morning" if time.localtime().tm_hour < 12 else "afternoon"
    return f"Good {part}, {name}"


class SlugTests(unittest.TestCase):
    def test_punctuation_is_removed(self):
        self.assertEqual(slugify("Hello, World!"), "hello-world")

    def test_empty_text(self):
        self.assertEqual(slugify(""), "")

    def test_digits_are_kept(self):
        self.assertEqual(slugify("Python 3.12"), "python-3-12")


class GreetingTests(unittest.TestCase):
    def test_morning(self):
        with mock.patch("time.localtime") as fake:
            fake.return_value.tm_hour = 9
            self.assertEqual(greeting("Asha"), "Good morning, Asha")

    def test_afternoon(self):
        with mock.patch("time.localtime") as fake:
            fake.return_value.tm_hour = 15
            self.assertEqual(greeting("Asha"), "Good afternoon, Asha")


loader = unittest.defaultTestLoader
suite = unittest.TestSuite()
suite.addTests(loader.loadTestsFromTestCase(SlugTests))
suite.addTests(loader.loadTestsFromTestCase(GreetingTests))
result = unittest.TextTestRunner(stream=io.StringIO()).run(suite)

print("tests run:", result.testsRun, "failures and errors:", len(result.failures) + len(result.errors))
print(doctest.testmod())` },
      solutionNote: "The unit tests, the doctest and the mock each check something different. The mock takes the clock out of the greeting test, so it gives the same result at any time of day. There are many correct answers.",
    },
  },
  real: {
    lead: "Testing is not only for catching mistakes in the code. It is also how a team checks that what it deploys is what it meant to deploy. The Knight Capital incident of 2012 is a well-documented case of what can happen when that fails. This module helps in four everyday ways.",
    helps: [
      { title: "Confidence to change code", text: "A test suite tells you in seconds if a change broke something." },
      { title: "Faster bug finding", text: "A method, a debugger and good logs turn a long hunt into a short one." },
      { title: "Records of how the program ran", text: "Logs let you work out what happened after the fact, even in a program that you were not watching." },
      { title: "Safe releases", text: "Tests and checks before and after a deployment catch problems before users, or markets, do." },
    ],
    title: "Knight Capital, 2012",
    text: ["The United States Securities and Exchange Commission published its findings about Knight Capital in a press release dated 16 October 2013. It describes events on 1 August 2012, when an automated equity router of the firm sent more than 4 million orders in the first 45 minutes after the market opened, while it was trying to fill 212 customer orders. The firm traded more than 397 million shares, finished with several billion dollars of unwanted positions, and lost more than 460 million dollars.", "The release traces the cause to the software. In 2005, Knight had moved a section of code to an earlier point in the router, which made one function defective. The function was not meant to be used, but it was left in the router. In late July 2012, while preparing for a new retail programme of the New York Stock Exchange, Knight deployed new code to the router incorrectly. Orders that were eligible for the programme then triggered the defective function, and the router could not recognise when orders had been filled. Before the market opened, an internal system had also sent 97 automated emails about the error, and the firm had not acted on them.", "The Commission found that Knight had violated the market access rule, which it called its first enforcement action under that rule. Its findings included inadequate controls on the deployment and testing of code. Knight agreed to pay a penalty of 12 million dollars, without admitting or denying the findings."],
    takeaway: "A deployment is a change like any other, and needs testing and checking. Warnings only help if somebody reads and acts on them, which is why logs and alerts are part of a program and not an extra.",
    tryIt: ["Write down the steps by which a change of yours reaches users, and ask which of them is checked by a test.", "Find a place where your program writes a warning, and ask who would see it, and what they would do.", "Add a test for the last bug that you fixed, if you have not already."],
  },
  takeaways: ["Debug with a method and a debugger, and read a traceback from the bottom.", "Logging has a tree of loggers, levels on loggers and handlers, and configuration as data.", "Unit tests, fixtures, mocks, doctests and coverage each check something different.", "Good tests are fast, independent, named for behaviour and not tied to the implementation.", "Releases need tests and checks, and warnings need someone to act on them."],
  next: { id: "m20-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas, and practise answering them out loud." },
  references: [{ title: "SEC Charges Knight Capital With Violations of Market Access Rule", author: "U.S. Securities and Exchange Commission", url: "https://www.sec.gov/newsroom/press-releases/2013-222", note: "The press release of 16 October 2013, with the events, the cause and the penalty." }],
  quiz: [
    q("concept", "Where is the most useful line of a traceback?", ["The first line", "The last lines, naming the error and the place", "The middle", "None of them"], 1, "Read it from the bottom, and stop at the first line that is in your code."),
    q("concept", "What does the c command do in pdb?", ["Closes the file", "Continues until the next breakpoint or the end", "Clears the screen", "Changes a variable"], 1, "n runs the next line, s steps into a call, and c continues."),
    q("concept", "A test method must have a name that starts with what?", ["check", "test", "run", "assert"], 1, "The loader ignores methods that do not start with test."),
    q("concept", "What is the difference between a failure and an error in unittest?", ["None", "A failure is a false assertion, and an error is an unexpected exception", "An error is a false assertion", "A failure is a skipped test"], 1, "Both make the run unsuccessful."),
    q("concept", "What does a Mock’s side_effect=[1, 2] do?", ["Returns 1 and 2 together", "Gives 1 on the first call and 2 on the second", "Raises an error", "Does nothing"], 1, "A list is used up, one item per call."),
    q("concept", "What does coverage show?", ["How fast the tests run", "Which lines the tests ran, and which they did not", "Whether the tests are good", "Where the bugs are"], 1, "It maps the gaps, and says nothing about the quality of the assertions."),
    q("concept", "What is doctest for?", ["Making documents", "Running the examples in docstrings and checking the output", "Debugging", "Type checking"], 1, "It makes documentation checkable."),
    qs("A test checks a greeting that depends on the time of day, and it fails in the evening.", "What is the best fix?", ["Run it only in the morning", "Patch time.localtime so that the test controls the hour", "Remove the test", "Add a sleep"], 1, "A test must not depend on the real clock."),
    qs("You patch time.localtime, but the code does from time import localtime and the test still sees the real clock.", "Why?", ["patch is broken", "The module keeps its own reference, so you must patch the name where it is looked up", "time cannot be patched", "The test is too slow"], 1, "Patch the name in the module that uses it."),
    qs("A list of tests runs fine alone, but one fails when they all run together, in alphabetical order.", "What is the likely cause?", ["unittest is wrong", "The tests are not independent, and one depends on a state left by another", "The names are too long", "The runner is out of date"], 1, "Each test should build what it needs in setUp, and leave nothing behind."),
    qs("The program runs correctly but slowly, and you think you know which function is the cause.", "What should you do first?", ["Rewrite the function", "Measure with cProfile or timeit", "Add more threads", "Buy a faster computer"], 1, "Measure first, since guesses about speed are often wrong."),
    q("advanced", "According to the SEC release, what did Knight’s system do before the market opened on 1 August 2012?", ["Nothing", "It sent 97 automated emails about the error, which were not acted on", "It stopped trading", "It deleted the code"], 1, "The warnings existed, and nobody acted on them."),
    q("advanced", "According to the SEC release, what were among the findings about Knight’s controls?", ["They were perfect", "They included inadequate controls on the deployment and testing of code", "They were only about hardware", "There were none"], 1, "The findings included inadequate pre-order controls and inadequate code deployment and testing controls."),
    q("advanced", "Why is a test that mocks everything a poor test?", ["It is too fast", "It checks only that the code calls the mocks as written, and not that the program works", "It uses too much memory", "It cannot run"], 1, "Mock the edges, and test your own code for real."),
  ],
});
