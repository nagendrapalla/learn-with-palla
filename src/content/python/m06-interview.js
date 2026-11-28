import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m06-interview", module: 6,
  title: "Module 6 interview questions: Functions Fundamentals",
  about: "functions",
  basic: [
    a("What is a function, and why use one?", "basic", ["A named block of code that can be called with inputs and can return a result. Functions avoid repetition, give code meaningful names, make testing easier and keep a change in one place."]),
    a("What is the difference between a parameter and an argument?", "basic", ["A parameter is a name in the function definition. An argument is the value you pass when you call it."]),
    a("What does return do?", "basic", ["It ends the function and sends a value back to the caller. A function that never returns a value gives back None."]),
    a("What is the difference between print and return?", "basic", ["print shows a value on the screen and the value is then gone. return gives the value back to the calling code, so it can be stored or used. A function that only prints cannot have its answer reused."]),
    a("How do you give a parameter a default value?", "basic", ["Write it in the definition: def greet(name, greeting=\"Hello\"). The caller may leave it out. Parameters with defaults come after those without."], code("def greet(name, greeting=\"Hello\"):\n    return f\"{greeting}, {name}!\"\n\nprint(greet(\"Asha\"))", "Hello, Asha!")),
  ],
  intermediate: [
    a("What is the difference between positional and keyword arguments?", "intermediate", ["Positional arguments are matched by order, and keyword arguments by name, so their order does not matter. Positional ones must come first in a call."]),
    a("What is the mutable default argument problem?", "intermediate", ["A default is evaluated once, when the function is defined, so a list or dictionary default is shared between calls and keeps changes. The fix is to default to None and create a new object inside the function."], code("def add(item, items=None):\n    if items is None:\n        items = []\n    items.append(item)\n    return items\n\nprint(add(1), add(2))", "[1] [2]")),
    a("How can a function return more than one value?", "intermediate", ["It returns a tuple, as in return a, b, and the caller unpacks it into several names. Python has no special syntax for multiple return values."]),
    a("What are local and global variables?", "intermediate", ["A local variable is created inside a function and exists only during the call. A global variable is created at module level, and a function can read it. To assign to a global from inside a function you must declare it with global, though passing values in and returning them is usually better."]),
    a("What is a lambda, and when would you use one?", "intermediate", ["A small anonymous function made of a single expression. It is used for short callbacks and keys, such as sorted(words, key=lambda w: w[-1]). For anything larger, use def."]),
    a("What is a docstring?", "intermediate", ["A string that is the first statement of a function, class or module. Python stores it in __doc__ and shows it in help(). It documents what the function does, its parameters and its return value."]),
  ],
  advanced: [
    a("What happens when a function assigns to a name that exists globally?", "advanced", ["It creates a new local variable that shadows the global, unless the name is declared global. Doing arithmetic on it before assigning, such as count += 1 with no global, raises an UnboundLocalError."]),
    a("What is recursion, and what are its dangers?", "advanced", ["A function calling itself on a smaller version of the problem, with a base case that stops it. Dangers are a missing base case or a problem that does not shrink, which end in a RecursionError, since CPython limits the depth (1000 by default), and the cost of many stack frames."]),
    a("How is a function an object?", "advanced", ["A function is a value like any other: the name refers to a function object, which can be stored in a data structure, passed to another function or returned. That is what makes key=len and callbacks possible."]),
    a("When would you choose a loop over recursion?", "advanced", ["For simple repetition and counting, where depth could be large, since a loop is cheaper and has no depth limit. Recursion suits naturally nested problems such as trees and directory structures."]),
    a("How can mistakes at the boundary between functions be reduced?", "advanced", ["By naming parameters clearly, stating units and expectations in the docstring, validating inputs where they enter, and testing the function with values at the edges. The Mars Climate Orbiter loss came from two parts of a system that disagreed about units."]),
  ],
  takeaways: ["Define with def, call with brackets, return values rather than printing them.", "Know the argument kinds, and use None for mutable defaults.", "Names inside a function are local. Prefer parameters and return values to global.", "Lambdas are for short keys. Docstrings document functions.", "Recursion needs a base case and a shrinking problem."],
  references: [{ title: "Python tutorial: defining functions", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/controlflow.html#defining-functions", note: "Functions, arguments and defaults." }],
});
