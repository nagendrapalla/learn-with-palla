// Module 32, Lesson 163: Advanced typing.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m32-typing", n: 163, module: 32,
  title: "Advanced typing: protocols, generics, type aliases and what runs",
  subtitle: "Structural typing with Protocol, generic functions and classes, the type statement, Literal, TypedDict, overload, and how annotations behave at runtime",
  intro: "Type hints do not make Python check types when it runs. They are information, written in the code, for tools, for editors, and for you. A type checker such as mypy reads them and finds mistakes before the program runs, and the typing module has grown a precise vocabulary for describing real code. This lesson covers the advanced parts of that vocabulary, and, as important, what the interpreter itself does with the annotations that you write.",
  objectives: ["Describe an interface with a Protocol", "Write generic functions and classes with the modern syntax", "Name types with the type statement, and use Literal and TypedDict", "Use overload to describe a function with several signatures", "Explain what annotations are at runtime, and read them with typing and annotationlib"],
  parts: [
    part("protocol", "Protocols: typing by shape", 4,
      p("A class that inherits from another is a subtype by declaration, which is nominal typing. A Protocol describes an interface by the methods it needs, and any class that has them fits, without inheriting from anything. This is structural typing, and it is the static twin of duck typing. Decorating a protocol with runtime_checkable lets isinstance check that the methods exist, though it does not check their signatures."),
      code(`from typing import Protocol, runtime_checkable

class Closer(Protocol):
    def close(self) -> None: ...

class Connection:
    def close(self) -> None:
        print("closed")

def shut(thing: Closer) -> None:
    thing.close()

shut(Connection())

@runtime_checkable
class Sized(Protocol):
    def __len__(self) -> int: ...

print(isinstance([1, 2], Sized), isinstance(5, Sized))`, `closed
True False`, { filename: "protocol_demo.py", note: "Connection never mentions Closer, and a type checker accepts it because it has the right method. isinstance with a runtime-checkable protocol tests only that the method names exist." }),
    ),
    part("generics", "Generics, aliases and Literal", 4,
      p("A generic function or class works for many types, and keeps the relation between them: first takes a list of T and returns a T. Python 3.12 added a direct syntax: def first[T](items: list[T]) -> T, and class Box[T]. The type statement, also from 3.12, names a type, as in type Pair = tuple[int, int]. Literal limits a value to certain constants, and TypedDict describes a dictionary with fixed keys. All of these are information for checkers, and the interpreter stores them without enforcing them."),
      code(`from typing import Literal, TypedDict

def first[T](items: list[T]) -> T:
    return items[0]

class Box[T]:
    def __init__(self, value: T) -> None:
        self.value = value

type Pair = tuple[int, int]

class User(TypedDict):
    name: str
    age: int

def set_mode(mode: Literal["r", "w"]) -> str:
    return mode

print(first([3, 4]), first(["a", "b"]))
print(first.__type_params__, Box.__type_params__)
print(Pair.__value__, type(Pair).__name__)
print(User.__annotations__)
print(set_mode("r"), set_mode("x"))`, `3 a
(T,) (T,)
tuple[int, int] TypeAliasType
{'name': <class 'str'>, 'age': <class 'int'>}
r x`, { filename: "generics_demo.py", since: "3.12", note: "set_mode accepted the string x at run time, though a checker would reject it, because the interpreter does not enforce Literal. The generic parameters are stored on the object, and a type alias is an object with a __value__." }),
    ),
    part("overload", "Overloads and the runtime truth", 4,
      p("A function that returns different types for different arguments can be described with overload: several signatures that exist only for the checker, followed by one real implementation. At run time, the annotations are stored, in __annotations__ and read by get_type_hints, and nothing else. They are never checked. Since Python 3.14, annotations are evaluated lazily, as PEP 649 describes, so a name used in an annotation need not exist when the function is defined, and annotationlib reads them in several formats."),
      code(`from typing import overload, get_type_hints
import annotationlib

@overload
def double(x: int) -> int: ...
@overload
def double(x: str) -> str: ...
def double(x):
    return x * 2

print(double(4), double("ab"))

def add(a: int, b: int) -> int:
    return a + b

print(add("x", "y"))
print(get_type_hints(add))

def later(x: NotDefinedYet): ...
print(annotationlib.get_annotations(later, format=annotationlib.Format.STRING))`, `8 abab
xy
{'a': <class 'int'>, 'b': <class 'int'>, 'return': <class 'int'>}
{'x': 'NotDefinedYet'}`, { filename: "runtime_truth.py", since: "3.14", note: "add received two strings and returned a string, and Python did not object. The last lines use the lazy annotations of 3.14. On earlier versions, the definition of later would fail at once with a NameError, unless the annotations were written as strings." }),
      warn("Annotations are not validation", "If data comes from outside, check it. Use a library built for validation, or write the checks. A type hint will not do it for you."),
    ),
  ],
  mistakes: [
    t("Expecting hints to be enforced", "Python stores them. Only a checker or a validation library acts on them."),
    t("Inheriting from a Protocol you do not need to inherit from", "A class fits by shape. Explicit inheritance is optional."),
    t("Trusting isinstance on a runtime-checkable protocol to check signatures", "It checks only that the names exist."),
    t("Using mutable defaults in annotated code", "Annotations do not change the old rule. Use None, or a factory."),
    t("Writing hints no tool ever checks", "Run a checker, such as mypy or pyright, in your tests or editor."),
  ],
  exercises: [
    ex("predict-protocol", "predict", "Shape, not inheritance", "What does this print?",
      `from typing import Protocol, runtime_checkable

@runtime_checkable
class CanFly(Protocol):
    def fly(self): ...

class Bird:
    def fly(self):
        return "flap"

class Fish:
    pass

print(isinstance(Bird(), CanFly), isinstance(Fish(), CanFly))`, "True False", ["Bird has fly, and Fish does not."],
      `from typing import Protocol, runtime_checkable

@runtime_checkable
class CanFly(Protocol):
    def fly(self): ...

class Bird:
    def fly(self):
        return "flap"

class Fish:
    pass

print(isinstance(Bird(), CanFly), isinstance(Fish(), CanFly))`, "Bird fits by having a fly method, though it does not inherit from CanFly.", { filename: "e1.py" }),
    ex("predict-hints", "predict", "Not enforced", "What does this print?",
      `def square(n: int) -> int:
    return n * n

print(square("ab" == "ab"), square.__annotations__["n"].__name__)`, "1 int", ["True is an int in Python."],
      `def square(n: int) -> int:
    return n * n

print(square("ab" == "ab"), square.__annotations__["n"].__name__)`, "The argument was a bool, which is an int, and the annotation is stored as the class int.", { filename: "e2.py" }),
    ex("fix-generic", "fix", "Keep the type relation", "This function is annotated as taking and returning object, which loses the relation between argument and result. Rewrite it with the generic syntax so that a checker knows that the result has the same type as the elements. It should still print 5.",
      `def last(items: list[object]) -> object:
    return items[-1]

print(last([3, 4, 5]))`, "5", ["def last[T](items: list[T]) -> T"],
      `def last[T](items: list[T]) -> T:
    return items[-1]

print(last([3, 4, 5]))`, "With T, a checker knows that last of a list of integers is an integer, and last of a list of strings is a string.", { filename: "e3.py", since: "3.12" }),
    ex("complete-alias", "complete", "Name a type", "Replace the underscores with the keyword that makes a type alias, from Python 3.12. It should print int | str.",
      `___ Number = int | str
print(Number.__value__)`, "int | str", ["The statement has the same name as the thing it makes."],
      `type Number = int | str
print(Number.__value__)`, "The type statement creates a TypeAliasType whose __value__ is the aliased type.", { filename: "e4.py", since: "3.12" }),
    ex("build-protocol-fn", "build", "Code to an interface", "Define a Protocol Greeter with a method greet(self, name: str) -> str, and write greet_all(greeter, names) that returns a list of the greetings, for any object that has such a method, with no inheritance. Two unrelated classes, English and Spanish, must both work.",
      `from typing import Protocol

class Greeter(Protocol):
    ...

def greet_all(greeter, names):
    ...

class English:
    def greet(self, name):
        return f"Hello, {name}"

class Spanish:
    def greet(self, name):
        return f"Hola, {name}"

print(greet_all(English(), ["Ada"]), greet_all(Spanish(), ["Bo", "Cy"]))`, "['Hello, Ada'] ['Hola, Bo', 'Hola, Cy']", ["Protocol methods have a ... body.", "Annotate greeter as Greeter."],
      `from typing import Protocol

class Greeter(Protocol):
    def greet(self, name: str) -> str: ...

def greet_all(greeter: Greeter, names: list[str]) -> list[str]:
    """Greet every name with any object that has a greet method."""
    return [greeter.greet(name) for name in names]

class English:
    def greet(self, name):
        return f"Hello, {name}"

class Spanish:
    def greet(self, name):
        return f"Hola, {name}"

print(greet_all(English(), ["Ada"]), greet_all(Spanish(), ["Bo", "Cy"]))`, "greet_all depends on the interface, and not on a class, so any object with the right method works.", { filename: "e5.py", starter: `from typing import Protocol\n\n\nclass Greeter(Protocol):\n    def greet(self, name: str) -> str: ...\n\n\ndef greet_all(greeter: Greeter, names: list[str]) -> list[str]:\n    """Greet every name with any object that has a greet method."""\n    ...\n\n\nclass English:\n    def greet(self, name):\n        return f"Hello, {name}"\n\n\nclass Spanish:\n    def greet(self, name):\n        return f"Hola, {name}"`, tests: `def test_english(self):\n    self.assertEqual(ex.greet_all(ex.English(), ["Ada"]), ["Hello, Ada"])\n\ndef test_spanish(self):\n    self.assertEqual(ex.greet_all(ex.Spanish(), ["Bo", "Cy"]), ["Hola, Bo", "Hola, Cy"])\n\ndef test_any_object_with_greet(self):\n    class Pirate:\n        def greet(self, name):\n            return "Arr " + name\n    self.assertEqual(ex.greet_all(Pirate(), ["x"]), ["Arr x"])\n\ndef test_protocol_has_method(self):\n    self.assertTrue(hasattr(ex.Greeter, "greet"))` }),
    ex("challenge-validate-hints", "challenge", "Make hints do something at run time", "Write enforce(function) as a decorator that reads the simple class annotations of the parameters, with inspect.signature, and raises TypeError if an argument is not an instance of its annotation, for parameters that have a class annotation. Parameters without annotations are not checked. enforce does not need to handle generics. Add(1, 2) is 3, and add(1, \"2\") raises TypeError.",
      `import functools
import inspect

def enforce(function):
    ...

@enforce
def add(a: int, b: int):
    return a + b

print(add(1, 2))
try:
    add(1, "2")
except TypeError as error:
    print("TypeError")`, "3\nTypeError", ["signature.bind gives the arguments by name.", "isinstance(value, annotation) when the annotation is a class."],
      `import functools
import inspect

def enforce(function):
    """Check the arguments against simple class annotations, at run time."""
    signature = inspect.signature(function)

    @functools.wraps(function)
    def wrapper(*args, **kwargs):
        bound = signature.bind(*args, **kwargs)
        for name, value in bound.arguments.items():
            annotation = signature.parameters[name].annotation
            if annotation is not inspect.Parameter.empty and isinstance(annotation, type) and not isinstance(value, annotation):
                raise TypeError(f"{name} must be {annotation.__name__}, not {type(value).__name__}")
        return function(*args, **kwargs)

    return wrapper

@enforce
def add(a: int, b: int):
    return a + b

print(add(1, 2))
try:
    add(1, "2")
except TypeError as error:
    print("TypeError")`, "Annotations are ordinary data, so a decorator can read them and enforce them. Libraries such as pydantic do this in a far more complete way.", { filename: "e6.py", starter: `import functools\nimport inspect\n\n\ndef enforce(function):\n    """Check the arguments against simple class annotations, at run time."""\n    ...`, tests: `def test_ok(self):\n    @ex.enforce\n    def add(a: int, b: int):\n        return a + b\n    self.assertEqual(add(1, 2), 3)\n\ndef test_wrong_type(self):\n    @ex.enforce\n    def add(a: int, b: int):\n        return a + b\n    with self.assertRaises(TypeError):\n        add(1, "2")\n\ndef test_unannotated_unchecked(self):\n    @ex.enforce\n    def f(a, b: str):\n        return (a, b)\n    self.assertEqual(f(object, "x")[1], "x")\n\ndef test_keyword_arguments(self):\n    @ex.enforce\n    def f(a: str):\n        return a\n    with self.assertRaises(TypeError):\n        f(a=3)\n\ndef test_metadata_kept(self):\n    @ex.enforce\n    def named(a: int):\n        return a\n    self.assertEqual(named.__name__, "named")` }),
  ],
  takeaways: ["Type hints are information for checkers and people. The interpreter stores them and does not enforce them.", "A Protocol describes an interface by shape, so unrelated classes can fit it.", "Python 3.12 added def f[T] and class C[T], and the type statement for aliases.", "Literal, TypedDict and overload describe more precise types, and are for checkers.", "In Python 3.14 annotations are evaluated lazily, and annotationlib reads them."],
  next: { id: "m32-metaprogramming", connection: "Next you look at code that creates and changes classes and functions while the program runs." },
  references: [{ title: "typing: support for type hints", author: "Python Software Foundation", url: "https://docs.python.org/3/library/typing.html", note: "Protocol, generics, Literal, TypedDict and overload." }, { title: "PEP 649: deferred evaluation of annotations", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0649/", note: "Lazy annotations, as in 3.14." }],
});
