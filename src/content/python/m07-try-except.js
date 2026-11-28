// Module 7, Lesson 38: Catching exceptions: try, except, else and finally.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m07-try-except", n: 38, module: 7,
  title: "Catching exceptions: try, except, else and finally",
  subtitle: "The try, except, else and finally blocks, and handling several exceptions",
  intro: "Catching an exception lets a program recover from a problem instead of stopping: ask again for a number, skip a bad record, use a default. Python gives four blocks for this, each with its own job, and knowing which is for what is most of the skill.",
  objectives: ["Write a try and except that handles a specific exception", "Use the exception object to report what happened", "Handle several exception types, in one handler or in separate ones", "Use else for the success path and finally for clean-up", "Retry input until it is valid"],
  parts: [
    part("basic", "try and except", 3,
      p("Put the code that might fail in a try block, and the code that handles the failure in an except block that names the exception type. If nothing goes wrong, the except block is skipped. If the named exception is raised, the rest of the try block is abandoned, and the except block runs."),
      code(`try:
    number = int("abc")
    print("converted")
except ValueError:
    print("That is not a number")
print("carrying on")`, `That is not a number
carrying on`, { filename: "basic.py", note: "The print inside try never ran, because int raised an exception before it." }),
      p("Add as error to get the exception object, which holds the message. str(error) is the message."),
      code(`try:
    {"a": 1}["b"]
except KeyError as error:
    print("Missing key:", error)`, "Missing key: 'b'", { filename: "asname.py" }),
    ),
    part("several", "More than one exception", 3,
      p("A try can have several except blocks, tried in order, and the first that matches runs. To handle different types the same way, list them in a tuple."),
      code(`def convert(value):
    try:
        return 10 / int(value)
    except ValueError:
        return "not a number"
    except ZeroDivisionError:
        return "zero"

print(convert("5"), convert("x"), convert("0"))`, "2.0 not a number zero", { filename: "several.py" }),
      code(`for item in ["3", "x", None]:
    try:
        print(int(item))
    except (ValueError, TypeError):
        print("cannot convert", item)`, `3
cannot convert x
cannot convert None`, { filename: "tuple.py", note: "int(None) is a TypeError, and int(\"x\") a ValueError. The tuple catches either." }),
      warn("Put the narrow types before the broad ones", "except Exception first would catch everything, and the more specific handlers below it could never run. Order from the most specific to the most general."),
    ),
    part("else-finally", "else and finally", 4,
      p("else runs only when the try block finished without an exception, and it is the right place for code that should follow success, so that the try covers only the risky line. finally runs always, whether there was an exception or not, even if the block exits with return. It is for clean-up."),
      code(`def load(text):
    try:
        value = int(text)
    except ValueError:
        print("bad input")
    else:
        print("got", value)
    finally:
        print("done with", text)

load("7")
load("x")`, `got 7
done with 7
bad input
done with x`, { filename: "elsefinally.py" }),
      table(["Runs when"], ["try", "Always starts here"], ["except", "A matching exception was raised in the try block"], ["else", "The try block finished with no exception"], ["finally", "Always, last, whatever happened"]),
      under("finally survives a return", p("Even if the try block returns, finally still runs before the function actually leaves. That is why it is trusted for closing files and releasing locks. Module 9 shows the with statement, which does the same job more neatly for files.")),
    ),
    part("retry", "Asking again", 2,
      p("A common pattern is to keep asking until the answer is usable: a loop, a try, and a break on success."),
      code(`while True:
    text = input()
    try:
        age = int(text)
    except ValueError:
        print("Please type a number")
    else:
        break
print("Age:", age)`, `Please type a number
Please type a number
Age: 30`, { filename: "retry.py", stdin: "abc\n-\n30\n", note: "Type abc, then -, then 30." }),
    ),
  ],
  mistakes: [
    t("A bare except:", "It catches everything, including Ctrl+C. Name the exception."),
    t("Putting too much in the try block", "Wrap only the line that can fail, and put the rest in else."),
    t("Putting a broad handler first", "The specific ones below it will never run."),
    t("Ignoring the exception silently", "except: pass hides bugs. At least report it."),
    t("Forgetting that the try block stops at the exception", "Lines after the failing one do not run."),
  ],
  exercises: [
    ex("predict-flow", "predict", "Which blocks run?", "What does this print?",
      `try:
    print("a")
    print(1 / 0)
    print("b")
except ZeroDivisionError:
    print("c")
else:
    print("d")
finally:
    print("e")`, `a
c
e`, ["The try block stops at the division."],
      `try:
    print("a")
    print(1 / 0)
    print("b")
except ZeroDivisionError:
    print("c")
else:
    print("d")
finally:
    print("e")`, "a prints, then the division raises, so b and d are skipped. The handler prints c, and finally always prints e.", { filename: "e1.py" }),
    ex("predict-order", "predict", "Which handler?", "What does this print?",
      `try:
    int("x")
except Exception:
    print("general")
except ValueError:
    print("specific")`, "general", ["Handlers are tried in order."],
      `try:
    int("x")
except Exception:
    print("general")
except ValueError:
    print("specific")`, "The first matching handler wins, and Exception matches ValueError, so the specific one is never reached.", { filename: "e2.py" }),
    ex("fix-bare", "fix", "A handler that is too wide", "This catches every possible problem. Change it so that it catches only the exception that int raises for text that is not a number.",
      `try:
    n = int("abc")
except:
    print("bad")`, "bad", ["The exception for a bad value."],
      `try:
    n = int("abc")
except ValueError:
    print("bad")`, "Naming the type means that other errors, such as a typo that raises a NameError, are not hidden.", { filename: "e3.py", verify: false, reason: "The starting code works but is too wide." }),
    ex("complete-else", "complete", "The success path", "Replace the underscore with the keyword so that Converted is printed only when no exception was raised.",
      `try:
    n = int("5")
except ValueError:
    print("bad")
___:
    print("Converted", n)`, "Converted 5", ["It is the same word as in an if statement."],
      `try:
    n = int("5")
except ValueError:
    print("bad")
else:
    print("Converted", n)`, "else after the except blocks runs only when the try block raised nothing.", { filename: "e4.py" }),
    ex("build-safeint", "build", "A safe conversion", "Write safe_int(text, default=0) that returns int(text), or the default when the text is not a valid whole number. Check it with the pack’s tests.",
      `def safe_int(text, default=0):
    ...

print(safe_int("12"), safe_int("x"), safe_int("x", -1))`, "12 0 -1", ["Catch ValueError, and return the default from the handler."],
      `def safe_int(text, default=0):
    """Return int(text), or default if it is not a whole number."""
    try:
        return int(text)
    except ValueError:
        return default

print(safe_int("12"), safe_int("x"), safe_int("x", -1))`, "Because the try covers one line, nothing else can be mistaken for a bad number.", { filename: "e5.py", starter: `def safe_int(text, default=0):\n    """Return int(text), or default if it is not a whole number."""\n    ...`, tests: `def test_valid(self):\n    self.assertEqual(ex.safe_int("12"), 12)\n\ndef test_invalid_uses_default(self):\n    self.assertEqual(ex.safe_int("x"), 0)\n\ndef test_custom_default(self):\n    self.assertEqual(ex.safe_int("x", -1), -1)\n\ndef test_decimal_text_is_invalid(self):\n    self.assertEqual(ex.safe_int("3.5", 99), 99)` }),
    ex("challenge-retry", "challenge", "Ask until valid", "Read lines with input() until one is a whole number greater than zero, and then print it. With the lines abc, -4 and 7 typed, it should print 7. Use a loop, try, except and else.",
      `# loop, try, check`, "7", ["A negative number is a valid int but not acceptable: check it after converting.", "Use continue, or an if, to ask again."],
      `while True:
    try:
        n = int(input())
    except ValueError:
        continue
    if n > 0:
        break
print(n)`, "A bad conversion goes back to the top of the loop. A valid number that is not positive also loops, and a good one breaks out.", { filename: "e6.py", stdin: "abc\n-4\n7\n" }),
  ],
  takeaways: ["try holds the risky code and except handles a named exception. Skip the except block when nothing goes wrong.", "as name gives the exception object, and a tuple of types handles several the same way.", "Order the except blocks from the most specific to the most general.", "else runs on success and finally always runs, for clean-up.", "Keep the try block small, and never swallow errors silently."],
  next: { id: "m07-raise-custom", connection: "You can catch exceptions that Python raises. Next you raise your own, and define new kinds." },
  references: [{ title: "Python tutorial: handling exceptions", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/errors.html#handling-exceptions", note: "try, except, else and finally." }],
});
