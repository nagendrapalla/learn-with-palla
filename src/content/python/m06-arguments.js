// Module 6, Lesson 33: Arguments: by position, by name and with defaults.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m06-arguments", n: 33, module: 6,
  title: "Arguments: by position, by name and with defaults",
  subtitle: "Function parameters and arguments, positional, keyword and default arguments",
  intro: "How a call hands its values to the function is more flexible than it first looks. You can pass them in order, name them, or leave some out and let the function use a default. Used well, this makes calls read almost like English, and it is why Python code is often so easy to follow.",
  objectives: ["Pass arguments by position and by keyword", "Give a parameter a default value", "Say the order rules: positional first, then keyword", "Explain the mutable default trap", "Choose between positional and keyword calls for readability"],
  parts: [
    part("positional", "Positional arguments", 2,
      p("By default, arguments are matched to parameters in order. The first argument goes to the first parameter, the second to the second, and so on. Passing too few or too many is a TypeError."),
      code(`def describe(animal, sound):
    print(f"A {animal} says {sound}")

describe("cow", "moo")
describe("moo", "cow")`, `A cow says moo
A moo says cow`, { filename: "positional.py", note: "Order matters. Swapping the arguments swaps their meaning." }),
    ),
    part("keyword", "Keyword arguments", 3,
      p("You can also name the parameter in the call, with name=value. Then the order does not matter, and the call explains itself. Print has used this all along, with sep and end."),
      code(`def describe(animal, sound):
    print(f"A {animal} says {sound}")

describe(sound="woof", animal="dog")
describe("cat", sound="meow")`, `A dog says woof
A cat says meow`, { filename: "keyword.py", note: "Positional arguments come first, then keyword ones. describe(animal=\"cat\", \"meow\") is a SyntaxError." }),
      p("Keyword arguments are worth using whenever a call has several values of the same kind, or a bare True or number whose meaning would otherwise be a guess: resize(image, 300, 200, True) says nothing, and resize(image, width=300, height=200, keep_ratio=True) says it all."),
    ),
    part("defaults", "Default values", 3,
      p("Give a parameter a default with = in the definition, and the caller may leave it out. Parameters with defaults must come after those without."),
      code(`def power(base, exponent=2):
    return base ** exponent

print(power(5))
print(power(5, 3))
print(power(2, exponent=10))`, `25
125
1024`, { filename: "default.py" }),
      p("Defaults are how a function offers a sensible behaviour and still lets you change it. print() works this way: sep is a space and end is a new line unless you say otherwise."),
      warn("Never use a list as a default", "A default is worked out once, when the def runs, and then reused for every call. A list or dictionary default is shared between calls, so changes pile up."),
      code(`def add_item(item, items=[]):
    items.append(item)
    return items

print(add_item("a"))
print(add_item("b"))`, `['a']
['a', 'b']`, { filename: "trap.py", note: "The second call did not start with an empty list. The same list was used both times." }),
      p("The fix is to use None as the default and make the list inside the function."),
      code(`def add_item(item, items=None):
    if items is None:
        items = []
    items.append(item)
    return items

print(add_item("a"))
print(add_item("b"))`, `['a']
['b']`, { filename: "fixed.py" }),
    ),
    part("unpack", "Passing a list or dictionary as arguments", 2,
      p("A star in a call spreads a list or tuple into positional arguments, and two stars spread a dictionary into keyword arguments. Module 11 shows the matching *args and **kwargs in a definition."),
      code(`def describe(animal, sound):
    print(f"A {animal} says {sound}")

pair = ("duck", "quack")
describe(*pair)
describe(**{"animal": "pig", "sound": "oink"})`, `A duck says quack
A pig says oink`, { filename: "spread.py" }),
    ),
  ],
  mistakes: [
    t("Swapping positional arguments", "The result is wrong but there is no error. Use keywords when the values look alike."),
    t("A positional argument after a keyword one", "describe(animal=\"cat\", \"meow\") is a SyntaxError."),
    t("A mutable default", "Use None and build the list or dictionary inside."),
    t("A parameter with a default before one without", "def f(a=1, b): is a SyntaxError."),
    t("Passing the same argument twice", "describe(\"cat\", animal=\"dog\") is a TypeError."),
  ],
  exercises: [
    ex("predict-order", "predict", "Position or name?", "What does this print?",
      `def label(first, second):
    return first + "-" + second

print(label("a", "b"))
print(label(second="a", first="b"))`, `a-b
b-a`, ["Keyword arguments are matched by name, whatever their order."],
      `def label(first, second):
    return first + "-" + second

print(label("a", "b"))
print(label(second="a", first="b"))`, "In the second call first is \"b\" and second is \"a\", because they were named.", { filename: "e1.py" }),
    ex("predict-default", "predict", "Which default applies?", "What does this print?",
      `def welcome(name, greeting="Hello"):
    return f"{greeting}, {name}!"

print(welcome("Asha"))
print(welcome("Ravi", "Hi"))
print(welcome("Mei", greeting="Welcome"))`, `Hello, Asha!
Hi, Ravi!
Welcome, Mei!`, ["The default is used only when the argument is left out."],
      `def welcome(name, greeting="Hello"):
    return f"{greeting}, {name}!"

print(welcome("Asha"))
print(welcome("Ravi", "Hi"))
print(welcome("Mei", greeting="Welcome"))`, "The first call uses the default greeting. The second passes one by position, and the third by name.", { filename: "e2.py" }),
    ex("fix-default", "fix", "The shared list", "Calling this twice should print ['x'] both times, but the second call prints ['x', 'x']. Fix the default.",
      `def collect(item, bag=[]):
    bag.append(item)
    return bag

print(collect("x"))
print(collect("x"))`, `['x']
['x']`, ["The default list is created once and reused.", "Use None as the default, and create the list inside."],
      `def collect(item, bag=None):
    if bag is None:
        bag = []
    bag.append(item)
    return bag

print(collect("x"))
print(collect("x"))`, "Each call without a bag now starts with a new empty list.", { filename: "e3.py", verify: false, reason: "Starting code prints the wrong thing on purpose." }),
    ex("complete-keyword", "complete", "Name the argument", "Replace the underscores so that the program prints 1_000 as 1,000 using the keyword argument. It should print 1,000.",
      `def fmt(n, sep=","):
    s = str(n)
    return s[:-3] + sep + s[-3:]

print(fmt(1000, ___="___"))`, "1,000", ["The parameter is called sep, and you may keep its default value."],
      `def fmt(n, sep=","):
    s = str(n)
    return s[:-3] + sep + s[-3:]

print(fmt(1000, sep=","))`, "Any valid keyword argument for a parameter works. Passing sep=\".\" would give 1.000.", { filename: "e4.py" }),
    ex("build-bmi", "build", "A calculation with a default", "Write bmi(weight_kg, height_m, digits=1) that returns the body mass index (weight divided by height squared), rounded to digits places. Check it with the pack’s tests.",
      `def bmi(weight_kg, height_m, digits=1):
    ...

print(bmi(70, 1.75))`, "22.9", ["Divide the weight by the height squared, then round."],
      `def bmi(weight_kg, height_m, digits=1):
    """Return the body mass index, rounded to digits places."""
    return round(weight_kg / height_m ** 2, digits)

print(bmi(70, 1.75))`, "** has higher priority than /, so height_m ** 2 is worked out first.", { filename: "e5.py", starter: `def bmi(weight_kg, height_m, digits=1):\n    """Return the body mass index, rounded to digits places."""\n    ...`, tests: `def test_default_digits(self):\n    self.assertEqual(ex.bmi(70, 1.75), 22.9)\n\ndef test_more_digits(self):\n    self.assertEqual(ex.bmi(70, 1.75, digits=2), 22.86)\n\ndef test_keywords(self):\n    self.assertEqual(ex.bmi(height_m=2.0, weight_kg=80), 20.0)` }),
    ex("challenge-clamp", "challenge", "Keep it in range", "Write clamp(value, low=0, high=100) that returns value, but never less than low or more than high. Run print(clamp(150), clamp(-5), clamp(5, high=3)). It should print 100 0 3.",
      `def clamp(value, low=0, high=100):
    ...

print(clamp(150), clamp(-5), clamp(5, high=3))`, "100 0 3", ["min and max can do it in one line, or use if statements."],
      `def clamp(value, low=0, high=100):
    return max(low, min(value, high))

print(clamp(150), clamp(-5), clamp(5, high=3))`, "min(value, high) caps the top, and max(low, ...) lifts the bottom.", { filename: "e6.py", starter: `def clamp(value, low=0, high=100):\n    """Return value limited to the range low to high."""\n    ...`, tests: `def test_default_range(self):\n    self.assertEqual(ex.clamp(150), 100)\n    self.assertEqual(ex.clamp(-5), 0)\n\ndef test_inside(self):\n    self.assertEqual(ex.clamp(40), 40)\n\ndef test_custom_high(self):\n    self.assertEqual(ex.clamp(5, high=3), 3)` }),
  ],
  takeaways: ["Positional arguments are matched by order. Keyword arguments are matched by name and can be in any order.", "Positional arguments come first. A parameter with a default comes after those without.", "A default is worked out once. Never use a list or dictionary as a default: use None.", "Use keywords when a call has several values that look alike.", "*sequence and **dictionary in a call spread values into arguments."],
  next: { id: "m06-return-and-scope", connection: "You can pass values in. Next you look at what a function sends out, several values at once, and at which names it can see." },
  references: [{ title: "Python tutorial: more on defining functions", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/controlflow.html#more-on-defining-functions", note: "Default values, keyword arguments and unpacking in calls." }],
});
