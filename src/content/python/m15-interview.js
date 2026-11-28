import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m15-interview", module: 15,
  title: "Module 15 interview questions: Decorators and Context Managers",
  about: "decorators and context managers",
  basic: [
    a("What is a decorator?", "basic", ["A function that takes a function and returns a function, usually a wrapper that adds behaviour around the original. @decorator above a def is shorthand for name = decorator(name) just after it."], code("def shout(func):\n    def wrapper(*args, **kwargs):\n        return func(*args, **kwargs).upper()\n    return wrapper\n\n@shout\ndef greet():\n    return 'hi'\n\nprint(greet())", "HI")),
    a("When does a decorator run, and when does its wrapper run?", "basic", ["The decorator runs once, when the def statement is executed, usually at import time. The wrapper runs every time the decorated function is called."]),
    a("What is a context manager?", "basic", ["An object that is used in a with statement, and sets something up on entry and cleans it up on exit, however the block ends. Files, locks and connections are typical."]),
    a("Why use with open(...) instead of open and close?", "basic", ["with closes the file even if an error occurs in the block, so the file cannot be left open by mistake. It is shorter and safer than try and finally."]),
    a("What are __enter__ and __exit__?", "basic", ["The two methods of the context-manager protocol. __enter__ runs at the start of the with block, and its return value goes after as. __exit__ runs at the end and receives the error type, value and traceback, or None for each."]),
  ],
  intermediate: [
    a("Why use functools.wraps in a decorator?", "intermediate", ["Without it the decorated function reports the wrapper’s name and docstring. wraps copies the original’s __name__, __doc__ and other details onto the wrapper, and sets __wrapped__ to the original, which helps help(), debugging and tests."]),
    a("How does a decorator with arguments work?", "intermediate", ["It has three layers. The outer function takes the arguments and returns the decorator. The decorator takes the function and returns the wrapper. @repeat(3) calls repeat(3) first, and then applies what it returned to the function."]),
    a("In what order are stacked decorators applied?", "intermediate", ["From the bottom up. The decorator nearest the def wraps the function first, and the ones above wrap the result. When called, the top one runs first."]),
    a("What does returning True from __exit__ do?", "intermediate", ["It suppresses the exception that ended the block, so the program continues after the with statement. Returning False or None lets it propagate. Suppress only the errors you can handle."]),
    a("How does @contextmanager work?", "intermediate", ["It wraps a generator function that yields exactly once. The code before the yield is the set-up, the yielded value goes after as, and the code after the yield is the clean-up. It should be in a finally block so that it runs after an error."], code("from contextlib import contextmanager\n\n@contextmanager\ndef tag(name):\n    print(f'<{name}>')\n    try:\n        yield\n    finally:\n        print(f'</{name}>')\n\nwith tag('p'):\n    print('hi')", "<p>\nhi\n</p>")),
    a("Can a class be a decorator? Can a decorator decorate a class?", "intermediate", ["Yes to both. Any callable can be a decorator, and a class with __init__ taking the function and __call__ running it can keep state in attributes. And a decorator can receive a class and return it, often changed, as in a registry or dataclass."]),
  ],
  advanced: [
    a("What is the difference between a decorator and a context manager, and can one be both?", "advanced", ["A decorator wraps a function or class, and acts at definition time and on every call. A context manager wraps a block of code. contextlib.ContextDecorator lets one object serve as both, and objects made with @contextmanager can also be used as decorators."]),
    a("What happens in a generator-based context manager if the block raises an error?", "advanced", ["The error is raised inside the generator at the yield. If the yield is in a try with a finally, the clean-up runs and the error continues to the caller. If the generator catches the error and does not re-raise it, the error is suppressed."]),
    a("What does ExitStack do?", "advanced", ["It collects any number of context managers, which may only be known at run time, and exits them all in reverse order when the with block ends, even if one fails. stack.enter_context(manager) adds one, and stack.callback adds a plain clean-up function."]),
    a("Why must a decorator be careful about what it does at import time?", "advanced", ["The decorator runs when the module is imported, so slow or failing work there slows or breaks every program that imports it, and in tests. Keep the decorator light and put the real work in the wrapper, or do it lazily."]),
    a("What problems can a decorator cause for tools and readers?", "advanced", ["It can hide the original signature, name and docstring, which wraps mostly repairs, change arguments or results in surprising ways, and make tracebacks longer. Keeping decorators small, single-purpose and well named avoids most of it."]),
  ],
  takeaways: ["Explain a decorator in one sentence, and show the @ shorthand.", "Know why wraps is used, and what the three layers of a decorator with arguments are.", "Say when the decorator runs and when the wrapper does, and the order of stacked decorators.", "Describe __enter__ and __exit__, and what a True return value means.", "Know @contextmanager, suppress and ExitStack, and when to reach for a with statement."],
  references: [{ title: "Python glossary: decorator and context manager", author: "Python Software Foundation", url: "https://docs.python.org/3/glossary.html#term-decorator", note: "The two definitions." }, { title: "contextlib: utilities for with-statement contexts", author: "Python Software Foundation", url: "https://docs.python.org/3/library/contextlib.html", note: "contextmanager, suppress, ExitStack and more." }],
});
