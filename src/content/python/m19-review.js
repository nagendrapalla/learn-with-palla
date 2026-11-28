import { review, q, qs } from "./_kit.js";

export default review({
  id: "m19-review", module: 19,
  title: "Module 19 review: check yourself and build a typed inventory",
  intro: "You have finished the six lessons of Module 19. This page pulls them together: a recap, an inventory driven by commands that uses a frozen dataclass, type hints and pattern matching, a real-world case about why type hints were standardised, and a quiz.",
  objectives: ["Recall the main ideas of Module 19 without looking back", "Build a program from a frozen dataclass, type hints, match and immutable updates", "See what problem the proposal for type hints set out to solve", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m19-type-hints-basics", "m19-typing-tools", "m19-generics", "m19-dataclasses", "m19-pattern-matching", "m19-modern-syntax"],
  notes: ["Hints are not enforced when the program runs. Checkers read them, and X | None marks a value that may be missing.", "Literal, TypedDict, Callable, aliases and Protocol describe exact types, and Protocol needs no inheritance.", "A TypeVar links types in a signature. Lists are invariant, so read-only parameters should ask for Sequence.", "A dataclass writes __init__, __repr__ and __eq__. Use default_factory, frozen, order and __post_init__.", "match binds the parts of data of a known shape. Bare names capture, and dotted names compare.", "The walrus operator, dictionary union, removeprefix, tomllib, Self and override each arrived in a particular version."],
  project: {
    short: "a typed inventory", block: {
      title: "Typed inventory",
      goal: "Write an inventory that is changed by commands such as [\"add\", \"pen\", 10]. It uses a frozen dataclass, type hints, match with guards, and returns a new inventory for each command instead of changing the old one.",
      requirements: ["Starts with a docstring, and each function has one", "A frozen dataclass Item with a name and a quantity that defaults to 0", "A type alias Inventory for a dictionary of names to items", "apply(stock, command) is annotated, uses match, and returns a new dictionary, with replace used to change an item", "[\"add\", name, amount] needs a positive integer amount, and [\"remove\", name, amount] needs a name that is in stock and an amount that is not more than its quantity", "Any other command raises ValueError, and the loop prints the message and carries on"],
      steps: ["Write the dataclass and the alias.", "Write the add case with a guard, using stock.get and replace.", "Write the remove case with a guard that checks the stock.", "Add the wildcard that raises ValueError.", "Run the five commands, printing errors and then the final items."],
      starter: { filename: "inventory.py", code: `"""..."""\nfrom dataclasses import dataclass, replace\n\n\n@dataclass(frozen=True)\nclass Item:\n    ...\n\n\nInventory = dict[str, Item]\n\n\ndef apply(stock: Inventory, command: list) -> Inventory:\n    ...\n` },
      stretch: ["Add a case [\"clear\", name] that removes an item.", "Use a Literal type for the command words.", "Run mypy on the file, and fix everything that it reports."],
      solution: { filename: "inventory.py", output: "bad command: ['remove', 'bag', 1]\nbad command: ['add', 'pen', -2]\nItem(name='pen', quantity=6)\nItem(name='book', quantity=3)", code: `"""A small inventory, changed by commands, with immutable records and match."""
from dataclasses import dataclass, replace


@dataclass(frozen=True)
class Item:
    """A product and how many of it are in stock."""

    name: str
    quantity: int = 0


Inventory = dict[str, Item]


def apply(stock: Inventory, command: list) -> Inventory:
    """Return a new inventory with the command applied, or raise ValueError."""
    match command:
        case ["add", str(name), int(amount)] if amount > 0:
            item = stock.get(name, Item(name))
            return {**stock, name: replace(item, quantity=item.quantity + amount)}
        case ["remove", str(name), int(amount)] if name in stock and 0 < amount <= stock[name].quantity:
            item = stock[name]
            return {**stock, name: replace(item, quantity=item.quantity - amount)}
        case _:
            raise ValueError(f"bad command: {command!r}")


stock: Inventory = {}
commands = [["add", "pen", 10], ["add", "book", 3], ["remove", "pen", 4], ["remove", "bag", 1], ["add", "pen", -2]]
for command in commands:
    try:
        stock = apply(stock, command)
    except ValueError as error:
        print(error)

for item in stock.values():
    print(item)` },
      solutionNote: "Every command returns a new dictionary, so the old inventory is never changed. The guards keep the rules next to the shapes that they apply to. There are many correct answers.",
    },
  },
  real: {
    lead: "Type hints began as a proposal, and the reasons given in it are still the best explanation of what they are for and what they are not. This module helps in four everyday ways.",
    helps: [
      { title: "Bugs found before running", text: "A checker finds a string passed as a number, or a missing None check, without running the program." },
      { title: "Documentation that stays true", text: "A hint says what a function expects, and a checker tells you when the code stops agreeing." },
      { title: "Records and shapes in a few lines", text: "Dataclasses and pattern matching remove a great deal of repeated code." },
      { title: "Reading modern code", text: "Most libraries now use hints, dataclasses and match, and you can read them." },
    ],
    title: "Why type hints were standardised",
    text: ["PEP 484, the proposal that introduced type hints, starts from a gap. An earlier proposal had added the syntax for annotations to Python 3, but left their meaning undefined. Third-party tools for analysing code had begun to use annotations, each in its own way, and the PEP set out to provide one standard vocabulary, and the beginnings of the tooling for it.", "The PEP is clear about what hints are not. It says that no type checking happens at run time, and the annotations are available through __annotations__. The checking is to be done by a separate program, which the PEP compares to a very powerful linter, run by users who choose to. And its aims say that Python remains a dynamically typed language, and that type hints should never become mandatory.", "That explains what you saw in the module: a program with wrong hints still runs, a checker is a tool that you run on purpose, and you can add hints to one function at a time."],
    takeaway: "Hints are for tools and readers, and they were designed to be optional and gradual. Add them where they help most, keep them true, and run a checker to get their full value.",
    tryIt: ["Install mypy in a virtual environment, and run it on a small program of your own.", "Add hints to the public functions of one module, and see what the checker finds.", "Look for a function that returns None in some cases, and give it an honest X | None hint."],
  },
  takeaways: ["Type hints are optional notes, not enforced while the program runs, which checkers and editors use.", "Literal, TypedDict, Protocol and TypeVar describe exact types, and variance explains why lists need Sequence.", "A dataclass writes the boilerplate of a record, and frozen, order and __post_init__ add control.", "match takes data apart by shape, and the capture trap and the order of cases are the main hazards.", "Know the version that added each feature before you use it."],
  next: { id: "m19-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas, and practise answering them out loud." },
  references: [{ title: "PEP 484: type hints", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0484/", note: "The motivation, the statement that no type checking happens at run time, and the non-goals." }],
  quiz: [
    q("concept", "What happens when you call a function with an argument that breaks its type hint?", ["A TypeError is raised at once", "Nothing, unless the function itself fails, since hints are not enforced", "The argument is converted", "The program refuses to start"], 1, "Python stores annotations and does not check them at run time."),
    q("concept", "What does str | None mean as a return hint?", ["Always a string", "A string, or None", "Always None", "A list"], 1, "The result may be missing, and callers must handle None."),
    q("concept", "What does a dataclass generate?", ["Only __init__", "__init__, __repr__ and __eq__", "A database table", "A thread"], 1, "They come from the annotated fields."),
    q("concept", "How do you give a dataclass field an empty list as a default?", ["items: list = []", "items: list = field(default_factory=list)", "items: list = list", "items: list = None only"], 1, "default_factory makes a new list for each object."),
    q("concept", "What does frozen=True do?", ["Makes the class faster", "Makes the instances unchangeable and hashable", "Stops it being imported", "Makes it abstract"], 1, "Assignment raises FrozenInstanceError."),
    q("concept", "What does := do?", ["Compares two values", "Assigns inside an expression", "Declares a type", "Creates a dictionary"], 1, "It is the walrus operator, from Python 3.8."),
    q("concept", "What does a Protocol let you describe?", ["A database schema", "The methods that an object needs, with no inheritance", "A thread", "A file format"], 1, "Any object with those methods matches."),
    qs("You write case RED: in a match statement, meaning the constant RED. It matches every value.", "Why?", ["RED is not defined", "A bare name in a pattern captures, and does not compare", "match ignores constants", "The case is last"], 1, "Use a dotted name such as Color.RED, or a literal, to compare."),
    qs("A function is hinted to take list[float]. You pass it a variable of type list[int], and a checker complains.", "What is the usual fix?", ["Convert the list each time", "Change the parameter to Sequence[float], if the function only reads the list", "Remove the hint", "Use a global"], 1, "Lists are invariant. A read-only Sequence is covariant."),
    qs("A dataclass has a field items: list = [], and defining the class raises an error.", "What is wrong?", ["Dataclasses cannot have lists", "A mutable default would be shared, so it needs field(default_factory=list)", "The hint is wrong", "The class needs frozen=True"], 1, "Each object needs its own list."),
    qs("if n := len(text) > 3: print(n) prints True.", "Why?", ["len returned True", "The comparison is worked out first, so n is the result of the comparison, and brackets are needed", "n is a keyword", "print changed it"], 1, "Write if (n := len(text)) > 3."),
    q("advanced", "According to PEP 484, what does no type checking happens at run time mean for how checking is done?", ["It is done by the interpreter before running", "It is done by a separate program that users run voluntarily, like a linter", "It cannot be done", "It is done by pip"], 1, "The PEP compares the checker to a very powerful linter."),
    q("advanced", "What problem did the PEP identify with annotations before it?", ["They were too slow", "Their meaning was undefined, and tools used them in different ways", "They could not be read", "They were removed"], 1, "The PEP proposed one standard vocabulary."),
    q("advanced", "From which Python version are generic functions written as def first[T](items)?", ["3.8", "3.10", "3.11", "3.12"], 3, "PEP 695 syntax arrived in Python 3.12. TypeVar and Generic still work in older versions."),
  ],
});
