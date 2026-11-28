// Module 7, Lesson 40: Handling errors well.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m07-best-practices", n: 40, module: 7,
  title: "Handling errors well",
  subtitle: "Exception handling best practices",
  intro: "Knowing the syntax of try and except is easy. Knowing when to use it, and when not to, takes judgement. This lesson gathers the habits that experienced programmers share, from catching narrowly to never hiding a failure, and ends with the question of whether to ask permission or ask forgiveness.",
  objectives: ["Catch specific exceptions, around as little code as possible", "Explain why swallowing errors is dangerous", "Choose between checking first and trying and handling", "Use finally for clean-up and else for the success path", "Report errors in a way that helps whoever reads them"],
  parts: [
    part("rules", "Habits that pay off", 4,
      ol_rules(),
      code(`def parse_price(text):
    """Return the price as a float, or None if it cannot be read."""
    try:
        return float(text.replace(",", ""))
    except ValueError:
        return None

print(parse_price("1,200.50"), parse_price("n/a"))`, "1200.5 None", { filename: "narrow.py", note: "The try covers one expression and the handler names one type. A typo elsewhere would not be hidden." }),
    ),
    part("swallow", "Do not swallow errors", 3,
      p("An except block that does nothing, or just says something went wrong, turns a visible failure into an invisible one, and the program then carries on with bad data. If you cannot do anything useful, let the exception travel upward, where something better placed may handle it."),
      code(`# Bad: hides every problem
try:
    total = int("12") + int("x")
except Exception:
    pass`, undefined, { filename: "swallow.py", verify: false, reason: "A bad example, shown on purpose." }),
      p("When you do catch, do something useful: use a sensible default and say so, ask again, record the details, or convert to a clearer exception of your own. Module 20 shows the logging module, the proper way to record what happened."),
      code(`def percent(part, whole):
    try:
        return part / whole * 100
    except ZeroDivisionError:
        return 0.0

print(percent(1, 4), percent(3, 0))`, "25.0 0.0", { filename: "default.py", note: "A zero total has a sensible answer here, 0%. Choose a default only when it is truly sensible." }),
    ),
    part("style", "Ask permission or ask forgiveness?", 4,
      p("There are two styles for dealing with something that might fail. Look before you leap (LBYL) checks first with an if. Easier to ask forgiveness than permission (EAFP) just tries it and handles the failure. Python code often prefers EAFP, since the check and the action can disagree if something changes in between, and the try version is usually shorter."),
      code(`data = {"name": "Asha"}

# Look before you leap
if "age" in data:
    age = data["age"]
else:
    age = "unknown"

# Easier to ask forgiveness
try:
    age2 = data["age"]
except KeyError:
    age2 = "unknown"

print(age, age2)`, "unknown unknown", { filename: "styles.py" }),
      p("Neither is always right. Use if when the check is cheap and the missing case is normal and expected, and try when the failure is the exception rather than the rule, or when checking is awkward. For a dictionary, get is simplest of all."),
      under("Exceptions cost something", p("Raising and catching an exception is slower than a simple if, so do not use one for a case that happens on nearly every iteration of a hot loop. For the occasional failure, the cost is trivial, and the clarity is worth it.")),
    ),
    part("cleanup", "Clean up and tell the truth", 3,
      p("finally is the place for clean-up that must happen however the block ends, such as closing a file or releasing a connection. Module 9 shows the with statement, which does it for you."),
      code(`def risky():
    try:
        print("working")
        raise RuntimeError("something broke")
    finally:
        print("clean-up always runs")

try:
    risky()
except RuntimeError as error:
    print("handled:", error)`, `working
clean-up always runs
handled: something broke`, { filename: "cleanup.py" }),
      p("And write error messages for the person who will read them: what happened, what the value was, and what to do about it. “Invalid input” helps nobody. “Quantity must be a whole number, not '2.5'” does."),
    ),
  ],
  mistakes: [
    t("except: pass", "The most expensive two lines in a program. Name the type and do something."),
    t("A huge try block", "A bug anywhere inside it looks like the error you expected."),
    t("Catching Exception where a specific type is known", "It hides unrelated bugs."),
    t("Using exceptions for normal flow in a hot loop", "Use an if when the case is common."),
    t("Vague messages", "Say what was wrong, with the value."),
  ],
  exercises: [
    ex("predict-narrow", "predict", "Which handler runs?", "What does this print?",
      `def get(d, key):
    try:
        return d[key]
    except KeyError:
        return "missing"

print(get({"a": 1}, "a"), get({"a": 1}, "b"))`, "1 missing", ["Follow each call separately."],
      `def get(d, key):
    try:
        return d[key]
    except KeyError:
        return "missing"

print(get({"a": 1}, "a"), get({"a": 1}, "b"))`, "The first lookup succeeds. The second raises a KeyError, and the handler returns the default.", { filename: "e1.py" }),
    ex("predict-finally", "predict", "Does finally run after return?", "What does this print?",
      `def f():
    try:
        return "from try"
    finally:
        print("cleaning")

print(f())`, `cleaning
from try`, ["finally runs before the function actually leaves."],
      `def f():
    try:
        return "from try"
    finally:
        print("cleaning")

print(f())`, "The return value is worked out, then finally runs and prints, and only then is the value handed to print.", { filename: "e2.py" }),
    ex("fix-swallow", "fix", "Stop hiding it", "This hides every problem. Change it so that it catches only the ValueError that int can raise and prints bad number, and lets any other error through.",
      `try:
    n = int("x")
except Exception:
    pass`, "bad number", ["Name the type and report something."],
      `try:
    n = int("x")
except ValueError:
    print("bad number")`, "A narrow handler that reports the problem is safe. Anything unexpected still reaches you.", { filename: "e3.py", verify: false, reason: "The starting code prints nothing, on purpose." }),
    ex("complete-lbyl", "complete", "Ask first", "Replace the underscores so that the function checks with in first, instead of handling a KeyError.",
      `def get(d, key):
    if key ___ d:
        return d[key]
    return None

print(get({"a": 1}, "b"))`, "None", ["The operator that tests for a key."],
      `def get(d, key):
    if key in d:
        return d[key]
    return None

print(get({"a": 1}, "b"))`, "This is the look-before-you-leap style. d.get(key) does the same job in one call.", { filename: "e4.py" }),
    ex("build-ratio", "build", "A safe ratio", "Write ratio(a, b) that returns a / b, or None when b is zero. Use try and except ZeroDivisionError. Check it with the pack’s tests.",
      `def ratio(a, b):
    ...

print(ratio(6, 3), ratio(1, 0))`, "2.0 None", ["Catch the one exception, and return None from the handler."],
      `def ratio(a, b):
    """Return a / b, or None if b is zero."""
    try:
        return a / b
    except ZeroDivisionError:
        return None

print(ratio(6, 3), ratio(1, 0))`, "Only the division is inside the try, and only ZeroDivisionError is caught.", { filename: "e5.py", starter: `def ratio(a, b):\n    """Return a / b, or None if b is zero."""\n    ...`, tests: `def test_normal(self):\n    self.assertEqual(ex.ratio(6, 3), 2.0)\n\ndef test_zero(self):\n    self.assertIsNone(ex.ratio(1, 0))\n\ndef test_zero_numerator(self):\n    self.assertEqual(ex.ratio(0, 5), 0.0)\n\ndef test_other_errors_not_hidden(self):\n    with self.assertRaises(TypeError):\n        ex.ratio("a", 2)` }),
    ex("challenge-first-valid", "challenge", "First number in a list", "Write first_number(items) that returns the first item that can be converted to an int, as an int, or None if there is none. Use try and except in a loop. For [\"a\", \"4\", \"7\"] it should return 4. Check it with the pack’s tests.",
      `def first_number(items):
    ...

print(first_number(["a", "4", "7"]), first_number(["x"]))`, "4 None", ["Loop, try int(item), return on success, and carry on after an error."],
      `def first_number(items):
    """Return the first item that is a whole number, as an int, or None."""
    for item in items:
        try:
            return int(item)
        except ValueError:
            continue
    return None

print(first_number(["a", "4", "7"]), first_number(["x"]))`, "A failed conversion continues to the next item. The loop ends with None if nothing worked.", { filename: "e6.py", starter: `def first_number(items):\n    """Return the first item that is a whole number, as an int, or None."""\n    ...`, tests: `def test_first_valid(self):\n    self.assertEqual(ex.first_number(["a", "4", "7"]), 4)\n\ndef test_none_valid(self):\n    self.assertIsNone(ex.first_number(["x", "y"]))\n\ndef test_empty(self):\n    self.assertIsNone(ex.first_number([]))\n\ndef test_already_ints(self):\n    self.assertEqual(ex.first_number([3, 4]), 3)` }),
  ],
  takeaways: ["Catch the narrowest exception, around the least code.", "Never swallow an error silently. Handle it usefully or let it travel upward.", "EAFP (try, then handle) and LBYL (check first) are both valid. Prefer try when failure is unusual.", "finally is for clean-up, and else is for the success path.", "Write messages that say what went wrong, with the value."],
  next: { id: "m07-review", connection: "That is the last lesson of the module. Next you review it, take the quiz, see the ideas in a real case, and build a small program." },
  references: [{ title: "Python tutorial: errors and exceptions", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/errors.html", note: "The full chapter." }, { title: "PEP 8: programming recommendations", author: "Guido van Rossum, Barry Warsaw and Alyssa Coghlan", url: "https://peps.python.org/pep-0008/#programming-recommendations", note: "Advice on exception handling." }],
});

function ol_rules() {
  return { type: "list", style: "numbered", items: [t("Catch the narrowest type", "Name ValueError, not Exception, whenever you know which one to expect."), t("Keep the try block small", "Cover only the line that can fail, so that a bug elsewhere is not mistaken for the error you expected."), t("Do something useful in the handler", "Use a default, ask again, log it or raise a clearer exception."), t("Let what you cannot handle pass", "An exception that reaches the top shows the traceback, which is the information you need.")] };
}
