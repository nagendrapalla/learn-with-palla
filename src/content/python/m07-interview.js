import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m07-interview", module: 7,
  title: "Module 7 interview questions: Exception Handling Basics",
  about: "exceptions",
  basic: [
    a("What is an exception?", "basic", ["An event that interrupts the normal flow of a program because something went wrong while it was running, such as dividing by zero. If nothing handles it, the program stops and Python prints a traceback."]),
    a("What is the difference between a syntax error and an exception?", "basic", ["A syntax error means the code is not valid Python, and it is found before the program runs. An exception is raised while valid code is running."]),
    a("How do you handle an exception?", "basic", ["Put the risky code in a try block and the response in an except block that names the exception type. If the exception is raised, the try block is abandoned and the matching handler runs."], code("try:\n    int(\"x\")\nexcept ValueError:\n    print(\"bad\")", "bad")),
    a("What do else and finally do in a try statement?", "basic", ["else runs only if the try block raised nothing. finally runs always, whatever happened, and is for clean-up."]),
    a("Name some common built-in exceptions.", "basic", ["ValueError, TypeError, ZeroDivisionError, IndexError, KeyError, NameError, AttributeError, FileNotFoundError and ModuleNotFoundError."]),
  ],
  intermediate: [
    a("How do you read a traceback?", "intermediate", ["From the bottom. The last line gives the exception type and message. The lines above show the chain of calls that led there, with the most recent last, each with a file, a line number and the code."]),
    a("How do you raise an exception, and how do you re-raise one?", "intermediate", ["Use raise with an exception and a message: raise ValueError(\"age cannot be negative\"). A bare raise inside an except block re-raises the exception currently being handled."]),
    a("How do you define a custom exception?", "intermediate", ["Write a class that inherits from Exception, or from a more specific built-in, and name it with an Error suffix. Often it needs only a docstring."], code("class AppError(Exception):\n    \"\"\"Base error of the app.\"\"\"\n\ntry:\n    raise AppError(\"oops\")\nexcept AppError as error:\n    print(error)", "oops")),
    a("How do you handle several exception types?", "intermediate", ["Use several except blocks, tried in order, or a tuple in one block: except (ValueError, TypeError). Put specific types before general ones."]),
    a("What is wrong with a bare except?", "intermediate", ["It catches everything, including KeyboardInterrupt and SystemExit and any bug you did not expect, so it hides problems and makes the program hard to stop. Catch the narrowest type you can."]),
    a("What is the difference between EAFP and LBYL?", "intermediate", ["Easier to ask forgiveness than permission means trying the operation and handling the exception. Look before you leap means checking with an if first. Python style often prefers EAFP when failure is unusual."]),
  ],
  advanced: [
    a("Does finally run if the try block returns?", "advanced", ["Yes. The return value is worked out, then finally runs, and only then does the function leave. That is why it is trusted for releasing resources."], code("def f():\n    try:\n        return 1\n    finally:\n        print(\"cleanup\")\n\nprint(f())", "cleanup\n1")),
    a("Why does the order of except blocks matter?", "advanced", ["Handlers are tried in order and the first that matches runs. A handler for a parent class, such as Exception, matches its children, so if it comes first the more specific handlers below it can never run."]),
    a("When would you create a custom exception rather than use a built-in one?", "advanced", ["When callers need to tell your application’s problems from others, or to handle one in a particular way. A base exception for the application lets callers catch all your errors, and subclasses let them catch specific ones."]),
    a("Why is swallowing exceptions dangerous?", "advanced", ["Because it removes the evidence of a problem and lets the program continue with bad data, so the failure appears later, somewhere else, and is far harder to diagnose."]),
    a("How should errors be reported to users and to developers?", "advanced", ["Users need a clear message about what went wrong and what to do. Developers need the details: the exception type, the traceback and the values involved, which should be recorded with the logging module. A message that is easy to dismiss, such as the one in the Therac-25 incidents, is a hazard."]),
  ],
  takeaways: ["Exceptions are raised at run time and a traceback is read from the bottom.", "try, except, else and finally, with specific handlers in a sensible order.", "raise for your own errors, and custom exceptions for your own domain.", "Never swallow errors. Report them usefully.", "EAFP is common in Python, and finally is for clean-up."],
  references: [{ title: "Python tutorial: errors and exceptions", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/errors.html", note: "The full chapter." }],
});
