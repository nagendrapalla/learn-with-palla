// Module 17, Lesson 94: Exception chaining, tracebacks and assertions.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m17-chaining-tracebacks", n: 94, module: 17,
  title: "Linking errors to their causes: chaining, tracebacks and assertions",
  subtitle: "Exception chaining, raise from, traceback objects, the traceback module and assertions",
  intro: "A low-level error rarely says what a user needs to know. A failed int() call is a ValueError, but the real news is that the configuration file is wrong. Good programs convert the first error into a better one, and keep the first as the cause, so nothing is lost. This lesson shows how Python links errors together, how to read the traceback that records where one happened, and how assertions guard the assumptions in your code.",
  objectives: ["Explain implicit chaining and the __context__ attribute", "Raise a new error from a cause with raise from, and hide a cause with from None", "Read a traceback object, and format one with the traceback module", "Use assert to check an assumption, and say what it is not for", "Know that assertions can be switched off"],
  parts: [
    part("context", "One error during another", 3,
      p("If a new error is raised while an except block is handling another, Python remembers the first one, and stores it in the new error’s __context__. When the program stops, the traceback shows both, with the line “During handling of the above exception, another exception occurred”."),
      code(`try:
    try:
        1 / 0
    except ZeroDivisionError:
        raise ValueError("bad input")
except ValueError as error:
    print(type(error.__context__).__name__)
    print(error.__cause__)`, `ZeroDivisionError
None`, { filename: "context.py", note: "The ZeroDivisionError was the context, and nothing said it was the cause, so __cause__ is None." }),
    ),
    part("from", "raise ... from: naming the cause", 3,
      p("Write raise NewError(...) from original when the new error is a deliberate rewording of the first. It records the original in __cause__, and the traceback then says that the original was the direct cause of the new error. That is the clearest signal for the reader."),
      code(`def load(text):
    try:
        return int(text)
    except ValueError as error:
        raise RuntimeError("the config is invalid") from error

try:
    load("x")
except RuntimeError as error:
    print(error)
    print(type(error.__cause__).__name__)
    print(error.__suppress_context__)`, `the config is invalid
ValueError
True`, { filename: "raise_from.py", note: "A user sees a message about the config, and a developer can still follow __cause__ to the original ValueError." }),
      p("If you want to hide the original, as when it is an implementation detail that would only confuse, write from None. The context is then not shown."),
      code(`try:
    try:
        {}["a"]
    except KeyError:
        raise ValueError("unknown setting") from None
except ValueError as error:
    print(error.__cause__, error.__suppress_context__)`, "None True", { filename: "from_none.py", note: "__suppress_context__ being true tells Python not to show the context in the traceback." }),
    ),
    part("traceback", "Reading a traceback in code", 4,
      p("Every exception has a __traceback__ attribute: a linked list of frames from where it was caught to where it was raised. The traceback module turns it into something you can use. extract_tb gives the frames as objects, and format_exc gives the whole text, as Python would print it."),
      code(`import traceback

def f():
    return 1 / 0

try:
    f()
except ZeroDivisionError as error:
    frames = traceback.extract_tb(error.__traceback__)
    print([frame.name for frame in frames])
    text = traceback.format_exc()

print(text.splitlines()[-1])`, `['<module>', 'f']
ZeroDivisionError: division by zero`, { filename: "traceback_demo.py", note: "The first frame is the code that caught the error, and the last is where it was raised. The last line of the text is the error’s type and message." }),
      p("traceback.print_exc() prints the current traceback to standard error, and is the usual way to show it while keeping a program running. In larger programs the logging module does this for you, with logging.exception, which you will meet in Module 18."),
      note("Do not lose the traceback", "A bare raise inside an except block re-raises the same error with its original traceback. Writing raise error would be fine too. Building a new error without from, or printing only str(error), throws away where the problem was."),
    ),
    part("assert", "Assertions", 3,
      p("assert condition, message checks something that you believe must be true. If it is false, Python raises an AssertionError with the message. It documents an assumption, and finds a bug in the program quickly."),
      code(`def average(numbers):
    assert numbers, "numbers must not be empty"
    return sum(numbers) / len(numbers)

print(average([2, 4]))

try:
    average([])
except AssertionError as error:
    print("AssertionError:", error)`, `3.0
AssertionError: numbers must not be empty`, { filename: "assert.py" }),
      warn("Assertions can be switched off", "Running Python with the -O option removes every assert statement. So never use assert to check user input, or anything that must happen in production. Raise a proper exception for that. Use assert for internal assumptions that a bug in your own code could break."),
      sh("python -O script.py", "Runs in the terminal.", { note: "With -O, the assert lines in script.py do nothing. On macOS and Linux, use python3." }),
    ),
  ],
  mistakes: [
    t("Raising a new error with no link to the old one", "Use raise ... from error, so that the cause is kept and the traceback says so."),
    t("Using from None everywhere", "It hides useful information. Use it only when the original is noise."),
    t("Printing only str(error)", "The message alone loses the place and the type. Use traceback.format_exc, or logging.exception."),
    t("assert for user input", "It disappears under -O, and its error is an AssertionError and not a helpful one. Raise ValueError or a custom error."),
    t("assert with a tuple", "assert (False, \"message\") is always true, since a non-empty tuple is true. Write it without the brackets."),
  ],
  exercises: [
    ex("predict-cause", "predict", "Context or cause?", "What does this print?",
      `try:
    try:
        int("x")
    except ValueError as original:
        raise RuntimeError("wrapped") from original
except RuntimeError as error:
    print(type(error.__cause__).__name__, type(error.__context__).__name__)`, "ValueError ValueError", ["raise from sets the cause, and the error was also raised while handling the first."],
      `try:
    try:
        int("x")
    except ValueError as original:
        raise RuntimeError("wrapped") from original
except RuntimeError as error:
    print(type(error.__cause__).__name__, type(error.__context__).__name__)`, "The original error is both the explicit cause and the context, since the new one was raised while handling it.", { filename: "e1.py" }),
    ex("predict-none", "predict", "A hidden cause", "What does this print?",
      `try:
    try:
        [][0]
    except IndexError:
        raise KeyError("k") from None
except KeyError as error:
    print(error.__cause__, error.__suppress_context__, type(error.__context__).__name__)`, "None True IndexError", ["from None clears the cause and hides the context from the traceback. It does not delete it."],
      `try:
    try:
        [][0]
    except IndexError:
        raise KeyError("k") from None
except KeyError as error:
    print(error.__cause__, error.__suppress_context__, type(error.__context__).__name__)`, "__cause__ is None, and __suppress_context__ is true, so the traceback will not show the context, but it is still stored.", { filename: "e2.py" }),
    ex("fix-from", "fix", "The cause that was lost", "The wrapper hides what really went wrong. Fix the raise so that error.__cause__ is the original ValueError, and the program prints ValueError.",
      `def parse(text):
    try:
        return int(text)
    except ValueError:
        raise RuntimeError("could not parse")

try:
    parse("x")
except RuntimeError as error:
    print(type(error.__cause__).__name__)`, "ValueError", ["Name the original error in the except line.", "Add from and that name to the raise."],
      `def parse(text):
    try:
        return int(text)
    except ValueError as original:
        raise RuntimeError("could not parse") from original

try:
    parse("x")
except RuntimeError as error:
    print(type(error.__cause__).__name__)`, "raise ... from original sets __cause__, so the link is explicit and the traceback says so.", { filename: "e3.py", verify: false, reason: "The starting code prints None on purpose." }),
    ex("complete-assert", "complete", "Guard an assumption", "Replace the underscores with the keyword that checks a condition, and raises an AssertionError with the message if it is false. It should print AssertionError: positive only.",
      `def root(x):
    ___ x >= 0, "positive only"
    return x ** 0.5

try:
    root(-4)
except AssertionError as error:
    print("AssertionError:", error)`, "AssertionError: positive only", ["It is a keyword, like if and while."],
      `def root(x):
    assert x >= 0, "positive only"
    return x ** 0.5

try:
    root(-4)
except AssertionError as error:
    print("AssertionError:", error)`, "assert condition, message raises AssertionError(message) when the condition is false.", { filename: "e4.py" }),
    ex("build-convert", "build", "A wrapped error that keeps its cause", "Write class ConfigError(Exception) and a function read_limit(text) that returns int(text), but raises ConfigError with the message limit must be a whole number, from the original ValueError, if the text cannot be converted. The ConfigError’s __cause__ must be the ValueError.",
      `class ConfigError(Exception):
    ...

def read_limit(text):
    ...

try:
    read_limit("ten")
except ConfigError as error:
    print(error, "|", type(error.__cause__).__name__)`, "limit must be a whole number | ValueError", ["Catch ValueError as a name, and raise the new error from it."],
      `class ConfigError(Exception):
    """The configuration is not valid."""

def read_limit(text):
    """Return text as an integer, or raise ConfigError."""
    try:
        return int(text)
    except ValueError as error:
        raise ConfigError("limit must be a whole number") from error

try:
    read_limit("ten")
except ConfigError as error:
    print(error, "|", type(error.__cause__).__name__)`, "The caller gets a message about the configuration, and a developer can follow the cause to the original error.", { filename: "e5.py", starter: `class ConfigError(Exception):\n    """The configuration is not valid."""\n\n\ndef read_limit(text):\n    """Return text as an integer, or raise ConfigError."""\n    ...`, tests: `def test_valid(self):\n    self.assertEqual(ex.read_limit("42"), 42)\n\ndef test_invalid_raises_config_error(self):\n    with self.assertRaises(ex.ConfigError):\n        ex.read_limit("ten")\n\ndef test_cause_is_kept(self):\n    with self.assertRaises(ex.ConfigError) as caught:\n        ex.read_limit("ten")\n    self.assertIsInstance(caught.exception.__cause__, ValueError)\n    self.assertEqual(str(caught.exception), "limit must be a whole number")` }),
    ex("challenge-chain", "challenge", "Walk the chain", "Write error_chain(error) that returns the list of the type names of an exception and of every error that caused it, from the outermost to the original, by following __cause__ and, when there is no cause, __context__. For a RuntimeError raised from a ValueError that was raised while handling a KeyError, it gives ['RuntimeError', 'ValueError', 'KeyError'].",
      `def error_chain(error):
    ...

try:
    try:
        try:
            {}["k"]
        except KeyError:
            raise ValueError("middle")
    except ValueError as middle:
        raise RuntimeError("outer") from middle
except RuntimeError as outer:
    print(error_chain(outer))`, "['RuntimeError', 'ValueError', 'KeyError']", ["Loop while error is not None, and move to its cause, or its context if there is no cause.", "type(error).__name__ gives the name."],
      `def error_chain(error):
    """Return the type names of an error and of everything behind it."""
    names = []
    while error is not None:
        names.append(type(error).__name__)
        error = error.__cause__ or error.__context__
    return names

try:
    try:
        try:
            {}["k"]
        except KeyError:
            raise ValueError("middle")
    except ValueError as middle:
        raise RuntimeError("outer") from middle
except RuntimeError as outer:
    print(error_chain(outer))`, "Following the links from an error to its cause is how tools such as the traceback printer show the whole story.", { filename: "e6.py", starter: `def error_chain(error):\n    """Return the type names of an error and of everything behind it."""\n    ...`, tests: `def test_chain_of_three(self):\n    try:\n        try:\n            try:\n                {}["k"]\n            except KeyError:\n                raise ValueError("middle")\n        except ValueError as middle:\n            raise RuntimeError("outer") from middle\n    except RuntimeError as outer:\n        self.assertEqual(ex.error_chain(outer), ["RuntimeError", "ValueError", "KeyError"])\n\ndef test_single_error(self):\n    self.assertEqual(ex.error_chain(ValueError("x")), ["ValueError"])` }),
  ],
  takeaways: ["An error raised while handling another keeps it in __context__, and the traceback shows both.", "raise New(...) from original sets __cause__, and from None hides the context.", "error.__traceback__ and the traceback module give the frames and the text, and logging.exception is the usual tool in larger programs.", "assert states an assumption, and raises AssertionError if it is false.", "Assertions vanish under python -O, so never use them for user input or for anything that must run in production."],
  next: { id: "m17-groups-cleanup", connection: "You can chain and read errors. The last lesson covers several errors at once, safe clean-up, and the habits that make error handling good." },
  references: [{ title: "Python tutorial: exception chaining", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/errors.html#exception-chaining", note: "raise from and from None." }, { title: "traceback: print or retrieve a stack traceback", author: "Python Software Foundation", url: "https://docs.python.org/3/library/traceback.html", note: "extract_tb, format_exc and print_exc." }, { title: "The assert statement", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/simple_stmts.html#the-assert-statement", note: "What assert does, and what -O changes." }],
});
