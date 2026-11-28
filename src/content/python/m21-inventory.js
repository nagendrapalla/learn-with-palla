// Module 21, Project 2: Inventory management application.
import { project, p, h3, ul, ol, t, note, warn, code, table } from "./_kit.js";

export default project({
  id: "m21-inventory", n: 114, base: 112, module: 21,
  title: "Project 2: an inventory that cannot get into a nonsense state",
  subtitle: "Inventory management application",
  intro: "A shop needs to know what it has. This project is an inventory: items with a stock and a price, operations to add and remove, reports on value and low stock, and storage in a JSON file. The interesting part is not the arithmetic, it is the rules. An inventory must never hold a negative quantity, never forget an item and never lose its data, and the design makes those things impossible by construction.",
  uses: "Modules 12, 17, 18 and 19: classes, special methods, exceptions, json, pathlib and dataclasses",
  minutes: 40,
  objectives: ["Model records with a dataclass, and validate them in __post_init__", "Design a class that guards its own rules", "Make the class iterable, and give it a length", "Raise your own exceptions for the cases that callers must handle", "Save to and load from JSON, with a class method as the second constructor", "Test with a temporary file"],
  plan: [
    p("Start from the rules, and the code follows. Write them down before you write anything."),
    h3("The rules"),
    ul("Quantity and price are never negative. An Item refuses to be made otherwise.", "Adding an item whose sku already exists adds to its quantity, and does not make a second record.", "A removal can never take more than is in stock, and an unknown sku is an error and not a silent nothing.", "Iterating over the inventory gives the items in a stable order, by sku, so that the reports are the same every time.", "Saving and then loading gives back an equal inventory."),
    h3("The pieces"),
    table(["Role"], ["Item", "A dataclass of sku, name, quantity and price, with a __post_init__ that checks the numbers."], ["InventoryError and its two children", "UnknownItem and NotEnoughStock, so that a caller can catch either, or all of them at once."], ["Inventory", "Keeps a dictionary of items by sku. Offers add, get, remove, total_value and low_stock, and is iterable."], ["save and load", "save writes a list of dictionaries made with asdict. load is a class method that reads it, and builds an Inventory."]),
    note("The dictionary of items is private", "Callers get at items through get and through iteration, so the inventory remains the only place where the rules are applied. Direct access to the dictionary would let someone put in a bad state, and that is what encapsulation is for."),
  ],
  project: {
    title: "Inventory",
    goal: "An Inventory class that stores items by sku, applies the rules above, reports its value and the items that are running low, and saves to and loads from a JSON file. A scripted session shows each rule at work.",
    requirements: ["Starts with a docstring, and every class and method has one", "Item is a dataclass that raises ValueError in __post_init__ for a negative quantity or price", "InventoryError is the base of UnknownItem and NotEnoughStock", "Inventory has __len__ and __iter__, with the items sorted by sku", "add merges quantities for an existing sku, and remove raises NotEnoughStock or UnknownItem", "total_value is rounded to two places, and low_stock takes a threshold that defaults to 5", "save writes JSON with asdict, load is a class method, and the session ends with a round trip through a temporary file"],
    steps: ["Write the exceptions and the Item dataclass, and try to make a bad item.", "Write Inventory with add, get and remove, and check the three cases of remove.", "Add __len__, __iter__, total_value and low_stock.", "Write save and load, and test the round trip.", "Run the scripted session and compare."],
    starter: { filename: "inventory.py", code: `"""..."""\nimport json\nimport tempfile\nfrom dataclasses import asdict, dataclass\nfrom pathlib import Path\n\n\nclass InventoryError(Exception):\n    ...\n\n\n@dataclass\nclass Item:\n    sku: str\n    name: str\n    quantity: int\n    price: float\n` },
    stretch: ["Add a method that renames an item, and an error for a sku that is already taken.", "Record each change in a history list, and add an undo.", "Export the inventory as CSV, with the csv module.", "Write unit tests for every rule, in the style of Module 20."],
    solution: { filename: "inventory.py", output: `B-200  Book    3 x  12.00
M-300  Mug     8 x   6.25
P-100  Pen     5 x   1.50
value: 93.5
low: ['Book', 'Pen']
not enough: B-200: have 3, asked for 10
unknown: X-999
invalid: quantity and price must not be negative
saved and loaded: 3 True`, code: `"""An inventory that keeps its records in a JSON file."""
import json
import tempfile
from dataclasses import asdict, dataclass
from pathlib import Path


class InventoryError(Exception):
    """The base of every error raised by the inventory."""


class UnknownItem(InventoryError):
    """The sku is not in the inventory."""


class NotEnoughStock(InventoryError):
    """A removal asked for more than there is."""


@dataclass
class Item:
    """A product, with its stock and its price."""

    sku: str
    name: str
    quantity: int
    price: float

    def __post_init__(self):
        if self.quantity < 0 or self.price < 0:
            raise ValueError("quantity and price must not be negative")


class Inventory:
    """A collection of items, found by their sku."""

    def __init__(self):
        self._items = {}

    def __len__(self):
        return len(self._items)

    def __iter__(self):
        return iter(sorted(self._items.values(), key=lambda item: item.sku))

    def add(self, item):
        """Add an item, or add its quantity to an item that exists."""
        if item.sku in self._items:
            self._items[item.sku].quantity += item.quantity
        else:
            self._items[item.sku] = item

    def get(self, sku):
        try:
            return self._items[sku]
        except KeyError:
            raise UnknownItem(sku) from None

    def remove(self, sku, amount):
        """Take amount out of the stock of sku."""
        item = self.get(sku)
        if amount > item.quantity:
            raise NotEnoughStock(f"{sku}: have {item.quantity}, asked for {amount}")
        item.quantity -= amount

    def total_value(self):
        return round(sum(item.quantity * item.price for item in self), 2)

    def low_stock(self, threshold=5):
        """Return the items with threshold or fewer in stock."""
        return [item for item in self if item.quantity <= threshold]

    def save(self, path):
        records = [asdict(item) for item in self]
        Path(path).write_text(json.dumps(records, indent=2), encoding="utf-8")

    @classmethod
    def load(cls, path):
        inventory = cls()
        for record in json.loads(Path(path).read_text(encoding="utf-8")):
            inventory.add(Item(**record))
        return inventory


def main():
    inventory = Inventory()
    inventory.add(Item("P-100", "Pen", 40, 1.5))
    inventory.add(Item("B-200", "Book", 3, 12.0))
    inventory.add(Item("M-300", "Mug", 8, 6.25))
    inventory.add(Item("P-100", "Pen", 10, 1.5))

    inventory.remove("P-100", 45)
    for item in inventory:
        print(f"{item.sku:6} {item.name:5} {item.quantity:3} x {item.price:6.2f}")
    print("value:", inventory.total_value())
    print("low:", [item.name for item in inventory.low_stock()])

    for sku, amount in [("B-200", 10), ("X-999", 1)]:
        try:
            inventory.remove(sku, amount)
        except NotEnoughStock as error:
            print("not enough:", error)
        except UnknownItem as error:
            print("unknown:", error)

    try:
        Item("Z-1", "Bad", -1, 1.0)
    except ValueError as error:
        print("invalid:", error)

    with tempfile.TemporaryDirectory() as folder:
        path = Path(folder) / "stock.json"
        inventory.save(path)
        copy = Inventory.load(path)
        print("saved and loaded:", len(copy), copy.total_value() == inventory.total_value())


if __name__ == "__main__":
    main()` },
    solutionNote: "Every rule lives in one place. Item guards the numbers, Inventory guards the structure, and the exceptions say which rule was broken. get raises from None, because the KeyError of the dictionary is an implementation detail that callers should not see. There are many correct answers.",
  },
  extend: ["Give items a category with an Enum, and add a report of the value by category.", "Make Inventory a context manager that saves on exit, so that a with block cannot forget to save.", "Replace the JSON file with the sqlite3 module of the standard library."],
  extendNote: ["Money and floats", "The program stores prices as floats, which is fine for a lesson. A real system should use decimal.Decimal, or whole numbers of the smallest unit, such as paise or cents, because floats cannot represent most prices exactly."],
  takeaways: ["Write the rules first, and let one class guard each of them.", "A dataclass with __post_init__ makes invalid records impossible to build.", "A private dictionary behind methods, iteration and len keeps the structure under control.", "Your own exception hierarchy lets callers handle one case or all of them.", "A class method makes the second constructor, load, tidy, and a temporary file makes the test safe."],
  next: { id: "m21-library", connection: "An inventory has one kind of thing. Next, a system with several kinds of thing that depend on each other: books, members and loans." },
  references: [{ title: "dataclasses: data classes", author: "Python Software Foundation", url: "https://docs.python.org/3/library/dataclasses.html", note: "asdict, __post_init__ and the options." }, { title: "json: JSON encoder and decoder", author: "Python Software Foundation", url: "https://docs.python.org/3/library/json.html", note: "Reading and writing the file." }],
});
