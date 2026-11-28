// Module 19, Lesson 104: Generics and TypeVar.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m19-generics", n: 104, module: 19,
  title: "Generics: types that depend on other types",
  subtitle: "Generic types, TypeVar, generic functions and classes, and variance",
  intro: "A function that returns the first item of a list gives back a string if you give it strings, and a number if you give it numbers. A hint of Any would lose that link, and a hint of one fixed type would be wrong. Generics fix this: a type variable stands for whatever type is used, and the checker keeps track of it. This lesson shows how to write generic functions and classes, in the older style that works everywhere and the newer style from Python 3.12.",
  objectives: ["Explain what a type variable stands for", "Write a generic function with TypeVar, and with the Python 3.12 syntax", "Write a generic class such as a Stack of anything", "Restrict a type variable with a bound", "Say why list[int] is not accepted where list[float] is expected"],
  parts: [
    part("function", "A generic function", 3,
      p("A type variable is a placeholder. When a checker sees first(items: Sequence[T]) -> T, it works out T from the argument, and gives the result the same type. In the traditional style you create the variable with TypeVar."),
      code(`from collections.abc import Sequence
from typing import TypeVar

T = TypeVar("T")

def first(items: Sequence[T]) -> T:
    return items[0]

print(first([3, 4]), first("abc"), first(("x", "y")))`, "3 a x", { filename: "typevar_demo.py", note: "With a list of integers, a checker infers that the result is an int. With a string, the result is a str. At run time T plays no part." }),
      p("From Python 3.12, you can declare the variable in square brackets after the function name, with no separate TypeVar line. The scope of T is that function."),
      code(`from collections.abc import Sequence

def first[T](items: Sequence[T]) -> T:
    return items[0]

print(first([3, 4]), first("abc"))`, "3 a", { filename: "new_syntax.py", since: "3.12" }),
    ),
    part("class", "A generic class", 4,
      p("A class can be generic too. A Stack of integers and a Stack of strings share the same code, and a checker keeps them apart. In the older style the class inherits from Generic[T], and in the newer one the variable goes in brackets after the class name."),
      code(`from typing import Generic, TypeVar

T = TypeVar("T")

class Stack(Generic[T]):
    def __init__(self) -> None:
        self._items: list[T] = []

    def push(self, item: T) -> None:
        self._items.append(item)

    def pop(self) -> T:
        return self._items.pop()

    def __len__(self) -> int:
        return len(self._items)

numbers = Stack[int]()
numbers.push(1)
numbers.push(2)
print(numbers.pop(), len(numbers))`, "2 1", { filename: "stack_demo.py", note: "Stack[int]() tells a checker that this stack holds integers. At run time it makes an ordinary Stack, so nothing stops a string from going in. Only the checker watches that." }),
      code(`class Stack[T]:
    def __init__(self) -> None:
        self._items: list[T] = []

    def push(self, item: T) -> None:
        self._items.append(item)

    def pop(self) -> T:
        return self._items.pop()

words = Stack[str]()
words.push("a")
print(words.pop())`, "a", { filename: "stack_new.py", since: "3.12", note: "The same class, in the newer syntax." }),
      code(`class Stack[T]:
    def __init__(self) -> None:
        self._items: list[T] = []

    def push(self, item: T) -> None:
        self._items.append(item)


stack = Stack[int]()
stack.push(1)
stack.push("two")`, `d.py:11: error: Argument 1 to "push" of "Stack" has incompatible type "str"; expected "int"  [arg-type]`, { filename: "d.py", outputLabel: "What mypy reports", verify: false, reason: "This is the output of the type checker mypy, and not of Python. The wording changes between versions." }),
    ),
    part("bound", "Restricting a type variable", 3,
      p("Sometimes the type may be anything that supports some operation. A bound limits T to a type, or to subtypes of it. A constraint list limits it to the types that you name. Here, the function needs values that can be compared, and a Protocol says so."),
      code(`from typing import Protocol, TypeVar

class SupportsLess(Protocol):
    def __lt__(self, other, /) -> bool: ...

T = TypeVar("T", bound=SupportsLess)

def smallest(items: list[T]) -> T:
    result = items[0]
    for item in items:
        if item < result:
            result = item
    return result

print(smallest([3, 1, 2]), smallest(["pear", "fig"]))`, "1 fig", { filename: "bound_demo.py", note: "Numbers and strings can be compared with <, so both are accepted. A checker would reject a list of objects that cannot be compared." }),
    ),
    part("variance", "Why list[int] is not a list[float]", 3,
      p("An int can be used where a float is expected, so you might think a list of ints can be used where a list of floats is expected. It cannot, because the function could then add a float to the list, and break the promise to the caller that the list holds only ints. Lists are therefore invariant in their item type. A read-only view, such as Sequence, is safe, and is covariant."),
      code(`def total(xs: list[float]) -> float:
    return sum(xs)

ints: list[int] = [1, 2]
print(total(ints))`, `e.py:5: error: Argument 1 to "total" has incompatible type "list[int]"; expected "list[float]"  [arg-type]
e.py:5: note: "list" is invariant -- see https://mypy.readthedocs.io/en/stable/common_issues.html#variance
e.py:5: note: Consider using "Sequence" instead, which is covariant`, { filename: "e.py", outputLabel: "What mypy reports", verify: false, reason: "This is the output of the type checker mypy, and not of Python. The wording changes between versions." }),
      p("The practical rule is the one from the first lesson: a function that only reads its argument should ask for Sequence, Iterable or Mapping, and not for list or dict. Then there is no clash."),
    ),
  ],
  mistakes: [
    t("Using Any where a TypeVar would keep the link", "Any forgets the type. A type variable remembers it, and the checker can use it."),
    t("Expecting a generic class to check types when it runs", "Stack[int]() is an ordinary Stack. Only a checker enforces the item type."),
    t("Using a TypeVar once in a signature", "A type variable that appears only once links nothing. Use it in at least two places, such as a parameter and the result."),
    t("Passing list[int] where list[float] is wanted", "Lists are invariant. Ask for Sequence[float] if you only read."),
    t("Using the 3.12 syntax on an older Python", "class Stack[T] is a SyntaxError before 3.12. Use Generic[T] and TypeVar there."),
  ],
  exercises: [
    ex("predict-generic", "predict", "No run-time check", "What does this print?",
      `from typing import Generic, TypeVar

T = TypeVar("T")

class Box(Generic[T]):
    def __init__(self, item: T) -> None:
        self.item = item

b = Box[int]("text")
print(b.item, type(b).__name__)`, "text Box", ["Python does not check the type argument."],
      `from typing import Generic, TypeVar

T = TypeVar("T")

class Box(Generic[T]):
    def __init__(self, item: T) -> None:
        self.item = item

b = Box[int]("text")
print(b.item, type(b).__name__)`, "The hint said that the box holds an int, but Python ran it anyway. A checker would have reported the string.", { filename: "e1.py" }),
    ex("predict-bound", "predict", "Smallest of anything comparable", "What does this print?",
      `from typing import TypeVar

T = TypeVar("T")

def biggest(items: list[T]) -> T:
    return max(items)

print(biggest([2, 9, 4]), biggest(["b", "a"]), biggest([(1, 2), (1, 3)]))`, "9 b (1, 3)", ["max works on numbers, strings and tuples."],
      `from typing import TypeVar

T = TypeVar("T")

def biggest(items: list[T]) -> T:
    return max(items)

print(biggest([2, 9, 4]), biggest(["b", "a"]), biggest([(1, 2), (1, 3)]))`, "The same code works for any type that can be compared, and the checker knows that the result has the type of the items.", { filename: "e2.py" }),
    ex("fix-empty", "fix", "A first item that may not exist", "This function raises an IndexError for an empty list. Fix it, keeping a generic hint, so that it returns None for an empty list and the program prints 3 and then None.",
      `from collections.abc import Sequence
from typing import TypeVar

T = TypeVar("T")

def first(items: Sequence[T]) -> T:
    return items[0]

print(first([3, 4]))
print(first([]))`, "3\nNone", ["Check for an empty sequence first.", "The return hint must say that None is possible."],
      `from collections.abc import Sequence
from typing import TypeVar

T = TypeVar("T")

def first(items: Sequence[T]) -> T | None:
    return items[0] if items else None

print(first([3, 4]))
print(first([]))`, "T | None is honest about the empty case, and a checker will then ask callers to handle the None.", { filename: "e3.py", verify: false, reason: "The starting code raises an error on purpose." }),
    ex("complete-typevar", "complete", "Create the variable", "Replace the underscores with the function of the typing module that makes a type variable. It should print 7.",
      `from typing import ___

T = ___("T")

def identity(value: T) -> T:
    return value

print(identity(7))`, "7", ["It is the name of the thing that we are making: a type variable."],
      `from typing import TypeVar

T = TypeVar("T")

def identity(value: T) -> T:
    return value

print(identity(7))`, "T = TypeVar(\"T\") creates the variable, and the name in the string must match the name on the left.", { filename: "e4.py" }),
    ex("build-stack", "build", "A generic stack", "Write a generic class Stack(Generic[T]) with push(item), pop() that removes and returns the last item, peek() that returns it without removing it, and is_empty(). pop and peek on an empty stack raise IndexError. Use the Generic and TypeVar style, which works in every version.",
      `from typing import Generic, TypeVar

T = TypeVar("T")

class Stack(Generic[T]):
    ...

s = Stack[str]()
s.push("a")
s.push("b")
print(s.pop(), s.peek(), s.is_empty())`, "b a False", ["Keep a list in an attribute, and annotate it as list[T].", "list.pop and indexing already raise IndexError."],
      `from typing import Generic, TypeVar

T = TypeVar("T")

class Stack(Generic[T]):
    """A last-in, first-out stack of items of one type."""

    def __init__(self) -> None:
        self._items: list[T] = []

    def push(self, item: T) -> None:
        self._items.append(item)

    def pop(self) -> T:
        return self._items.pop()

    def peek(self) -> T:
        return self._items[-1]

    def is_empty(self) -> bool:
        return not self._items

s = Stack[str]()
s.push("a")
s.push("b")
print(s.pop(), s.peek(), s.is_empty())`, "One class serves every item type, and a checker knows that pop on a Stack[str] gives a str.", { filename: "e5.py", starter: `from typing import Generic, TypeVar\n\nT = TypeVar("T")\n\n\nclass Stack(Generic[T]):\n    """A last-in, first-out stack of items of one type."""\n    ...`, tests: `def test_push_pop(self):\n    s = ex.Stack()\n    s.push(1)\n    s.push(2)\n    self.assertEqual(s.pop(), 2)\n    self.assertEqual(s.peek(), 1)\n\ndef test_is_empty(self):\n    s = ex.Stack()\n    self.assertTrue(s.is_empty())\n    s.push("x")\n    self.assertFalse(s.is_empty())\n\ndef test_empty_pop_raises(self):\n    with self.assertRaises(IndexError):\n        ex.Stack().pop()\n\ndef test_empty_peek_raises(self):\n    with self.assertRaises(IndexError):\n        ex.Stack().peek()` }),
    ex("challenge-group", "challenge", "Group by a key, with the types kept", "Write group_by(items, key) with two type variables, T for the items and K for the keys, so that items is an Iterable[T], key is a Callable[[T], K], and the result is a dict[K, list[T]]. group_by([\"apple\", \"avocado\", \"banana\"], lambda w: w[0]) is {'a': ['apple', 'avocado'], 'b': ['banana']}.",
      `from collections.abc import Callable, Iterable
from typing import TypeVar

T = TypeVar("T")
K = TypeVar("K")

def group_by(items, key):
    ...

print(group_by(["apple", "avocado", "banana"], lambda w: w[0]))`, "{'a': ['apple', 'avocado'], 'b': ['banana']}", ["Annotate the signature as described, then fill the body.", "dict.setdefault(k, []) gives the list to append to."],
      `from collections.abc import Callable, Iterable
from typing import TypeVar

T = TypeVar("T")
K = TypeVar("K")

def group_by(items: Iterable[T], key: Callable[[T], K]) -> dict[K, list[T]]:
    """Group the items by the value of key(item)."""
    groups: dict[K, list[T]] = {}
    for item in items:
        groups.setdefault(key(item), []).append(item)
    return groups

print(group_by(["apple", "avocado", "banana"], lambda w: w[0]))`, "T ties the items to the lists in the result, and K ties the keys to the function that makes them. A checker knows that the result for words and first letters is a dict[str, list[str]].", { filename: "e6.py", starter: `from collections.abc import Callable, Iterable\nfrom typing import TypeVar\n\nT = TypeVar("T")\nK = TypeVar("K")\n\n\ndef group_by(items: Iterable[T], key: Callable[[T], K]) -> dict[K, list[T]]:\n    """Group the items by the value of key(item)."""\n    ...`, tests: `def test_groups(self):\n    self.assertEqual(ex.group_by(["apple", "avocado", "banana"], lambda w: w[0]), {"a": ["apple", "avocado"], "b": ["banana"]})\n\ndef test_numbers(self):\n    self.assertEqual(ex.group_by(range(6), lambda n: n % 2), {0: [0, 2, 4], 1: [1, 3, 5]})\n\ndef test_empty(self):\n    self.assertEqual(ex.group_by([], len), {})\n\ndef test_has_hints(self):\n    self.assertIn("return", ex.group_by.__annotations__)` }),
  ],
  takeaways: ["A type variable stands for whatever type is used, and links the types in a signature, such as an argument and the result.", "TypeVar and Generic[T] work in every version, and def f[T]() and class C[T] are the newer syntax of Python 3.12.", "A generic class such as Stack[int] is ordinary at run time. Only a checker enforces the item type.", "A bound limits a type variable to types with certain abilities, which a Protocol can describe.", "Lists are invariant, so a function that only reads should ask for Sequence or Iterable."],
  next: { id: "m19-dataclasses", connection: "You can describe types. Next you use them to write records with almost no code: dataclasses in depth." },
  references: [{ title: "typing: generics", author: "Python Software Foundation", url: "https://docs.python.org/3/library/typing.html#generics", note: "TypeVar, Generic and the newer syntax." }, { title: "mypy: generics and variance", author: "mypy contributors", url: "https://mypy.readthedocs.io/en/stable/generics.html", note: "How a checker treats generic functions and classes." }],
});
