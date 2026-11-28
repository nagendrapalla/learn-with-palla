// Module 11, Lesson 58: Collecting arguments with *args and **kwargs.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m11-args-kwargs", n: 58, module: 11,
  title: "Collecting arguments: *args and **kwargs",
  subtitle: "Variable-length arguments, *args, **kwargs and passing arguments through",
  intro: "Some functions cannot know in advance how many values they will be given. print accepts one thing or twenty, and a wrapper that forwards a call to another function must accept whatever that function accepts. Python handles this with two small symbols in the definition, * and **, and this lesson shows what they collect, and how to forward the lot.",
  objectives: ["Write a function that accepts any number of positional arguments with *args", "Write a function that accepts any named options with **kwargs", "Combine ordinary parameters, *args and **kwargs in the right order", "Forward all of a call’s arguments to another function", "Spread sequences and dictionaries in calls and when building new ones"],
  parts: [
    part("args", "*args: any number of positional arguments", 3,
      p("In Module 6 you gave a function a fixed list of parameters. Put a single star in front of a parameter name, and the function collects every extra positional argument into one tuple under that name. The name args is only a convention, and what makes it special is the star."),
      code(`def total(*numbers):
    print(type(numbers).__name__, numbers)
    return sum(numbers)

print(total(1, 2, 3))
print(total())`, `tuple (1, 2, 3)
6
tuple ()
0`, { filename: "star_args.py", note: "numbers is a tuple, so you can loop over it, index it and take its length. With no arguments it is an empty tuple, not an error." }),
      p("Ordinary parameters may come before the starred one. They are filled first, and the rest go into the tuple."),
      code(`def greet_all(greeting, *names):
    for name in names:
        print(f"{greeting}, {name}!")

greet_all("Hello", "Asha", "Ravi")`, `Hello, Asha!
Hello, Ravi!`, { filename: "star_after_normal.py" }),
    ),
    part("kwargs", "**kwargs: any number of named options", 3,
      p("Two stars in front of a parameter name collect every extra keyword argument into a dictionary. The keys are the names the caller used, as strings, and the values are what they passed."),
      code(`def describe(**details):
    for key, value in sorted(details.items()):
        print(f"{key} = {value}")

describe(name="Asha", city="Pune", age=30)`, `age = 30
city = Pune
name = Asha`, { filename: "star_kwargs.py", note: "details is a normal dictionary. sorted gives a predictable order for the printout." }),
      p("Use **kwargs when the set of options is open: a function that builds an HTML tag from whatever attributes you give it, or one that passes settings on to something else. When the options are known and few, ordinary named parameters are clearer, because the signature then documents them."),
      warn("Both collect only what is left over", "A parameter that you have named is never put into args or kwargs. If a function is def f(a, **kwargs) and you call f(a=1), the value goes to a, and kwargs is empty."),
    ),
    part("together", "Using them together", 3,
      p("A definition may have all four kinds, but they must come in this order: ordinary parameters, then *args, then keyword-only parameters, then **kwargs. A parameter that follows *args can only be given by name, which the next lesson explains properly."),
      code(`def show(first, *rest, sep="-", **options):
    print(first, rest, sep, options)

show(1, 2, 3, sep="+", colour="red")
show("only")`, `1 (2, 3) + {'colour': 'red'}
only () - {}`, { filename: "all_four.py", note: "sep comes after *rest, so it can only be passed by name. Anything not matched goes to options." }),
      table(["Collected as", "Example call"], ["*args", "tuple of the extra positional values", "f(1, 2, 3)"], ["**kwargs", "dict of the extra named values", "f(a=1, b=2)"]),
    ),
    part("forward", "Forwarding a call", 3,
      p("The most common use is a function that stands between a caller and another function, and passes everything along without needing to know what it is. It collects with * and **, then spreads with * and ** when it makes the call."),
      code(`def call_twice(func, *args, **kwargs):
    func(*args, **kwargs)
    func(*args, **kwargs)

call_twice(print, "hi", "there", sep=", ")`, `hi, there
hi, there`, { filename: "forward.py", note: "call_twice knows nothing about print. Whatever arguments you give after func are handed straight on." }),
      p("This pattern is the basis of decorators, which Module 15 builds on. You will see def wrapper(*args, **kwargs) in a great deal of real code."),
    ),
    part("spread", "Spreading in calls and in new collections", 3,
      p("The same stars work in the other direction, to spread a collection out. In a call, * spreads a sequence into positional arguments and ** spreads a dictionary into keyword arguments. They also work inside list, tuple, set and dictionary displays, which is a neat way to join collections."),
      code(`defaults = {"colour": "red", "size": 3}
custom = {"size": 5}
merged = {**defaults, **custom}
print(merged)

first = [1, 2]
print([*first, 3, *range(4, 6)])

numbers = [3, 1, 2]
print(*numbers, sep=" < ")`, `{'colour': 'red', 'size': 5}
[1, 2, 3, 4, 5]
3 < 1 < 2`, { filename: "spread_more.py", note: "In a dictionary the later one wins, so custom overrides defaults. print(*numbers) is the same as print(3, 1, 2)." }),
      under("What the star really does", p("The star in a definition collects, and the star in a call spreads. They are opposite operations that use the same symbol, which is easy to confuse at first. A useful check: in a def line, ask what the function receives, and in a call, ask what is being sent."), repl(">>> def f(*a, **k):\n...     return a, k\n...\n>>> f(1, 2, x=3)\n((1, 2), {'x': 3})\n>>> f(*[1, 2], **{'x': 3})\n((1, 2), {'x': 3})")),
    ),
  ],
  mistakes: [
    t("Forgetting the stars when forwarding", "func(args, kwargs) passes a tuple and a dictionary as two ordinary arguments. To pass them on as they came, write func(*args, **kwargs)."),
    t("Expecting args to be a list", "It is a tuple, so you cannot append to it. Make a list from it with list(args) if you need to change it."),
    t("Reading too much into kwargs", "A misspelled option silently ends up in kwargs and is ignored. When the options are known, name them in the signature so a typo raises a TypeError."),
    t("Putting the parameters in the wrong order", "def f(**kwargs, *args) is a SyntaxError. The order is ordinary, *args, keyword-only, **kwargs."),
    t("Passing a dictionary with non-string keys to **", "Keyword names must be strings, so f(**{1: 2}) is a TypeError."),
  ],
  exercises: [
    ex("predict-counts", "predict", "What was collected?", "What does this print?",
      `def f(*a, **k):
    print(len(a), len(k))

f(1, 2, x=3)
f()`, `2 1
0 0`, ["Positional values go into the tuple, and named values go into the dictionary."],
      `def f(*a, **k):
    print(len(a), len(k))

f(1, 2, x=3)
f()`, "The first call has two positional values and one named value. The second has neither, so both are empty.", { filename: "e1.py" }),
    ex("predict-merge", "predict", "Who wins?", "What does this print?",
      `base = {"a": 1, "b": 2}
extra = {"b": 20, "c": 30}
print({**base, **extra})
print({**extra, **base})`, `{'a': 1, 'b': 20, 'c': 30}
{'b': 2, 'c': 30, 'a': 1}`, ["When a key appears twice, the later one wins.", "The order of keys follows where each was first added."],
      `base = {"a": 1, "b": 2}
extra = {"b": 20, "c": 30}
print({**base, **extra})
print({**extra, **base})`, "In the first line extra comes last, so b becomes 20. In the second base comes last, so b is 2, and b and c keep the positions they had in extra.", { filename: "e2.py" }),
    ex("fix-forward", "fix", "The wrapper that loses its arguments", "This wrapper should call print with the same arguments, so that the output is a-b. It prints something else. Fix it.",
      `def wrapper(*args, **kwargs):
    print(args, kwargs)

wrapper("a", "b", sep="-")`, "a-b", ["The call passes a tuple and a dictionary as two plain values.", "Spread them with a star and two stars in the call."],
      `def wrapper(*args, **kwargs):
    print(*args, **kwargs)

wrapper("a", "b", sep="-")`, "print(*args, **kwargs) spreads the collected values back out, exactly as they were given.", { filename: "e3.py", verify: false, reason: "The starting code prints something else on purpose." }),
    ex("complete-mean", "complete", "Any number of values", "Replace the underscores with the symbol that makes numbers collect every positional argument. The program should print 4.0.",
      `def mean(___numbers):
    return sum(numbers) / len(numbers)

print(mean(2, 4, 6))`, "4.0", ["It is the same symbol that follows a call in print(*items)."],
      `def mean(*numbers):
    return sum(numbers) / len(numbers)

print(mean(2, 4, 6))`, "A single star before the name gathers the arguments into a tuple.", { filename: "e4.py" }),
    ex("build-join", "build", "Join any number of words", "Write join_words(*words, sep=\" \") that returns the words joined by sep. Note that sep can only be given by name.",
      `def join_words(*words, sep=" "):
    ...

print(join_words("a", "b", "c", sep="-"))`, "a-b-c", ["str.join takes a list or tuple of strings."],
      `def join_words(*words, sep=" "):
    """Return the words joined by sep."""
    return sep.join(words)

print(join_words("a", "b", "c", sep="-"))`, "sep follows *words, so it is a keyword-only parameter with a default of one space.", { filename: "e5.py", starter: `def join_words(*words, sep=" "):\n    """Return the words joined by sep."""\n    ...`, tests: `def test_default_separator(self):\n    self.assertEqual(ex.join_words("a", "b"), "a b")\n\ndef test_named_separator(self):\n    self.assertEqual(ex.join_words("a", "b", "c", sep="-"), "a-b-c")\n\ndef test_no_words(self):\n    self.assertEqual(ex.join_words(), "")` }),
    ex("challenge-merge", "challenge", "Merge any number of dictionaries", "Write merge_dicts(*dicts) that returns one dictionary with all the keys. When a key appears in more than one, the last dictionary wins. Print merge_dicts({\"a\": 1}, {\"b\": 2}, {\"a\": 3}).",
      `def merge_dicts(*dicts):
    ...

print(merge_dicts({"a": 1}, {"b": 2}, {"a": 3}))`, "{'a': 3, 'b': 2}", ["Start from an empty dictionary and update it with each one in turn.", "Or write a loop that spreads each one with ** inside a new dictionary."],
      `def merge_dicts(*dicts):
    result = {}
    for item in dicts:
        result.update(item)
    return result

print(merge_dicts({"a": 1}, {"b": 2}, {"a": 3}))`, "update replaces existing keys, so a later dictionary overrides an earlier one.", { filename: "e6.py", starter: `def merge_dicts(*dicts):\n    """Return one dictionary; the last one wins on a repeated key."""\n    ...`, tests: `def test_later_wins(self):\n    self.assertEqual(ex.merge_dicts({"a": 1}, {"b": 2}, {"a": 3}), {"a": 3, "b": 2})\n\ndef test_single(self):\n    self.assertEqual(ex.merge_dicts({"x": 1}), {"x": 1})\n\ndef test_nothing(self):\n    self.assertEqual(ex.merge_dicts(), {})\n\ndef test_inputs_untouched(self):\n    first = {"a": 1}\n    ex.merge_dicts(first, {"a": 2})\n    self.assertEqual(first, {"a": 1})` }),
  ],
  takeaways: ["*args in a definition collects extra positional arguments into a tuple, and **kwargs collects extra named ones into a dictionary.", "The order is ordinary parameters, *args, keyword-only parameters, then **kwargs.", "A wrapper forwards a call with func(*args, **kwargs), and needs no knowledge of func.", "In a call or a display, * and ** spread a collection out. They are the opposite of collecting.", "Name the options in the signature when you know them, and keep **kwargs for open-ended ones."],
  next: { id: "m11-parameter-kinds", connection: "You can collect any arguments. Next you meet the two kinds of parameter that control how a value may be passed, and how to read a signature." },
  references: [{ title: "Python tutorial: more on defining functions", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/controlflow.html#more-on-defining-functions", note: "Arbitrary argument lists and unpacking argument lists." }, { title: "Function definitions", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/compound_stmts.html#function-definitions", note: "The exact rules for parameter lists." }],
});
