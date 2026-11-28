import { review, q, qs } from "./_kit.js";

export default review({
  id: "m17-review", module: 17,
  title: "Module 17 review: check yourself and build an order checker",
  intro: "You have finished the three lessons of Module 17. This page pulls them together: a recap, an order checker that uses a family of custom errors and chained causes, a real-world case about why Python gained exception groups, and a quiz.",
  objectives: ["Recall the main ideas of Module 17 without looking back", "Build a program with a family of custom errors, chaining and else", "See what problem led to exception groups", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m17-hierarchy-custom", "m17-chaining-tracebacks", "m17-groups-cleanup"],
  notes: ["Exceptions form a tree under BaseException. Catch narrowly, list specific classes first, and give your own errors a common parent. Errors travel up the call stack.", "raise from sets the cause, from None hides it. Tracebacks can be read and formatted in code. assert checks internal assumptions and vanishes under -O.", "ExceptionGroup and except* handle several errors at once. try, except, else and finally each have a job. Never swallow errors silently."],
  project: {
    short: "an order checker", block: {
      title: "Order checker",
      goal: "Write a function that checks an order, and a loop that reports on a list of orders. It uses a small family of custom errors, and keeps the original cause when it rewrites an error.",
      requirements: ["Starts with a docstring, and each class and function has one", "OrderError(Exception) is the base, with MissingFieldError and BadQuantityError below it", "check(order) raises MissingFieldError with the name of the first absent field, out of item and quantity", "A quantity that is not a whole number raises BadQuantityError from the original ValueError, and one that is zero or less raises BadQuantityError", "The loop uses except MissingFieldError first, then except OrderError, and an else clause for the accepted orders", "The report of a rejected order shows the type of its cause, or none"],
      steps: ["Write the three exception classes.", "Write check, with the field test first, then the conversion inside try, and the range test last.", "Raise the new error with from, so that the cause is kept.", "Write the loop, with the more specific except clause first.", "Run it on the four orders, and compare."],
      starter: { filename: "orders.py", code: `"""..."""\n\n\nclass OrderError(Exception):\n    ...\n\n\ndef check(order):\n    ...\n\n\nORDERS = [\n    {"item": "pen", "quantity": "3"},\n    {"item": "book"},\n    {"item": "bag", "quantity": "lots"},\n    {"item": "cup", "quantity": "0"},\n]\n` },
      stretch: ["Collect every problem with an order and raise one ExceptionGroup.", "Add a note with add_note that says which order number failed.", "Log the rejected orders with traceback.format_exc."],
      solution: { filename: "orders.py", output: "accepted: pen 3\nmissing field: quantity\nrejected: quantity 'lots' is not a whole number | cause: ValueError\nrejected: quantity must be positive | cause: none", code: `"""Check orders, using a family of custom errors with chained causes."""


class OrderError(Exception):
    """The base of every problem with an order."""


class MissingFieldError(OrderError):
    """A required field is absent."""


class BadQuantityError(OrderError):
    """The quantity cannot be used."""


def check(order):
    """Return (item, quantity), or raise an OrderError."""
    for field in ("item", "quantity"):
        if field not in order:
            raise MissingFieldError(field)
    try:
        quantity = int(order["quantity"])
    except ValueError as error:
        raise BadQuantityError(f"quantity {order['quantity']!r} is not a whole number") from error
    if quantity <= 0:
        raise BadQuantityError("quantity must be positive")
    return order["item"], quantity


ORDERS = [
    {"item": "pen", "quantity": "3"},
    {"item": "book"},
    {"item": "bag", "quantity": "lots"},
    {"item": "cup", "quantity": "0"},
]

for order in ORDERS:
    try:
        item, quantity = check(order)
    except MissingFieldError as error:
        print("missing field:", error)
    except OrderError as error:
        cause = type(error.__cause__).__name__ if error.__cause__ else "none"
        print("rejected:", error, "| cause:", cause)
    else:
        print("accepted:", item, quantity)` },
      solutionNote: "The specific handler comes before the general one. The else clause keeps the success code out of the try block, and from error keeps the original ValueError reachable. There are many correct answers.",
    },
  },
  real: {
    lead: "Error handling was designed around one error at a time. Programs that do many things at once need to report many errors at once, and Python’s own authors had to extend the language for it. This module helps in four everyday ways.",
    helps: [
      { title: "Errors that explain themselves", text: "A family of custom errors with clear names lets a reader see the problem from the type alone." },
      { title: "No lost information", text: "Chaining with raise from keeps the original cause when you make a message friendlier." },
      { title: "Safe clean-up", text: "try, else and finally, and context managers, make sure that resources are released." },
      { title: "Debugging with evidence", text: "Tracebacks, notes and logging give the next person the facts they need." },
    ],
    title: "Why Python needed exception groups",
    text: ["PEP 343 gave the language the with statement, and PEP 654, the proposal for exception groups, solved a different problem. It is marked for Python 3.11. Its starting point is that the interpreter can only propagate one exception at a time. Chaining, from an earlier proposal, links related errors, but it gave no native way to carry several unrelated errors together, such as those raised by concurrent tasks.", "The PEP lists libraries that had worked around the gap. asyncio.gather either raised the first error, or returned the errors among the results. The Trio library had a container type called MultiError. And the atexit module re-raised only the exception of the last callback that failed. The proposal was an ExceptionGroup built-in type to hold the errors, and a new syntax, except*, that handles the members of a group that match, and lets the rest continue.", "That is the feature in the last lesson of this module. The page is marked as historical, and the current description lives in the Python documentation."],
    takeaway: "A language feature often arrives because several libraries had each invented their own workaround. When you see the same awkward pattern in many places, a feature is probably on the way, or already here.",
    tryIt: ["Read the section on exception groups in the Python documentation, and run its examples.", "Find a place in your code where only the first of several failures is reported, and think about how to report all of them.", "Add a custom base exception to a small project of yours, and make its errors inherit from it."],
  },
  takeaways: ["The exception hierarchy lets you catch a family, so order the except clauses from specific to general.", "Custom errors share a base class, carry data, and are chained with raise from.", "Tracebacks can be read in code, and assert is for internal assumptions only.", "ExceptionGroup and except* report several errors together, and try, else and finally each have a job.", "Catch narrowly, keep the try block small, and never swallow errors silently."],
  next: { id: "m17-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas, and practise answering them out loud." },
  references: [{ title: "PEP 654: exception groups and except*", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0654/", note: "The motivation for exception groups, with the asyncio.gather, Trio and atexit examples." }],
  quiz: [
    q("concept", "Which class do nearly all errors inherit from?", ["BaseException only", "Exception", "RuntimeError", "object only"], 1, "Exception, which in turn inherits from BaseException."),
    q("concept", "Why should a custom exception inherit from Exception?", ["So that it is faster", "So that ordinary except Exception handlers catch it, and Ctrl+C is left alone", "Because Python requires it", "So that it has a message"], 1, "BaseException is for signals such as KeyboardInterrupt."),
    q("concept", "What does raise X from Y set?", ["X.__context__", "X.__cause__ to Y", "Y.__cause__ to X", "Nothing"], 1, "It records Y as the direct cause of X."),
    q("concept", "When does the else clause of try run?", ["Always", "Only if the try block raised nothing", "Only if an error occurred", "Before the try block"], 1, "It holds code that depends on the success of the try block."),
    q("concept", "What does finally do?", ["Runs only after an error", "Runs always, whether or not there was an error", "Catches errors", "Replaces else"], 1, "It is for clean-up."),
    q("concept", "What does the -O option do to assert statements?", ["Makes them stricter", "Removes them", "Logs them", "Nothing"], 1, "Assertions are not run, so never use them for user input."),
    q("concept", "In which Python version were ExceptionGroup and except* added?", ["3.8", "3.9", "3.10", "3.11"], 3, "PEP 654 is marked for Python 3.11."),
    qs("You write except Exception: before except KeyError: in one try. A KeyError is raised.", "Which handler runs?", ["The KeyError one", "The Exception one", "Both", "Neither"], 1, "The first matching clause wins, and Exception matches every error that it covers."),
    qs("A function catches ValueError and raises ConfigError(\"bad value\") with no from. A developer later finds it hard to see what the original problem was.", "What should the function do?", ["Use a bare except", "Write raise ConfigError(...) from error", "Print the traceback and continue", "Use assert"], 1, "from error keeps the original as the cause, so the traceback shows both."),
    qs("A program checks user input with assert, and a customer runs it with python -O. Bad input gets through.", "What went wrong?", ["The input was too long", "assert statements are removed under -O, so input checks must raise real exceptions", "Python is broken", "The check was too strict"], 1, "Assertions are for internal assumptions, and not for validating input."),
    qs("A with block should ignore a KeyError and nothing else. __exit__ returns True.", "What is the danger?", ["It will be slow", "It suppresses every error, unless it tests the type first", "It will not run", "It needs finally"], 1, "Return True only when the error type is one that you mean to suppress."),
    q("advanced", "What is wrong with return inside a finally block?", ["It is a syntax error", "It discards any error that was on its way out", "It runs twice", "It is slow"], 1, "The error disappears without a trace."),
    q("advanced", "Which of these did PEP 654 point to as a problem before exception groups?", ["Python had no classes", "The interpreter could propagate only one exception at a time, so unrelated errors from concurrent tasks could not travel together", "try had no finally", "assert did not exist"], 1, "asyncio.gather, Trio and atexit each had their own workaround."),
    q("advanced", "What does a bare raise inside an except block do?", ["Raises a new generic error", "Re-raises the error being handled, with its traceback", "Ends the program", "Clears the error"], 1, "It keeps the original traceback."),
  ],
});
