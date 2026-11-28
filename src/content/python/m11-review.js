import { review, q, qs } from "./_kit.js";

export default review({
  id: "m11-review", module: 11,
  title: "Module 11 review: check yourself and build a command runner",
  intro: "You have finished the six lessons of Module 11. This page pulls them together: a recap, a small program that uses closures, *args and **kwargs and a dispatch table, a real-world case about how the standard library chooses its parameter kinds, and a quiz.",
  objectives: ["Recall the main ideas of Module 11 without looking back", "Build a program from a closure, a dispatch table and a forwarding function", "See how Python’s own functions use keyword-only and positional-only parameters", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m11-args-kwargs", "m11-parameter-kinds", "m11-scope", "m11-closures", "m11-higher-order", "m11-recursion"],
  notes: ["*args collects positional values into a tuple, **kwargs collects named ones into a dictionary, and the same stars spread them in a call.", "A bare * makes later parameters keyword-only, / makes earlier ones positional-only. Annotations are notes, not rules.", "Names are looked up Local, Enclosing, Global, Built-in. Assignment makes a name local. global and nonlocal rebind outer names.", "A closure keeps the variables it borrows. Functions made in a loop share the loop variable unless you bind it.", "Functions are values, so they can be passed, returned, composed and partly applied with functools.partial.", "Recursion suits nested data and halving problems. Store repeated results, and use a loop when depth depends on the data."],
  project: {
    short: "a command runner", block: {
      title: "Command runner",
      goal: "Write a small command runner. It keeps its commands in a dictionary, runs one by name with whatever arguments it is given, and writes a numbered log line for each run, using a closure to keep the count.",
      requirements: ["Starts with a docstring, and each function has one", "make_logger() returns a log function that prints [1] message, [2] message and so on, and keeps its own count with nonlocal", "A dictionary called COMMANDS maps the names add and greet to functions, and greet has a keyword-only greeting parameter that defaults to Hello", "run(command, *args, **kwargs) logs the call, for example add(2, 3), and returns the command’s result", "An unknown command is logged as unknown command 'name' and run returns None"],
      steps: ["Write make_logger with a count and a nonlocal declaration, and check that it counts.", "Write add and greet, and put them in COMMANDS.", "Write run: look the command up, build the text of the call from args and kwargs for the log, and then call the command with the same arguments.", "Handle the unknown command before the lookup, so it does not raise a KeyError.", "Call run with the three examples and compare the output."],
      starter: { filename: "runner.py", code: `"""..."""\n\n\ndef make_logger():\n    ...\n\n\ndef add(a, b):\n    return a + b\n\n\nCOMMANDS = {"add": add}\n` },
      stretch: ["Add a command that takes any number of numbers, using *numbers.", "Record every result in a list kept inside a second closure.", "Let run accept a default command to use when the name is unknown."],
      solution: { filename: "runner.py", output: "[1] add(2, 3)\n5\n[2] greet('Asha', greeting='Hi')\nHi, Asha!\n[3] unknown command 'shout'\nNone", code: `"""A small command runner built from a closure, a dispatch table and *args."""


def make_logger():
    """Return a function that prints numbered log lines."""
    count = 0

    def log(message):
        nonlocal count
        count += 1
        print(f"[{count}] {message}")

    return log


def add(a, b):
    """Return the sum of two numbers."""
    return a + b


def greet(name, *, greeting="Hello"):
    """Return a greeting for name."""
    return f"{greeting}, {name}!"


COMMANDS = {"add": add, "greet": greet}
log = make_logger()


def run(command, *args, **kwargs):
    """Log and run a command by name, returning its result."""
    if command not in COMMANDS:
        log(f"unknown command {command!r}")
        return None
    shown = ", ".join([repr(arg) for arg in args] + [f"{key}={value!r}" for key, value in kwargs.items()])
    log(f"{command}({shown})")
    return COMMANDS[command](*args, **kwargs)


print(run("add", 2, 3))
print(run("greet", "Asha", greeting="Hi"))
print(run("shout", "x"))` },
      solutionNote: "The dictionary replaces an if chain, the closure holds the count with no global variable, and *args and **kwargs let run forward any call. There are many correct answers.",
    },
  },
  real: {
    lead: "A function’s parameter list is part of its interface, and changing it later can break other people’s code. Python’s own authors faced this, and two language changes came from it. This module helps in four everyday ways.",
    helps: [
      { title: "Clear calls", text: "Keyword-only options make a call explain itself, so a reader does not have to guess what a bare True means." },
      { title: "Freedom to change", text: "Positional-only parameters let you rename a parameter later without breaking callers." },
      { title: "Flexible wrappers", text: "*args and **kwargs let a wrapper forward any call without knowing the details, which is how logging, timing and retry code is written." },
      { title: "Memory without a class", text: "A closure holds a small piece of state and keeps it private." },
    ],
    title: "Keyword-only and positional-only parameters in Python itself",
    text: ["Python 3.0 added keyword-only arguments, described in PEP 3102. Before that, a function could collect extra positional arguments with a star, but an option placed after them could only be taken by gathering all named arguments with two stars and picking the options out by hand. The PEP’s example is a function that accepts any number of words plus a case_sensitive option.", "The standard library uses the result everywhere. You can ask Python for the signature of the built-in sorted, and it reads (iterable, /, *, key=None, reverse=False). The list goes first, by position, and key and reverse must be named.", "Python 3.8 added the other half, the slash, described in PEP 570. The PEP points out that many built-in functions were already documented as positional-only, and that calling them with a keyword failed, but that Python code had no way to say the same. With the slash, an author can mark a parameter positional-only, and can then rename it, or change how it is collected, without breaking callers who could never have used its name."],
    takeaway: "How a parameter may be passed is part of the contract. Choose it on purpose: name the options that need explaining, and use positional-only for the parameters whose name you may want to change.",
    tryIt: ["Run help(sorted) and help(print) and find the star and the slash. Say which parameters can be named.", "Find a function of your own with a True or a number among its arguments, and put a * before the options so that callers must name them.", "Use inspect.signature on a function from a library you use, and list its parameter kinds."],
  },
  takeaways: ["*args and **kwargs collect arguments, and the same stars spread them in a call.", "Parameters may be positional-only, ordinary, variable, keyword-only or variable-keyword, in that order.", "Python looks names up Local, Enclosing, Global, Built-in, and assignment makes a name local.", "A closure keeps its borrowed variables, and functions are values that can be composed and partly applied.", "Parameter kinds are part of a function’s contract with its callers."],
  next: { id: "m11-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas, and practise answering them out loud." },
  references: [
    { title: "PEP 3102: Keyword-only arguments", author: "Talin", url: "https://peps.python.org/pep-3102/", note: "Added in Python 3.0, with the sortwords example." },
    { title: "PEP 570: Python positional-only parameters", author: "Larry Hastings, Pablo Galindo Salgado and others", url: "https://peps.python.org/pep-0570/", note: "Added in Python 3.8, with the reasons for the slash." },
    { title: "sorted", author: "Python Software Foundation", url: "https://docs.python.org/3/library/functions.html#sorted", note: "The function’s documentation and signature." },
  ],
  quiz: [
    q("concept", "What type does *args have inside the function?", ["list", "tuple", "dict", "set"], 1, "The extra positional arguments are collected into a tuple."),
    q("concept", "What does **kwargs hold?", ["A list of names", "A dictionary of the extra named arguments", "A tuple of values", "Nothing, it is only a convention"], 1, "The names become the keys, as strings, and the values are what the caller passed."),
    q("concept", "What does a bare * in a parameter list do?", ["Collects extra arguments", "Makes every later parameter keyword-only", "Multiplies the values", "Makes the parameters optional"], 1, "Parameters after a bare star can only be given by name."),
    q("concept", "What does a / in a parameter list do?", ["Divides the values", "Makes the parameters before it positional-only", "Makes the parameters after it keyword-only", "Starts a comment"], 1, "Parameters before the slash cannot be given by name."),
    q("concept", "In which order does Python look up a name?", ["Global, Local, Built-in, Enclosing", "Local, Enclosing, Global, Built-in", "Built-in, Global, Enclosing, Local", "Enclosing, Local, Global, Built-in"], 1, "LEGB: Local, Enclosing, Global, Built-in."),
    q("concept", "What does nonlocal do?", ["Makes a name global", "Lets an inner function rebind a variable of the enclosing function", "Hides a name", "Deletes a variable"], 1, "It makes assignment refer to the nearest enclosing function’s variable."),
    q("concept", "What is a closure?", ["A function that closes a file", "A function that keeps access to variables of the enclosing scope after it has returned", "A function with no arguments", "A function that cannot be changed"], 1, "The borrowed variables are kept in cells that live as long as the inner function."),
    qs("A function reads count on its first line and has count += 1 further down, with count defined at module level. Calling it fails.", "What is the error?", ["NameError", "UnboundLocalError", "TypeError", "SyntaxError"], 1, "The assignment makes count local in the whole function, so the first line reads a local with no value."),
    qs("You build functions in a loop with callbacks.append(lambda: number * 10) for number in range(3). You expect 0, 10 and 20.", "What do they return when called?", ["0, 10, 20", "20, 20, 20", "0, 0, 0", "An error"], 1, "All three share the loop variable, which is 2 once the loop is over. Bind it with lambda number=number."),
    qs("A wrapper is def wrapper(*args, **kwargs): return func(args, kwargs). The wrapped function fails.", "What is the likely cause?", ["The wrapper has too many parameters", "func receives a tuple and a dictionary as two plain arguments, and the stars are missing in the call", "func is a lambda", "kwargs must be named options"], 1, "In the call, * and ** spread the collected values back out. Write func(*args, **kwargs)."),
    qs("You need a function that turns binary text into a number, with int(text, 2), to use in a map.", "What is the cleanest way?", ["A global variable", "functools.partial(int, base=2)", "A try block", "An if chain"], 1, "partial fixes base=2 and gives back a function that needs only the text."),
    qs("A recursive function that computes Fibonacci numbers by calling itself twice takes seconds for fib(35).", "What is the usual fix?", ["Raise the recursion limit", "Store each answer the first time, so it is not worked out again", "Use a lambda", "Use global"], 1, "The calls overlap, so the same values are worked out over and over. Memoization removes the repeats."),
    q("advanced", "What does print(inspect.signature(sorted)) show, and what does it tell you?", ["Only the parameter names", "(iterable, /, *, key=None, reverse=False): the list is positional, and key and reverse must be named", "That sorted has no parameters", "That sorted is a lambda"], 1, "The slash and the star in the signature show how each parameter may be passed."),
    q("advanced", "Which statement about annotations is true?", ["Python raises an error when a call breaks them", "Python stores them and does not enforce them", "They make the function faster", "They are required for functions"], 1, "Annotations are notes in __annotations__. A separate type checker can use them."),
    q("advanced", "Why might a library author make a parameter positional-only?", ["To make calls slower", "So that the parameter can be renamed later without breaking callers", "Because it is required in Python 3", "So that it can have a default"], 1, "A name that callers cannot use is free to change, which is the reason given in PEP 570."),
  ],
});
