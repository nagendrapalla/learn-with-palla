// Module 33, Lesson 168: Python 3.5 to 3.9.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m33-3x-early", n: 168, module: 33,
  title: "Python 3.5 to 3.9: type hints, f-strings, dataclasses and the walrus",
  subtitle: "async and await, type hints, f-strings, dataclasses, the walrus operator, positional-only parameters, dictionary union and built-in generics",
  intro: "The years from 3.5 to 3.9 gave Python much of the style that you now take for granted. Each release added a small number of features, and each is still in use every day. Knowing which version brought each tells you what a piece of code needs, and why very old code does not use these forms. Every example here runs on any current Python.",
  objectives: ["Name the main feature of each release from 3.5 to 3.9", "Use f-strings, including the debugging form", "Use the walrus operator and positional-only parameters", "Use dictionary union and the new string methods", "Say which features need which minimum version"],
  parts: [
    part("early", "3.5 to 3.7", 4,
      table(["Main additions"], ["3.5", "async and await (PEP 492), type hints (PEP 484), the @ operator for matrices"], ["3.6", "f-strings (PEP 498), underscores in numbers, variable annotations"], ["3.7", "dataclasses (PEP 557), dictionaries keep insertion order as a language guarantee, breakpoint()"]),
      code(`from dataclasses import dataclass

name, price = "pen", 2.5
print(f"{name} costs {price:.2f}")
print(1_000_000)

@dataclass
class Item:
    name: str
    price: float

print(Item("pen", 2.5))

d = {}
d["b"] = 1
d["a"] = 2
print(list(d))`, `pen costs 2.50
1000000
Item(name='pen', price=2.5)
['b', 'a']`, { filename: "from_35_to_37.py", note: "f-strings put expressions and format specifiers inside the string. The dataclass wrote __init__ and __repr__ for us. Dictionaries remembered the order of insertion, which the language guaranteed from 3.7." }),
    ),
    part("mid", "3.8 and 3.9", 4,
      table(["Main additions"], ["3.8", "The walrus operator := (PEP 572), positional-only parameters with / (PEP 570), f-string = for debugging"], ["3.9", "Dictionary union | and |=, str.removeprefix and removesuffix, built-in generics such as list[int], the zoneinfo module, a new parser"]),
      code(`values = [1, 2, 3, 4]
if (n := len(values)) > 3:
    print(f"{n=}")

def power(base, exp, /):
    return base ** exp

print(power(2, 10))
try:
    power(base=2, exp=3)
except TypeError:
    print("positional only")

defaults = {"a": 1, "b": 2}
overrides = {"b": 3}
print(defaults | overrides)

print("test_users".removeprefix("test_"), "file.py".removesuffix(".py"))

def total(items: list[int]) -> int:
    return sum(items)

print(total([1, 2]))`, `n=4
1024
positional only
{'a': 1, 'b': 3}
users file
3`, { filename: "from_38_to_39.py", note: "The walrus operator assigned and tested in one expression. The slash in the parameter list means that everything before it must be passed by position. From 3.9 you can write list[int] directly, with no import from typing." }),
    ),
    part("meaning", "What this means for your code", 3,
      ul(
        t("Minimum versions", "A library that uses f-strings needs 3.6 or later, one with the walrus needs 3.8, one with dictionary union needs 3.9. The python_requires field of a package states it."),
        t("Reading old code", "Code from before 3.6 uses format() and %, code from before 3.7 may use namedtuple where you would now use a dataclass."),
        t("Support windows", "Each release is supported for about five years: PEP 602 set the annual release schedule, with two years of bug fixes and then security fixes."),
        t("Do not rewrite for fashion", "Use the new forms in new code, and move old code when you touch it for another reason."),
      ),
      code(`import sys

features = {
    "f-strings": (3, 6),
    "dataclasses": (3, 7),
    "walrus": (3, 8),
    "dict union": (3, 9),
}

for name, version in features.items():
    print(f"{name:12} needs {version[0]}.{version[1]}+, this interpreter has it: {sys.version_info >= version}")`, `f-strings    needs 3.6+, this interpreter has it: True
dataclasses  needs 3.7+, this interpreter has it: True
walrus       needs 3.8+, this interpreter has it: True
dict union   needs 3.9+, this interpreter has it: True`, { filename: "minimum_versions.py", note: "sys.version_info compares with a tuple, which is how programs check the version that they are running on." }),
    ),
  ],
  mistakes: [
    t("Using a newer feature without checking the minimum version", "A program that needs 3.9 fails with a SyntaxError or AttributeError on 3.8."),
    t("Using f-strings for logging calls", "Logging with % arguments avoids formatting when the message is not shown."),
    t("Overusing the walrus operator", "It is useful in conditions and comprehensions, and hard to read when it hides a simple assignment."),
    t("Assuming dictionary order in code for Python before 3.7", "It was a detail of CPython 3.6, and a guarantee from 3.7."),
    t("Writing list[int] on 3.8", "Built-in generics need 3.9. On 3.8 import List from typing."),
  ],
  exercises: [
    ex("predict-fstring", "predict", "The debugging f-string", "What does this print?",
      `x = 7
print(f"{x=}", f"{x * 2:05d}")`, "x=7 00014", ["= shows the expression and its value.", "05d pads with zeros to width five."],
      `x = 7
print(f"{x=}", f"{x * 2:05d}")`, "The = form prints the expression, an equals sign and the value, and 05d is a format specification.", { filename: "e1.py" }),
    ex("predict-union", "predict", "Dictionary union", "What does this print?",
      `a = {"x": 1, "y": 2}
b = {"y": 20, "z": 30}
print(a | b, b | a)`, "{'x': 1, 'y': 20, 'z': 30} {'y': 2, 'z': 30, 'x': 1}", ["The right side wins on equal keys."],
      `a = {"x": 1, "y": 2}
b = {"y": 20, "z": 30}
print(a | b, b | a)`, "In a | b the values of b win. Order follows the left dictionary, and then new keys.", { filename: "e2.py" }),
    ex("fix-old-format", "fix", "An old format", "This uses the old percent formatting. Rewrite it with an f-string, so that it prints Ada is 36.",
      `name, age = "Ada", 36
print("%s is %d" % (name, age))`, "Ada is 36", ["f\"{name} ...\""],
      `name, age = "Ada", 36
print(f"{name} is {age}")`, "f-strings, from Python 3.6, put the values in place, where they are read.", { filename: "e3.py", verify: false, reason: "Both versions print the same." }),
    ex("complete-walrus", "complete", "Assign and test", "Replace the underscores with the operator that assigns inside an expression. It should print 5.",
      `data = [1, 2, 3, 4, 5]
if (n ___ len(data)) > 3:
    print(n)`, "5", ["Its picture is a pair of eyes and tusks."],
      `data = [1, 2, 3, 4, 5]
if (n := len(data)) > 3:
    print(n)`, "The walrus operator := assigns n and gives its value to the comparison.", { filename: "e4.py" }),
    ex("build-first-line", "build", "Read until a blank", "Write lines_until_blank(lines) that returns the stripped lines up to, but not including, the first blank line, using the walrus operator in a loop over an iterator. lines_until_blank([\"a \", \"b\", \"\", \"c\"]) is [\"a\", \"b\"].",
      `def lines_until_blank(lines):
    ...

print(lines_until_blank(["a ", "b", "", "c"]))`, "['a', 'b']", ["Make an iterator with iter(lines).", "while (line := next(it, \"\").strip()):"],
      `def lines_until_blank(lines):
    """Stripped lines before the first blank line."""
    result = []
    iterator = iter(lines)
    while line := next(iterator, "").strip():
        result.append(line)
    return result

print(lines_until_blank(["a ", "b", "", "c"]))`, "The walrus operator reads, strips and tests in the one condition of the loop. When the lines run out, next returns an empty string, which stops the loop.", { filename: "e5.py", starter: `def lines_until_blank(lines):\n    """Stripped lines before the first blank line."""\n    ...`, tests: `def test_stops_at_blank(self):\n    self.assertEqual(ex.lines_until_blank(["a ", "b", "", "c"]), ["a", "b"])\n\ndef test_no_blank(self):\n    self.assertEqual(ex.lines_until_blank(["x", "y"]), ["x", "y"])\n\ndef test_empty(self):\n    self.assertEqual(ex.lines_until_blank([]), [])\n\ndef test_blank_first(self):\n    self.assertEqual(ex.lines_until_blank(["", "a"]), [])\n\ndef test_whitespace_counts_as_blank(self):\n    self.assertEqual(ex.lines_until_blank(["a", "   ", "b"]), ["a"])` }),
    ex("challenge-compat", "challenge", "Can this interpreter run it?", "Write can_run(features, version) that takes a list of feature names and a version tuple, and returns the list of the features that are NOT available in that version, using a table of minimum versions: fstring (3, 6), dataclass (3, 7), walrus (3, 8), dict_union (3, 9). Unknown names raise KeyError. can_run([\"walrus\", \"dict_union\"], (3, 8)) is [\"dict_union\"].",
      `MINIMUM = {"fstring": (3, 6), "dataclass": (3, 7), "walrus": (3, 8), "dict_union": (3, 9)}

def can_run(features, version):
    ...

print(can_run(["walrus", "dict_union"], (3, 8)), can_run(["fstring"], (3, 12)))`, "['dict_union'] []", ["Tuples compare element by element."],
      `MINIMUM = {"fstring": (3, 6), "dataclass": (3, 7), "walrus": (3, 8), "dict_union": (3, 9)}

def can_run(features, version):
    """The features that the given version does not have."""
    return [name for name in features if version < MINIMUM[name]]

print(can_run(["walrus", "dict_union"], (3, 8)), can_run(["fstring"], (3, 12)))`, "A tuple of version numbers compares in the way that version numbers should, so (3, 8) is less than (3, 9). An unknown feature raises KeyError from the dictionary lookup.", { filename: "e6.py", starter: `MINIMUM = {"fstring": (3, 6), "dataclass": (3, 7), "walrus": (3, 8), "dict_union": (3, 9)}\n\n\ndef can_run(features, version):\n    """The features that the given version does not have."""\n    ...`, tests: `def test_missing(self):\n    self.assertEqual(ex.can_run(["walrus", "dict_union"], (3, 8)), ["dict_union"])\n\ndef test_all_available(self):\n    self.assertEqual(ex.can_run(["fstring", "dataclass"], (3, 12)), [])\n\ndef test_all_missing(self):\n    self.assertEqual(ex.can_run(["fstring", "walrus"], (3, 5)), ["fstring", "walrus"])\n\ndef test_unknown(self):\n    with self.assertRaises(KeyError):\n        ex.can_run(["teleport"], (3, 12))\n\ndef test_longer_version_tuple(self):\n    self.assertEqual(ex.can_run(["dict_union"], (3, 9, 1)), [])` }),
  ],
  takeaways: ["3.5 brought async and await and type hints, 3.6 f-strings, 3.7 dataclasses and ordered dictionaries, 3.8 the walrus and positional-only parameters, 3.9 dictionary union and built-in generics.", "Each feature sets a minimum version for the code that uses it.", "sys.version_info compares with a tuple, and packages state their minimum in python_requires.", "Releases are supported for about five years, on an annual schedule from PEP 602.", "Use new forms in new code, and update old code when you are changing it anyway."],
  next: { id: "m33-3x-middle", connection: "Next, 3.10 to 3.12: pattern matching, better error messages, exception groups and a much faster interpreter." },
  references: [{ title: "What’s New In Python 3.8", author: "Python Software Foundation", url: "https://docs.python.org/3/whatsnew/3.8.html", note: "The walrus operator and positional-only parameters." }, { title: "PEP 602: annual release cycle for Python", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0602/", note: "The release and support schedule." }],
});
