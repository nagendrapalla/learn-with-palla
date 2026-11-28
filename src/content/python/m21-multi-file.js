// Module 21, Project 6: Multi-file data processing application.
import { project, p, h3, ul, ol, t, note, warn, code, table } from "./_kit.js";

const NOT_RUN_ALONE = "This file is part of the solution, which is run together with main.py. It is shown here so that you can read it.";

export default project({
  id: "m21-multi-file", n: 118, base: 112, module: 21,
  title: "Project 6: a data-processing program in several files",
  subtitle: "Multi-file data processing application",
  intro: "Every program in the course so far has fitted in one file. Real programs do not. They are split into modules that each do one job, collected in a package, so that a change to the way the report looks does not touch the way the file is read. In this project you take a small job, reading orders from a CSV file and reporting on them, and build it as a package of three modules and a main script, with the splitting decided by what changes together.",
  uses: "Modules 8, 12, 13 and 18: modules and packages, imports, dataclasses, csv, decimal and logging",
  minutes: 45,
  objectives: ["Split a program into modules by responsibility", "Make a package, with an __init__.py that gives it a tidy public face", "Use relative imports inside a package, and absolute imports from outside", "Give each module its own logger with getLogger(__name__)", "Keep reading, calculating and printing apart", "Run a package from a script in the folder beside it"],
  plan: [
    p("The question when you split a program is not how big a file should be. It is: what changes for the same reason? Put those things together, and keep apart the things that change for different reasons."),
    h3("The layout"),
    code("main.py\norders.csv\nshop/\n    __init__.py\n    reader.py\n    analysis.py\n    report.py", undefined, { lang: "text", filename: "the files of the project", verify: false, reason: "A folder layout, not a program." }),
    table(["It changes when"], ["reader.py", "The format of the file changes, or its rows have a new rule. It turns rows into Order objects, and warns about bad ones."], ["analysis.py", "The questions change. It adds up orders by customer and by month, and returns plain numbers."], ["report.py", "The look of the report changes. It turns numbers into text."], ["__init__.py", "The package’s public face changes. It re-exports the names that outsiders need, so that main.py can write from shop import read_orders."], ["main.py", "The job changes. It joins the parts, sets up logging, and prints."]),
    h3("The package, file by file"),
    p("Read these four files first. The program uses a frozen dataclass for the order, Decimal for the money, defaultdict to add up, and a logger named after the module."),
    code(`"""A small package that reads orders from a CSV file and reports on them."""
from .analysis import top_customers, totals_by_customer, totals_by_month
from .reader import Order, RowError, read_orders
from .report import render

__all__ = ["Order", "RowError", "read_orders", "render", "top_customers", "totals_by_customer", "totals_by_month"]`, undefined, { filename: "shop/__init__.py", verify: false, reason: NOT_RUN_ALONE, note: "The dot in from .analysis import is a relative import: the module analysis in this package. __all__ lists the names that from shop import * would give." }),
    code(`"""Reading orders from a CSV file."""
import csv
import logging
from dataclasses import dataclass
from datetime import date
from decimal import Decimal, InvalidOperation
from pathlib import Path

log = logging.getLogger(__name__)


class RowError(ValueError):
    """A row of the file cannot be turned into an order."""


@dataclass(frozen=True)
class Order:
    order_id: int
    customer: str
    day: date
    amount: Decimal


def parse_row(row):
    """Return an Order for a row of the file, or raise RowError."""
    try:
        return Order(int(row["id"]), row["customer"].strip(), date.fromisoformat(row["date"]), Decimal(row["amount"]))
    except (KeyError, ValueError, InvalidOperation) as error:
        raise RowError(f"bad row {row!r}") from error


def read_orders(path):
    """Read every good order from the file, and warn about the bad rows."""
    orders = []
    with Path(path).open(newline="", encoding="utf-8") as file:
        for number, row in enumerate(csv.DictReader(file), start=2):
            try:
                orders.append(parse_row(row))
            except RowError:
                log.warning("row %d skipped", number)
    return orders`, undefined, { filename: "shop/reader.py", verify: false, reason: NOT_RUN_ALONE, note: "RowError is a ValueError, and parse_row raises it from the original error. The logger is named shop.reader, so the messages say where they came from." }),
    code(`"""Adding up the orders."""
from collections import defaultdict
from decimal import Decimal


def totals_by_customer(orders):
    """Return {customer: total of their orders}."""
    totals = defaultdict(Decimal)
    for order in orders:
        totals[order.customer] += order.amount
    return dict(totals)


def top_customers(orders, n=3):
    """Return the n customers with the biggest totals, as (name, total) pairs."""
    totals = totals_by_customer(orders)
    return sorted(totals.items(), key=lambda item: (-item[1], item[0]))[:n]


def totals_by_month(orders):
    """Return {"2025-01": total}, in the order of the months."""
    totals = defaultdict(Decimal)
    for order in orders:
        totals[order.day.strftime("%Y-%m")] += order.amount
    return dict(sorted(totals.items()))`, undefined, { filename: "shop/analysis.py", verify: false, reason: NOT_RUN_ALONE }),
    code(`"""Turning the numbers into text."""
from .analysis import top_customers, totals_by_month


def render(orders, top=3):
    """Return the report as one piece of text."""
    lines = [f"orders: {len(orders)}", "top customers:"]
    for name, total in top_customers(orders, top):
        lines.append(f"  {name:6} {total:>8}")
    lines.append("by month:")
    for month, total in totals_by_month(orders).items():
        lines.append(f"  {month} {total:>8}")
    return "\\n".join(lines)`, undefined, { filename: "shop/report.py", verify: false, reason: NOT_RUN_ALONE, note: "report imports from analysis, with a relative import, and knows nothing about files." }),
    note("Run it from the folder beside shop", "Python finds the package because main.py sits next to the shop folder, and the folder of the script is on the search path. If you run it from somewhere else, you will get ModuleNotFoundError. python -m, from the project folder, is the surest way."),
  ],
  project: {
    title: "Multi-file orders report",
    goal: "Write main.py, which uses the shop package to read orders.csv, warns about a bad row, and prints a report of the number of orders, the top two customers, and the totals by month. The package files are given above, so the task is to understand them, to run them, and to extend them.",
    requirements: ["main.py starts with a docstring, sets up logging to standard output with the logger name in the message, and imports only from shop", "main.py reads orders.csv, and prints the report for the top two customers", "The bad row of the file is skipped with a warning, and does not stop the report", "No module of the package prints anything, and none of them opens a file apart from reader.py", "Every module has a docstring, and every function too"],
    steps: ["Create the folder, the shop package with its four files, and orders.csv.", "Write main.py.", "Run it from the project folder, and compare the output with the sample.", "Make the bad row good, run it again, and watch the warning go.", "Then try the extensions, one at a time."],
    starter: { filename: "main.py", code: `"""..."""\nimport logging\nimport sys\n\nfrom shop import read_orders, render\n\n# Set up logging, read the file, and print the report.\n` },
    stretch: ["Add a command-line option for the name of the file, and one for the number of customers.", "Add a function to analysis.py for the average order, and show it in the report.", "Add a tests folder with unit tests for reader.py, using a small temporary CSV file.", "Add a writer module that saves the totals as JSON."],
    solution: { filename: "main.py", files: { "shop/__init__.py": `"""A small package that reads orders from a CSV file and reports on them."""
from .analysis import top_customers, totals_by_customer, totals_by_month
from .reader import Order, RowError, read_orders
from .report import render

__all__ = ["Order", "RowError", "read_orders", "render", "top_customers", "totals_by_customer", "totals_by_month"]`, "shop/reader.py": `"""Reading orders from a CSV file."""
import csv
import logging
from dataclasses import dataclass
from datetime import date
from decimal import Decimal, InvalidOperation
from pathlib import Path

log = logging.getLogger(__name__)


class RowError(ValueError):
    """A row of the file cannot be turned into an order."""


@dataclass(frozen=True)
class Order:
    order_id: int
    customer: str
    day: date
    amount: Decimal


def parse_row(row):
    """Return an Order for a row of the file, or raise RowError."""
    try:
        return Order(int(row["id"]), row["customer"].strip(), date.fromisoformat(row["date"]), Decimal(row["amount"]))
    except (KeyError, ValueError, InvalidOperation) as error:
        raise RowError(f"bad row {row!r}") from error


def read_orders(path):
    """Read every good order from the file, and warn about the bad rows."""
    orders = []
    with Path(path).open(newline="", encoding="utf-8") as file:
        for number, row in enumerate(csv.DictReader(file), start=2):
            try:
                orders.append(parse_row(row))
            except RowError:
                log.warning("row %d skipped", number)
    return orders`, "shop/analysis.py": `"""Adding up the orders."""
from collections import defaultdict
from decimal import Decimal


def totals_by_customer(orders):
    """Return {customer: total of their orders}."""
    totals = defaultdict(Decimal)
    for order in orders:
        totals[order.customer] += order.amount
    return dict(totals)


def top_customers(orders, n=3):
    """Return the n customers with the biggest totals, as (name, total) pairs."""
    totals = totals_by_customer(orders)
    return sorted(totals.items(), key=lambda item: (-item[1], item[0]))[:n]


def totals_by_month(orders):
    """Return {"2025-01": total}, in the order of the months."""
    totals = defaultdict(Decimal)
    for order in orders:
        totals[order.day.strftime("%Y-%m")] += order.amount
    return dict(sorted(totals.items()))`, "shop/report.py": `"""Turning the numbers into text."""
from .analysis import top_customers, totals_by_month


def render(orders, top=3):
    """Return the report as one piece of text."""
    lines = [f"orders: {len(orders)}", "top customers:"]
    for name, total in top_customers(orders, top):
        lines.append(f"  {name:6} {total:>8}")
    lines.append("by month:")
    for month, total in totals_by_month(orders).items():
        lines.append(f"  {month} {total:>8}")
    return "\\n".join(lines)`, "orders.csv": `id,customer,date,amount
1,Asha,2025-01-05,120.50
2,Ravi,2025-01-17,80.00
3,Asha,2025-02-02,45.25
4,Mei,2025-02-11,200.00
5,Ravi,2025-02-20,not a number
6,Mei,2025-03-01,59.99
7,Asha,2025-03-09,10.00` }, output: `WARNING shop.reader: row 6 skipped
orders: 6
top customers:
  Mei      259.99
  Asha     175.75
by month:
  2025-01   200.50
  2025-02   245.25
  2025-03    69.99`, code: `"""Print a report of the orders in orders.csv, using the shop package."""
import logging
import sys

from shop import read_orders, render

logging.basicConfig(level=logging.WARNING, format="%(levelname)s %(name)s: %(message)s", stream=sys.stdout)

orders = read_orders("orders.csv")
print(render(orders, top=2))` },
    solutionNote: "main.py is short on purpose. Each of the other files has one reason to change, and none of them depends on the ones above it: reader knows nothing of analysis, and analysis nothing of report. The data flows one way, from the file to the text. There are many correct answers.",
  },
  extend: ["Turn the project into something that can be installed, by adding a pyproject.toml, as Module 8 described.", "Read the orders from a database with the sqlite3 module, and change only reader.py.", "Add a second report, such as a yearly summary, in a new module, and choose between them with a command-line option."],
  extendNote: ["Circular imports", "If analysis imported from report, and report imported from analysis, Python would fail with an ImportError while it loaded them. When two modules need each other, move the shared part into a third module that both import. The one-way flow of this project avoids the problem."],
  takeaways: ["Split by what changes together, and keep reading, calculating and printing apart.", "A package is a folder with an __init__.py, which can re-export the names that outsiders need.", "Relative imports connect modules inside a package, and the script imports the package by name.", "getLogger(__name__) gives each module its own logger, and the messages say where they came from.", "A short main script, that joins the parts, shows that the design is working."],
  next: { id: "m21-task-cli", connection: "A package that you run by editing a script is not yet a tool. Next, a command-line program with subcommands, as real tools have, that keeps its data between runs." },
  references: [{ title: "Python tutorial: modules and packages", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/modules.html#packages", note: "Packages, relative imports and __init__.py." }, { title: "Import system: packages", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/import.html#packages", note: "How Python finds and loads a package." }],
});
