// Module 17, Lesson 93: The exception hierarchy, custom exceptions and propagation.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m17-hierarchy-custom", n: 93, module: 17,
  title: "The exception hierarchy, custom exceptions and how errors travel",
  subtitle: "The exception hierarchy, custom exception classes and exception propagation",
  intro: "In Module 7 you caught errors with try and except. Now that you know about classes and inheritance, you can see what those errors are: a family of classes, arranged in a tree, where catching a parent catches all its children. This lesson shows that tree, how to add your own branch to it, and how an error travels up through the functions that called each other until something handles it.",
  objectives: ["Describe the shape of the built-in exception hierarchy", "Catch a family of errors through a parent class, and order except clauses correctly", "Define your own exception classes, with extra data", "Explain how an exception propagates up the call stack", "Say why you should catch Exception and never BaseException or a bare except"],
  parts: [
    part("tree", "A tree of classes", 4,
      p("Every exception is an object of a class, and all of the classes descend from BaseException. Almost all the errors you meet descend from its child Exception. The few that do not, such as KeyboardInterrupt, SystemExit and GeneratorExit, signal that the program should stop, so ordinary error handling must leave them alone."),
      code(`for cls in [KeyError, ZeroDivisionError, FileNotFoundError, KeyboardInterrupt]:
    print([c.__name__ for c in cls.__mro__])`, `['KeyError', 'LookupError', 'Exception', 'BaseException', 'object']
['ZeroDivisionError', 'ArithmeticError', 'Exception', 'BaseException', 'object']
['FileNotFoundError', 'OSError', 'Exception', 'BaseException', 'object']
['KeyboardInterrupt', 'BaseException', 'object']`, { filename: "tree.py", note: "The MRO of a class lists its parents, so it is also the path up the tree." }),
      table(["Parent of", "Meaning"], ["LookupError", "KeyError, IndexError", "A key or an index was not found"], ["ArithmeticError", "ZeroDivisionError, OverflowError", "A calculation failed"], ["OSError", "FileNotFoundError, PermissionError, TimeoutError", "The operating system reported a problem"], ["ValueError", "UnicodeError", "The right type of value, but an unsuitable one"]),
      p("Because of inheritance, except LookupError catches both a KeyError and an IndexError, and except Exception catches nearly everything. The first matching clause wins, so put the specific ones before the general ones."),
      code(`def describe(action):
    try:
        action()
    except KeyError:
        return "key"
    except LookupError:
        return "lookup"
    except Exception:
        return "other"

print(describe(lambda: {}["x"]))
print(describe(lambda: [][0]))
print(describe(lambda: 1 / 0))`, `key
lookup
other`, { filename: "order.py", note: "A KeyError is also a LookupError, but the first clause matches it first. If the clauses were the other way round, the KeyError one would never run." }),
      warn("Do not catch too much", "A bare except, or except BaseException, also catches KeyboardInterrupt, so the user cannot stop the program with Ctrl+C. Catch Exception at most, and a more specific class whenever you can."),
    ),
    part("custom", "Your own exceptions", 4,
      p("A custom exception is an ordinary class that inherits from Exception. Give it a name that ends in Error, and a docstring. Define a base class for your whole project, and let the specific errors inherit from it, so that callers can catch all of your errors at once, or just one kind."),
      code(`class AppError(Exception):
    """The base of every error raised by this program."""

class ValidationError(AppError):
    def __init__(self, field, message):
        super().__init__(f"{field}: {message}")
        self.field = field
        self.message = message

try:
    raise ValidationError("age", "must be positive")
except AppError as error:
    print(error)
    print(error.field)`, `age: must be positive
age`, { filename: "custom.py", note: "The extra attributes let the code that catches the error act on it, for instance by highlighting the field. Catching AppError caught the ValidationError." }),
      p("Often a class with a docstring and nothing else is enough, because the name carries the meaning."),
      code(`class AppError(Exception):
    """The base of every error raised by this program."""

class InsufficientFundsError(AppError):
    """Raised when a withdrawal is larger than the balance."""

try:
    raise InsufficientFundsError("balance is 10, needed 50")
except AppError as error:
    print(type(error).__name__, error.args)`, "InsufficientFundsError ('balance is 10, needed 50',)", { filename: "plain_custom.py", note: "args holds the arguments that the exception was made with." }),
    ),
    part("propagation", "How an exception travels", 3,
      p("When an error is raised and the function has no handler for it, the function ends, and the error moves on to the function that called it. This repeats, up the chain of calls, until a handler is found. If none is, the program stops and prints a traceback. On the way, finally blocks run, one by one, as each function is left."),
      code(`def inner():
    try:
        raise ValueError("boom")
    finally:
        print("inner cleanup")

def outer():
    try:
        inner()
    finally:
        print("outer cleanup")

try:
    outer()
except ValueError:
    print("handled at the top")`, `inner cleanup
outer cleanup
handled at the top`, { filename: "propagation.py", note: "Neither inner nor outer caught the error. Each only cleaned up, and the error continued upward until the try at the bottom." }),
      p("This is why you do not need to handle every error where it happens. Handle it at the level that knows what to do about it: a low-level function raises, and a higher one decides whether to retry, report or stop."),
    ),
  ],
  mistakes: [
    t("Catching the parent first", "except Exception before except KeyError means the second clause never runs. Put the specific classes first."),
    t("A bare except", "It catches KeyboardInterrupt and SystemExit as well, so the program cannot be stopped. Use except Exception at most."),
    t("Inheriting from BaseException", "Custom errors should inherit from Exception, or from one of its more specific children."),
    t("Handling an error where it cannot be fixed", "A low-level function that cannot decide what to do should let the error through."),
    t("Giving an exception a vague name", "Error or MyException says nothing. InsufficientFundsError says what went wrong."),
  ],
  exercises: [
    ex("predict-catch", "predict", "Which clause runs?", "What does this print?",
      `try:
    [1, 2][5]
except KeyError:
    print("key")
except LookupError:
    print("lookup")
except Exception:
    print("other")`, "lookup", ["IndexError is a kind of LookupError, but not a KeyError."],
      `try:
    [1, 2][5]
except KeyError:
    print("key")
except LookupError:
    print("lookup")
except Exception:
    print("other")`, "An IndexError is a LookupError, so the second clause matches. It is not a KeyError.", { filename: "e1.py" }),
    ex("predict-propagation", "predict", "The order of the clean-ups", "What does this print?",
      `def a():
    try:
        b()
    finally:
        print("a")

def b():
    try:
        raise RuntimeError
    finally:
        print("b")

try:
    a()
except RuntimeError:
    print("caught")`, "b\na\ncaught", ["The error leaves b first, then a, then reaches the try."],
      `def a():
    try:
        b()
    finally:
        print("a")

def b():
    try:
        raise RuntimeError
    finally:
        print("b")

try:
    a()
except RuntimeError:
    print("caught")`, "finally blocks run from the inside out as the error travels up. The handler runs last.", { filename: "e2.py" }),
    ex("fix-order", "fix", "The unreachable handler", "The program prints other, but the first except was meant to catch the missing key and print missing. Fix the order of the clauses.",
      `try:
    {}["x"]
except Exception:
    print("other")
except KeyError:
    print("missing")`, "missing", ["The first matching clause wins.", "The more specific class goes first."],
      `try:
    {}["x"]
except KeyError:
    print("missing")
except Exception:
    print("other")`, "KeyError is more specific than Exception, so it has to come first, or it can never be reached.", { filename: "e3.py", verify: false, reason: "The starting code prints the wrong thing on purpose." }),
    ex("complete-custom", "complete", "A new kind of error", "Replace the underscores so that PaymentError is a custom exception that can be caught as an ordinary Exception. It should print caught: card declined.",
      `class PaymentError(___):
    pass

try:
    raise PaymentError("card declined")
except Exception as error:
    print("caught:", error)`, "caught: card declined", ["Custom errors inherit from the class that nearly all errors share."],
      `class PaymentError(Exception):
    pass

try:
    raise PaymentError("card declined")
except Exception as error:
    print("caught:", error)`, "Inheriting from Exception makes it an ordinary error that except Exception handles.", { filename: "e4.py" }),
    ex("build-withdraw", "build", "An error with data", "Write a class InsufficientFundsError(Exception) whose __init__ takes balance and needed, stores both, and gives a readable message. Then write withdraw(balance, amount) that returns the new balance, or raises the error when amount is more than balance.",
      `class InsufficientFundsError(Exception):
    ...

def withdraw(balance, amount):
    ...

try:
    withdraw(10, 50)
except InsufficientFundsError as error:
    print(error.balance, error.needed)`, "10 50", ["Call super().__init__ with a message, and keep the two numbers as attributes."],
      `class InsufficientFundsError(Exception):
    """Raised when a withdrawal is larger than the balance."""

    def __init__(self, balance, needed):
        super().__init__(f"balance is {balance}, needed {needed}")
        self.balance = balance
        self.needed = needed

def withdraw(balance, amount):
    """Return the balance after a withdrawal."""
    if amount > balance:
        raise InsufficientFundsError(balance, amount)
    return balance - amount

try:
    withdraw(10, 50)
except InsufficientFundsError as error:
    print(error.balance, error.needed)`, "The error carries the numbers, so the code that catches it can show them, or offer a smaller amount.", { filename: "e5.py", starter: `class InsufficientFundsError(Exception):\n    """Raised when a withdrawal is larger than the balance."""\n    ...\n\n\ndef withdraw(balance, amount):\n    """Return the balance after a withdrawal."""\n    ...`, tests: `def test_withdraw(self):\n    self.assertEqual(ex.withdraw(100, 30), 70)\n\ndef test_raises_with_data(self):\n    with self.assertRaises(ex.InsufficientFundsError) as caught:\n        ex.withdraw(10, 50)\n    self.assertEqual((caught.exception.balance, caught.exception.needed), (10, 50))\n\ndef test_is_an_exception(self):\n    self.assertTrue(issubclass(ex.InsufficientFundsError, Exception))\n\ndef test_exact_amount_is_allowed(self):\n    self.assertEqual(ex.withdraw(10, 10), 0)` }),
    ex("challenge-hierarchy", "challenge", "A small family of errors", "Write a base class ConfigError(Exception), and two children MissingKeyError and BadValueError. Write get_port(config) that returns the integer value of config[\"port\"]. It raises MissingKeyError if the key is absent, and BadValueError if the value is not an integer or is outside 1 to 65535. A caller can catch ConfigError for either.",
      `class ConfigError(Exception):
    ...

class MissingKeyError(ConfigError):
    ...

class BadValueError(ConfigError):
    ...

def get_port(config):
    ...

for config in [{"port": "8080"}, {}, {"port": "abc"}, {"port": "70000"}]:
    try:
        print(get_port(config))
    except ConfigError as error:
        print(type(error).__name__)`, "8080\nMissingKeyError\nBadValueError\nBadValueError", ["Check for the key before converting.", "int() raises ValueError for text that is not a number."],
      `class ConfigError(Exception):
    """The base of all configuration errors."""

class MissingKeyError(ConfigError):
    """A required setting is absent."""

class BadValueError(ConfigError):
    """A setting has an unusable value."""

def get_port(config):
    """Return the port as an integer."""
    if "port" not in config:
        raise MissingKeyError("port")
    try:
        port = int(config["port"])
    except ValueError:
        raise BadValueError("port is not a number")
    if not 1 <= port <= 65535:
        raise BadValueError("port is out of range")
    return port

for config in [{"port": "8080"}, {}, {"port": "abc"}, {"port": "70000"}]:
    try:
        print(get_port(config))
    except ConfigError as error:
        print(type(error).__name__)`, "The caller catches the base class and so deals with every kind of configuration problem in one place, and can still tell them apart by type.", { filename: "e6.py", starter: `class ConfigError(Exception):\n    """The base of all configuration errors."""\n\n\nclass MissingKeyError(ConfigError):\n    """A required setting is absent."""\n\n\nclass BadValueError(ConfigError):\n    """A setting has an unusable value."""\n\n\ndef get_port(config):\n    """Return the port as an integer."""\n    ...`, tests: `def test_valid(self):\n    self.assertEqual(ex.get_port({"port": "8080"}), 8080)\n\ndef test_missing(self):\n    with self.assertRaises(ex.MissingKeyError):\n        ex.get_port({})\n\ndef test_not_a_number(self):\n    with self.assertRaises(ex.BadValueError):\n        ex.get_port({"port": "abc"})\n\ndef test_out_of_range(self):\n    with self.assertRaises(ex.BadValueError):\n        ex.get_port({"port": "70000"})\n\ndef test_all_are_config_errors(self):\n    with self.assertRaises(ex.ConfigError):\n        ex.get_port({})` }),
  ],
  takeaways: ["Exceptions are classes in a tree rooted at BaseException, and nearly all errors descend from Exception.", "Catching a parent class catches its children, and the first matching except clause wins, so list specific classes first.", "Never use a bare except. KeyboardInterrupt and SystemExit are not Exceptions, so that they can stop a program.", "A custom exception inherits from Exception, has a clear name ending in Error, and may carry data in attributes.", "An unhandled error travels up the call stack, running finally blocks, until a handler is found or the program stops."],
  next: { id: "m17-chaining-tracebacks", connection: "You know how errors are classified and how they travel. Next you see how to link one error to the cause that produced it, and how to read a traceback in code." },
  references: [{ title: "Built-in exceptions: exception hierarchy", author: "Python Software Foundation", url: "https://docs.python.org/3/library/exceptions.html#exception-hierarchy", note: "The complete tree of built-in exceptions." }, { title: "Python tutorial: user-defined exceptions", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/errors.html#user-defined-exceptions", note: "Defining your own exception classes." }],
});
