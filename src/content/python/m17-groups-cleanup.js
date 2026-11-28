// Module 17, Lesson 95: Exception groups, clean-up and best practices.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m17-groups-cleanup", n: 95, module: 17,
  title: "Exception groups, safe clean-up and good habits",
  subtitle: "Exception groups, suppressing exceptions, resource clean-up, exceptions in context managers and best practices",
  intro: "This lesson finishes the topic. First comes a feature from Python 3.11 for the case where several unrelated errors happen at once. Then the full shape of try, the rules for suppressing and cleaning up, how context managers fit in, and a set of habits that separate error handling that helps from error handling that hides bugs.",
  objectives: ["Raise and catch an ExceptionGroup with except*", "Add context to an error with add_note", "Describe what each part of try, except, else and finally does", "Write a context manager that handles errors properly", "Apply a short list of best practices to error handling"],
  parts: [
    part("groups", "Several errors at once", 4,
      p("The interpreter normally handles one error at a time. Concurrent programs, where many tasks run together, can fail in several ways at once, and need to report all of them. Python 3.11 added ExceptionGroup, which wraps a list of errors in one, and a new clause, except*, which handles the matching members of a group."),
      code(`try:
    raise ExceptionGroup("several problems", [ValueError("a"), TypeError("b"), ValueError("c")])
except* ValueError as group:
    print("values:", [str(e) for e in group.exceptions])
except* TypeError as group:
    print("types:", [str(e) for e in group.exceptions])`, `values: ['a', 'c']
types: ['b']`, { filename: "exception_group.py", since: "3.11", note: "Each except* clause receives a smaller group of just the errors it matches, and any that nobody handles are raised again as a group. You cannot mix except and except* in one try." }),
      code(`group = ExceptionGroup("several", [ValueError("a"), TypeError("b"), ValueError("c")])
only_values = group.subgroup(ValueError)
print(type(only_values).__name__, len(only_values.exceptions))`, "ExceptionGroup 2", { filename: "subgroup.py", since: "3.11", note: "subgroup picks out the matching errors, and split gives the matching and the rest as a pair." }),
      p("You will meet exception groups mostly through asyncio’s TaskGroup, in Module 27, and as the way a set of failures is reported together. The idea is worth knowing now."),
    ),
    part("notes", "Adding context with a note", 2,
      p("From Python 3.11 an error can carry notes, which are extra lines of text that the traceback prints after the message. Use add_note in an except block to say what the program was doing, and then raise the same error again."),
      code(`try:
    try:
        int("x")
    except ValueError as error:
        error.add_note("while reading the setting 'limit'")
        raise
except ValueError as error:
    print(error.__notes__)`, "[\"while reading the setting 'limit'\"]", { filename: "notes.py", since: "3.11", note: "A bare raise re-raises the same error, now with its note." }),
    ),
    part("flow", "The full shape of try", 3,
      p("try can have except clauses, an else clause and a finally clause. Each has a job. except handles an error. else runs only if the try block raised nothing, and is the place for the code that depends on its success. finally runs always, whatever happened."),
      code(`def run(value):
    try:
        number = int(value)
    except ValueError:
        print("not a number")
    else:
        print("got", number)
    finally:
        print("done")

run("5")
run("x")`, `got 5
done
not a number
done`, { filename: "flow.py", note: "else keeps the try block small. Only the line that can fail is inside it." }),
      warn("A return in finally swallows errors", "If a finally block runs return, any error that was on its way out is discarded without a trace. Avoid return, break and continue inside finally."),
      code(`def f():
    try:
        return "try"
    finally:
        print("finally")

print(f())`, `finally
try`, { filename: "finally_return.py", note: "finally runs before the function returns, even though return was written first." }),
    ),
    part("cm", "Clean-up and context managers", 3,
      p("For clean-up of a resource, a with statement is better than try and finally, because the resource’s own code does the right thing. A context manager’s __exit__ receives the error, and can decide to suppress it by returning True. Return True only for the errors that you mean to hide."),
      code(`class Ignore:
    def __init__(self, *types):
        self.types = types

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        return exc_type is not None and issubclass(exc_type, self.types)

with Ignore(KeyError):
    {}["missing"]
print("went on")

try:
    with Ignore(KeyError):
        int("x")
except ValueError:
    print("a ValueError is not ignored")`, `went on
a ValueError is not ignored`, { filename: "ignore.py", note: "This is a small version of contextlib.suppress. The test exc_type is not None guards the normal case, where there was no error." }),
    ),
    part("habits", "Good habits", 3,
      ul(
        t("Catch the narrowest error you can handle", "except ValueError says more, and hides less, than except Exception."),
        t("Keep the try block small", "Put only the line that can fail inside it, and the rest in else."),
        t("Never swallow silently", "except: pass hides real bugs. Handle the error, log it, or let it propagate."),
        t("Re-raise with raise", "A bare raise keeps the original traceback. Wrap with raise New from original when you add meaning."),
        t("Raise your own errors for your own rules", "Callers can then catch your class, and nothing else."),
        t("Write helpful messages", "Say what was wrong, and what would be right: port must be between 1 and 65535, got 70000."),
        t("Ask forgiveness, not permission, when it is cleaner", "Python often tries the action and handles the error, which avoids a check that can go stale, as in a file that vanishes between the check and the open."),
      ),
    ),
  ],
  mistakes: [
    t("except: pass", "It hides every error, including the bug you are looking for."),
    t("A large try block", "An error from an unexpected line is caught by a handler written for another. Keep the block to the line that can fail."),
    t("Mixing except and except*", "Python does not allow both in one try statement."),
    t("return inside finally", "It silently discards the error that was on the way out."),
    t("Suppressing everything in __exit__", "Returning True hides every error from the block. Test the type first."),
  ],
  exercises: [
    ex("predict-finally", "predict", "The order of events", "What does this print?",
      `def f():
    try:
        print("try")
        return "result"
    except ValueError:
        print("except")
    else:
        print("else")
    finally:
        print("finally")

print(f())`, "try\nfinally\nresult", ["return inside the try leaves the function, but finally still runs first.", "else only runs if the try block ends normally, not by return."],
      `def f():
    try:
        print("try")
        return "result"
    except ValueError:
        print("except")
    else:
        print("else")
    finally:
        print("finally")

print(f())`, "The return value is kept, finally runs, and then the function returns. The else block is skipped because the try block left through return.", { filename: "e1.py" }),
    ex("predict-group", "predict", "Which handler gets which?", "What does this print?",
      `try:
    raise ExceptionGroup("g", [KeyError("a"), ValueError("b"), KeyError("c")])
except* KeyError as group:
    print(len(group.exceptions))
except* ValueError as group:
    print(len(group.exceptions))`, "2\n1", ["Each clause receives the matching members only."],
      `try:
    raise ExceptionGroup("g", [KeyError("a"), ValueError("b"), KeyError("c")])
except* KeyError as group:
    print(len(group.exceptions))
except* ValueError as group:
    print(len(group.exceptions))`, "The two KeyErrors go to the first clause, and the one ValueError to the second.", { filename: "e2.py", since: "3.11" }),
    ex("fix-swallow", "fix", "The silent failure", "This program hides the real problem and prints done. Fix it so that only the missing key is ignored, and the ZeroDivisionError is not hidden. It should print caught.",
      `data = {}

try:
    data["x"]
    1 / 0
except:
    pass

print("done")`, "caught", ["Handle the KeyError by name.", "Let the other error go, and catch it outside to show that it was not swallowed."],
      `data = {}

try:
    try:
        data["x"]
    except KeyError:
        pass
    1 / 0
except ZeroDivisionError:
    print("caught")`, "Only the expected error is handled, so the bug in the next line is not hidden.", { filename: "e3.py", verify: false, reason: "The starting code prints the wrong thing on purpose." }),
    ex("complete-else", "complete", "The code that depends on success", "Replace the underscores with the clause that runs only if no error was raised. It should print 5, then done.",
      `try:
    number = int("5")
except ValueError:
    print("bad")
___:
    print(number)
finally:
    print("done")`, "5\ndone", ["It sits between except and finally."],
      `try:
    number = int("5")
except ValueError:
    print("bad")
else:
    print(number)
finally:
    print("done")`, "else runs when the try block finishes without an error, before finally.", { filename: "e4.py" }),
    ex("build-ignore", "build", "Ignore only what you name", "Write a context manager class IgnoreErrors that takes any number of exception classes. Inside its with block, errors of those classes are suppressed, and others are not. It must not suppress anything when there is no error.",
      `class IgnoreErrors:
    ...

with IgnoreErrors(KeyError, IndexError):
    [][0]
print("one")

try:
    with IgnoreErrors(KeyError):
        1 / 0
except ZeroDivisionError:
    print("two")`, "one\ntwo", ["__exit__ returns True to suppress, and the result of issubclass is a True or a False.", "exc_type is None when there was no error."],
      `class IgnoreErrors:
    """Suppress errors of the given classes inside a with block."""

    def __init__(self, *types):
        self.types = types

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        return exc_type is not None and issubclass(exc_type, self.types)

with IgnoreErrors(KeyError, IndexError):
    [][0]
print("one")

try:
    with IgnoreErrors(KeyError):
        1 / 0
except ZeroDivisionError:
    print("two")`, "The type test makes it narrow, so a bug of another kind still gets through.", { filename: "e5.py", starter: `class IgnoreErrors:\n    """Suppress errors of the given classes inside a with block."""\n    ...`, tests: `def test_ignores_named_error(self):\n    with ex.IgnoreErrors(KeyError):\n        {}["x"]\n\ndef test_ignores_a_subclass(self):\n    with ex.IgnoreErrors(LookupError):\n        {}["x"]\n\ndef test_other_errors_pass_through(self):\n    with self.assertRaises(ZeroDivisionError):\n        with ex.IgnoreErrors(KeyError):\n            1 / 0\n\ndef test_no_error(self):\n    with ex.IgnoreErrors(KeyError) as manager:\n        value = 5\n    self.assertEqual(value, 5)` }),
    ex("challenge-collect", "challenge", "Run everything, then report all the failures", "Write run_all(tasks) that calls each function in the list, in order, and keeps going when one fails. At the end, if any failed, raise one ExceptionGroup with the message tasks failed that holds all the errors, and otherwise return the list of results. This needs Python 3.11 or newer.",
      `def run_all(tasks):
    ...

def ok():
    return 1

def bad_key():
    {}["k"]

def bad_value():
    int("x")

try:
    run_all([ok, bad_key, bad_value])
except ExceptionGroup as group:
    print(len(group.exceptions), [type(e).__name__ for e in group.exceptions])`, "2 ['KeyError', 'ValueError']", ["Keep two lists, one of results and one of errors.", "ExceptionGroup(message, errors) needs a non-empty list."],
      `def run_all(tasks):
    """Run every task, and report all the failures together."""
    results = []
    errors = []
    for task in tasks:
        try:
            results.append(task())
        except Exception as error:
            errors.append(error)
    if errors:
        raise ExceptionGroup("tasks failed", errors)
    return results

def ok():
    return 1

def bad_key():
    {}["k"]

def bad_value():
    int("x")

try:
    run_all([ok, bad_key, bad_value])
except ExceptionGroup as group:
    print(len(group.exceptions), [type(e).__name__ for e in group.exceptions])`, "A failure does not stop the other tasks, and the caller gets every error in one place. This is the job that ExceptionGroup was designed for.", { filename: "e6.py", since: "3.11", starter: `def run_all(tasks):\n    """Run every task, and report all the failures together."""\n    ...`, tests: `def test_returns_results(self):\n    self.assertEqual(ex.run_all([lambda: 1, lambda: 2]), [1, 2])\n\ndef test_collects_all_errors(self):\n    def bad_key():\n        {}["k"]\n\n    def bad_value():\n        int("x")\n\n    with self.assertRaises(ExceptionGroup) as caught:\n        ex.run_all([lambda: 1, bad_key, bad_value])\n    kinds = [type(e) for e in caught.exception.exceptions]\n    self.assertEqual(kinds, [KeyError, ValueError])\n\ndef test_keeps_running_after_a_failure(self):\n    ran = []\n\n    def fail():\n        raise ValueError\n\n    def later():\n        ran.append("later")\n\n    with self.assertRaises(ExceptionGroup):\n        ex.run_all([fail, later])\n    self.assertEqual(ran, ["later"])` }),
  ],
  takeaways: ["ExceptionGroup, with except*, reports several unrelated errors together. It arrived in Python 3.11.", "add_note attaches extra context to an error, and a bare raise re-raises it with the note.", "try runs the code, except handles an error, else runs on success, and finally always runs. Do not return from finally.", "A context manager’s __exit__ can suppress an error by returning True. Do it only for the types you name.", "Catch narrowly, keep the try block small, never swallow silently, and write messages that help."],
  next: { id: "m17-review", connection: "That completes the lessons. The review checks the whole module, with a mini project, a real-world case and a quiz." },
  references: [{ title: "Built-in exceptions: exception groups", author: "Python Software Foundation", url: "https://docs.python.org/3/library/exceptions.html#exception-groups", note: "ExceptionGroup, subgroup and split." }, { title: "The try statement", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/compound_stmts.html#the-try-statement", note: "except, except*, else and finally." }],
});
