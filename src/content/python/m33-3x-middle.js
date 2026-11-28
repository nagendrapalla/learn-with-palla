// Module 33, Lesson 169: Python 3.10 to 3.12.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m33-3x-middle", n: 169, module: 33,
  title: "Python 3.10 to 3.12: pattern matching, exception groups, a faster interpreter and new generics",
  subtitle: "match statements, union types with |, exception groups, tomllib, speed-ups, the type statement and generic syntax, and f-string changes",
  intro: "The middle years of Python 3 brought the largest additions to the language since the introduction of classes. Pattern matching changed how you can write branching code. Exception groups made concurrent errors reportable. The interpreter became faster. And typing got its own syntax. As before, every example here runs on any current Python, and each is tied to the release that introduced it.",
  objectives: ["Write match statements with several kinds of pattern", "Use X | Y for union types and in isinstance", "Handle exception groups with except*", "Read TOML with tomllib", "Use the generic and type alias syntax of 3.12, and the f-string changes"],
  parts: [
    part("three10", "Python 3.10: structural pattern matching", 4,
      p("The match statement, from PEP 634, compares a value with patterns, and binds names as it matches. A pattern can be a literal, a sequence, a mapping, a class with attributes, or an alternative with |, and a guard adds an if. It looks like a switch statement, and is much more: it takes values apart. Python 3.10 also let you write X | Y for union types, even in isinstance, and made error messages much clearer."),
      code(`def describe(command):
    match command:
        case ["go", ("north" | "south") as direction]:
            return f"walking {direction}"
        case ["take", item]:
            return f"taking {item}"
        case {"type": "point", "x": x, "y": y}:
            return f"point at {x},{y}"
        case int(n) if n < 0:
            return "negative number"
        case _:
            return "unknown"

print(describe(["go", "north"]))
print(describe(["take", "key"]))
print(describe({"type": "point", "x": 1, "y": 2}))
print(describe(-4), describe("what"))
print(isinstance(3, int | str), isinstance(2.5, int | str))`, `walking north
taking key
point at 1,2
negative number unknown
True False`, { filename: "match_demo.py", since: "3.10", note: "Each case took the value apart and bound names, a list in the first two, a dictionary in the third. The underscore matches anything. int(n) is a class pattern that checks the type, and the guard added a condition." }),
    ),
    part("three11", "Python 3.11: groups, TOML and speed", 4,
      p("Python 3.11 added ExceptionGroup and the except* syntax, from PEP 654, for programs that raise several errors at once, as asyncio does when tasks fail together. It added tomllib to read TOML files, and an interpreter that, as the release notes put it, is faster for many programs, with results that vary. Tracebacks also gained markers that point to the exact part of a line that failed."),
      code(`import tomllib

try:
    raise ExceptionGroup("several", [ValueError("a"), TypeError("b"), ValueError("c")])
except* ValueError as group:
    print("value errors:", len(group.exceptions))
except* TypeError as group:
    print("type errors:", len(group.exceptions))

config = tomllib.loads('''
title = "demo"
[server]
port = 8080
''')
print(config["server"]["port"])`, `value errors: 2
type errors: 1
8080`, { filename: "from_311.py", since: "3.11", note: "Each except* clause took the errors of its kind out of the group, and the others went on to the next clause. TOML gave a nested dictionary with real integers." }),
    ),
    part("three12", "Python 3.12: generics, type aliases and f-strings", 4,
      p("Python 3.12 gave generics a direct syntax, def f[T] and class Box[T], and the type statement for aliases, as Module 32 showed. Its f-strings, redefined by PEP 701, can now contain quotes of the same kind as the string, and span several lines, with comments inside the braces, since they are parsed with the normal grammar of the language. 3.12 also made error messages more helpful, and removed some long-deprecated modules, such as distutils."),
      code(`def first[T](items: list[T]) -> T:
    return items[0]

type Pair = tuple[int, int]

print(first([5, 6]), Pair.__value__)

names = ["Ada", "Bo"]
print(f"{", ".join(names)}")
print(f"{
    len(names) * 10
}")`, `5 tuple[int, int]
Ada, Bo
20`, { filename: "from_312.py", since: "3.12", note: "The first f-string reuses double quotes inside its braces, which is a syntax error before 3.12. The second spans three lines. Both are legal because the content of the braces is ordinary Python." }),
      table(["Main additions"], ["3.10", "match statements, X | Y types, parenthesised context managers, clearer errors"], ["3.11", "ExceptionGroup and except*, tomllib, a faster interpreter, finer error locations"], ["3.12", "Generic syntax and type statement, f-string grammar, per-interpreter GIL groundwork, more helpful errors"]),
    ),
  ],
  mistakes: [
    t("Using match as a plain switch only", "Its strength is taking structures apart. A dictionary lookup is often simpler for plain values."),
    t("Writing a bare name as a pattern, and expecting a comparison", "A bare name in a pattern captures the value. Use a dotted name, or a literal, to compare."),
    t("Catching an ExceptionGroup with except", "Use except*, which looks inside the group."),
    t("Assuming a version speed-up for your program", "The release notes give averages. Measure your own code."),
    t("Using 3.12 syntax in a library that supports older versions", "def f[T] is a SyntaxError on 3.11. State your minimum version."),
  ],
  exercises: [
    ex("predict-match", "predict", "Which case?", "What does this print?",
      `def kind(x):
    match x:
        case 0:
            return "zero"
        case int():
            return "int"
        case [a, b]:
            return f"pair {a} {b}"
        case _:
            return "other"

print(kind(0), kind(7), kind([1, 2]), kind("s"))`, "zero int pair 1 2 other", ["The first case that matches wins."],
      `def kind(x):
    match x:
        case 0:
            return "zero"
        case int():
            return "int"
        case [a, b]:
            return f"pair {a} {b}"
        case _:
            return "other"

print(kind(0), kind(7), kind([1, 2]), kind("s"))`, "Zero matched the literal first. Seven matched int() and a two-item list matched the sequence pattern. A string is not a sequence for pattern matching, so it fell through to the underscore.", { filename: "e1.py" }),
    ex("predict-group", "predict", "Splitting a group", "What does this print?",
      `try:
    raise ExceptionGroup("g", [KeyError("k"), ValueError("v"), KeyError("k2")])
except* KeyError as g:
    print(len(g.exceptions))
except* ValueError as g:
    print(len(g.exceptions))`, "2\n1", ["Each clause takes its own kind."],
      `try:
    raise ExceptionGroup("g", [KeyError("k"), ValueError("v"), KeyError("k2")])
except* KeyError as g:
    print(len(g.exceptions))
except* ValueError as g:
    print(len(g.exceptions))`, "Both clauses run, since each handles the errors of its own type.", { filename: "e2.py" }),
    ex("fix-match-name", "fix", "A name that captures", "The first case uses the bare name LIMIT as a pattern, which captures the value and always matches. Use a dotted name for comparison, so that it prints under.",
      `class Config:
    LIMIT = 10

LIMIT = 10

def check(n):
    match n:
        case LIMIT:
            return "at the limit"
        case _:
            return "under"

print(check(3))`, "under", ["Config.LIMIT is a value pattern."],
      `class Config:
    LIMIT = 10

def check(n):
    match n:
        case Config.LIMIT:
            return "at the limit"
        case _:
            return "under"

print(check(3))`, "A dotted name is a value pattern, compared with ==. A bare name would capture whatever is there.", { filename: "e3.py", verify: false, reason: "The starting code prints at the limit." }),
    ex("complete-union", "complete", "A union in isinstance", "Replace the underscores with the operator, from Python 3.10, that makes a union of types. It should print True.",
      `print(isinstance("a", int ___ str))`, "True", ["The vertical bar."],
      `print(isinstance("a", int | str))`, "int | str is a types.UnionType that isinstance accepts.", { filename: "e4.py", since: "3.10" }),
    ex("build-shape-area", "build", "Areas by pattern", "Write area(shape) with match, for shapes given as tuples: (\"circle\", r) gives 3 * r * r (use 3 for pi, for exactness), (\"rect\", w, h) gives w * h, and (\"square\", s) gives s * s. Anything else raises ValueError.",
      `def area(shape):
    ...

print(area(("circle", 2)), area(("rect", 2, 5)), area(("square", 3)))`, "12 10 9", ["case (\"circle\", r):"],
      `def area(shape):
    """Area of a shape given as a tuple, using pattern matching."""
    match shape:
        case ("circle", r):
            return 3 * r * r
        case ("rect", w, h):
            return w * h
        case ("square", s):
            return s * s
        case _:
            raise ValueError(f"unknown shape: {shape!r}")

print(area(("circle", 2)), area(("rect", 2, 5)), area(("square", 3)))`, "Each case checks the length and the first item, and binds the rest to names, which is what makes match clearer than a chain of if statements and indexing.", { filename: "e5.py", since: "3.10", starter: `def area(shape):\n    """Area of a shape given as a tuple, using pattern matching."""\n    ...`, tests: `def test_circle(self):\n    self.assertEqual(ex.area(("circle", 2)), 12)\n\ndef test_rect_and_square(self):\n    self.assertEqual(ex.area(("rect", 2, 5)), 10)\n    self.assertEqual(ex.area(("square", 3)), 9)\n\ndef test_unknown(self):\n    for bad in (("triangle", 1), ("rect", 1), "circle", ()):\n        with self.assertRaises(ValueError):\n            ex.area(bad)` }),
    ex("challenge-collect-errors", "challenge", "Raise and sort a group", "Write run_all(functions) that calls each function with no arguments, and collects the results of those that succeed. If any raise, it raises an ExceptionGroup(\"failures\", errors) with all the errors, after running every function. Write handle(functions) that calls run_all and returns a tuple (value_error_count, other_error_count), counted with except*, and (0, 0) when nothing failed.",
      `def run_all(functions):
    ...

def handle(functions):
    ...

def ok():
    return 1

def bad_value():
    raise ValueError("v")

def bad_key():
    raise KeyError("k")

print(handle([ok]), handle([ok, bad_value, bad_key, bad_value]))`, "(0, 0) (2, 1)", ["Collect errors in a list, and raise the group at the end.", "except* ValueError as g, then except* Exception as g."],
      `def run_all(functions):
    """Run every function, and raise all the errors together, if any."""
    results, errors = [], []
    for function in functions:
        try:
            results.append(function())
        except Exception as error:
            errors.append(error)
    if errors:
        raise ExceptionGroup("failures", errors)
    return results

def handle(functions):
    """Return (number of ValueErrors, number of other errors)."""
    values = others = 0
    try:
        run_all(functions)
    except* ValueError as group:
        values = len(group.exceptions)
    except* Exception as group:
        others = len(group.exceptions)
    return values, others

def ok():
    return 1

def bad_value():
    raise ValueError("v")

def bad_key():
    raise KeyError("k")

print(handle([ok]), handle([ok, bad_value, bad_key, bad_value]))`, "Every function was run, even after one failed, and the errors travelled together. except* split the group by type, so both clauses ran.", { filename: "e6.py", since: "3.11", starter: `def run_all(functions):\n    """Run every function, and raise all the errors together, if any."""\n    ...\n\n\ndef handle(functions):\n    """Return (number of ValueErrors, number of other errors)."""\n    ...\n\n\ndef ok():\n    return 1\n\n\ndef bad_value():\n    raise ValueError("v")\n\n\ndef bad_key():\n    raise KeyError("k")`, tests: `def test_no_errors(self):\n    self.assertEqual(ex.handle([ex.ok]), (0, 0))\n    self.assertEqual(ex.run_all([ex.ok, ex.ok]), [1, 1])\n\ndef test_mixed(self):\n    self.assertEqual(ex.handle([ex.ok, ex.bad_value, ex.bad_key, ex.bad_value]), (2, 1))\n\ndef test_all_functions_run(self):\n    ran = []\n    def a():\n        ran.append("a")\n        raise ValueError\n    def b():\n        ran.append("b")\n    with self.assertRaises(ExceptionGroup):\n        ex.run_all([a, b])\n    self.assertEqual(ran, ["a", "b"])` }),
  ],
  takeaways: ["3.10 added match, X | Y types and clearer errors, 3.11 added ExceptionGroup, except*, tomllib and a faster interpreter, 3.12 added generic syntax, the type statement and the new f-string grammar.", "match takes values apart: sequences, mappings, classes, alternatives and guards.", "A bare name in a pattern captures. A dotted name compares.", "except* handles the errors in a group by type.", "Speed-ups in release notes are averages, and your program must be measured."],
  next: { id: "m33-3x-recent", connection: "Next, the newest releases: 3.13, 3.14 and 3.15, with an interactive interpreter that is new, free-threading, template strings, lazy imports and more." },
  references: [{ title: "PEP 636: structural pattern matching, a tutorial", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0636/", note: "A gentle introduction to match." }, { title: "What’s New In Python 3.12", author: "Python Software Foundation", url: "https://docs.python.org/3/whatsnew/3.12.html", note: "Type parameter syntax and f-strings." }],
});
