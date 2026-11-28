// Module 15, Lesson 84: Decorators with arguments, stacking and classes as decorators.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m15-decorator-patterns", n: 84, module: 15,
  title: "Decorators with options, stacked decorators and class-based decorators",
  subtitle: "Decorators with arguments, nested decorators, decorator chaining and decorators written as classes",
  intro: "The plain decorator of the last lesson has no settings. Real ones usually do: retry three times, cache at most a hundred results, require this permission. A decorator that takes arguments needs one more layer. This lesson shows that layer, what happens when you stack decorators one above another, and how a class can serve as a decorator when it needs to remember things.",
  objectives: ["Write a decorator that takes arguments, and explain its three layers", "Predict the order in which stacked decorators wrap and run", "Write a retry decorator that handles exceptions", "Write a decorator as a class with __call__", "Choose between a closure and a class for a decorator"],
  parts: [
    part("arguments", "A decorator with arguments", 4,
      p("Writing @repeat(3) is two steps. repeat(3) is an ordinary call, and it must return the real decorator. That decorator is then applied to the function. So a decorator with arguments is a function that returns a decorator that returns a wrapper: three layers."),
      code(`from functools import wraps

def repeat(times):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            result = None
            for _ in range(times):
                result = func(*args, **kwargs)
            return result

        return wrapper

    return decorator

@repeat(3)
def hello():
    print("hi")

hello()`, `hi
hi
hi`, { filename: "repeat.py", note: "repeat(3) returns decorator, which remembers times. @ then applies decorator to hello, giving the wrapper." }),
      table(["Receives", "Returns"], ["repeat(times)", "the option", "the decorator"], ["decorator(func)", "the function", "the wrapper"], ["wrapper(*args, **kwargs)", "the call’s arguments", "the result"]),
      p("A common mistake is to write @repeat without the brackets and the number. Then repeat receives the function as times, and the result is not a decorator. If the decorator has options, always call it."),
    ),
    part("stack", "Stacking decorators", 3,
      p("Several decorators can be placed one above another. They are applied from the bottom up, so the one nearest the def wraps the function first, and the others wrap the result. When the function is called, the outermost wrapper, the top one, runs first."),
      code(`from functools import wraps

def bold(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        return "<b>" + func(*args, **kwargs) + "</b>"

    return wrapper

def italic(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        return "<i>" + func(*args, **kwargs) + "</i>"

    return wrapper

@bold
@italic
def text():
    return "hi"

print(text())`, "<b><i>hi</i></b>", { filename: "stack.py", note: "It is the same as text = bold(italic(text)). italic wrapped text first, then bold wrapped that." }),
      p("The order can change the result, so think about it when you stack decorators such as one that checks permissions and one that records the call. Which should run first?"),
    ),
    part("retry", "A practical example: retry", 3,
      p("Here is a decorator with an option that is useful in real programs, such as when calling a network service that sometimes fails. It tries the function again, up to a limit, and lets the last error through."),
      code(`from functools import wraps

def retry(attempts):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(1, attempts + 1):
                try:
                    return func(*args, **kwargs)
                except ValueError:
                    print(f"attempt {attempt} failed")
                    if attempt == attempts:
                        raise

        return wrapper

    return decorator

calls = {"n": 0}

@retry(3)
def flaky():
    calls["n"] += 1
    if calls["n"] < 3:
        raise ValueError("not yet")
    return "ok"

print(flaky())`, `attempt 1 failed
attempt 2 failed
ok`, { filename: "retry.py", note: "A real retry would also wait between attempts, and catch the kinds of error that are worth repeating. The structure stays the same." }),
    ),
    part("class", "A decorator written as a class", 3,
      p("Any object that can be called can be a decorator. A class whose __init__ takes the function and whose __call__ runs it can keep state in ordinary attributes, which is sometimes clearer than a closure with nonlocal."),
      code(`import functools

class CountCalls:
    def __init__(self, func):
        functools.update_wrapper(self, func)
        self.func = func
        self.count = 0

    def __call__(self, *args, **kwargs):
        self.count += 1
        return self.func(*args, **kwargs)

@CountCalls
def say():
    return "hi"

say()
say()
print(say(), say.count, say.__name__)`, "hi 3 say", { filename: "class_decorator.py", note: "update_wrapper does for an object what wraps does for a function. The count is an attribute that anyone can read." }),
      note("Closure or class", "A function with a closure is shorter, and is the usual choice. Use a class when the decorator has a lot of state, several methods, or you want to read its state from outside."),
    ),
  ],
  mistakes: [
    t("@repeat without brackets", "When a decorator has options, call it: @repeat(3). Otherwise it is given the function in place of the option."),
    t("Missing a layer", "A decorator with arguments needs three: the outer function with the options, the decorator and the wrapper."),
    t("Getting the stacking order wrong", "The bottom decorator is applied first, and the top one runs first when the function is called."),
    t("Retrying everything", "Catch only the errors that make sense to repeat. A TypeError in your own code will not fix itself."),
    t("Forgetting update_wrapper in a class decorator", "Without it the object has no __name__ or docstring of the original."),
  ],
  exercises: [
    ex("predict-stack", "predict", "Which wraps which?", "What does this print?",
      `def a(func):
    def wrapper():
        return "A(" + func() + ")"
    return wrapper

def b(func):
    def wrapper():
        return "B(" + func() + ")"
    return wrapper

@a
@b
def f():
    return "x"

print(f())`, "A(B(x))", ["b wraps f first, then a wraps the result."],
      `def a(func):
    def wrapper():
        return "A(" + func() + ")"
    return wrapper

def b(func):
    def wrapper():
        return "B(" + func() + ")"
    return wrapper

@a
@b
def f():
    return "x"

print(f())`, "f = a(b(f)). The call goes through a’s wrapper first, then b’s, then the function.", { filename: "e1.py" }),
    ex("predict-args", "predict", "How many times?", "What does this print?",
      `def times(n):
    def decorator(func):
        def wrapper(*args, **kwargs):
            return [func(*args, **kwargs) for _ in range(n)]
        return wrapper
    return decorator

@times(2)
def word():
    return "go"

print(word())`, "['go', 'go']", ["times(2) returns the decorator, and the decorator wraps word."],
      `def times(n):
    def decorator(func):
        def wrapper(*args, **kwargs):
            return [func(*args, **kwargs) for _ in range(n)]
        return wrapper
    return decorator

@times(2)
def word():
    return "go"

print(word())`, "The wrapper calls the function n times and collects the results in a list.", { filename: "e2.py" }),
    ex("fix-brackets", "fix", "The missing call", "The program fails with a TypeError when greet is called. Fix the line with the decorator, without changing the decorator.",
      `def shout(times):
    def decorator(func):
        def wrapper():
            return func().upper() + "!" * times
        return wrapper
    return decorator

@shout
def greet():
    return "hi"

print(greet())`, "HI!!", ["shout takes an option and returns the decorator.", "Call it with the number of exclamation marks, which is 2."],
      `def shout(times):
    def decorator(func):
        def wrapper():
            return func().upper() + "!" * times
        return wrapper
    return decorator

@shout(2)
def greet():
    return "hi"

print(greet())`, "@shout(2) first calls shout(2) to get the decorator, then applies it to greet.", { filename: "e3.py", verify: false, reason: "The starting code fails on purpose." }),
    ex("complete-layers", "complete", "The middle layer", "Replace the underscores with the name of the middle function, which receives the decorated function. It should print 6.",
      `def add(n):
    def ___(func):
        def wrapper(x):
            return func(x) + n
        return wrapper
    return ___

@add(1)
def double(x):
    return x * 2

print(double(2) + 1)`, "6", ["The same name appears twice. It is what the outer function returns."],
      `def add(n):
    def decorator(func):
        def wrapper(x):
            return func(x) + n
        return wrapper
    return decorator

@add(1)
def double(x):
    return x * 2

print(double(2) + 1)`, "double(2) is 4, add(1) makes it 5, and the final + 1 gives 6.", { filename: "e4.py" }),
    ex("build-validate", "build", "Check the arguments", "Write a decorator positive_args that raises a ValueError with the message arguments must be positive if any positional argument is zero or negative, and otherwise calls the function. Keep the function’s name with wraps.",
      `from functools import wraps

def positive_args(func):
    ...

@positive_args
def area(w, h):
    return w * h

print(area(2, 3))`, "6", ["Use any(arg <= 0 for arg in args) in the wrapper.", "Raise before calling the function."],
      `from functools import wraps

def positive_args(func):
    """Reject calls with a non-positive positional argument."""
    @wraps(func)
    def wrapper(*args, **kwargs):
        if any(arg <= 0 for arg in args):
            raise ValueError("arguments must be positive")
        return func(*args, **kwargs)

    return wrapper

@positive_args
def area(w, h):
    return w * h

print(area(2, 3))`, "The check lives in one place, and any function can have it by adding a line.", { filename: "e5.py", starter: `from functools import wraps\n\n\ndef positive_args(func):\n    """Reject calls with a non-positive positional argument."""\n    ...`, tests: `def test_passes_good_arguments(self):\n    @ex.positive_args\n    def area(w, h):\n        return w * h\n\n    self.assertEqual(area(2, 3), 6)\n\ndef test_rejects_zero(self):\n    @ex.positive_args\n    def area(w, h):\n        return w * h\n\n    with self.assertRaises(ValueError):\n        area(0, 3)\n\ndef test_keeps_name(self):\n    @ex.positive_args\n    def area(w, h):\n        return w * h\n\n    self.assertEqual(area.__name__, "area")` }),
    ex("challenge-retry", "challenge", "A retry that waits for nothing", "Write a decorator retry(attempts, exceptions=(Exception,)) that calls the function up to attempts times, and returns the first successful result. It retries only when the error is one of exceptions, and lets any other error out at once. After the last failed attempt it raises the last error.",
      `from functools import wraps

def retry(attempts, exceptions=(Exception,)):
    ...

state = {"n": 0}

@retry(3, (KeyError,))
def lookup():
    state["n"] += 1
    if state["n"] < 3:
        raise KeyError("missing")
    return "found"

print(lookup(), state["n"])`, "found 3", ["That is three layers: retry, decorator, wrapper.", "except exceptions: catches a tuple of types."],
      `from functools import wraps

def retry(attempts, exceptions=(Exception,)):
    """Call the function up to attempts times, retrying on the given errors."""
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(1, attempts + 1):
                try:
                    return func(*args, **kwargs)
                except exceptions:
                    if attempt == attempts:
                        raise

        return wrapper

    return decorator

state = {"n": 0}

@retry(3, (KeyError,))
def lookup():
    state["n"] += 1
    if state["n"] < 3:
        raise KeyError("missing")
    return "found"

print(lookup(), state["n"])`, "A bare raise inside except re-raises the error being handled, and an error that is not in the tuple is never caught, so it passes straight out.", { filename: "e6.py", starter: `from functools import wraps\n\n\ndef retry(attempts, exceptions=(Exception,)):\n    """Call the function up to attempts times, retrying on the given errors."""\n    ...`, tests: `def test_succeeds_after_failures(self):\n    state = {"n": 0}\n\n    @ex.retry(3, (KeyError,))\n    def lookup():\n        state["n"] += 1\n        if state["n"] < 3:\n            raise KeyError("missing")\n        return "found"\n\n    self.assertEqual(lookup(), "found")\n    self.assertEqual(state["n"], 3)\n\ndef test_gives_up(self):\n    state = {"n": 0}\n\n    @ex.retry(2, (ValueError,))\n    def always():\n        state["n"] += 1\n        raise ValueError("no")\n\n    with self.assertRaises(ValueError):\n        always()\n    self.assertEqual(state["n"], 2)\n\ndef test_other_errors_are_not_retried(self):\n    state = {"n": 0}\n\n    @ex.retry(3, (KeyError,))\n    def wrong():\n        state["n"] += 1\n        raise TypeError("bug")\n\n    with self.assertRaises(TypeError):\n        wrong()\n    self.assertEqual(state["n"], 1)` }),
  ],
  takeaways: ["A decorator with arguments has three layers: the outer function takes the options and returns the decorator, which takes the function and returns the wrapper.", "Always call a decorator that has options: @repeat(3).", "Stacked decorators are applied from the bottom up, and the top one runs first.", "A retry decorator catches chosen errors, tries again, and re-raises the last one.", "A class with __init__ and __call__ can be a decorator, and update_wrapper keeps the function’s identity."],
  next: { id: "m15-class-decorators", connection: "You can decorate functions in several ways. Next you decorate classes, see the decorators Python provides, and learn the habits that keep decorators healthy." },
  references: [{ title: "PEP 318: decorators for functions and methods", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0318/", note: "The proposal that added the @ syntax." }, { title: "functools.update_wrapper", author: "Python Software Foundation", url: "https://docs.python.org/3/library/functools.html#functools.update_wrapper", note: "Copying a function’s identity to a callable object." }],
});
