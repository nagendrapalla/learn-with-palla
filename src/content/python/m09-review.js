import { review, q, qs } from "./_kit.js";

export default review({
  id: "m09-review", module: 9,
  title: "Module 9 review: check yourself and build an expense summary",
  intro: "You have finished the four lessons of Module 9. This page pulls them together: a recap, a program that reads a CSV file and saves a JSON summary, a real-world case about text encodings, and a quiz.",
  objectives: ["Recall the main ideas of Module 9 without looking back", "Build a program that reads CSV, totals by category and saves JSON", "See why leaving out an encoding caused real installation failures", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m09-text-files", "m09-paths-folders", "m09-binary-position", "m09-csv-json"],
  notes: ["open(path, mode, encoding=\"utf-8\"), with, read, readline, loops, write and append. \"w\" erases.", "pathlib builds paths with /, and checks exists, is_file and is_dir. mkdir, iterdir and glob manage folders.", "Binary mode reads and writes bytes. tell and seek move the position. Text encodes to bytes and bytes decode to text.", "csv handles tables and every value is text. json saves dictionaries and lists. Catch FileNotFoundError and JSONDecodeError."],
  project: {
    short: "an expense summary", block: {
      title: "Expense summary",
      goal: "Write a program that reads expenses.csv (columns category and amount), totals the amounts for each category, prints the totals in alphabetical order with two decimals and a grand total, and saves the totals to summary.json.",
      requirements: ["Starts with a docstring", "Reads the CSV with csv.DictReader, opened with encoding=\"utf-8\" and newline=\"\"", "Converts each amount with float and totals by category in a dictionary", "Prints each category as name: total with two decimals, in alphabetical order, then Total: with the grand total", "Writes the dictionary to summary.json with json.dump and indent=2", "Catches FileNotFoundError and prints a helpful message"],
      steps: ["Create expenses.csv with a header and a few rows.", "Read it, and build the dictionary of totals with the get pattern.", "Print the report with f-strings and the :.2f specifier.", "Save the dictionary as JSON, and open the file to look at it."],
      starter: { filename: "summary.py", code: `"""..."""\n\n# expenses.csv has the columns category and amount.\n` },
      stretch: ["Ask for the file name when the program starts, and handle a missing file by asking again.", "Add a count of how many expenses each category had.", "Write a second file with the report as a CSV."],
      solution: { filename: "summary.py", files: { "expenses.csv": "category,amount\nfood,12.5\ntravel,40\nfood,7.5\nbooks,15\n" }, output: "books: 15.00\nfood: 20.00\ntravel: 40.00\nTotal: 75.00", code: `"""Total expenses by category from a CSV file, and save them as JSON."""

import csv
import json

try:
    with open("expenses.csv", encoding="utf-8", newline="") as f:
        rows = list(csv.DictReader(f))
except FileNotFoundError:
    print("expenses.csv was not found")
    raise SystemExit(1)

totals = {}
for row in rows:
    category = row["category"]
    totals[category] = totals.get(category, 0) + float(row["amount"])

for category in sorted(totals):
    print(f"{category}: {totals[category]:.2f}")
print(f"Total: {sum(totals.values()):.2f}")

with open("summary.json", "w", encoding="utf-8") as f:
    json.dump(totals, f, indent=2)` },
      solutionNote: "The amounts arrive as text, so float() converts each one. The dictionary pattern from Module 5 does the totalling, and the f-string format :.2f gives money its two decimals. raise SystemExit(1) ends the program with a failure code after the message. There are many correct answers.",
    },
  },
  real: {
    lead: "Files look like the simplest thing a program does, and they hide a surprise: the same bytes can mean different text on different computers. This module helps in four everyday ways.",
    helps: [
      { title: "Data that outlives the program", text: "Files are how settings, logs, results and user data are kept between runs." },
      { title: "Portable paths", text: "pathlib makes a program work on Windows, macOS and Linux without edits." },
      { title: "Shared formats", text: "CSV and JSON are how programs, spreadsheets and web services exchange data." },
      { title: "Graceful failure", text: "Missing, locked and damaged files are normal, and handling them is what makes a program dependable." },
    ],
    title: "The README that would not install",
    text: ["Many Python packages used to read their own README file inside their set-up script, with a line such as open(\"README.md\").read(), and without naming an encoding. When the file contained a character outside plain English, such as an accented letter, that line worked on a computer whose default encoding was UTF-8, and failed on a computer whose default was something else, which was common on Windows.", "The authors of PEP 597, the proposal that added a warning for this mistake in Python 3.10, counted the damage: of the 4,000 most-downloaded packages on PyPI, 82 failed to install from source on computers whose default encoding was not UTF-8. The authors had not made a coding error that was visible on their own machines. The code worked for them.", "The warning, called EncodingWarning, is off by default and is switched on with python -X warn_default_encoding. And since Python 3.15, UTF-8 is the default for text files, under PEP 686. Until your oldest supported Python is 3.15, the habit that always works is the one from Lesson 46: pass encoding=\"utf-8\" every time."],
    takeaway: "A default that is right on your computer may be wrong on someone else’s. State what you mean, here the encoding, and the code will behave the same everywhere.",
    tryIt: ["Search your own code for open( calls on text files, and add encoding=\"utf-8\" to any that lack it.", "Run a script with python -X warn_default_encoding and see which lines it points out.", "Save a file that contains an accented letter, and read it back with and without the encoding."],
  },
  references: [{ title: "PEP 597: Add optional EncodingWarning", author: "Inada Naoki", url: "https://peps.python.org/pep-0597/", note: "The problem, the 4,000-package count and the warning." }, { title: "PEP 686: Make UTF-8 mode default", author: "Inada Naoki", url: "https://peps.python.org/pep-0686/", note: "UTF-8 becomes the default in Python 3.15." }],
  takeaways: ["Open with a mode and encoding=\"utf-8\", and let with close the file.", "pathlib builds portable paths and manages folders.", "Binary mode reads bytes, and tell and seek move around.", "CSV values are text, JSON holds nested data, and files fail, so handle it.", "State the encoding, so that your code behaves the same on every computer."],
  next: { id: "m09-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas, and practise answering them out loud." },
  quiz: [
    q("concept", "Which mode adds to the end of an existing file?", ["r", "w", "a", "x"], 2, "a appends. w empties the file first."),
    q("concept", "Why use with open(...) as f?", ["It makes reading faster", "It closes the file automatically, even if an error occurs", "It is required for text files", "It sets the encoding"], 1, "The with statement closes the file when its block ends, however the block ends."),
    q("concept", "What does write() add at the end of the text?", ["A new line", "Nothing", "A space", "A null character"], 1, "write never adds a line ending. You include \\n yourself, or use print(file=f)."),
    q("concept", "What is the best way to read a very large text file?", ["f.read()", "Loop over the file object, one line at a time", "f.readlines()", "Open it twice"], 1, "Iterating over the file keeps only one line in memory at a time."),
    q("concept", "What does Path(\"data\") / \"notes.txt\" give?", ["A string \"data/notes.txt\" always with slashes", "A Path for data/notes.txt, with the separator the system uses", "An error", "A list"], 1, "The / operator joins path parts with the right separator for the system."),
    q("concept", "What type does open(path, \"rb\").read() return?", ["str", "bytes", "list", "int"], 1, "Binary mode returns bytes, with no decoding."),
    q("concept", "What does csv.DictReader give for each row?", ["A list", "A dictionary keyed by the header names", "A tuple", "A number"], 1, "The first row supplies the keys, and each later row becomes a dictionary."),
    qs("You open a file with \"w\" to add a new line to it, and the old content has disappeared.", "What was the mistake?", ["The file was too large", "Write mode erases the file when opened, and append mode (\"a\") was needed", "The encoding was wrong", "with closed it too early"], 1, "Opening in w empties the file at once. a keeps the content and adds to the end."),
    qs("A CSV file has the rows name,age and Asha,30. You add the ages of two rows and get 3040.", "What went wrong?", ["The file is damaged", "CSV values are text, so + joined them. Convert with int()", "You need a bigger number type", "DictReader is broken"], 1, "Every CSV field is read as text. Convert before calculating."),
    qs("A program reads settings.json, and on the first run the file does not exist.", "How should it respond?", ["Crash, so that the user notices", "Catch FileNotFoundError and use default settings", "Create an empty file in a loop", "Ignore all errors"], 1, "A missing file is normal at first, so handle that one exception and carry on with defaults."),
    qs("You save a Python dictionary with the key 1 to JSON and load it back.", "What do you get?", ["The same dictionary", "The key becomes the text \"1\", because JSON keys are always text", "An error", "A list"], 1, "JSON object keys are strings, so numeric keys do not survive the round trip."),
    qs("You need the last ten bytes of a very large file.", "Which approach is best?", ["Read it all and slice", "Open in binary mode, seek to size minus ten, and read", "Use readlines", "Loop in text mode"], 1, "seek jumps straight to a position, so the cost does not depend on the size of the file."),
    q("advanced", "Why should you always pass encoding=\"utf-8\" to open() for a text file?", ["It makes the file smaller", "The default encoding was platform dependent before Python 3.15, so the same code could read the same file differently on different computers", "Python requires it", "It speeds up reading"], 1, "Leaving it out relied on the locale default, which caused real failures, and is why EncodingWarning was added."),
    q("advanced", "What does PEP 597 add?", ["A new file mode", "An optional EncodingWarning when open() is called without an encoding", "A faster csv module", "UTF-8 as the only encoding"], 1, "Python 3.10 added the warning, off by default, and python -X warn_default_encoding switches it on."),
    q("advanced", "How can a program avoid leaving a half-written file if it is interrupted?", ["Write more slowly", "Write to a temporary file, and then replace the real one in a single step", "Use append mode", "Close the file twice"], 1, "Replacing a file is a single operation that either happens or does not, so the old file stays whole until the new one is complete."),
  ],
});
