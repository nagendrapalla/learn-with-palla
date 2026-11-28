// Module 9, Lesson 49: CSV and JSON, and when file operations fail.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m09-csv-json", n: 49, module: 9,
  title: "CSV and JSON, and when file operations fail",
  subtitle: "CSV file handling, JSON file handling and file handling exceptions",
  intro: "Programs trade data in a few common formats, and two cover most everyday needs: CSV, for tables of rows and columns, and JSON, for nested data of the kind you built with dictionaries and lists. Python reads and writes both with its standard library. And because files can go missing, this lesson ends with how to handle the failures.",
  objectives: ["Read and write CSV with the csv module, including DictReader and DictWriter", "Say why every value in a CSV file arrives as text", "Save and load Python data as JSON", "Say which Python types JSON can hold", "Handle FileNotFoundError and a damaged JSON file"],
  parts: [
    part("csv", "CSV", 4,
      p("A CSV file, for comma-separated values, is a plain text table: one row per line, with the fields separated by commas. A spreadsheet can open and save it, and so can every language. Do not split lines on commas yourself: a field can contain a comma inside quotes, and the csv module handles that."),
      code(`import csv

with open("people.csv", encoding="utf-8", newline="") as f:
    for row in csv.reader(f):
        print(row)`, `['name', 'age', 'city']
['Asha', '30', 'Pune']
['Ravi', '25', 'Delhi, India']`, { filename: "reader.py", files: { "people.csv": 'name,age,city\nAsha,30,Pune\nRavi,25,"Delhi, India"\n' }, note: "Open CSV files with newline=\"\", as the csv documentation asks. Each row is a list of text values, and the comma inside quotes stayed part of the value." }),
      p("The numbers arrive as text, because a CSV file holds only text. It is up to you to convert them. DictReader uses the first row as the names of the fields, and gives each row as a dictionary, which is far easier to read."),
      code(`import csv

with open("people.csv", encoding="utf-8", newline="") as f:
    people = list(csv.DictReader(f))

total_age = sum(int(person["age"]) for person in people)
print(people[0]["name"], total_age)`, "Asha 55", { filename: "dictreader.py", files: { "people.csv": 'name,age,city\nAsha,30,Pune\nRavi,25,"Delhi, India"\n' } }),
      code(`import csv

rows = [{"item": "tea", "price": 2.5}, {"item": "cake, large", "price": 4}]
with open("menu.csv", "w", encoding="utf-8", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["item", "price"])
    writer.writeheader()
    writer.writerows(rows)

with open("menu.csv", encoding="utf-8") as f:
    print(f.read(), end="")`, `item,price
tea,2.5
"cake, large",4`, { filename: "writer.py", note: "The writer put quotes around the value that contains a comma." }),
    ),
    part("json", "JSON", 4,
      p("JSON, JavaScript Object Notation, is a text format for nested data, used by web services and configuration files. It looks very like Python dictionaries and lists, and Python’s json module converts between them. dump writes data to a file, load reads it back, and dumps and loads work with a string."),
      code(`import json

data = {"name": "Asha", "tags": ["admin", "dev"], "active": True, "boss": None}
with open("user.json", "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2)

with open("user.json", encoding="utf-8") as f:
    back = json.load(f)
print(back == data)
print(json.dumps(data, sort_keys=True))`, `True
{"active": true, "boss": null, "name": "Asha", "tags": ["admin", "dev"]}`, { filename: "json_demo.py", note: "Python’s True and None are written as true and null. indent=2 makes the file readable by people." }),
      table(["Python", "JSON"], ["dict", "object", "{\"a\": 1}"], ["list, tuple", "array", "[1, 2]"], ["str", "string", "\"hi\""], ["int, float", "number", "3.5"], ["True, False", "true, false", "true"], ["None", "null", "null"]),
      p("JSON has no tuple, set or date type. A tuple comes back as a list, a set cannot be saved directly, and the keys of an object are always text, so the key 1 comes back as \"1\". Convert such things yourself on the way in and out."),
      code(`import json

print(json.loads(json.dumps({1: "a", 2: ("x", "y")})))`, "{'1': 'a', '2': ['x', 'y']}", { filename: "roundtrip.py" }),
    ),
    part("errors", "When it goes wrong", 4,
      p("Files fail in ways your code cannot prevent: the file is not there, you may not read it, or its content is damaged. Handle them with the tools from Module 7. FileNotFoundError and PermissionError are both kinds of OSError, and a damaged JSON file raises json.JSONDecodeError, which is a ValueError."),
      code(`import json

def load_settings(path):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        return {}
    except json.JSONDecodeError:
        print("settings file is damaged, using defaults")
        return {}

print(load_settings("missing.json"))
print(load_settings("bad.json"))
print(load_settings("good.json"))`, `{}
settings file is damaged, using defaults
{}
{'theme': 'dark'}`, { filename: "settings.py", files: { "bad.json": "{ not json", "good.json": '{"theme": "dark"}' }, note: "A missing file is normal the first time a program runs, so it returns the defaults quietly. A damaged file is worth a message." }),
      ul(t("FileNotFoundError", "the path does not exist."), t("PermissionError", "you are not allowed to read or write it."), t("IsADirectoryError", "you opened a folder as if it were a file."), t("UnicodeDecodeError", "the bytes are not valid in the encoding you chose."), t("OSError", "the parent of the first three, and for other operating-system problems such as a full disk.")),
      under("Write safely", p("If a program stops half-way through writing a file, the file is left damaged. For data that matters, write to a temporary file first and then replace the real one, which is a single step that the operating system finishes or does not start. Path.replace does exactly this, and the tempfile module makes the temporary file.")),
    ),
  ],
  mistakes: [
    t("Splitting a CSV line on commas", "Quoted fields can contain commas. Use csv."),
    t("Forgetting newline=\"\" on CSV files", "You may get blank lines between rows on Windows."),
    t("Forgetting that CSV values are text", "Convert with int() or float() before calculating."),
    t("Expecting a tuple to survive JSON", "It comes back as a list."),
    t("Catching Exception around a file read", "Catch the specific errors you can handle."),
  ],
  exercises: [
    ex("predict-csv", "predict", "What does DictReader give?", "The file t.csv holds a header line a,b and a row 1,2. What does this print?",
      `import csv

with open("t.csv", encoding="utf-8", newline="") as f:
    row = next(csv.DictReader(f))
print(row["a"] + row["b"])`, "12", ["The values are text, so + joins them."],
      `import csv

with open("t.csv", encoding="utf-8", newline="") as f:
    row = next(csv.DictReader(f))
print(row["a"] + row["b"])`, "The values are the text 1 and 2, so adding them joins the text into 12. Convert with int() to add numbers.", { filename: "e1.py", files: { "t.csv": "a,b\n1,2\n" } }),
    ex("predict-json", "predict", "Round trip", "What does this print?",
      `import json

data = {"pair": (1, 2), "ok": True}
print(json.loads(json.dumps(data)))`, "{'pair': [1, 2], 'ok': True}", ["JSON has no tuple."],
      `import json

data = {"pair": (1, 2), "ok": True}
print(json.loads(json.dumps(data)))`, "The tuple was saved as a JSON array and read back as a list. True survives as true and back to True.", { filename: "e2.py" }),
    ex("fix-numbers", "fix", "Add the ages", "This prints 3040 instead of 70, because the values from the CSV are text. Fix it.",
      `import csv

with open("ages.csv", encoding="utf-8", newline="") as f:
    rows = list(csv.DictReader(f))
print(rows[0]["age"] + rows[1]["age"])`, "70", ["Convert each value to int before adding."],
      `import csv

with open("ages.csv", encoding="utf-8", newline="") as f:
    rows = list(csv.DictReader(f))
print(int(rows[0]["age"]) + int(rows[1]["age"]))`, "int() turns the text into a number, so + adds instead of joining.", { filename: "e3.py", files: { "ages.csv": "age\n30\n40\n" } }),
    ex("complete-dump", "complete", "Save as JSON", "Replace the underscores so that the data is written to the file and read back, and the program prints True.",
      `import json

data = {"a": [1, 2, 3]}
with open("d.json", "w", encoding="utf-8") as f:
    json.___(data, f)
with open("d.json", encoding="utf-8") as f:
    print(json.___(f) == data)`, "True", ["dump writes to a file, and load reads from one."],
      `import json

data = {"a": [1, 2, 3]}
with open("d.json", "w", encoding="utf-8") as f:
    json.dump(data, f)
with open("d.json", encoding="utf-8") as f:
    print(json.load(f) == data)`, "dump and load work with files, and dumps and loads with strings.", { filename: "e4.py" }),
    ex("build-average-csv", "build", "Average of a column", "Write column_average(path, column) that reads a CSV file with a header and returns the average of the numbers in the named column, as a float. Check it with the pack’s tests.",
      `import csv

def column_average(path, column):
    ...`, undefined, ["Use DictReader, and convert each value with float().", "Divide the total by the number of rows."],
      `import csv

def column_average(path, column):
    """Return the average of a numeric column in a CSV file."""
    with open(path, encoding="utf-8", newline="") as f:
        values = [float(row[column]) for row in csv.DictReader(f)]
    return sum(values) / len(values)`, "A comprehension collects the converted values, and sum and len give the average. An empty column would raise a ZeroDivisionError, which a real program might handle.", { filename: "e5.py", starter: `import csv\n\n\ndef column_average(path, column):\n    """Return the average of a numeric column in a CSV file."""\n    ...`, tests: `import os\nimport tempfile\n\ndef setUp(self):\n    handle, self.path = tempfile.mkstemp(suffix=".csv")\n    os.close(handle)\n    with open(self.path, "w", encoding="utf-8", newline="") as f:\n        f.write("name,score\\nAsha,80\\nRavi,90\\nMei,100\\n")\n\ndef tearDown(self):\n    os.remove(self.path)\n\ndef test_average(self):\n    self.assertEqual(ex.column_average(self.path, "score"), 90.0)\n\ndef test_returns_a_float(self):\n    self.assertIsInstance(ex.column_average(self.path, "score"), float)` }),
    ex("challenge-load", "challenge", "A forgiving loader", "Write load_json(path, default) that returns the data in a JSON file, or the default if the file does not exist or is not valid JSON. Check it with the pack’s tests.",
      `import json

def load_json(path, default):
    ...`, undefined, ["Catch FileNotFoundError and json.JSONDecodeError, which you can list in a tuple.", "Return the default in the handler."],
      `import json

def load_json(path, default):
    """Return the data in a JSON file, or default if it cannot be read."""
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        return default`, "A tuple of exception types handles both the same way. Anything else, such as a permission problem, still reaches you.", { filename: "e6.py", starter: `import json\n\n\ndef load_json(path, default):\n    """Return the data in a JSON file, or default if it cannot be read."""\n    ...`, tests: `import os\nimport tempfile\n\ndef test_missing(self):\n    self.assertEqual(ex.load_json("no_such_file.json", {"x": 1}), {"x": 1})\n\ndef test_valid(self):\n    handle, path = tempfile.mkstemp(suffix=".json")\n    os.close(handle)\n    try:\n        with open(path, "w", encoding="utf-8") as f:\n            f.write('{"a": 1}')\n        self.assertEqual(ex.load_json(path, None), {"a": 1})\n    finally:\n        os.remove(path)\n\ndef test_damaged(self):\n    handle, path = tempfile.mkstemp(suffix=".json")\n    os.close(handle)\n    try:\n        with open(path, "w", encoding="utf-8") as f:\n            f.write("{ nope")\n        self.assertEqual(ex.load_json(path, []), [])\n    finally:\n        os.remove(path)` }),
  ],
  takeaways: ["Use the csv module for CSV: DictReader gives dictionaries, and values are always text.", "Open CSV files with newline=\"\".", "json.dump and json.load work with files, and dumps and loads with strings. JSON holds dictionaries, lists, text, numbers, booleans and null.", "A tuple becomes a list, and object keys become text.", "Catch FileNotFoundError and json.JSONDecodeError specifically."],
  next: { id: "m09-review", connection: "That is the last lesson of the module. Next you review it, take the quiz, see the ideas in a real case, and build a small program." },
  references: [{ title: "csv: CSV file reading and writing", author: "Python Software Foundation", url: "https://docs.python.org/3/library/csv.html", note: "reader, writer, DictReader and DictWriter." }, { title: "json: JSON encoder and decoder", author: "Python Software Foundation", url: "https://docs.python.org/3/library/json.html", note: "dump, load and the type table." }],
});
