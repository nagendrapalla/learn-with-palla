// Module 19, Lesson 102: Type annotations and static checking.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m19-type-hints-basics", n: 102, module: 19,
  title: "Type hints: saying what a value should be",
  subtitle: "Type annotations, the typing module, Optional and Union types, Any, and static type checkers",
  intro: "Python does not make you say what type a value has, and that freedom is a large part of its charm. In a larger program it also costs something, because a reader, or a tool, can no longer tell what a function expects without reading its body. Type hints are the answer: optional notes that state the types, which Python itself ignores, but which editors and checkers use to find mistakes before the program runs. This lesson shows how to write them, and what they do and do not do.",
  objectives: ["Annotate parameters, return values and variables", "Write container types such as list[int] and dict[str, float]", "Express a value that may be missing with X | None, and narrow it", "Explain that annotations are not enforced when the program runs", "Describe what a static type checker such as mypy or Pyright does"],
  parts: [
    part("syntax", "Writing the hints", 3,
      p("You met annotations in Module 11. A colon after a parameter gives its type, an arrow gives the result, and a colon after a variable name annotates a variable. Since Python 3.9, the built-in container types accept the type of their items in square brackets, so list[int] is a list of integers."),
      code(`def total(prices: list[float], tax: float = 0.0) -> float:
    return sum(prices) * (1 + tax)

names: list[str] = []
ages: dict[str, int] = {"Asha": 30}
point: tuple[int, int] = (1, 2)
anything_goes: tuple[int, ...] = (1, 2, 3, 4)

print(total([1.0, 2.0], 0.5))
print(total.__annotations__["prices"])`, `4.5
list[float]`, { filename: "syntax_demo.py", note: "tuple[int, int] is a pair of two integers, and tuple[int, ...] is a tuple of any length of integers. The hint is stored on the function, and nothing is checked when it is called." }),
      table(["Means"], ["int, float, str, bool, bytes, None", "The basic types. None is the type of the value None"], ["list[int], set[str], frozenset[int]", "A collection with the type of its items"], ["dict[str, int]", "Keys and values"], ["tuple[int, str]", "A fixed shape, one type for each place"], ["tuple[int, ...]", "Any number of items of one type"], ["X | Y", "Either type (Python 3.10 and later)"]),
    ),
    part("optional", "A value that may be missing", 4,
      p("A function that sometimes finds nothing returns None. Say so in the type with X | None, which reads “an X or None”. Older code writes Optional[X] from the typing module, and it means the same. A checker then insists that you deal with the None before you use the value, which prevents the very common AttributeError on None."),
      code(`def find(name: str, names: list[str]) -> str | None:
    return name if name in names else None

result = find("Asha", ["Asha", "Ravi"])
if result is not None:
    print(result.upper())

print(find("Mei", ["Asha"]))`, `ASHA
None`, { filename: "optional_demo.py", note: "Inside the if, a checker knows that result is a str, since the None case has been ruled out. This is called narrowing." }),
      code(`from typing import Optional, Union

old_style: Optional[int] = None
also_old: Union[int, str] = "text"
new_style: int | str = 5

print(old_style, also_old, new_style)`, "None text 5", { filename: "union_demo.py", note: "Union[int, str] and int | str are the same thing. Prefer the shorter form in new code." }),
    ),
    part("abstract", "Any, and asking for less", 3,
      p("Any means that the type is not known, and switches the checking off for that value. Use it as a last resort. A better habit is to ask for the least that your function needs. A function that only loops over its argument should accept any iterable, not insist on a list. The abstract types live in collections.abc."),
      code(`from collections.abc import Iterable, Mapping, Sequence

def shout_all(words: Iterable[str]) -> list[str]:
    return [word.upper() for word in words]

def first(items: Sequence[int]) -> int:
    return items[0]

def count_keys(data: Mapping[str, int]) -> int:
    return len(data)

print(shout_all(("a", "b")), first([5, 6]), count_keys({"x": 1}))`, "['A', 'B'] 5 1", { filename: "abstract_demo.py", note: "shout_all works with a list, a tuple, a set or a generator. first needs indexing, so it asks for a Sequence. The callers are free to pass any of those." }),
    ),
    part("checkers", "What a type checker does", 4,
      p("A static type checker reads your code without running it, compares each use of a value with its hints, and reports the mismatches. mypy and Pyright are two well-known ones. You run one on your files, or your editor runs it for you, and you fix what it finds. It is a bit like a very thorough proofreader of the types."),
      code(`def double(n: int) -> int:
    return n * 2


def find(name: str, names: list[str]) -> str | None:
    return name if name in names else None


print(double("a"))
result = find("Asha", ["Asha"])
print(result.upper())`, `a.py:9: error: Argument 1 to "double" has incompatible type "str"; expected "int"  [arg-type]
a.py:11: error: Item "None" of "str | None" has no attribute "upper"  [union-attr]
Found 2 errors in 1 file (checked 1 source file)`, { filename: "a.py", outputLabel: "What mypy reports", verify: false, reason: "This is the output of the type checker mypy, run on this file, and not of Python. The wording changes between versions.", note: "The program would run, and fail at the first line with a TypeError. The checker found both mistakes without running anything." }),
      sh("python -m pip install mypy\nmypy a.py", "Installs and runs a third-party tool.", { note: "On macOS and Linux, use python3. Pyright is another checker that is installed separately, and many editors run one of them as you type." }),
      warn("Hints are not enforced when the program runs", "Python stores annotations and does nothing else with them. A call that breaks a hint still runs. The benefit comes from a checker, from your editor’s help, and from the documentation that the hints give to the next reader. PEP 484 says so directly: no type checking happens at run time."),
      p("Typing is gradual. You can add hints to one function, one file or the whole project, and the checker deals with the code that has none as if its types were unknown. A # type: ignore comment silences one line, and should be used rarely, with a reason."),
    ),
  ],
  mistakes: [
    t("Believing that hints are checked at run time", "They are not. Write a test or an explicit check if you need to reject a wrong type while the program runs."),
    t("Using Any everywhere", "It switches the checking off. Prefer a precise type, or a Protocol or an abstract type."),
    t("Requiring list when any iterable will do", "Ask for Iterable or Sequence, so that tuples, sets and generators work too."),
    t("Forgetting that None is a possible result", "If a function can return None, say X | None, so that callers are warned."),
    t("Annotating after the fact and trusting the hints blindly", "A hint that is wrong is worse than none. Run the checker, and keep the hints true."),
  ],
  exercises: [
    ex("predict-hints", "predict", "Are hints enforced?", "What does this print?",
      `def add(a: int, b: int) -> int:
    return a + b

print(add("x", "y"))
print(add.__annotations__["return"])`, "xy\n<class 'int'>", ["Python ignores the annotations when the function runs.", "The + operator joins two strings."],
      `def add(a: int, b: int) -> int:
    return a + b

print(add("x", "y"))
print(add.__annotations__["return"])`, "The call ran because Python does not check hints. A type checker would have reported the two strings.", { filename: "e1.py" }),
    ex("predict-optional", "predict", "A missing value", "What does this print?",
      `def lookup(key: str, data: dict[str, int]) -> int | None:
    return data.get(key)

data = {"a": 1}
for key in ["a", "b"]:
    value = lookup(key, data)
    print(value if value is not None else "missing")`, "1\nmissing", ["dict.get returns None for a missing key."],
      `def lookup(key: str, data: dict[str, int]) -> int | None:
    return data.get(key)

data = {"a": 1}
for key in ["a", "b"]:
    value = lookup(key, data)
    print(value if value is not None else "missing")`, "The test for None is what a checker wants, and the program needs it too.", { filename: "e2.py" }),
    ex("fix-hint", "fix", "An annotation that lies", "This function can return None, but its hint says that it always returns a string. A checker would complain at the call. Fix the hint only, so that it is honest, and the program prints None.",
      `def first_word(text: str) -> str:
    words = text.split()
    return words[0] if words else None

print(first_word(""))`, "None", ["The result is either a str or None.", "Use the | form."],
      `def first_word(text: str) -> str | None:
    words = text.split()
    return words[0] if words else None

print(first_word(""))`, "A hint should describe what the function really returns. str | None tells callers to handle the missing case.", { filename: "e3.py", verify: false, reason: "The program runs in both versions. The mistake is only visible to a type checker." }),
    ex("complete-union", "complete", "Either of two types", "Replace the underscores so that the hint says an integer or a string. It should print 5, then text.",
      `def show(value: int ___ str) -> None:
    print(value)

show(5)
show("text")`, "5\ntext", ["It is the operator that you use in Python 3.10 and later to join types."],
      `def show(value: int | str) -> None:
    print(value)

show(5)
show("text")`, "int | str accepts either type. The older way is Union[int, str].", { filename: "e4.py", since: "3.10" }),
    ex("build-typed", "build", "A typed helper", "Write average(numbers: list[float]) -> float | None that returns the mean of the numbers, or None for an empty list. average([2, 4]) is 3.0.",
      `def average(numbers: list[float]) -> float | None:
    ...

print(average([2, 4]), average([]))`, "3.0 None", ["Return None before you divide, when the list is empty."],
      `def average(numbers: list[float]) -> float | None:
    """Return the mean, or None for an empty list."""
    if not numbers:
        return None
    return sum(numbers) / len(numbers)

print(average([2, 4]), average([]))`, "The return type tells the caller that the empty case is possible, and the code handles it, without a ZeroDivisionError.", { filename: "e5.py", starter: `def average(numbers: list[float]) -> float | None:\n    """Return the mean, or None for an empty list."""\n    ...`, tests: `def test_mean(self):\n    self.assertEqual(ex.average([2, 4]), 3.0)\n\ndef test_empty(self):\n    self.assertIsNone(ex.average([]))\n\ndef test_hints_present(self):\n    self.assertEqual(ex.average.__annotations__["numbers"], list[float])\n    self.assertEqual(ex.average.__annotations__["return"], float | None)` }),
    ex("challenge-hints", "challenge", "Read the hints back", "Write describe(function) that returns a dictionary of each parameter name to the name of its annotated type, using typing.get_type_hints and the __name__ of each class. Leave out the return type. For def f(a: int, b: str, c: float = 1.0) -> bool, describe gives {'a': 'int', 'b': 'str', 'c': 'float'}.",
      `import typing

def describe(function):
    ...

def f(a: int, b: str, c: float = 1.0) -> bool:
    return True

print(describe(f))`, "{'a': 'int', 'b': 'str', 'c': 'float'}", ["typing.get_type_hints(function) gives a dictionary that includes \"return\".", "Skip the key \"return\"."],
      `import typing

def describe(function):
    """Return {parameter: type name} for the annotated parameters."""
    hints = typing.get_type_hints(function)
    return {name: hint.__name__ for name, hint in hints.items() if name != "return"}

def f(a: int, b: str, c: float = 1.0) -> bool:
    return True

print(describe(f))`, "get_type_hints resolves the annotations into real objects, and the program can then use them, as tools such as documentation generators do.", { filename: "e6.py", starter: `import typing\n\n\ndef describe(function):\n    """Return {parameter: type name} for the annotated parameters."""\n    ...`, tests: `def test_describe(self):\n    def f(a: int, b: str, c: float = 1.0) -> bool:\n        return True\n\n    self.assertEqual(ex.describe(f), {"a": "int", "b": "str", "c": "float"})\n\ndef test_no_hints(self):\n    def g(x):\n        return x\n\n    self.assertEqual(ex.describe(g), {})` }),
  ],
  takeaways: ["Annotations state the types: name: type for parameters and variables, and -> type for the result.", "Built-in containers take item types, as in list[int] and dict[str, float], and X | Y means either.", "A function that may return nothing is typed X | None, and the caller must handle None before using the value.", "Prefer abstract types such as Iterable and Sequence for parameters, and use Any rarely.", "Hints are not enforced when the program runs. A static checker such as mypy or Pyright reads them, and reports mismatches before you run."],
  next: { id: "m19-typing-tools", connection: "You can write the basic hints. Next you meet the tools for describing more exact types: Literal, TypedDict, Callable, aliases and Protocol." },
  references: [{ title: "PEP 484: type hints", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0484/", note: "The proposal that introduced them, including the statement that no type checking happens at run time." }, { title: "typing: support for type hints", author: "Python Software Foundation", url: "https://docs.python.org/3/library/typing.html", note: "The reference for every tool in the typing module." }, { title: "mypy", author: "mypy contributors", url: "https://mypy.readthedocs.io/", note: "The documentation of the mypy type checker." }],
});
