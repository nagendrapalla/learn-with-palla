// Module 19, Lesson 107: Modern Python syntax.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m19-modern-syntax", n: 107, module: 19,
  title: "Modern Python: the walrus operator and other recent features",
  subtitle: "The walrus operator, f-string features, dictionary union, tomllib, Self, override and the version where each arrived",
  intro: "Python gets a new release every year, and each one adds some small features that make code shorter or clearer. None of them is essential, and all of them are common in code that you will read. This lesson gathers the ones that matter most, shows each in a few lines, and tells you which version added it, so that you know what your own Python can run, and what to avoid if you must support an older one.",
  objectives: ["Use the walrus operator for an assignment inside an expression", "Use the f-string debugging form and nested format specifications", "Merge dictionaries with | and strip text with removeprefix and removesuffix", "Read TOML configuration with tomllib", "Use Self and override in type hints, and know the version of each feature"],
  parts: [
    part("walrus", "The walrus operator", 4,
      p("The := operator, from Python 3.8, assigns a value to a name and also gives that value as the result of the expression. It is called the walrus operator because of its look. It saves repeating a calculation in a condition, in a loop that reads until a stopping value, and in a comprehension that needs the value twice."),
      code(`text = "hello"
if (n := len(text)) > 3:
    print("long word of", n, "letters")

chunks = iter(["ab", "cd", ""])
while chunk := next(chunks):
    print(chunk)

data = [1, 2, 3, 4]
print([y for x in data if (y := x * x) > 4])`, `long word of 5 letters
ab
cd
[9, 16]`, { filename: "walrus_demo.py", since: "3.8", note: "The empty string is false, so the while loop stopped at it. In the comprehension, the square is worked out once, kept in y, and used both in the test and as the result." }),
      warn("Mind the brackets", "if n := len(text) > 3 does not mean what it seems. The comparison happens first, so n becomes True or False, not the length. Put the assignment in brackets: if (n := len(text)) > 3."),
    ),
    part("fstrings", "Strings: f-string features and new methods", 3,
      p("An f-string can show an expression together with its value, which is a quick way to debug: f\"{value=}\". A format specification may itself contain braces, so that the width and precision can be variables. From Python 3.12, the quotes inside a replacement field may be the same kind as the outside ones, which removes an old irritation. And strings gained two tidy methods in Python 3.9."),
      code(`a = 4
print(f"{a=}", f"{a * 2 = }")

width, places = 8, 2
print(f"{3.14159:{width}.{places}f}|")

d = {"k": ["a"]}
print(f"{d["k"][0]}")

print("test_file.py".removeprefix("test_").removesuffix(".py"))`, `a=4 a * 2 = 8
    3.14|
a
file`, { filename: "strings_demo.py", since: "3.12", note: "The = form prints the text of the expression, an equals sign and the value. The nested quotes in the third line need Python 3.12. removeprefix and removesuffix only remove an exact match, and are safer than strip, which removes any of a set of characters." }),
    ),
    part("collections", "Dictionary union, type unions and strict zip", 3,
      p("Dictionaries can be merged with | and updated with |=, from Python 3.9, and the right-hand side wins when a key is repeated. In Python 3.10, | also joins types, so isinstance(x, int | str) works. And zip accepts strict=True, to raise an error when its inputs have different lengths."),
      code(`from contextlib import nullcontext

base = {"a": 1, "b": 2}
print(base | {"b": 20, "c": 30})
base |= {"b": 200}
print(base)

print(isinstance(5, int | str), isinstance(2.5, int | str))

try:
    list(zip([1, 2], [1], strict=True))
except ValueError:
    print("lengths differ")

with (nullcontext("a") as x, nullcontext("b") as y):
    print(x, y)`, `{'a': 1, 'b': 20, 'c': 30}
{'a': 1, 'b': 200}
True False
lengths differ
a b`, { filename: "union_demo.py", since: "3.10", note: "The last statement shows brackets around a list of context managers, so that a long with statement can be split over lines. It was added to the language in Python 3.10." }),
    ),
    part("typing", "Self, override and tomllib", 4,
      p("Two small additions to typing make class hints more exact. Self, from Python 3.11, means the type of the object that the method was called on, so that a method which returns a copy is typed correctly even in subclasses. override, from Python 3.12, marks a method that is meant to replace one of a parent’s, and a checker then complains if the parent has no such method."),
      code(`from typing import Self, override

class Base:
    def clone(self) -> Self:
        return type(self)()

    def speak(self) -> str:
        return "..."

class Dog(Base):
    @override
    def speak(self) -> str:
        return "Woof"

print(type(Dog().clone()).__name__, Dog().speak())`, "Dog Woof", { filename: "self_override.py", since: "3.12", note: "clone is typed to return a Dog when called on a Dog. At run time, @override only records the fact, and does nothing else." }),
      p("And the standard library gained a reader for TOML, a configuration format used by pyproject.toml, in Python 3.11. tomllib only reads, and does not write."),
      code(`import tomllib

settings = tomllib.loads("""
[server]
host = "localhost"
port = 8080
tags = ["a", "b"]
""")
print(settings)
print(settings["server"]["port"] + 1)`, `{'server': {'host': 'localhost', 'port': 8080, 'tags': ['a', 'b']}}
8081`, { filename: "tomllib_demo.py", since: "3.11" }),
    ),
    part("versions", "Which version added what", 3,
      table(["Added"], ["3.8", "The walrus operator :=, positional-only parameters with /"], ["3.9", "list[int] and dict[str, int] as hints, dictionary | and |=, removeprefix and removesuffix"], ["3.10", "match and case, X | Y types, zip(strict=True), brackets around with items"], ["3.11", "ExceptionGroup and except*, add_note, tomllib, Self, StrEnum"], ["3.12", "The type statement and generic syntax, f-string quotes, @override"]),
      note("What this means for your code", "The course is written for Python 3.12 or newer, and most lessons also run on 3.11. If you must support an older Python, check a feature’s version before you use it, and read What’s New in Python for each release. A new feature is a reason to upgrade, and not always a reason to rewrite."),
    ),
  ],
  mistakes: [
    t("if n := len(x) > 3", "The comparison binds first, so n is a bool. Write if (n := len(x)) > 3."),
    t("Overusing the walrus", "If a plain assignment on its own line is clearer, use that. The operator is for removing repetition."),
    t("Using strip when you meant removeprefix", "\"test_file\".strip(\"test_\") removes any of those characters from both ends, and gives “ile”. removeprefix removes the exact prefix."),
    t("Expecting a newer feature on an older Python", "A SyntaxError such as at match, or at class Stack[T], means that the Python is too old. Check python --version."),
    t("Writing to a TOML file with tomllib", "It only reads. Writing needs another library."),
  ],
  exercises: [
    ex("predict-walrus", "predict", "Bool or number?", "What does this print?",
      `text = "hello world"
if n := len(text) > 5:
    print(n)
if (m := len(text)) > 5:
    print(m)`, "True\n11", ["The comparison is worked out before the assignment in the first one."],
      `text = "hello world"
if n := len(text) > 5:
    print(n)
if (m := len(text)) > 5:
    print(m)`, "In the first if, n is assigned the result of the whole comparison, which is True. The brackets in the second one assign the length.", { filename: "e1.py", since: "3.8" }),
    ex("predict-union", "predict", "The last one wins", "What does this print?",
      `defaults = {"colour": "red", "size": 1}
user = {"size": 5}
print(defaults | user)
print(user | defaults)`, "{'colour': 'red', 'size': 5}\n{'size': 1, 'colour': 'red'}", ["When a key is repeated, the right-hand side wins.", "The order of keys follows the left-hand side, then new keys."],
      `defaults = {"colour": "red", "size": 1}
user = {"size": 5}
print(defaults | user)
print(user | defaults)`, "In the first, the user’s size replaces the default. In the second, the defaults come last, so they win, and the key order starts with the left dictionary.", { filename: "e2.py", since: "3.9" }),
    ex("fix-strip", "fix", "The prefix that took too much", "This should print set.txt, but it prints .txt. Fix it by using the method that removes an exact prefix.",
      `name = "test_set.txt"
print(name.lstrip("test_"))`, "set.txt", ["lstrip treats its argument as a set of characters, and removes any of them.", "The method that removes an exact prefix is called removeprefix."],
      `name = "test_set.txt"
print(name.removeprefix("test_"))`, "lstrip(\"test_\") removes every leading t, e, s and underscore, so it ate the whole of test_set. removeprefix removes the exact prefix, once.", { filename: "e3.py", since: "3.9", verify: false, reason: "The starting code prints the wrong thing on purpose." }),
    ex("complete-fstring", "complete", "Show the expression and its value", "Replace the underscore so that the f-string prints the text total=15. Use the debugging form.",
      `total = 15
print(f"{total_}")`, "total=15", ["Put an equals sign after the name, inside the braces."],
      `total = 15
print(f"{total=}")`, "The = form prints the expression’s text, an equals sign and its value.", { filename: "e4.py" }),
    ex("build-first-long", "build", "The first long word, with the walrus", "Write first_long(words, minimum) that returns the length of the first word that has at least minimum letters, or None. Use a loop, and the walrus operator in the condition, so that the length is only worked out once. first_long([\"a\", \"tree\", \"elephant\"], 4) is 4.",
      `def first_long(words, minimum):
    ...

print(first_long(["a", "tree", "elephant"], 4), first_long(["a"], 3))`, "4 None", ["Loop over the words, and test with (size := len(word)) >= minimum."],
      `def first_long(words, minimum):
    """Return the length of the first word with at least minimum letters."""
    for word in words:
        if (size := len(word)) >= minimum:
            return size
    return None

print(first_long(["a", "tree", "elephant"], 4), first_long(["a"], 3))`, "The condition measures the word once, keeps the length in size, and the body can use it.", { filename: "e5.py", since: "3.8", starter: `def first_long(words, minimum):\n    """Return the length of the first word with at least minimum letters."""\n    ...`, tests: `def test_found(self):\n    self.assertEqual(ex.first_long(["a", "tree", "elephant"], 4), 4)\n\ndef test_not_found(self):\n    self.assertIsNone(ex.first_long(["a"], 3))\n\ndef test_empty(self):\n    self.assertIsNone(ex.first_long([], 1))\n\ndef test_exact_length(self):\n    self.assertEqual(ex.first_long(["abc"], 3), 3)` }),
    ex("challenge-config", "challenge", "Layered settings from TOML", "Write load_settings(text, overrides) that reads TOML text with tomllib, and returns the dictionary of the section named app, with the overrides dictionary merged on top, so that the overrides win. A missing app section gives just the overrides. This needs Python 3.11 or newer.",
      `import tomllib

def load_settings(text, overrides):
    ...

text = """
[app]
name = "demo"
debug = false
"""
print(load_settings(text, {"debug": True}))
print(load_settings("", {"x": 1}))`, "{'name': 'demo', 'debug': True}\n{'x': 1}", ["tomllib.loads(text) gives a dictionary of the sections.", "dict.get(\"app\", {}) copes with a missing section, and | merges."],
      `import tomllib

def load_settings(text, overrides):
    """Return the app settings, with the overrides applied on top."""
    return tomllib.loads(text).get("app", {}) | overrides

text = """
[app]
name = "demo"
debug = false
"""
print(load_settings(text, {"debug": True}))
print(load_settings("", {"x": 1}))`, "Two recent features work together: tomllib reads the file, and the dictionary union applies the overrides, with the right-hand side winning.", { filename: "e6.py", since: "3.11", starter: `import tomllib\n\n\ndef load_settings(text, overrides):\n    """Return the app settings, with the overrides applied on top."""\n    ...`, tests: `def test_overrides_win(self):\n    text = '[app]\\nname = "demo"\\ndebug = false\\n'\n    self.assertEqual(ex.load_settings(text, {"debug": True}), {"name": "demo", "debug": True})\n\ndef test_missing_section(self):\n    self.assertEqual(ex.load_settings("", {"x": 1}), {"x": 1})\n\ndef test_no_overrides(self):\n    self.assertEqual(ex.load_settings('[app]\\nport = 80\\n', {}), {"port": 80})` }),
  ],
  takeaways: ["The walrus operator := assigns inside an expression, and needs brackets in a condition, as in if (n := len(x)) > 3.", "f\"{value=}\" shows an expression and its value, and a format specification can contain braces of its own.", "| merges dictionaries, with the right side winning, and also joins types. removeprefix and removesuffix remove exact text.", "tomllib reads TOML, Self and override sharpen class hints, and zip(strict=True) catches mismatched lengths.", "Each feature has a version, from 3.8 to 3.12 here, so check yours before you rely on it."],
  next: { id: "m19-review", connection: "That completes the lessons. The review checks the whole module, with a mini project, a real-world case and a quiz." },
  references: [{ title: "What’s New In Python 3.12", author: "Python Software Foundation", url: "https://docs.python.org/3/whatsnew/3.12.html", note: "The type statement, generic syntax, f-string changes and @override." }, { title: "tomllib: parse TOML files", author: "Python Software Foundation", url: "https://docs.python.org/3/library/tomllib.html", note: "Reading TOML, added in Python 3.11." }, { title: "Assignment expressions", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/expressions.html#assignment-expressions", note: "The := operator, and where brackets are needed." }],
});
