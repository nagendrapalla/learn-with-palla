// Module 18, Lesson 99: enum, dataclasses, json and csv.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m18-data-formats", n: 99, module: 18,
  title: "Describing and exchanging data: enum, dataclasses, json and csv",
  subtitle: "The enum, dataclasses, json and csv modules",
  intro: "This lesson is about data: how to name a fixed set of choices so that they cannot be mistyped, how to describe a record with almost no code, and how to read and write the two formats that programs use to talk to each other, JSON and CSV. The enum and dataclasses modules are tools for your own code, and json and csv are for the world outside it.",
  objectives: ["Define an Enum for a fixed set of names", "Describe a record with a dataclass, and know what it writes for you", "Convert Python data to JSON and back, and handle the types JSON does not have", "Read and write CSV rows as lists and as dictionaries", "Pick the right format for the data"],
  parts: [
    part("enum", "enum: a fixed set of names", 3,
      p("A string such as \"red\" can be mistyped, and nothing will complain. An Enum makes the choices into named members of a class, so that a typo is an error, and the code says what the choices are."),
      code(`from enum import Enum, auto

class Colour(Enum):
    RED = 1
    GREEN = 2
    BLUE = auto()

print(Colour.RED, Colour.RED.name, Colour.RED.value)
print(Colour(2), Colour["BLUE"], Colour.BLUE.value)
print([c.name for c in Colour])
print(Colour.RED is Colour(1), Colour.RED == 1)

try:
    Colour["PINK"]
except KeyError:
    print("no such colour")`, `Colour.RED RED 1
Colour.GREEN Colour.BLUE 3
['RED', 'GREEN', 'BLUE']
True False
no such colour`, { filename: "enum_demo.py", note: "auto() numbers the members for you, starting at 1. Members are compared by identity, so an enum member is not equal to its plain value, unless you use IntEnum." }),
      p("From Python 3.11 there is StrEnum, whose members are also strings, which suits values that go into text such as a file or a message."),
      code(`from enum import StrEnum

class Mode(StrEnum):
    READ = "read"
    WRITE = "write"

print(Mode.READ == "read", f"mode={Mode.WRITE}")`, "True mode=write", { filename: "strenum_demo.py", since: "3.11" }),
    ),
    part("dataclasses", "dataclasses: records without the boilerplate", 3,
      p("In Module 12 you wrote __init__, __repr__ and __eq__ by hand. A dataclass writes them for you from a list of annotated fields. Module 19 returns to dataclasses in full, and this is a first look."),
      code(`from dataclasses import dataclass, field

@dataclass
class Point:
    x: int
    y: int = 0

@dataclass(frozen=True)
class Tag:
    name: str
    aliases: list = field(default_factory=list)

p = Point(1)
print(p, p == Point(1, 0))
t = Tag("python")
print(t)

try:
    t.name = "other"
except AttributeError:
    print("frozen")`, `Point(x=1, y=0) True
Tag(name='python', aliases=[])
frozen`, { filename: "dataclass_demo.py", note: "The generated __eq__ compares the fields, so Point(1) equals Point(1, 0). A field with a mutable default needs default_factory, or the dataclass raises an error. frozen=True makes the object unchangeable." }),
    ),
    part("json", "json: the language of web services", 4,
      p("JSON is a text format for data made of objects, lists, text, numbers, true, false and null. Python maps these onto dictionaries, lists, strings, numbers, True, False and None. json.dumps makes text from Python data, and json.loads makes Python data from text. dump and load do the same with a file."),
      code(`import json

data = {"name": "Asha", "tags": ["a", "b"], "age": 30, "active": True, "score": None}
text = json.dumps(data, sort_keys=True)
print(text)
print(json.loads(text) == data)

print(json.dumps({"point": (1, 2)}))
print(json.dumps({"x": 1, "y": [1, 2]}, indent=2))

try:
    json.loads("{bad json}")
except json.JSONDecodeError:
    print("not valid JSON")`, `{"active": true, "age": 30, "name": "Asha", "score": null, "tags": ["a", "b"]}
True
{"point": [1, 2]}
{
  "x": 1,
  "y": [
    1,
    2
  ]
}
not valid JSON`, { filename: "json_demo.py", note: "A tuple becomes a list, because JSON has no tuples. JSONDecodeError is a kind of ValueError. indent=2 makes the text readable by people." }),
      p("JSON has no dates, sets or custom classes. To write them, convert them yourself, or give dumps a default function that is called for anything it does not know."),
      code(`import json
from datetime import date

def encode(value):
    if isinstance(value, date):
        return value.isoformat()
    if isinstance(value, set):
        return sorted(value)
    raise TypeError(f"cannot encode {type(value).__name__}")

print(json.dumps({"when": date(2025, 3, 9), "ids": {3, 1, 2}}, default=encode, sort_keys=True))`, '{"ids": [1, 2, 3], "when": "2025-03-09"}', { filename: "json_default.py" }),
    ),
    part("csv", "csv: rows and columns", 3,
      p("CSV is the plain table format that spreadsheets read and write. The csv module takes care of the awkward parts: values that contain commas or quotes, and line endings. csv.reader gives each row as a list, and DictReader gives each row as a dictionary keyed by the header. The examples use io.StringIO, which behaves like a file held in memory."),
      code(`import csv
import io

text = """name,score
Asha,90
Ravi,80
"""
rows = list(csv.DictReader(io.StringIO(text)))
print(rows)
print(sum(int(row["score"]) for row in rows))

out = io.StringIO()
writer = csv.writer(out, lineterminator="\\n")
writer.writerow(["name", "note"])
writer.writerow(["Mei", "likes tea, and cake"])
print(out.getvalue(), end="")`, `[{'name': 'Asha', 'score': '90'}, {'name': 'Ravi', 'score': '80'}]
170
name,note
Mei,"likes tea, and cake"`, { filename: "csv_demo.py", note: "Every value read from a CSV file is text, so convert the numbers yourself. The writer put quotes around the value that has a comma, and a reader will take them away again. When you write to a real file, open it with newline=\"\"." }),
    ),
  ],
  mistakes: [
    t("Comparing an Enum member to a plain value", "Colour.RED == 1 is False. Compare members with members, or use IntEnum or StrEnum."),
    t("A list as a dataclass default", "Use field(default_factory=list), or all objects would share one list."),
    t("Expecting JSON to keep tuples, sets and dates", "A tuple comes back as a list, and sets and dates raise an error unless you convert them."),
    t("Assuming CSV values are numbers", "They are all strings. Use int() or float() when you read them."),
    t("Writing CSV by joining with commas", "A value that contains a comma breaks the row. Use csv.writer."),
  ],
  exercises: [
    ex("predict-enum", "predict", "Names and values", "What does this print?",
      `from enum import Enum

class Level(Enum):
    LOW = 1
    HIGH = 3

print(Level.HIGH.name, Level(1).name, Level.LOW == 1, len(Level))`, "HIGH LOW False 2", ["An Enum member is not equal to its plain value."],
      `from enum import Enum

class Level(Enum):
    LOW = 1
    HIGH = 3

print(Level.HIGH.name, Level(1).name, Level.LOW == 1, len(Level))`, "Level(1) looks the member up by value. The member itself is not the number 1, and len counts the members.", { filename: "e1.py" }),
    ex("predict-json", "predict", "Round trip", "What does this print?",
      `import json

data = {"a": (1, 2), "b": None, "c": True}
back = json.loads(json.dumps(data))
print(back)
print(back == data)`, "{'a': [1, 2], 'b': None, 'c': True}\nFalse", ["JSON has no tuples."],
      `import json

data = {"a": (1, 2), "b": None, "c": True}
back = json.loads(json.dumps(data))
print(back)
print(back == data)`, "The tuple became a list on the way through JSON, and a list is not equal to a tuple, so the two dictionaries differ.", { filename: "e2.py" }),
    ex("fix-dataclass", "fix", "The shared list", "Making this dataclass raises an error, because of a mutable default. Fix the field so that it prints [] and then [1].",
      `from dataclasses import dataclass

@dataclass
class Box:
    items: list = []

a = Box()
b = Box()
a.items.append(1)
print(b.items, a.items)`, "[] [1]", ["Each object needs its own list.", "Use field with a factory that makes a list."],
      `from dataclasses import dataclass, field

@dataclass
class Box:
    items: list = field(default_factory=list)

a = Box()
b = Box()
a.items.append(1)
print(b.items, a.items)`, "default_factory is called for each new object, so every Box gets its own list.", { filename: "e3.py", verify: false, reason: "The starting code raises an error on purpose." }),
    ex("complete-csv", "complete", "Rows as dictionaries", "Replace the underscores with the reader that gives each row as a dictionary keyed by the header. It should print Asha 90.",
      `import csv
import io

text = "name,score\\nAsha,90\\n"
for row in csv.___(io.StringIO(text)):
    print(row["name"], row["score"])`, "Asha 90", ["Its name starts with Dict."],
      `import csv
import io

text = "name,score\\nAsha,90\\n"
for row in csv.DictReader(io.StringIO(text)):
    print(row["name"], row["score"])`, "DictReader uses the first row as the keys for every other row.", { filename: "e4.py" }),
    ex("build-parse-scores", "build", "From CSV to JSON", "Write scores_to_json(csv_text) that reads CSV text with the columns name and score, and returns JSON text of a list of objects in which the score is a number. The keys must be sorted, and the text compact, as json.dumps writes it by default.",
      `import csv
import io
import json

def scores_to_json(csv_text):
    ...

print(scores_to_json("name,score\\nAsha,90\\nRavi,80\\n"))`, '[{"name": "Asha", "score": 90}, {"name": "Ravi", "score": 80}]', ["DictReader gives the rows, and the score is text until you convert it.", "json.dumps(rows, sort_keys=True)."],
      `import csv
import io
import json

def scores_to_json(csv_text):
    """Convert CSV rows of name and score into JSON text."""
    rows = [
        {"name": row["name"], "score": int(row["score"])}
        for row in csv.DictReader(io.StringIO(csv_text))
    ]
    return json.dumps(rows, sort_keys=True)

print(scores_to_json("name,score\\nAsha,90\\nRavi,80\\n"))`, "The conversion of the score is what turns a text value into a JSON number.", { filename: "e5.py", starter: `import csv\nimport io\nimport json\n\n\ndef scores_to_json(csv_text):\n    """Convert CSV rows of name and score into JSON text."""\n    ...`, tests: `def test_conversion(self):\n    self.assertEqual(ex.scores_to_json("name,score\\nAsha,90\\nRavi,80\\n"), '[{"name": "Asha", "score": 90}, {"name": "Ravi", "score": 80}]')\n\ndef test_only_header(self):\n    self.assertEqual(ex.scores_to_json("name,score\\n"), "[]")\n\ndef test_scores_are_numbers(self):\n    import json\n    data = json.loads(ex.scores_to_json("name,score\\nMei,75\\n"))\n    self.assertIsInstance(data[0]["score"], int)` }),
    ex("challenge-enum-json", "challenge", "An enum that goes into JSON", "Define a StrEnum-like class Status using Enum with the members NEW = \"new\" and DONE = \"done\". Write dump_task(title, status) that returns JSON text, with sorted keys, of a task with a title and the status as its plain text value, and load_task(text) that returns the title and the Status member back. Use the enum’s value, and look the member up with Status(value).",
      `import json
from enum import Enum

class Status(Enum):
    NEW = "new"
    DONE = "done"

def dump_task(title, status):
    ...

def load_task(text):
    ...

text = dump_task("write", Status.DONE)
print(text)
print(load_task(text))`, '{"status": "done", "title": "write"}\n(\'write\', <Status.DONE: \'done\'>)', ["Put status.value in the dictionary.", "Status(data[\"status\"]) turns the text back into a member."],
      `import json
from enum import Enum

class Status(Enum):
    NEW = "new"
    DONE = "done"

def dump_task(title, status):
    """Return JSON text for a task."""
    return json.dumps({"title": title, "status": status.value}, sort_keys=True)

def load_task(text):
    """Return (title, Status member) from JSON text."""
    data = json.loads(text)
    return data["title"], Status(data["status"])

text = dump_task("write", Status.DONE)
print(text)
print(load_task(text))`, "JSON cannot hold an Enum member, so the plain value goes in, and the lookup by value brings the member back out. An unknown value would raise a ValueError, which is a useful check.", { filename: "e6.py", starter: `import json\nfrom enum import Enum\n\n\nclass Status(Enum):\n    NEW = "new"\n    DONE = "done"\n\n\ndef dump_task(title, status):\n    """Return JSON text for a task."""\n    ...\n\n\ndef load_task(text):\n    """Return (title, Status member) from JSON text."""\n    ...`, tests: `def test_dump(self):\n    self.assertEqual(ex.dump_task("write", ex.Status.DONE), '{"status": "done", "title": "write"}')\n\ndef test_round_trip(self):\n    text = ex.dump_task("read", ex.Status.NEW)\n    self.assertEqual(ex.load_task(text), ("read", ex.Status.NEW))\n\ndef test_unknown_status(self):\n    with self.assertRaises(ValueError):\n        ex.load_task('{"title": "x", "status": "weird"}')` }),
  ],
  takeaways: ["Enum gives a fixed set of named members, so typos become errors. StrEnum, from 3.11, members are also strings.", "A dataclass writes __init__, __repr__ and __eq__ from annotated fields. Use default_factory for mutable defaults.", "json.dumps and loads convert text and Python data, and tuples become lists, while dates and sets need converting.", "csv.reader and DictReader give rows as lists and dictionaries, and every value is text.", "Use the csv and json modules, and not string joining and splitting, so that quoting and escaping are right."],
  next: { id: "m18-regex", connection: "You can store and exchange data. Next you search and transform text with regular expressions." },
  references: [{ title: "enum: support for enumerations", author: "Python Software Foundation", url: "https://docs.python.org/3/library/enum.html", note: "Enum, auto, IntEnum and StrEnum." }, { title: "json: JSON encoder and decoder", author: "Python Software Foundation", url: "https://docs.python.org/3/library/json.html", note: "dumps, loads, and how types are converted." }, { title: "csv: CSV file reading and writing", author: "Python Software Foundation", url: "https://docs.python.org/3/library/csv.html", note: "reader, writer, DictReader and DictWriter." }],
});
