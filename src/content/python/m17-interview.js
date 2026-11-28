import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m17-interview", module: 17,
  title: "Module 17 interview questions: Advanced Exception Handling",
  about: "exception handling",
  basic: [
    a("What is the difference between try, except, else and finally?", "basic", ["try holds the code that may fail. except handles an error of a given type. else runs only if the try block raised nothing. finally runs always, whether or not there was an error, and is used for clean-up."]),
    a("How do you raise an exception, and how do you define your own?", "basic", ["raise ValueError(\"message\") raises one. A custom exception is a class that inherits from Exception, such as class AppError(Exception): pass, and it is raised and caught like a built-in one."]),
    a("What is wrong with a bare except?", "basic", ["It catches everything, including KeyboardInterrupt and SystemExit, so the program cannot be stopped, and it hides bugs. Catch the specific error, or Exception at most."]),
    a("What does assert do?", "basic", ["assert condition, message raises an AssertionError if the condition is false. It documents and checks an internal assumption. It is removed when Python runs with -O, so it must not be used to validate input."]),
    a("What is the root of the exception hierarchy?", "basic", ["BaseException. Nearly all errors inherit from its child Exception. KeyboardInterrupt, SystemExit and GeneratorExit inherit from BaseException directly."]),
  ],
  intermediate: [
    a("Why does the order of except clauses matter?", "intermediate", ["Python uses the first clause whose class matches, and a parent class matches its children. If except Exception comes before except KeyError, the second can never run. Put specific classes first."], code("try:\n    [][0]\nexcept KeyError:\n    print('key')\nexcept LookupError:\n    print('lookup')", "lookup")),
    a("What does raise ... from do?", "intermediate", ["raise New(...) from original sets the new error’s __cause__ to the original, so the traceback says that the original was the direct cause. from None clears the cause and hides the context. It is the way to turn a low-level error into a meaningful one without losing the detail."]),
    a("What is the difference between __cause__ and __context__?", "intermediate", ["__context__ is set automatically to the error being handled when a new one is raised. __cause__ is set explicitly by raise from. The traceback says “direct cause” for the second and “during handling” for the first."]),
    a("How does an exception propagate?", "intermediate", ["If a function does not handle it, the function ends and the error passes to its caller, and so on up the call stack, running finally blocks on the way, until a handler is found or the program stops with a traceback."]),
    a("Why define a base exception class for a library?", "intermediate", ["Callers can catch every error from the library with one except clause, while still catching specific subclasses when they want to. It also keeps the library’s errors separate from the built-in ones."]),
    a("When would you use finally and when a context manager?", "intermediate", ["finally is the general tool for clean-up that must always run. A context manager packages that clean-up with the resource, so users write with and cannot forget it. Prefer a context manager for files, locks and connections."]),
  ],
  advanced: [
    a("What is an ExceptionGroup, and what does except* do?", "advanced", ["Added in Python 3.11, an ExceptionGroup wraps several unrelated exceptions in one, which suits concurrent tasks that fail in different ways. An except* clause handles the members of a group that match its type, and unhandled members are raised again. You cannot mix except and except* in one try."], code("try:\n    raise ExceptionGroup('g', [ValueError('a'), TypeError('b')])\nexcept* ValueError as group:\n    print(len(group.exceptions))\nexcept* TypeError:\n    print('type')", "1\ntype")),
    a("Why is return inside finally dangerous?", "advanced", ["A return in a finally block discards any exception that was on its way out, and replaces the function’s result, so errors vanish without a trace. Avoid return, break and continue in finally."]),
    a("What is EAFP, and how does it differ from LBYL?", "advanced", ["EAFP is easier to ask forgiveness than permission: try the action and handle the error. LBYL is look before you leap: check first. EAFP avoids races between the check and the action, such as a file deleted after you tested that it existed, and it is common in Python. LBYL can be clearer when the failure is common."]),
    a("How do you keep the original traceback when you re-raise?", "advanced", ["Use a bare raise inside the except block, which re-raises the same error with its traceback, or raise New from original when you add meaning. Printing only str(error), or raising a fresh error without from, loses information."]),
    a("What happens to an assertion when Python runs with -O?", "advanced", ["The assert statements are removed from the compiled code, so they are not checked at all. That is why assertions are for internal assumptions that only a bug can break, and not for input checks that must always run."]),
  ],
  takeaways: ["Describe the hierarchy, and why the order of except clauses matters.", "Explain __cause__, __context__, raise from and from None.", "Know what try, except, else and finally each do, and why not to return from finally.", "Describe ExceptionGroup and except*, and add_note.", "Give the main rules of good error handling, and defend them."],
  references: [{ title: "Python tutorial: errors and exceptions", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/errors.html", note: "Handling, raising, chaining and groups." }, { title: "Built-in exceptions", author: "Python Software Foundation", url: "https://docs.python.org/3/library/exceptions.html", note: "The hierarchy and ExceptionGroup." }],
});
