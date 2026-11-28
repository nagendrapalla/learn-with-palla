import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m20-interview", module: 20,
  title: "Module 20 interview questions: Testing and Debugging",
  about: "testing and debugging",
  basic: [
    a("Why write automated tests?", "basic", ["They check in seconds that code still works after a change, so you can change code with confidence, they catch regressions early, they document what the code is meant to do, and they make a bug fix permanent when it begins with a failing test."]),
    a("How do you debug a program that gives a wrong answer?", "basic", ["Reproduce it with the smallest input, find where the state first goes wrong by checking values at points in the program and narrowing down by halves, state a guess about the cause, change one thing and test it. Tools: a traceback, print or logging, assert, and the pdb debugger."]),
    a("How do you read a traceback?", "basic", ["From the bottom. The last line gives the type and message of the error, the line above it the place, and the frames above that show how the program got there. Stop at the first frame that is in your own code and not in a library."]),
    a("What does breakpoint() do?", "basic", ["It stops the program at that line and opens the pdb debugger, where you can print values with p, run a line with n, step into a call with s, continue with c, and quit with q."]),
    a("What is the difference between a failure and an error in unittest?", "basic", ["A failure is an assertion that was false, so the code gave a wrong answer. An error is an unexpected exception, such as a TypeError, raised by the test or the code."]),
  ],
  intermediate: [
    a("What are fixtures, and what do setUp and tearDown do?", "intermediate", ["A fixture is the set-up that a test needs. setUp runs before each test method and tearDown after it, so every test starts fresh. setUpClass and tearDownClass run once for the class, and addCleanup registers a clean-up that runs even if the set-up fails."]),
    a("What is a mock, and when would you use one?", "intermediate", ["A stand-in object that returns the values that you choose, can raise errors with side_effect, and records how it was called. Use it to replace a dependency that you do not control, such as a network call, the clock or a database, so that the test is fast and always gives the same result."], code("from unittest.mock import Mock\n\nfetch = Mock(return_value=21)\nprint(fetch('Pune'))\nfetch.assert_called_once_with('Pune')", "21")),
    a("What does it mean to patch where a name is looked up?", "intermediate", ["patch replaces a name in a namespace, so you must name the place that the code under test uses. If a module does from time import localtime, patch that module’s localtime. Patching time.localtime would not change the copy that the module already holds."]),
    a("What is doctest?", "intermediate", ["A module that finds examples in docstrings, in the form of an interactive session, runs them and compares the output. It makes documentation checkable, and is good for small, pure functions. For larger tests, unittest is better."]),
    a("How do logging levels and handlers work together?", "intermediate", ["A message must pass the logger’s level, and then each handler’s level. Handlers decide where it goes, such as the console or a file, and formatters decide how it looks. Loggers form a tree by name, so a handler on a parent receives its children’s messages."]),
    a("Why should a test not depend on the clock, the network or random numbers?", "intermediate", ["Such a test can fail at random, and a test that sometimes fails is ignored. Pass the dependency in, mock it, or seed the random generator, so that the result is the same every time."]),
  ],
  advanced: [
    a("What does code coverage tell you, and what does it not?", "advanced", ["Which lines or branches ran during the tests, so it points to code that has no test. It does not show that the tests check anything, since a line can run with no assertion. Treat it as a map of gaps, and not as a score."]),
    a("How do you make a test suite trustworthy?", "advanced", ["Keep tests fast and independent, name them for behaviour, test the edges and the error cases, avoid testing private details, use mocks only at the boundaries, run them automatically, and begin each bug fix with a test that fails. Tests that are slow, random or tied to the implementation get ignored."]),
    a("How do you find out why code is slow?", "advanced", ["Measure. timeit compares small pieces, and cProfile shows how many times each function was called and how long it took, so that you can find the real hot spot. Then improve the algorithm or the data structure, and time it again."]),
    a("What is the difference between unit, integration and end-to-end tests?", "advanced", ["A unit test checks one small piece in isolation, often with mocks. An integration test checks that several real parts work together, such as the code and a database. An end-to-end test runs the whole system as a user would. You want many fast unit tests and fewer of the slower kinds."]),
    a("What can go wrong with heavy mocking?", "advanced", ["The test checks that the code calls the mocks as written, and not that it works, and it breaks whenever the code is reorganised. Mock the edges that you cannot run, use autospec so that the mock matches the real signature, and test the rest for real."]),
  ],
  takeaways: ["Describe a debugging method, and the main pdb commands.", "Explain failures and errors, fixtures, assertions and test discovery.", "Know Mock, side_effect and patch, and where to patch.", "Explain what coverage shows and hides.", "Give the habits of a good test suite, and how to measure slowness."],
  references: [{ title: "unittest: unit testing framework", author: "Python Software Foundation", url: "https://docs.python.org/3/library/unittest.html", note: "Test cases, fixtures and discovery." }, { title: "pdb: the Python debugger", author: "Python Software Foundation", url: "https://docs.python.org/3/library/pdb.html", note: "Commands and post-mortem debugging." }],
});
