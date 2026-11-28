// Module 19, Lesson 106: Structural pattern matching.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m19-pattern-matching", n: 106, module: 19,
  title: "Structural pattern matching: match and case in depth",
  subtitle: "Structural pattern matching, sequence, mapping and class patterns, guards and captures",
  intro: "Module 4 introduced match and case as a tidy replacement for a chain of ifs that compare one value with constants. That is the smallest use of it. The real feature, added in Python 3.10, matches the shape of data: a list of a certain form, a dictionary with certain keys, an object of a certain class with certain attributes, and it pulls out the parts that it finds as it goes. This lesson shows each kind of pattern, with the rules that keep them from surprising you.",
  objectives: ["Match literals, alternatives and a wildcard", "Match sequences and capture the rest with a star", "Match dictionaries by their keys", "Match objects by class and attributes", "Add a guard with if, and bind a name with as"],
  parts: [
    part("sequence", "Sequences and mappings", 4,
      p("A pattern that looks like a list matches any sequence of that shape, except a string, and binds names to the items. A star collects the rest. A pattern that looks like a dictionary matches any mapping that has those keys, and ignores extra keys. The first case that matches runs, and the rest are skipped."),
      code(`def describe(command):
    match command:
        case ["go", direction]:
            return f"going {direction}"
        case ["pick", *items] if items:
            return "picking " + ", ".join(items)
        case {"action": "quit"}:
            return "bye"
        case {"action": "move", "to": (x, y)}:
            return f"move to {x},{y}"
        case str() as text:
            return f"text {text}"
        case int() | float():
            return "number"
        case None:
            return "nothing"
        case _:
            return "unknown"

for command in [["go", "north"], ["pick"], ["pick", "a", "b"], {"action": "quit", "extra": 1},
                {"action": "move", "to": (1, 2)}, "hi", 3, 2.5, None, [1, 2, 3]]:
    print(describe(command))`, `going north
unknown
picking a, b
bye
move to 1,2
text hi
number
number
nothing
unknown`, { filename: "sequence_demo.py", since: "3.10", note: "[\"pick\"] has no items, so the guard failed and it fell through to the wildcard. The dictionary pattern matched although it had an extra key. A | joins alternatives, str() is a class pattern that checks the type, and as binds a name to the whole match." }),
      table(["Matches"], ["1, \"go\", None", "Literal: matches an equal value. None, True and False are matched by identity"], ["x", "Capture: matches anything and binds the name"], ["_", "Wildcard: matches anything and binds nothing"], ["[a, b], (a, *rest)", "Sequence of that shape, with a star for the rest"], ["{\"k\": v}", "Mapping that has the key, with extra keys allowed"], ["int(), Point(x=0)", "Class pattern: an instance of the class, with checks on attributes"], ["p | q", "Either pattern"], ["pattern as name", "Match the pattern, and bind the whole value"], ["case pattern if test", "A guard: the case needs the test to be true as well"]),
    ),
    part("classes", "Matching objects", 4,
      p("A class pattern checks the type, and then looks inside. Keyword patterns such as Point(x=0, y=0) check attributes by name. Positional patterns such as Point(x, y) use the class’s __match_args__, which a dataclass sets up for you from its fields."),
      code(`from dataclasses import dataclass
from enum import Enum

@dataclass
class Point:
    x: int
    y: int

class Color(Enum):
    RED = 1
    BLUE = 2

def where(p):
    match p:
        case Point(x=0, y=0):
            return "origin"
        case Point(x, 0):
            return f"on the x axis at {x}"
        case Point(0, y):
            return f"on the y axis at {y}"
        case Point(x, y) if x == y:
            return "diagonal"
        case Point():
            return "somewhere"
        case Color.RED:
            return "red"
        case _:
            return "other"

for item in [Point(0, 0), Point(3, 0), Point(0, 4), Point(2, 2), Point(1, 5), Color.RED, 5]:
    print(where(item))
print(Point.__match_args__)`, `origin
on the x axis at 3
on the y axis at 4
diagonal
somewhere
red
other
('x', 'y')`, { filename: "class_patterns.py", since: "3.10", note: "Color.RED is a value pattern. A dotted name is compared with ==, and not captured. Order matters: the more specific patterns are written before the general Point()." }),
      warn("A bare name captures", "case RED: does not compare with a constant named RED. It matches anything and binds the name RED, which is nearly always a bug. To compare with a constant, use a dotted name, such as Color.RED, or a literal."),
    ),
    part("sequences2", "Taking sequences apart", 3,
      p("Sequence patterns are a precise way to read data of known shape, such as the result of splitting a command line. The order is the order of the cases. Put the most specific shape first, and the catch-all last."),
      code(`def shape(value):
    match value:
        case [first, *rest, last]:
            return (first, rest, last)
        case [only]:
            return only
        case []:
            return "empty"
        case _:
            return "no"

print(shape([1, 2, 3, 4]), shape([9]), shape([]), shape("abc"))`, "(1, [2, 3], 4) 9 empty no", { filename: "shapes.py", since: "3.10", note: "A list of one item cannot match the first case, which needs at least two. A string is not treated as a sequence by match, so it fell to the last case." }),
    ),
    part("when", "When to use it", 3,
      ul(
        t("Good fits", "Interpreters and command parsers, data from JSON that has a few known shapes, state machines, and any code that was a long chain of isinstance and length checks."),
        t("Poor fits", "A choice between a few constants, where if and elif, or a dictionary, are just as clear. Matching is a tool for shapes."),
        t("Take care of", "The order of the cases, bare names that capture, and the need for a final wildcard if unmatched values are possible. If no case matches and there is no wildcard, nothing happens."),
      ),
    ),
  ],
  mistakes: [
    t("A bare name in a case", "It captures instead of comparing. Use a dotted name or a literal for a constant."),
    t("A general pattern before a specific one", "The first match wins, so Point() written first would hide the cases below it."),
    t("Expecting a string to match a sequence pattern", "match treats str, bytes and bytearray as single values, and not as sequences."),
    t("Forgetting the wildcard", "If nothing matches, the match statement does nothing, and does not raise an error."),
    t("Using match for two or three constants", "A plain if is shorter. Reserve match for shapes."),
  ],
  exercises: [
    ex("predict-match", "predict", "Which case runs?", "What does this print?",
      `def kind(value):
    match value:
        case []:
            return "empty list"
        case [x]:
            return f"one: {x}"
        case [x, y]:
            return f"two: {x}, {y}"
        case [x, *rest]:
            return f"many: {x} and {len(rest)} more"

print(kind([]))
print(kind([5]))
print(kind([5, 6]))
print(kind([5, 6, 7, 8]))`, "empty list\none: 5\ntwo: 5, 6\nmany: 5 and 3 more", ["The first case that matches runs."],
      `def kind(value):
    match value:
        case []:
            return "empty list"
        case [x]:
            return f"one: {x}"
        case [x, y]:
            return f"two: {x}, {y}"
        case [x, *rest]:
            return f"many: {x} and {len(rest)} more"

print(kind([]))
print(kind([5]))
print(kind([5, 6]))
print(kind([5, 6, 7, 8]))`, "Each list falls into the first shape that fits it, and the star takes the rest.", { filename: "e1.py", since: "3.10" }),
    ex("predict-dict", "predict", "Mappings ignore extras", "What does this print?",
      `def handle(event):
    match event:
        case {"type": "click", "x": x, "y": y}:
            return f"click at {x},{y}"
        case {"type": "key", "key": key}:
            return f"key {key}"
        case _:
            return "ignored"

print(handle({"type": "click", "x": 1, "y": 2, "button": "left"}))
print(handle({"type": "key"}))`, "click at 1,2\nignored", ["A mapping pattern needs all its keys, and allows others."],
      `def handle(event):
    match event:
        case {"type": "click", "x": x, "y": y}:
            return f"click at {x},{y}"
        case {"type": "key", "key": key}:
            return f"key {key}"
        case _:
            return "ignored"

print(handle({"type": "click", "x": 1, "y": 2, "button": "left"}))
print(handle({"type": "key"}))`, "The first dictionary has the extra key button, which is allowed. The second lacks the key key, so it does not match the second case.", { filename: "e2.py", since: "3.10" }),
    ex("fix-capture", "fix", "The name that captured everything", "The first case was meant to match the constant RED, but it matches everything. Fix it so that the program prints red, then other.",
      `from enum import Enum

class Colour(Enum):
    RED = 1
    BLUE = 2

def name(c):
    match c:
        case RED:
            return "red"
        case _:
            return "other"

print(name(Colour.RED))
print(name(Colour.BLUE))`, "red\nother", ["A bare name in a pattern captures.", "Use the dotted name of the member."],
      `from enum import Enum

class Colour(Enum):
    RED = 1
    BLUE = 2

def name(c):
    match c:
        case Colour.RED:
            return "red"
        case _:
            return "other"

print(name(Colour.RED))
print(name(Colour.BLUE))`, "A dotted name is a value pattern, which is compared. A bare name is a capture pattern, which matches anything.", { filename: "e3.py", since: "3.10", verify: false, reason: "The starting code prints the wrong thing on purpose." }),
    ex("complete-class", "complete", "A class pattern", "Replace the underscores so that the case matches a Point whose x is 0. It should print on the y axis.",
      `from dataclasses import dataclass

@dataclass
class Point:
    x: int
    y: int

def place(p):
    match p:
        case Point(x=___):
            return "on the y axis"
        case _:
            return "elsewhere"

print(place(Point(0, 5)))`, "on the y axis", ["A literal inside the keyword pattern."],
      `from dataclasses import dataclass

@dataclass
class Point:
    x: int
    y: int

def place(p):
    match p:
        case Point(x=0):
            return "on the y axis"
        case _:
            return "elsewhere"

print(place(Point(0, 5)))`, "Point(x=0) checks that the object is a Point, and that its x equals 0.", { filename: "e4.py", since: "3.10" }),
    ex("build-calc", "build", "A tiny command interpreter", "Write run(command) that takes a list such as [\"add\", 2, 3], [\"neg\", 5], or [\"sum\", 1, 2, 3, 4], and returns 5, -5 or 10. Any other shape returns the text unknown. Use match.",
      `def run(command):
    ...

print(run(["add", 2, 3]), run(["neg", 5]), run(["sum", 1, 2, 3, 4]), run(["jump"]))`, "5 -5 10 unknown", ["Write one case for each shape, and a wildcard last.", "[\"sum\", *numbers] collects the numbers."],
      `def run(command):
    """Run a small command, given as a list."""
    match command:
        case ["add", a, b]:
            return a + b
        case ["neg", a]:
            return -a
        case ["sum", *numbers]:
            return sum(numbers)
        case _:
            return "unknown"

print(run(["add", 2, 3]), run(["neg", 5]), run(["sum", 1, 2, 3, 4]), run(["jump"]))`, "Each case matches the shape of one command and names its parts. The wildcard catches anything else.", { filename: "e5.py", since: "3.10", starter: `def run(command):\n    """Run a small command, given as a list."""\n    ...`, tests: `def test_add(self):\n    self.assertEqual(ex.run(["add", 2, 3]), 5)\n\ndef test_neg(self):\n    self.assertEqual(ex.run(["neg", 5]), -5)\n\ndef test_sum(self):\n    self.assertEqual(ex.run(["sum", 1, 2, 3, 4]), 10)\n    self.assertEqual(ex.run(["sum"]), 0)\n\ndef test_unknown(self):\n    self.assertEqual(ex.run(["jump"]), "unknown")\n    self.assertEqual(ex.run([]), "unknown")\n    self.assertEqual(ex.run(["add", 1]), "unknown")` }),
    ex("challenge-shapes", "challenge", "Areas of shapes in dictionaries", "Write area(shape) for shapes given as dictionaries: {\"kind\": \"circle\", \"r\": 2}, {\"kind\": \"rect\", \"w\": 3, \"h\": 4}, and {\"kind\": \"square\", \"side\": 5}. Use 3 as pi to keep the numbers whole. A rectangle with a negative width or height, or any unknown shape, raises ValueError. Use match with mapping patterns and guards.",
      `def area(shape):
    ...

print(area({"kind": "circle", "r": 2}), area({"kind": "rect", "w": 3, "h": 4}), area({"kind": "square", "side": 5}))`, "12 12 25", ["Use a guard to refuse a negative size.", "The last case is a wildcard that raises ValueError."],
      `def area(shape):
    """Return the area of a shape given as a dictionary."""
    match shape:
        case {"kind": "circle", "r": r}:
            return 3 * r * r
        case {"kind": "rect", "w": w, "h": h} if w >= 0 and h >= 0:
            return w * h
        case {"kind": "square", "side": side}:
            return side * side
        case _:
            raise ValueError(f"cannot find the area of {shape!r}")

print(area({"kind": "circle", "r": 2}), area({"kind": "rect", "w": 3, "h": 4}), area({"kind": "square", "side": 5}))`, "The guard makes a rectangle with a negative size fall through to the wildcard, which refuses it.", { filename: "e6.py", since: "3.10", starter: `def area(shape):\n    """Return the area of a shape given as a dictionary."""\n    ...`, tests: `def test_circle(self):\n    self.assertEqual(ex.area({"kind": "circle", "r": 2}), 12)\n\ndef test_rect(self):\n    self.assertEqual(ex.area({"kind": "rect", "w": 3, "h": 4}), 12)\n\ndef test_square(self):\n    self.assertEqual(ex.area({"kind": "square", "side": 5}), 25)\n\ndef test_negative_rect(self):\n    with self.assertRaises(ValueError):\n        ex.area({"kind": "rect", "w": -1, "h": 4})\n\ndef test_unknown(self):\n    with self.assertRaises(ValueError):\n        ex.area({"kind": "hexagon"})` }),
  ],
  takeaways: ["match compares a value with patterns that describe its shape, and runs the first case that fits.", "Sequence patterns bind names and use a star for the rest, mapping patterns need only their own keys, and class patterns check the type and attributes.", "| gives alternatives, as names a whole match, and an if guard adds a test.", "A bare name captures anything. Use a dotted name, such as Color.RED, to compare with a constant.", "Put specific cases before general ones, and end with a wildcard if other values are possible."],
  next: { id: "m19-modern-syntax", connection: "The last lesson gathers the smaller modern features that you will meet in current code, and finishes the module." },
  references: [{ title: "The match statement", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/compound_stmts.html#the-match-statement", note: "Every kind of pattern, and the rules for matching." }, { title: "Python tutorial: match statements", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/controlflow.html#match-statements", note: "A gentle introduction with examples." }],
});
