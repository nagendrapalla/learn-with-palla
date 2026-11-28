// Module 10, Project 6: Expense tracker.
import { project, p, h3, ul, ol, t, note, code, table } from "./_kit.js";

export default project({
  id: "m10-expense-tracker", n: 55, base: 49, module: 10,
  title: "Project 6: an expense tracker that spreadsheets can read",
  subtitle: "Expense tracker",
  intro: "Record what you spend, one line at a time, and get a report that totals it by category. The data lives in a CSV file, so you can also open it in a spreadsheet, which is where many real data projects begin.",
  uses: "Modules 2, 5, 7 and 9: numbers, dictionaries, exceptions and CSV",
  minutes: 30,
  objectives: ["Append rows to a CSV file, writing the header only once", "Read a CSV file and total it by a field", "Validate and convert a number typed as text", "Print money with two decimals", "Keep a data file that other programs can read"],
  plan: [
    h3("The file"),
    p("expenses.csv has a header row, category,amount,note, and one row per expense. Appending a row is the only way the file grows, so nothing already saved is rewritten."),
    h3("Two jobs"),
    table(["Job"], ["add_expense(category, amount, note)", "Append one row. Write the header first if the file does not exist or is empty."], ["totals()", "Read every row, convert each amount, and sum by category."]),
    h3("Money"),
    p("Floats are fine for a personal tracker, as long as you round when you show the result. Lesson 8 explained why a bank would use the decimal module, and a tracker for yourself does not need to."),
    note("Reject bad amounts early", "Convert the amount before you write anything. A line that does not become a number should not reach the file, because every later report would then have to deal with it."),
  ],
  project: {
    title: "Expense tracker",
    goal: "A command-line tracker that appends expenses to expenses.csv and reports the totals by category, with a grand total.",
    requirements: ["Starts with a docstring, and each function has one", "Writes the header category,amount,note once, when the file is first created", "add CATEGORY AMOUNT [NOTE …] appends a row, and prints Added CATEGORY with the amount to two decimals", "Rejects an amount that is not a positive number with Invalid amount, and writes nothing", "report prints each category and its total in alphabetical order, with two decimals, and then the total of everything", "Uses the csv module, opened with encoding=\"utf-8\" and newline=\"\""],
    steps: ["Write add_expense, and run it twice to see the file grow.", "Write totals() with csv.DictReader.", "Write the loop and the two commands.", "Add the validation, and check that bad input writes nothing.", "Open the file in a spreadsheet, if you have one."],
    starter: { filename: "expenses.py", code: `"""..."""\n\nimport csv\nfrom pathlib import Path\n\nPATH = Path("expenses.csv")\nFIELDS = ["category", "amount", "note"]\n` },
    stretch: ["Add a month column, and a report for one month.", "Add a top command that shows the category with the largest total.", "Show each category’s share of the total as a percentage."],
    solution: { filename: "expenses.py", stdin: "add food 12.5 lunch\nadd travel 40\nadd food 7.5 snacks and tea\nadd books abc\nadd books -3\nreport\nquit\n", output: "Added food 12.50\nAdded travel 40.00\nAdded food 7.50\nInvalid amount\nInvalid amount\nfood: 20.00\ntravel: 40.00\nTotal: 60.00", code: `"""Record expenses in a CSV file, and report the totals by category."""

import csv
from pathlib import Path

PATH = Path("expenses.csv")
FIELDS = ["category", "amount", "note"]


def add_expense(category, amount, note=""):
    """Append one expense, writing the header if the file is new."""
    is_new = not PATH.exists() or PATH.stat().st_size == 0
    with open(PATH, "a", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=FIELDS)
        if is_new:
            writer.writeheader()
        writer.writerow({"category": category, "amount": amount, "note": note})


def totals():
    """Return a dictionary of the total for each category."""
    result = {}
    if not PATH.exists():
        return result
    with open(PATH, encoding="utf-8", newline="") as f:
        for row in csv.DictReader(f):
            category = row["category"]
            result[category] = result.get(category, 0) + float(row["amount"])
    return result


def main():
    while True:
        words = input().split()
        if not words:
            continue
        command, rest = words[0], words[1:]
        if command == "quit":
            break
        elif command == "add" and len(rest) >= 2:
            try:
                amount = float(rest[1])
                if amount <= 0:
                    raise ValueError("amount must be positive")
            except ValueError:
                print("Invalid amount")
                continue
            add_expense(rest[0], amount, " ".join(rest[2:]))
            print(f"Added {rest[0]} {amount:.2f}")
        elif command == "report":
            data = totals()
            for category in sorted(data):
                print(f"{category}: {data[category]:.2f}")
            print(f"Total: {sum(data.values()):.2f}")
        else:
            print("Unknown command")


if __name__ == "__main__":
    main()` },
    solutionNote: "The amount is converted and checked before add_expense is called, so a bad line never reaches the file. The csv module quotes the note when it contains a comma, and DictReader takes it back out. The header is written only when the file is new or empty. There are many correct answers.",
  },
  extend: ["Read a bank statement exported as CSV and categorise its rows automatically from keywords in the description.", "Use the decimal module for the amounts, and explain what it changes.", "Plot the totals with a simple bar made of # characters, scaled to the largest."],
  takeaways: ["Appending to a CSV file keeps old data safe. Write the header only once.", "Validate and convert input before it is saved, so that the file only holds good data.", "Floats are fine for personal money if you round on output. Use decimal where exactness matters.", "A CSV file can be opened by a spreadsheet, which makes your program’s data useful to other tools."],
  next: { id: "m10-file-organizer", connection: "Next a program that acts on your computer itself: sorting a messy folder of files into tidy ones, and doing it safely." },
  references: [{ title: "csv: CSV file reading and writing", author: "Python Software Foundation", url: "https://docs.python.org/3/library/csv.html", note: "DictWriter and DictReader." }],
});
