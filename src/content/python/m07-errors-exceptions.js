// Module 7, Lesson 37: When things go wrong: errors and exceptions.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m07-errors-exceptions", n: 37, module: 7,
  title: "When things go wrong: errors and exceptions",
  subtitle: "Errors versus exceptions, syntax and runtime errors, tracebacks and the exception hierarchy",
  intro: "Every program meets things it did not expect: a file that is missing, a number that is not a number, a division by zero. Python’s way of reporting them is the exception. This lesson teaches you to read what Python tells you, to know the common exceptions by name, and to see how they fit together.",
  objectives: ["Tell a syntax error from an exception", "Read a traceback from the bottom up", "Name the common built-in exceptions and what causes each", "Describe the exception hierarchy at a high level", "Catch an exception just enough to print its name"],
  parts: [
    part("kinds", "Two kinds of problem", 3,
      p("A syntax error means Python could not understand the code, so it was never run: a missing colon, an unclosed bracket, bad indentation. Lesson 4 explained that these are found at compile time. An exception is different: the code is valid, it starts running, and then something goes wrong at that moment."),
      table(["When found", "Example"], ["Syntax error", "Before the program runs", "print(\"hi\""], ["Exception", "While a line runs", "10 / 0"]),
      p("When an exception is raised and nothing deals with it, Python stops the program and prints a traceback. Learning to read one is a skill worth having early, because it tells you almost everything about the problem."),
      code(`def average(numbers):
    return sum(numbers) / len(numbers)

print(average([]))`, undefined, { filename: "trace.py", verify: false, reason: "Ends in an error on purpose." }),
      code(`Traceback (most recent call last):
  File "trace.py", line 4, in <module>
    print(average([]))
  File "trace.py", line 2, in average
    return sum(numbers) / len(numbers)
ZeroDivisionError: division by zero`, undefined, { lang: "text", filename: "What Python printed", verify: false, reason: "The traceback wording varies a little between versions." }),
    ),
    part("read", "Reading a traceback", 3,
      ol_read(),
      p("Read from the bottom. The last line is the exception’s type and its message: here a ZeroDivisionError, because the list was empty and len gave 0. The lines above it are the chain of calls that led there, with the most recent last, and each shows the file, the line number and the code. The line just above the error is where it happened, and the lines above that are who called it."),
    ),
    part("common", "The exceptions you will meet", 3,
      table(["Raised when", "Example that raises it"],
        ["ValueError", "A value has the right type but a wrong content", "int(\"abc\")"],
        ["TypeError", "An operation gets the wrong type", "\"a\" + 1"],
        ["ZeroDivisionError", "Dividing by zero", "1 / 0"],
        ["IndexError", "A sequence index is out of range", "[1, 2][5]"],
        ["KeyError", "A dictionary key is missing", "{}[\"a\"]"],
        ["NameError", "A name does not exist", "print(missing)"],
        ["AttributeError", "An object has no such attribute or method", "\"a\".push()"],
        ["FileNotFoundError", "A file does not exist", "open(\"no.txt\")"],
        ["ModuleNotFoundError", "An import cannot find the module", "import nothing_here"]),
      p("To see the name of an exception without crashing, you can catch it. try: runs a block and except Exception as error: handles anything that goes wrong in it. The next lesson explains this properly. For now, use it as a way of looking."),
      code(`for text in ["12", "abc"]:
    try:
        print(int(text))
    except Exception as error:
        print(type(error).__name__)`, `12
ValueError`, { filename: "look.py", note: "type(error).__name__ is the plain name of the exception’s type." }),
    ),
    part("hierarchy", "A family of exceptions", 3,
      p("Exceptions form a family tree. ZeroDivisionError is a kind of ArithmeticError, which is a kind of Exception, which is a kind of BaseException. KeyError and IndexError are both kinds of LookupError. Catching a parent type catches all its children, which is useful, and it is why you should name the narrowest type that fits."),
      code(`print(ZeroDivisionError.__mro__[1].__name__)
print(KeyError.__mro__[1].__name__)
print(FileNotFoundError.__mro__[1].__name__)
print(Exception.__mro__[1].__name__)`, `ArithmeticError
LookupError
OSError
BaseException`, { filename: "family.py", note: "__mro__ lists a class and its parents, nearest first, so index 1 is the direct parent." }),
      under("Why most code catches Exception, not BaseException", p("BaseException is the top of the tree, and it includes exceptions that mean the program should stop: KeyboardInterrupt, when you press Ctrl+C, and SystemExit. Exception is the parent of everything that ordinary errors raise. Catching BaseException would trap Ctrl+C too, so it is almost never right.")),
    ),
  ],
  mistakes: [
    t("Reading a traceback from the top", "Start at the last line: it says what went wrong. Then read upward for where."),
    t("Confusing a syntax error with an exception", "A syntax error stops the program before it starts."),
    t("Ignoring the message", "The message often holds the exact value or name that caused the problem."),
    t("Catching everything to make the error go away", "That hides the problem. The next lessons show how to catch precisely."),
  ],
  exercises: [
    ex("predict-name", "predict", "Which exception?", "What does this print? Predict first, and then run it.",
      `try:
    result = [1, 2, 3][10]
except Exception as error:
    print(type(error).__name__)`, "IndexError", ["The list has three items."],
      `try:
    result = [1, 2, 3][10]
except Exception as error:
    print(type(error).__name__)`, "Index 10 is outside a list of three items, so Python raises an IndexError.", { filename: "e1.py" }),
    ex("predict-family", "predict", "Parent or child?", "What does this print?",
      `try:
    {"a": 1}["b"]
except LookupError:
    print("caught a lookup problem")`, "caught a lookup problem", ["KeyError is a kind of LookupError."],
      `try:
    {"a": 1}["b"]
except LookupError:
    print("caught a lookup problem")`, "A handler for a parent type also catches its child types.", { filename: "e2.py" }),
    ex("fix-read", "fix", "Read the traceback", "This program ends in a TypeError. Use the message to find the cause, and fix it so that it prints Total: 15.",
      `price = "10"
print("Total: " + (price + 5))`, "Total: 15", ["The error message says that Python cannot add text and a number.", "Convert price to a number first, and the total to text for joining."],
      `price = 10
print("Total: " + str(price + 5))`, "price was text, so price + 5 failed. With a number, price + 5 is 15, and str turns it into text to join to the label.", { filename: "e3.py", verify: false, reason: "Starting code fails on purpose." }),
    ex("complete-name", "complete", "Print the error’s name", "Replace the underscores so that the program prints ZeroDivisionError.",
      `try:
    print(1 / 0)
except Exception as error:
    print(type(error).___)`, "ZeroDivisionError", ["The attribute that holds the plain name of a type."],
      `try:
    print(1 / 0)
except Exception as error:
    print(type(error).__name__)`, "__name__ gives the class’s own name as text.", { filename: "e4.py" }),
    ex("build-classify", "build", "Name the error", "Write a function error_name(text) that tries to convert the text to an int and returns the name of the exception if it fails, or the word ok if it works. Check it with the pack’s tests.",
      `def error_name(text):
    ...

print(error_name("5"), error_name("five"))`, "ok ValueError", ["Use try, and return from inside the try or the except."],
      `def error_name(text):
    """Return the exception name from int(text), or "ok"."""
    try:
        int(text)
    except Exception as error:
        return type(error).__name__
    return "ok"

print(error_name("5"), error_name("five"))`, "If int succeeds, the function falls through to return \"ok\". If it fails, the handler returns the exception’s name.", { filename: "e5.py", starter: `def error_name(text):\n    """Return the exception name from int(text), or "ok"."""\n    ...`, tests: `def test_valid(self):\n    self.assertEqual(ex.error_name("5"), "ok")\n\ndef test_invalid(self):\n    self.assertEqual(ex.error_name("five"), "ValueError")\n\ndef test_none_is_a_type_error(self):\n    self.assertEqual(ex.error_name(None), "TypeError")` }),
    ex("challenge-parent", "challenge", "Find the parents", "Print the names of the direct parent classes of KeyError and ZeroDivisionError, on one line separated by a space, using __mro__. It should print LookupError ArithmeticError.",
      `# use __mro__[1]`, "LookupError ArithmeticError", ["__mro__ lists a class first and its parents after it."],
      `print(KeyError.__mro__[1].__name__, ZeroDivisionError.__mro__[1].__name__)`, "Index 1 is the nearest parent in each family tree.", { filename: "e6.py" }),
  ],
  takeaways: ["A syntax error stops the program before it runs. An exception is raised while a line runs.", "Read a traceback from the bottom: the type and message first, then the calls that led there.", "Know ValueError, TypeError, ZeroDivisionError, IndexError, KeyError, NameError, AttributeError and FileNotFoundError.", "Exceptions form a family. Catching a parent catches its children, so name the narrowest type.", "Exception is the parent of ordinary errors. Avoid BaseException."],
  next: { id: "m07-try-except", connection: "You can read an error. Next you learn to handle one, so that the program carries on." },
  packTitle: "Module 7: Exception Handling Basics",
  references: [{ title: "Python tutorial: errors and exceptions", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/errors.html", note: "Syntax errors, exceptions and handling them." }, { title: "Built-in exceptions", author: "Python Software Foundation", url: "https://docs.python.org/3/library/exceptions.html", note: "The complete hierarchy." }],
});

function ol_read() {
  return { type: "list", style: "numbered", items: [t("The last line", "Names the exception and gives its message."), t("The line above it", "The line of code where it was raised."), t("The lines further up", "Each call that led there, from the outermost, at the top, to the innermost."), t("The word “most recent call last”", "Tells you the order, with the newest at the bottom.")] };
}
