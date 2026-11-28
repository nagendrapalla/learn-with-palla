// Module 11, Lesson 59: Reading a signature.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m11-parameter-kinds", n: 59, module: 11,
  title: "Reading a signature: keyword-only, positional-only and annotations",
  subtitle: "Keyword-only and positional-only parameters, the full order of a signature and function annotations",
  intro: "A function’s signature is its promise to the people who call it: what it needs, what it allows, and how each value may be passed. Python lets you say a good deal in that promise. You can require that an option be named, forbid a parameter from being named, and add notes about the types you expect. This lesson puts those pieces together so that you can read any signature, and write a clear one.",
  objectives: ["Make a parameter keyword-only with * and positional-only with /", "Write the five kinds of parameter in the correct order", "Read a signature with inspect.signature and help", "Add annotations to parameters and results, and read them back", "Explain why annotations are notes and not rules"],
  parts: [
    part("keyword-only", "Keyword-only parameters", 3,
      p("A parameter after a bare * in the definition must be given by name. A bare star collects nothing. It only marks the point after which positional passing stops. Use it for options, where a call such as connect(host, 30, True) would tell the reader nothing."),
      code(`def move(x, y, *, speed=1):
    return (x, y, speed)

print(move(3, 4))
print(move(3, 4, speed=5))

try:
    move(3, 4, 5)
except TypeError:
    print("TypeError: speed must be named")`, `(3, 4, 1)
(3, 4, 5)
TypeError: speed must be named`, { filename: "keyword_only.py", note: "The third value cannot be placed by position, because speed comes after the bare star." }),
      p("A keyword-only parameter need not have a default. Without one it becomes a required option that the caller must name, which is a good way to force a call to explain itself."),
      code(`def make_user(name, *, admin):
    return {"name": name, "admin": admin}

print(make_user("Asha", admin=False))`, "{'name': 'Asha', 'admin': False}", { filename: "required_option.py" }),
    ),
    part("positional-only", "Positional-only parameters", 3,
      p("The opposite idea uses a slash. Parameters before a / can only be given by position, and cannot be named. Python 3.8 added the syntax. Many built-in functions always worked this way, but their authors had no way to write it down in Python code."),
      code(`def scale(value, factor=2, /):
    return value * factor

print(scale(5))
print(scale(5, 3))

try:
    scale(value=5)
except TypeError:
    print("TypeError: value cannot be named")`, `10
15
TypeError: value cannot be named`, { filename: "positional_only.py", since: "3.8" }),
      p("Why would you want that? When a parameter name is not part of the promise, positional-only lets you rename it later without breaking anyone’s code. It also suits parameters whose names mean nothing, such as the single value in len(obj), and it frees the name for use in **kwargs."),
    ),
    part("order", "All the kinds, in order", 3,
      p("A definition can contain every kind. They must come in this order: positional-only, then the ordinary ones that may be passed either way, then *args, then keyword-only, then **kwargs. The slash goes right after the last positional-only parameter, and the star after the last of the ordinary ones, or *args takes its place."),
      code(`import inspect

def f(a, b, /, c, d=0, *args, e, g=1, **kwargs):
    pass

for name, parameter in inspect.signature(f).parameters.items():
    print(name, parameter.kind.name)`, `a POSITIONAL_ONLY
b POSITIONAL_ONLY
c POSITIONAL_OR_KEYWORD
d POSITIONAL_OR_KEYWORD
args VAR_POSITIONAL
e KEYWORD_ONLY
g KEYWORD_ONLY
kwargs VAR_KEYWORD`, { filename: "kinds.py", note: "inspect.signature lets a program read a function’s signature, and each parameter reports its kind.", since: "3.8" }),
      table(["How it is written", "How it can be passed"], ["Positional-only", "before /", "by position only"], ["Ordinary", "between / and *", "by position or by name"], ["Variable positional", "*args", "any number of extras, by position"], ["Keyword-only", "after * or *args", "by name only"], ["Variable keyword", "**kwargs", "any number of extras, by name"]),
      p("The built-in sorted shows a real signature. You can ask Python for it, and read the slash and the star in it."),
      code(`import inspect

print(inspect.signature(sorted))`, "(iterable, /, *, key=None, reverse=False)", { filename: "sorted_signature.py", note: "The iterable goes first by position. Key and reverse must be named.", since: "3.8" }),
    ),
    part("annotations", "Annotations: notes about types", 3,
      p("You can write a note after each parameter, with a colon, and after the whole signature, with ->. These notes are called annotations. They state what kind of value you expect and give back, and tools and readers can use them."),
      code(`def area(width: float, height: float = 1.0) -> float:
    return width * height

print(area(3, 4))
print(area.__annotations__)`, `12
{'width': <class 'float'>, 'height': <class 'float'>, 'return': <class 'float'>}`, { filename: "annotations.py", note: "Passing integers is fine. Python did not check the notes, and the result is the integer 12." }),
      warn("Annotations are not rules", "Python stores annotations and does nothing else with them. A call that breaks the notes still runs. Separate programs called type checkers read the notes and warn you before you run anything. Module 19 covers them properly."),
      code(`import inspect

def area(width: float, height: float = 1.0) -> float:
    return width * height

print(inspect.signature(area))`, "(width: float, height: float = 1.0) -> float", { filename: "annotated_signature.py", since: "3.8" }),
      under("Reading help(len)", p("Many built-in functions still describe their parameters in text, for example len(obj, /). The slash in help output means the same thing as in a definition. When you see a function that refuses a keyword argument, look for the slash in its signature first."), repl(">>> import inspect\n>>> inspect.signature(len)\n<Signature (obj, /)>")),
    ),
  ],
  mistakes: [
    t("Putting * or / in the wrong place", "The slash must come before the star, and a lone star cannot be last, because it must be followed by a keyword-only parameter."),
    t("Expecting annotations to be enforced", "area(\"a\", \"b\") with float notes still runs. The notes are for readers and tools."),
    t("Making an option positional by accident", "A call with two bare numbers or flags is easy to get wrong. Put * before the options so the call has to name them."),
    t("Using positional-only on everything", "Names help readers. Use / when a name carries no meaning or you want freedom to rename it, and not by habit."),
    t("Calling a positional-only parameter by name", "scale(value=5) is a TypeError when value is before the slash."),
  ],
  exercises: [
    ex("predict-kinds", "predict", "Position or name?", "What does this print?",
      `def f(a, /, b, *, c):
    return (a, b, c)

print(f(1, 2, c=3))
print(f(1, b=2, c=3))`, `(1, 2, 3)
(1, 2, 3)`, ["a must be by position, c must be named, and b may be either."],
      `def f(a, /, b, *, c):
    return (a, b, c)

print(f(1, 2, c=3))
print(f(1, b=2, c=3))`, "b is ordinary, so it can be given either way. Both calls give the same result.", { filename: "e1.py", since: "3.8" }),
    ex("predict-annotations", "predict", "Do the notes bite?", "What does this print?",
      `def double(n: int) -> int:
    return n * 2

print(double("ab"))`, "abab", ["Python does not check an annotation when the function is called.", "What does * do to a string?"],
      `def double(n: int) -> int:
    return n * 2

print(double("ab"))`, "The note said int, but a string works with *, so the call runs and repeats the text. Only a type checker would complain.", { filename: "e2.py" }),
    ex("fix-order", "fix", "A signature that does not parse", "This definition is a SyntaxError. Put its parameters in a legal order, keeping the same names, so that it prints 6.",
      `def f(**options, *values, base):
    return base + sum(values)

print(f(1, 2, 3, base=0))`, "6", ["The order is ordinary, *args, keyword-only, **kwargs.", "base follows the star parameter, so it can only be named."],
      `def f(*values, base, **options):
    return base + sum(values)

print(f(1, 2, 3, base=0))`, "*values comes first and collects 1, 2 and 3, base is keyword-only and **options takes anything else.", { filename: "e3.py", verify: false, reason: "The starting code is a SyntaxError on purpose." }),
    ex("complete-kwonly", "complete", "Force the name", "Replace the underscore so that precision can only be passed by name. The program should print 3.14.",
      `def show(value, _, precision=2):
    return round(value, precision)

print(show(3.14159, precision=2))`, "3.14", ["A bare symbol in the parameter list ends the positional parameters.", "It is the same symbol as in *args, but with no name after it."],
      `def show(value, *, precision=2):
    return round(value, precision)

print(show(3.14159, precision=2))`, "A bare * marks everything after it as keyword-only.", { filename: "e4.py" }),
    ex("build-power", "build", "A function with a clear signature", "Write power(base, exponent=2, /) so that both parameters are positional-only and the exponent defaults to 2. Calling power(3) gives 9 and power(2, 10) gives 1024.",
      `def power(base, exponent=2, /):
    ...

print(power(3), power(2, 10))`, "9 1024", ["Put the slash after the last parameter that should be positional-only.", "A default may be given before a slash."],
      `def power(base, exponent=2, /):
    """Return base raised to exponent."""
    return base ** exponent

print(power(3), power(2, 10))`, "Everything before the slash is positional-only, and the default applies when exponent is left out.", { filename: "e5.py", since: "3.8", starter: `def power(base, exponent=2, /):\n    """Return base raised to exponent."""\n    ...`, tests: `def test_default(self):\n    self.assertEqual(ex.power(3), 9)\n\ndef test_given(self):\n    self.assertEqual(ex.power(2, 10), 1024)\n\ndef test_cannot_name(self):\n    with self.assertRaises(TypeError):\n        ex.power(base=2)` }),
    ex("challenge-signature", "challenge", "Describe a function", "Write describe(function) that returns a list of the names of the parameters that must be named, in other words the keyword-only ones. Use inspect.signature. For def f(a, *, b, c=1): pass it should return ['b', 'c'].",
      `import inspect

def describe(function):
    ...

def f(a, *, b, c=1):
    pass

print(describe(f))`, "['b', 'c']", ["inspect.signature(function).parameters is a dictionary of parameter names and objects.", "Each parameter has a kind, and inspect.Parameter.KEYWORD_ONLY is the one you want."],
      `import inspect

def describe(function):
    parameters = inspect.signature(function).parameters
    return [name for name, parameter in parameters.items()
            if parameter.kind == inspect.Parameter.KEYWORD_ONLY]

def f(a, *, b, c=1):
    pass

print(describe(f))`, "A list comprehension keeps the names whose kind is KEYWORD_ONLY. Module 13 treats comprehensions in depth.", { filename: "e6.py", starter: `import inspect\n\n\ndef describe(function):\n    """Return the names of the keyword-only parameters of function."""\n    ...`, tests: `def test_mixed(self):\n    def f(a, *, b, c=1):\n        pass\n    self.assertEqual(ex.describe(f), ["b", "c"])\n\ndef test_none(self):\n    def g(a, b=2):\n        pass\n    self.assertEqual(ex.describe(g), [])\n\ndef test_after_args(self):\n    def h(*values, sep=" "):\n        pass\n    self.assertEqual(ex.describe(h), ["sep"])` }),
  ],
  takeaways: ["A bare * makes the parameters after it keyword-only, and / makes the parameters before it positional-only.", "The order is positional-only, ordinary, *args, keyword-only, **kwargs.", "inspect.signature and help show a signature, with its slash and star.", "Annotations after a colon and after -> record the types you expect. Python stores them and does not enforce them.", "Pick the kind that makes the call clearest for the reader."],
  next: { id: "m11-scope", connection: "You can describe how a function takes its values. Next you look at where the names inside it live, and how a nested function reaches the ones outside." },
  references: [{ title: "PEP 570: Python positional-only parameters", author: "Larry Hastings, Pablo Galindo Salgado and others", url: "https://peps.python.org/pep-0570/", note: "Why the slash was added, in Python 3.8." }, { title: "PEP 3102: Keyword-only arguments", author: "Talin", url: "https://peps.python.org/pep-3102/", note: "Why the bare star was added, in Python 3.0." }, { title: "inspect.signature", author: "Python Software Foundation", url: "https://docs.python.org/3/library/inspect.html#inspect.signature", note: "Reading a signature in code." }],
});
