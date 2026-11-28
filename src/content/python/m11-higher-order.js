// Module 11, Lesson 62: Functions as values.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m11-higher-order", n: 62, module: 11,
  title: "Functions as values: higher-order functions, composition and partial",
  subtitle: "First-class functions, higher-order functions, lambda expressions, composition and partial functions",
  intro: "In Python a function is an ordinary value, like a number or a list. You can store it, pass it to another function, return it and put it in a dictionary. Once you see that, a lot of Python falls into place: sorted with a key, callbacks, dispatch tables and decorators are all this one idea. This lesson also shows how to join functions into a chain and how to fix some of a function’s arguments in advance.",
  objectives: ["Explain what it means for functions to be first-class", "Write a higher-order function that takes or returns a function", "Use a lambda expression where it helps, and a def where it does not", "Compose functions into a pipeline", "Fix arguments in advance with functools.partial"],
  parts: [
    part("first-class", "Functions are values", 3,
      p("A def statement makes a function object and gives it a name. The name is just a label, so you can attach other labels to the same function, keep functions in a list or dictionary, and call them from there."),
      code(`def shout(text):
    return text.upper() + "!"

def whisper(text):
    return text.lower() + "..."

styles = {"loud": shout, "quiet": whisper}

for name in ["loud", "quiet"]:
    print(styles[name]("Hello"))`, `HELLO!
hello...`, { filename: "first_class.py", note: "A dictionary of functions is called a dispatch table. It replaces a long if-elif chain." }),
      p("Notice the difference between shout and shout(\"x\"). Without brackets you have the function itself, and with brackets you run it and get its result."),
    ),
    part("higher-order", "Higher-order functions", 3,
      p("A function that takes another function as an argument, or returns one, is called higher-order. You already use some: sorted(words, key=len) and max(items, key=...) take a function. Writing your own is simple."),
      code(`def apply_twice(func, value):
    return func(func(value))

def add_three(n):
    return n + 3

print(apply_twice(add_three, 10))
print(apply_twice(str.upper, "ab"))`, `16
AB`, { filename: "higher.py", note: "apply_twice works with any function that takes one value. str.upper is a method used as a plain function." }),
      p("The standard library offers ready-made higher-order functions, such as map, filter and functools.reduce, and Module 16 studies them. The point here is that a function lets the caller decide part of the behaviour."),
    ),
    part("lambda", "Lambda expressions", 3,
      p("A lambda is a small unnamed function made of one expression. It is handy for a short key or callback that is used once, right where it is written."),
      code(`words = ["pear", "fig", "banana"]
print(sorted(words, key=lambda word: len(word)))
print(sorted(words, key=lambda word: word[-1]))`, `['fig', 'pear', 'banana']
['banana', 'fig', 'pear']`, { filename: "lambda_key.py" }),
      warn("Do not name a lambda", "Writing square = lambda n: n * n gives the function a name, which is what def is for. PEP 8 advises against it, because def shows the name in tracebacks and allows a docstring. Keep lambdas for the unnamed ones that you pass straight in."),
    ),
    part("compose", "Composition: chaining functions", 3,
      p("Composing functions means feeding the result of one into the next. You can do it by hand, or write a helper that does it for you and returns a new function."),
      code(`def compose(*functions):
    def composed(value):
        for function in reversed(functions):
            value = function(value)
        return value

    return composed

shout = compose(str.upper, str.strip)
print(shout("  hello "))
print(compose(len, str.split)("a b c"))`, `HELLO
3`, { filename: "compose.py", note: "As in mathematics, compose(f, g)(x) means f(g(x)), so the last function listed runs first." }),
      p("Small functions that each do one thing and then get composed are easier to test than one large function. Module 16 returns to this."),
    ),
    part("partial", "Fixing some arguments: partial", 3,
      p("functools.partial takes a function and some of its arguments, and gives back a new function that needs only the rest. It is a tidy way to make a specialised version of a general function."),
      code(`from functools import partial

from_binary = partial(int, base=2)
print(from_binary("1010"))

power_of_two = partial(pow, 2)
print(power_of_two(10))

print(from_binary.func is int, from_binary.keywords)`, `10
1024
True {'base': 2}`, { filename: "partial.py", note: "A partial object remembers the function, and its fixed arguments in .func, .args and .keywords." }),
      p("A lambda can do the same job, but partial says what it means, and it keeps the original function’s name and arguments visible when you print it."),
    ),
  ],
  mistakes: [
    t("Calling when you meant to pass", "sorted(words, key=len()) is a TypeError, since len() is called with nothing. Pass len without brackets."),
    t("Naming a lambda", "Use def when the function has a name, because it gives better error messages and a docstring."),
    t("A lambda that is too clever", "If it needs a second look, it needs a name and a def."),
    t("Composing in the wrong order", "With the usual convention, the last function in the list runs first. Check with a small example."),
    t("Expecting partial to check arguments", "A bad argument is only found when the new function is called, not when it is made."),
  ],
  exercises: [
    ex("predict-dispatch", "predict", "Which function runs?", "What does this print?",
      `def double(n):
    return n * 2

def square(n):
    return n * n

actions = {"d": double, "s": square}
print(actions["s"](4), actions["d"](4))`, "16 8", ["Look the function up by key, then call it with 4."],
      `def double(n):
    return n * 2

def square(n):
    return n * n

actions = {"d": double, "s": square}
print(actions["s"](4), actions["d"](4))`, "actions[\"s\"] is the square function, and the brackets that follow call it.", { filename: "e1.py" }),
    ex("predict-compose", "predict", "Order of a chain", "What does this print?",
      `def compose(*functions):
    def composed(value):
        for function in reversed(functions):
            value = function(value)
        return value
    return composed

def add_one(n):
    return n + 1

def double(n):
    return n * 2

print(compose(add_one, double)(5))
print(compose(double, add_one)(5))`, "11\n12", ["The last function listed runs first."],
      `def compose(*functions):
    def composed(value):
        for function in reversed(functions):
            value = function(value)
        return value
    return composed

def add_one(n):
    return n + 1

def double(n):
    return n * 2

print(compose(add_one, double)(5))
print(compose(double, add_one)(5))`, "compose(add_one, double)(5) is add_one(double(5)), which is 11. The other order is double(add_one(5)), which is 12.", { filename: "e2.py" }),
    ex("fix-key", "fix", "Pass it, do not call it", "This should sort the words by length, and prints a TypeError. Fix it.",
      `words = ["pear", "fig", "banana"]
print(sorted(words, key=len()))`, "['fig', 'pear', 'banana']", ["The key must be the function itself.", "Remove the brackets."],
      `words = ["pear", "fig", "banana"]
print(sorted(words, key=len))`, "key expects a function. len() calls it with no argument, which fails.", { filename: "e3.py", verify: false, reason: "The starting code fails on purpose." }),
    ex("complete-partial", "complete", "A specialised function", "Replace the underscores so that from_hex reads a text such as ff as a base-16 number, using partial and int. It should print 255.",
      `from functools import partial

from_hex = partial(int, ___=___)
print(from_hex("ff"))`, "255", ["int(text, base=16) reads text as a number in another base.", "The fixed argument is called base."],
      `from functools import partial

from_hex = partial(int, base=16)
print(from_hex("ff"))`, "partial fixes base=16, and the new function needs only the text.", { filename: "e4.py" }),
    ex("build-apply-all", "build", "Apply a function to a list", "Write apply_all(func, values) that returns a new list with func applied to each value, without using map. apply_all(len, [\"a\", \"bcd\"]) is [1, 3].",
      `def apply_all(func, values):
    ...

print(apply_all(len, ["a", "bcd"]))`, "[1, 3]", ["Build a list in a loop and append func(value) each time."],
      `def apply_all(func, values):
    """Return a list of func(value) for each value."""
    results = []
    for value in values:
        results.append(func(value))
    return results

print(apply_all(len, ["a", "bcd"]))`, "The function decides what happens to each value, and apply_all only loops.", { filename: "e5.py", starter: `def apply_all(func, values):\n    """Return a list of func(value) for each value."""\n    ...`, tests: `def test_len(self):\n    self.assertEqual(ex.apply_all(len, ["a", "bcd"]), [1, 3])\n\ndef test_lambda(self):\n    self.assertEqual(ex.apply_all(lambda n: n * n, [1, 2, 3]), [1, 4, 9])\n\ndef test_empty(self):\n    self.assertEqual(ex.apply_all(str, []), [])` }),
    ex("challenge-pipeline", "challenge", "Build a pipeline", "Write pipeline(*functions) that returns a function which applies the functions in the order given, first to last. pipeline(str.strip, str.title)(\"  ada lovelace \") should be Ada Lovelace.",
      `def pipeline(*functions):
    ...

clean = pipeline(str.strip, str.title)
print(clean("  ada lovelace "))`, "Ada Lovelace", ["Return an inner function that loops over the functions.", "Unlike compose, the first one listed runs first."],
      `def pipeline(*functions):
    def run(value):
        for function in functions:
            value = function(value)
        return value
    return run

clean = pipeline(str.strip, str.title)
print(clean("  ada lovelace "))`, "pipeline is compose with the order turned round, which often reads more naturally.", { filename: "e6.py", starter: `def pipeline(*functions):\n    """Return a function that applies the functions in order, first to last."""\n    ...`, tests: `def test_order(self):\n    clean = ex.pipeline(str.strip, str.title)\n    self.assertEqual(clean("  ada lovelace "), "Ada Lovelace")\n\ndef test_math(self):\n    f = ex.pipeline(lambda n: n + 1, lambda n: n * 2)\n    self.assertEqual(f(5), 12)\n\ndef test_empty_pipeline(self):\n    self.assertEqual(ex.pipeline()(7), 7)` }),
  ],
  takeaways: ["Functions are values: they can be stored, passed, returned and kept in dictionaries.", "A higher-order function takes a function or returns one, and lets the caller choose part of the behaviour.", "Use a lambda for a short unnamed function passed straight in, and a def for anything with a name.", "Composing small functions into a chain keeps each one simple and testable.", "functools.partial fixes some arguments in advance and gives back a new function."],
  next: { id: "m11-recursion", connection: "You have worked with functions as values. The last lesson goes back to a function that calls itself, and shows its more advanced shapes." },
  references: [{ title: "functools.partial", author: "Python Software Foundation", url: "https://docs.python.org/3/library/functools.html#functools.partial", note: "Partial objects and their attributes." }, { title: "PEP 8: programming recommendations", author: "Guido van Rossum, Barry Warsaw and Alyssa Coghlan", url: "https://peps.python.org/pep-0008/#programming-recommendations", note: "The advice about assigning a lambda to a name." }],
});
