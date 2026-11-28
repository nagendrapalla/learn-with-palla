import { review, q, qs } from "./_kit.js";

export default review({
  id: "m07-review", module: 7,
  title: "Module 7 review: check yourself and build a safe calculator",
  intro: "You have finished the four lessons of Module 7. This page pulls them together: a recap, a program that asks until it gets valid input, a real-world case about error messages, and a quiz.",
  objectives: ["Recall the main ideas of Module 7 without looking back", "Build a program that reads input until it is valid and handles a division by zero", "See how easy-to-dismiss error messages contributed to a series of accidents", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m07-errors-exceptions", "m07-try-except", "m07-raise-custom", "m07-best-practices"],
  notes: ["A syntax error stops a program before it runs, and an exception is raised on a line. Read a traceback from the bottom. Exceptions form a family tree.", "try holds risky code, except names the type, else runs on success and finally always runs. Order handlers from specific to general.", "raise stops a function with an error of your choosing. A bare raise re-raises. A custom exception inherits from Exception and is named …Error.", "Catch narrowly, keep try small, never swallow errors, and write useful messages. Prefer try when failure is unusual."],
  project: {
    short: "a safe calculator", block: {
      title: "Safe division calculator",
      goal: "Write a program that asks for two numbers, asking again if the text is not a number, and then prints the first divided by the second, or a message if the second is zero.",
      requirements: ["Starts with a docstring", "Has a function read_number(label) that keeps asking until float() works, and returns the number", "Prints Please type a number after each invalid answer", "Handles ZeroDivisionError with try and except, and prints Cannot divide by zero", "Prints the result in the form 10.0 / 4.0 = 2.5 when it works, using else"],
      steps: ["Write read_number with a while True loop and a try around float.", "Call it twice, for the two numbers.", "Put the division in a try with except ZeroDivisionError.", "Print the result in the else block."],
      starter: { filename: "calculator.py", code: `"""..."""\n\n# Write read_number(label), then use it twice.\n` },
      stretch: ["Ask which operation to perform, and handle an unknown one by raising ValueError.", "Let the person keep calculating until they type quit.", "Replace the message with a custom exception, and catch that instead."],
      solution: { filename: "calculator.py", stdin: "ten\n10\n4\n", output: "First number?\nPlease type a number\nFirst number?\nSecond number?\n10.0 / 4.0 = 2.5", code: `"""Divide two numbers, asking again until each one is valid."""


def read_number(label):
    """Keep asking until the person types a number, and return it."""
    while True:
        print(label)
        text = input()
        try:
            return float(text)
        except ValueError:
            print("Please type a number")


first = read_number("First number?")
second = read_number("Second number?")

try:
    result = first / second
except ZeroDivisionError:
    print("Cannot divide by zero")
else:
    print(f"{first} / {second} = {result}")` },
      solutionNote: "The try around float catches only the one error it expects, and the try around the division covers only the division. The result is printed in else, so a bug in the printing could not be mistaken for a division error. There are many correct answers.",
    },
  },
  real: {
    lead: "Handling errors is partly about code and partly about people: who sees a message, and what they do with it. This module helps in four everyday ways.",
    helps: [
      { title: "Programs that recover", text: "Handling expected failures, such as a bad number or a missing file, keeps a program useful instead of crashing." },
      { title: "Errors that point to the cause", text: "Specific exceptions and clear messages cut the time it takes to find a bug." },
      { title: "Clean-up that always happens", text: "finally and, in Module 9, with ensure that files and connections are closed whatever goes wrong." },
      { title: "Failures that cannot be missed", text: "Raising an exception, instead of returning a code that might be ignored, makes a problem impossible to overlook." },
    ],
    title: "The Therac-25 and the message that could be dismissed",
    text: ["The Therac-25 was a radiation therapy machine. Between 1985 and 1987 it was involved in at least six overdoses of radiation, and in three cases the patient later died. Investigators found many contributing causes, including how the safety checks were designed, and this is only one part of that story.", "One part was how the machine reported problems to its operators. It stopped with a short message such as Malfunction 54, and the operator could press a single key, P, to proceed. In several of the incidents, operators saw a message of that kind, pressed the key, and the treatment continued. In one case the machine stopped again after each press, and the operator pressed it five times before treatment finally stopped.", "A message that is short, easy to dismiss and gives no clear reason is a message that people learn to dismiss. The machine had told them that something was wrong. It had not made it clear how wrong, or made it hard to carry on."],
    takeaway: "An error that can be dismissed with one keystroke will be. Serious failures should stop the work and explain themselves, and an error message should say what happened and what to do.",
    tryIt: ["Look at the error messages in a program you use or wrote. Could a person tell how serious each is?", "Find an except block in your code that only prints or passes, and decide whether the error should be raised instead.", "Rewrite one vague message so that it says what was wrong, with the value that caused it."],
  },
  takeaways: ["A traceback is read from the bottom: the exception and message, then the calls.", "try, except, else and finally each have one job. Keep try small and except narrow.", "raise your own exceptions, and define custom ones for your own domain.", "Never swallow errors, and write messages that help.", "How a failure is reported matters as much as how it is handled."],
  next: { id: "m07-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas, and practise answering them out loud." },
  references: [{ title: "Therac-25", author: "Wikipedia", url: "https://en.wikipedia.org/wiki/Therac-25", note: "A secondary account of the accidents, with its own list of sources." }, { title: "An Investigation of the Therac-25 Accidents", author: "Nancy Leveson and Clark Turner", year: 1993, note: "The standard investigation, published in IEEE Computer." }],
  quiz: [
    q("concept", "Which is a syntax error rather than an exception?", ["int(\"abc\")", "A missing colon after if", "1 / 0", "open(\"nofile\")"], 1, "A syntax error means Python cannot understand the code, so it is found before anything runs. The others are exceptions."),
    q("concept", "Which line of a traceback says what went wrong?", ["The first", "The last", "The longest", "The one with the file name"], 1, "The last line names the exception and gives its message. The lines above show the calls that led there."),
    q("concept", "What does the else block of a try statement do?", ["Runs when an exception was raised", "Runs when no exception was raised in the try block", "Always runs", "Runs first"], 1, "else is for the success path. finally is the one that always runs."),
    q("concept", "What does int(\"abc\") raise?", ["TypeError", "ValueError", "KeyError", "NameError"], 1, "The text is the right type, but its content cannot be a whole number, so it is a ValueError."),
    q("concept", "What does a bare raise inside an except block do?", ["Raises a new exception", "Re-raises the exception being handled", "Ends the program silently", "Does nothing"], 1, "A bare raise sends the current exception on upward, after you have done whatever you wanted to do."),
    q("concept", "What is the usual base class for a custom exception?", ["object", "Exception", "BaseException", "str"], 1, "Exception is the parent of ordinary errors. Inheriting from it lets except Exception catch yours too."),
    q("concept", "Which is the best way to catch an invalid number?", ["except:", "except Exception:", "except ValueError:", "except BaseException:"], 2, "Name the narrowest type that fits, so that unrelated problems are not hidden."),
    qs("A function opens with try: and has except Exception: first, then except ValueError: second.", "Which handler runs when a ValueError is raised?", ["ValueError", "Exception, because it matches first", "Both", "Neither"], 1, "Handlers are tried in order and Exception matches a ValueError, so the specific one is never reached. Put the specific one first."),
    qs("A program asks the user for a number, and sometimes receives text.", "What is a good pattern?", ["A while True loop with try around int and a break on success", "One try with except: pass", "Nothing, people always type numbers", "Check with isalpha only"], 0, "Loop until the conversion works, and tell the person what went wrong each time."),
    qs("A function can fail in a way its caller should handle, for example a negative amount.", "What should it do?", ["Return -1", "Raise a clear exception such as ValueError", "Print an error and carry on", "Return None"], 1, "Raising cannot be ignored by accident, and it carries a message. A code or None can slip through unnoticed."),
    qs("Your except block contains only pass.", "What is the main risk?", ["It is slower", "Errors are hidden, and the program carries on with bad data", "It raises another exception", "It prevents finally from running"], 1, "Swallowing an exception removes the evidence. The program may continue with wrong data and fail later and further away."),
    qs("You must always close a connection, whether or not an error happens.", "Where does the closing code belong?", ["In else", "In finally", "In except", "After the function"], 1, "finally always runs, so the connection is closed whatever happens in the try block."),
    q("advanced", "Why is catching BaseException almost never right?", ["It is slower", "It also catches KeyboardInterrupt and SystemExit, so Ctrl+C would stop working", "It does not exist", "It only catches syntax errors"], 1, "BaseException is the root of the tree and includes exceptions that mean the program should stop."),
    q("advanced", "In the Therac-25 incidents, what was one weakness in how problems were reported?", ["There was no message at all", "A short message could be dismissed with a single key press and the work continued", "Messages were too long to read", "Messages were always correct"], 1, "Operators saw a brief message such as Malfunction 54 and could press P to proceed, so a serious fault could be treated like a minor one."),
    q("advanced", "What is EAFP?", ["Always check before every operation", "Try the operation and handle the failure, rather than checking first", "Ignore all failures", "Raise an error in every function"], 1, "Easier to ask forgiveness than permission: just try, and handle the exception. Python code often prefers it to look-before-you-leap."),
  ],
});
