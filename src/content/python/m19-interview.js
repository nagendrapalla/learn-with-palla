import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m19-interview", module: 19,
  title: "Module 19 interview questions: Type Hints and Modern Python",
  about: "type hints and modern Python",
  basic: [
    a("What are type hints, and does Python enforce them?", "basic", ["Optional annotations that say what types parameters, results and variables should have. Python stores them and does not check them while the program runs. Static checkers such as mypy and Pyright read them, and editors use them to help."], code("def add(a: int, b: int) -> int:\n    return a + b\n\nprint(add('x', 'y'))", "xy")),
    a("What does int | None mean?", "basic", ["A value that is either an integer or None, which is the type of a result that may be missing. It is the same as Optional[int]. A checker then requires you to handle the None before using the value."]),
    a("What is a dataclass?", "basic", ["A class made with @dataclass, which generates __init__, __repr__ and __eq__ from its annotated fields. It removes the boilerplate of a class that mainly holds data."]),
    a("What is the walrus operator?", "basic", [":=, added in Python 3.8, which assigns a value to a name inside an expression, as in if (n := len(x)) > 3. It avoids calculating something twice."]),
    a("What does match do?", "basic", ["Structural pattern matching, from Python 3.10: it compares a value against patterns that describe its shape, and runs the first case that matches, binding names to the parts it finds."]),
  ],
  intermediate: [
    a("What is a Protocol, and how does it differ from an abstract base class?", "intermediate", ["A Protocol describes the methods that an object needs, and any object that has them matches, with no inheritance. An abstract base class requires subclasses to inherit from it. A protocol is structural, as in duck typing, and an ABC is nominal."]),
    a("What is a TypeVar, and when would you use one?", "intermediate", ["A placeholder for a type, which links the types in a signature, as in def first(items: Sequence[T]) -> T. The result is then known to have the same type as the items. Use it when a function or class works for any type and the types are related."]),
    a("What does frozen=True do in a dataclass?", "intermediate", ["It makes instances unchangeable, so assigning to a field raises FrozenInstanceError, and it makes them hashable, since the fields cannot change. Use replace to make a modified copy."]),
    a("Why does a dataclass reject a list as a default value?", "intermediate", ["A default is evaluated once, so all objects would share one list. A dataclass raises an error, and you write field(default_factory=list), which makes a new list for each object."]),
    a("What is a guard in a match statement?", "intermediate", ["An if after the pattern, as in case [x, y] if x == y. The case matches only if the pattern fits and the condition is true. If the condition is false, matching moves to the next case."]),
    a("What does a type checker such as mypy do?", "intermediate", ["It reads the code without running it, compares the uses of values with their hints, and reports mismatches, such as passing a string where an int is expected, or using a value that may be None. It runs before the program, or in the editor."]),
  ],
  advanced: [
    a("Why is list[int] not accepted where list[float] is expected?", "advanced", ["Lists are invariant. A function given a list[float] might add a float to it, which would break the promise made to the caller that the list holds only ints. A read-only type such as Sequence[float] is covariant, so a list of ints is accepted there."]),
    a("What is a common bug in a match statement, and how do you avoid it?", "advanced", ["A bare name in a case, such as case RED:, captures anything and binds the name instead of comparing with a constant. Use a dotted name such as Color.RED, or a literal, for a comparison."]),
    a("What is the difference between a TypedDict and a dataclass?", "advanced", ["A TypedDict describes the keys of a dictionary for a checker, and at run time the value is a plain dict, which suits JSON data. A dataclass makes a real class with attributes, methods and a generated __init__."]),
    a("How do you decide where to use type hints in an existing project?", "advanced", ["Typing is gradual. Start with the public functions and the boundaries where data enters, use a checker with a lenient setting, fix what it finds, and tighten it over time. A hint that is wrong is worse than none, so keep them true."]),
    a("What changed in Python 3.12 for generics?", "advanced", ["A new syntax puts type variables in brackets, as in def first[T](items: Sequence[T]) -> T and class Stack[T], and a type statement defines aliases, as in type Point = tuple[float, float]. The older TypeVar and Generic still work."]),
  ],
  takeaways: ["Explain that hints are not enforced, and what checkers add.", "Know Optional, Protocol, TypeVar, TypedDict and Literal, and when to use each.", "Describe the options of a dataclass and what each generates.", "Write match cases with sequence, mapping and class patterns, and avoid the capture trap.", "Know the version that added each modern feature."],
  references: [{ title: "typing: support for type hints", author: "Python Software Foundation", url: "https://docs.python.org/3/library/typing.html", note: "The reference for the typing module." }, { title: "What’s New In Python 3.12", author: "Python Software Foundation", url: "https://docs.python.org/3/whatsnew/3.12.html", note: "Generic syntax and the type statement." }],
});
