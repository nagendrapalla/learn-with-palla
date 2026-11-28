// Module 19, Lesson 103: Literal, TypedDict, Callable, aliases and Protocol.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m19-typing-tools", n: 103, module: 19,
  title: "More exact hints: Literal, TypedDict, Callable, aliases and Protocol",
  subtitle: "Literal, TypedDict, Callable, type aliases, Protocol, Final and NewType",
  intro: "Basic hints say that a value is a string or a list of numbers. Real programs often need to say more: that a string must be one of three words, that a dictionary has certain keys, that an argument is a function with a given shape, or that an object only needs to have a certain method. The typing module has a tool for each of these. They all cost nothing at run time, and help a checker, and the next reader, a great deal.",
  objectives: ["Restrict a value to a few exact values with Literal", "Describe a dictionary’s keys with TypedDict", "Annotate a function parameter with Callable", "Give a long type a name with a type alias", "Describe what an object can do with a Protocol, without inheritance"],
  parts: [
    part("literal", "Literal and TypedDict", 4,
      p("Literal says that a value is exactly one of a few constants. It is a good fit for a mode, a direction or a status that is passed as a string. TypedDict describes a dictionary that has a fixed set of keys, each with its own type, which is what you get from parsing JSON."),
      code(`from typing import Literal, TypedDict

Mode = Literal["r", "w"]

def open_file(mode: Mode) -> str:
    return f"opening for {mode}"

print(open_file("r"))

class Movie(TypedDict):
    title: str
    year: int

film: Movie = {"title": "Alien", "year": 1979}
print(film["title"], type(film).__name__)
print(Movie.__annotations__)`, `opening for r
Alien dict
{'title': <class 'str'>, 'year': <class 'int'>}`, { filename: "literal_demo.py", note: "At run time a TypedDict is only a plain dictionary. The class is for the checker, which knows which keys must be there and what type each value has." }),
      code(`from typing import Literal, TypedDict

Mode = Literal["r", "w"]

def open_file(mode: Mode) -> None: ...

open_file("x")

class Movie(TypedDict):
    title: str
    year: int

m: Movie = {"title": "A", "year": "1999"}`, `f.py:7: error: Argument 1 to "open_file" has incompatible type "Literal['x']"; expected "Literal['r', 'w']"  [arg-type]
f.py:13: error: Incompatible types (expression has type "str", TypedDict item "year" has type "int")  [typeddict-item]`, { filename: "f.py", outputLabel: "What mypy reports", verify: false, reason: "This is the output of the type checker mypy, and not of Python. The wording changes between versions." }),
    ),
    part("callable", "Callable and type aliases", 3,
      p("Callable[[int, int], int] is the type of a function that takes two integers and returns an integer. The list gives the parameter types, and the last item is the result. A type alias gives a name to a type that is long or used often. From Python 3.12 the type statement makes one explicitly."),
      code(`from collections.abc import Callable

def apply_twice(func: Callable[[int], int], value: int) -> int:
    return func(func(value))

print(apply_twice(lambda n: n + 3, 10))

Vector = list[float]

def scale(v: Vector, k: float) -> Vector:
    return [k * x for x in v]

print(scale([1.0, 2.0], 2))

type Point = tuple[float, float]
print(Point.__value__)`, `16
[2.0, 4.0]
tuple[float, float]`, { filename: "callable_demo.py", since: "3.12", note: "Vector is a plain assignment, which works in every version. The type statement is newer, and its value is kept in __value__." }),
    ),
    part("protocol", "Protocol: structural typing", 4,
      p("In Module 12 you saw duck typing: an object is usable if it has the right methods, whatever its class. A Protocol lets you write that down. You describe the methods that you need, and any class that has them satisfies the protocol, with no inheritance at all."),
      code(`from typing import Protocol

class Speaker(Protocol):
    def speak(self) -> str: ...

class Dog:
    def speak(self) -> str:
        return "Woof"

class Robot:
    def speak(self) -> str:
        return "Beep"

def chorus(things: list[Speaker]) -> str:
    return " ".join(thing.speak() for thing in things)

print(chorus([Dog(), Robot()]))`, "Woof Beep", { filename: "protocol_demo.py", note: "Neither Dog nor Robot mentions Speaker. A checker accepts them because their methods match. This is also called static duck typing." }),
      p("If you also need to test for the protocol while the program runs, mark it with @runtime_checkable. isinstance then checks that the methods exist. It does not check their signatures."),
      code(`from typing import Protocol, runtime_checkable

@runtime_checkable
class HasLength(Protocol):
    def __len__(self) -> int: ...

print(isinstance([1], HasLength), isinstance(5, HasLength))`, "True False", { filename: "runtime_protocol.py" }),
    ),
    part("final", "Final and NewType", 2,
      p("Final marks a name that must not be reassigned, which a checker enforces, and is the typed form of a constant. NewType makes a distinct type from an existing one, such as a user id that is an integer but must not be mixed with other integers. At run time, a NewType is just the original type."),
      code(`from typing import Final, NewType

MAX_USERS: Final = 100
UserId = NewType("UserId", int)

uid = UserId(5)
print(uid + 1, type(uid).__name__, MAX_USERS)`, "6 int 100", { filename: "final_demo.py", note: "A checker would reject MAX_USERS = 200 later, and would also reject passing a plain 5 where a UserId is wanted." }),
    ),
  ],
  mistakes: [
    t("Expecting Literal to be checked at run time", "It is not. If a bad value must be refused when the program runs, check it yourself, for example with typing.get_args."),
    t("Treating a TypedDict as a class with attributes", "It is a dictionary, so film[\"title\"] works and film.title does not."),
    t("Inheriting from a Protocol in every class", "That is not needed. Matching methods are enough, and inheriting from it is optional."),
    t("Writing Callable without the parameter list", "Callable[[int], int] needs the list of parameter types, then the result type."),
    t("Isinstance on a Protocol that is not runtime checkable", "It raises a TypeError. Add @runtime_checkable, knowing that it only checks method names."),
  ],
  exercises: [
    ex("predict-typeddict", "predict", "Just a dictionary", "What does this print?",
      `from typing import TypedDict

class User(TypedDict):
    name: str
    age: int

u: User = {"name": "Asha", "age": 30}
print(type(u).__name__, u["age"] + 1, isinstance(u, dict))`, "dict 31 True", ["At run time a TypedDict value is a dictionary."],
      `from typing import TypedDict

class User(TypedDict):
    name: str
    age: int

u: User = {"name": "Asha", "age": 30}
print(type(u).__name__, u["age"] + 1, isinstance(u, dict))`, "A TypedDict has no effect at run time. It describes the dictionary for the checker.", { filename: "e1.py" }),
    ex("predict-protocol", "predict", "Does it match?", "What does this print?",
      `from typing import Protocol, runtime_checkable

@runtime_checkable
class Closeable(Protocol):
    def close(self) -> None: ...

class File:
    def close(self) -> None:
        pass

class Number:
    pass

print(isinstance(File(), Closeable), isinstance(Number(), Closeable))`, "True False", ["The test looks for a close method."],
      `from typing import Protocol, runtime_checkable

@runtime_checkable
class Closeable(Protocol):
    def close(self) -> None: ...

class File:
    def close(self) -> None:
        pass

class Number:
    pass

print(isinstance(File(), Closeable), isinstance(Number(), Closeable))`, "File has a close method, so it matches the protocol, and Number does not.", { filename: "e2.py" }),
    ex("fix-literal", "fix", "A hint that is not enough", "The hint says Literal[\"r\", \"w\"], but Python does not enforce it, so a bad mode is accepted. Fix the function so that it raises a ValueError for any other mode, and the program prints ValueError.",
      `from typing import Literal

def set_mode(mode: Literal["r", "w"]) -> str:
    return mode

try:
    set_mode("x")
except ValueError:
    print("ValueError")`, "ValueError", ["Hints are not enforced, so check the value yourself.", "mode in (\"r\", \"w\") is the test."],
      `from typing import Literal

def set_mode(mode: Literal["r", "w"]) -> str:
    if mode not in ("r", "w"):
        raise ValueError(f"unknown mode {mode!r}")
    return mode

try:
    set_mode("x")
except ValueError:
    print("ValueError")`, "A hint helps a checker and the reader. To refuse a bad value while the program runs, you need a check.", { filename: "e3.py", verify: false, reason: "The starting code prints nothing, on purpose." }),
    ex("complete-protocol", "complete", "Say what you need", "Replace the underscores with the class that makes Greeter a protocol. It should print Hello.",
      `from typing import ___

class Greeter(___):
    def greet(self) -> str: ...

class English:
    def greet(self) -> str:
        return "Hello"

def welcome(g: Greeter) -> str:
    return g.greet()

print(welcome(English()))`, "Hello", ["The same name goes in both places, and it is imported from typing."],
      `from typing import Protocol

class Greeter(Protocol):
    def greet(self) -> str: ...

class English:
    def greet(self) -> str:
        return "Hello"

def welcome(g: Greeter) -> str:
    return g.greet()

print(welcome(English()))`, "English never mentions Greeter. It matches because it has the method.", { filename: "e4.py" }),
    ex("build-movie", "build", "Build a typed record", "With the TypedDict Movie, write make_movie(title: str, year: int) -> Movie, and describe(movie: Movie) -> str that returns the title and the year in the form Alien (1979).",
      `from typing import TypedDict

class Movie(TypedDict):
    title: str
    year: int

def make_movie(title: str, year: int) -> Movie:
    ...

def describe(movie: Movie) -> str:
    ...

print(describe(make_movie("Alien", 1979)))`, "Alien (1979)", ["A TypedDict value is built like any dictionary."],
      `from typing import TypedDict

class Movie(TypedDict):
    title: str
    year: int

def make_movie(title: str, year: int) -> Movie:
    """Return a movie record."""
    return {"title": title, "year": year}

def describe(movie: Movie) -> str:
    """Return the movie as text, such as Alien (1979)."""
    return f"{movie['title']} ({movie['year']})"

print(describe(make_movie("Alien", 1979)))`, "The hints tell a checker which keys exist and what they hold, and the code is an ordinary dictionary.", { filename: "e5.py", starter: `from typing import TypedDict\n\n\nclass Movie(TypedDict):\n    title: str\n    year: int\n\n\ndef make_movie(title: str, year: int) -> Movie:\n    """Return a movie record."""\n    ...\n\n\ndef describe(movie: Movie) -> str:\n    """Return the movie as text, such as Alien (1979)."""\n    ...`, tests: `def test_make(self):\n    self.assertEqual(ex.make_movie("Alien", 1979), {"title": "Alien", "year": 1979})\n\ndef test_describe(self):\n    self.assertEqual(ex.describe({"title": "Alien", "year": 1979}), "Alien (1979)")\n\ndef test_round_trip(self):\n    self.assertEqual(ex.describe(ex.make_movie("Heat", 1995)), "Heat (1995)")` }),
    ex("challenge-close-all", "challenge", "Close whatever can be closed", "Write a runtime-checkable protocol Closeable with a close method, and close_all(items) that calls close on each item that matches it, and returns how many it closed. Items that have no close method are skipped.",
      `from typing import Protocol, runtime_checkable

@runtime_checkable
class Closeable(Protocol):
    ...

def close_all(items):
    ...

class Door:
    def close(self):
        print("door closed")

print(close_all([Door(), 5, Door()]))`, "door closed\ndoor closed\n2", ["Loop over the items, and test with isinstance(item, Closeable).", "Count the ones that you closed."],
      `from typing import Protocol, runtime_checkable

@runtime_checkable
class Closeable(Protocol):
    """Anything with a close method."""

    def close(self) -> None: ...

def close_all(items):
    """Close every item that can be closed, and return how many."""
    closed = 0
    for item in items:
        if isinstance(item, Closeable):
            item.close()
            closed += 1
    return closed

class Door:
    def close(self):
        print("door closed")

print(close_all([Door(), 5, Door()]))`, "The protocol is checked while the program runs, by looking for the method, so no class needs to inherit from it.", { filename: "e6.py", starter: `from typing import Protocol, runtime_checkable\n\n\n@runtime_checkable\nclass Closeable(Protocol):\n    """Anything with a close method."""\n    ...\n\n\ndef close_all(items):\n    """Close every item that can be closed, and return how many."""\n    ...`, tests: `def test_counts_closed_items(self):\n    class Box:\n        def __init__(self):\n            self.closed = False\n\n        def close(self):\n            self.closed = True\n\n    a, b = Box(), Box()\n    self.assertEqual(ex.close_all([a, 5, b, "x"]), 2)\n    self.assertTrue(a.closed and b.closed)\n\ndef test_nothing_to_close(self):\n    self.assertEqual(ex.close_all([1, 2]), 0)\n\ndef test_protocol_matches_by_method(self):\n    class Late:\n        def close(self):\n            pass\n\n    self.assertIsInstance(Late(), ex.Closeable)` }),
  ],
  takeaways: ["Literal limits a value to exact constants, and TypedDict describes a dictionary’s keys and their types.", "Callable[[parameters], result] is the type of a function, and an alias names a long type. The type statement needs Python 3.12.", "A Protocol states what methods an object needs, so any object that has them matches, without inheritance.", "@runtime_checkable lets isinstance test a protocol, but only by method names.", "All of these are for checkers and readers. They are not enforced when the program runs."],
  next: { id: "m19-generics", connection: "You can describe what a value is. Next you describe how types relate: a function that returns the type that it was given, and a container of any type." },
  references: [{ title: "typing: special forms and protocols", author: "Python Software Foundation", url: "https://docs.python.org/3/library/typing.html", note: "Literal, TypedDict, Protocol, Final, NewType and the type statement." }],
});
