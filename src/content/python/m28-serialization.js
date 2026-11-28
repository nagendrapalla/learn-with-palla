// Module 28, Lesson 148: JSON, custom encoding, TOML and shelve.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m28-serialization", n: 148, module: 28,
  title: "Serialization: JSON in depth, custom types, TOML and shelve",
  subtitle: "Serialization formats, JSON encoding and decoding of your own types, JSON Lines, tomllib and shelve",
  intro: "Serialization turns objects in memory into bytes or text that can be stored or sent, and back again. You used json in Module 17. This lesson goes further: what JSON cannot hold and what to do about it, how to teach it your own types, how to stream many records with JSON Lines, how to read configuration with TOML, and how shelve gives you a persistent dictionary.",
  objectives: ["List what JSON can and cannot represent", "Encode your own types with default, and decode them with object_hook", "Write and read JSON Lines, one record at a time", "Read configuration with tomllib", "Use shelve for a small persistent dictionary"],
  parts: [
    part("json", "What JSON can and cannot hold", 4,
      p("JSON has objects, arrays, strings, numbers, true, false and null, which become dict, list, str, int and float, bool and None. Keys must be strings, and a tuple comes back as a list. Sets, bytes, dates and your own classes are not JSON, and json.dumps raises TypeError for them. The options sort_keys, indent, separators and ensure_ascii control the text."),
      code(`import json

print(json.dumps({"b": 1, "a": [1, 2]}, sort_keys=True))
print(json.dumps({"d": 1}, indent=None, separators=(",", ":")))
print(json.loads(json.dumps({"t": (1, 2), 5: "five"})))
print(json.dumps({"name": "Zoë"}, ensure_ascii=False))

try:
    json.dumps({1, 2})
except TypeError as error:
    print("TypeError:", error)`, `{"a": [1, 2], "b": 1}
{"d":1}
{'t': [1, 2], '5': 'five'}
{"name": "Zoë"}
TypeError: Object of type set is not JSON serializable`, { filename: "json_limits.py", note: "The tuple came back as a list and the integer key as a string, so a round trip through JSON does not always give back what went in." }),
    ),
    part("custom", "Teaching JSON your types", 4,
      p("json.dumps(obj, default=function) calls the function for any object it cannot handle, and the function returns something it can. To decode, json.loads(text, object_hook=function) receives every decoded dictionary and may return an object instead. A common convention is to store a type name beside the data, so the hook knows which dictionaries to turn back."),
      code(`import json
from datetime import date
from dataclasses import dataclass, asdict

@dataclass
class Point:
    x: int
    y: int

def encode(obj):
    if isinstance(obj, Point):
        return {"__type__": "Point", **asdict(obj)}
    if isinstance(obj, date):
        return {"__type__": "date", "iso": obj.isoformat()}
    if isinstance(obj, set):
        return sorted(obj)
    raise TypeError(f"cannot encode {type(obj).__name__}")

def decode(data):
    kind = data.get("__type__")
    if kind == "Point":
        return Point(data["x"], data["y"])
    if kind == "date":
        return date.fromisoformat(data["iso"])
    return data

original = {"p": Point(1, 2), "when": date(2000, 1, 2), "tags": {"b", "a"}}
text = json.dumps(original, default=encode, sort_keys=True)
print(text)
back = json.loads(text, object_hook=decode)
print(back["p"], back["when"], back["tags"])`, `{"p": {"__type__": "Point", "x": 1, "y": 2}, "tags": ["a", "b"], "when": {"__type__": "date", "iso": "2000-01-02"}}
Point(x=1, y=2) 2000-01-02 ['a', 'b']`, { filename: "custom_json.py", note: "The set became a sorted list, which is lossy: it came back as a list. Choose encodings that you can reverse, and decide what you will accept losing." }),
      warn("Never decode into arbitrary classes by name", "A hook that looks up any class named in the data, and calls it, lets the data choose what runs. Keep a fixed table of the types you accept."),
    ),
    part("lines", "JSON Lines, TOML and shelve", 4,
      p("A big list of records in one JSON document must be loaded whole. JSON Lines puts one JSON object on each line, so a file can be written by appending, and read one record at a time with constant memory. For configuration that people edit, tomllib, in the standard library since Python 3.11, reads TOML, which has comments and clear types, though it only reads. shelve gives a dictionary-like file of pickled values, and so inherits the safety rules of pickle."),
      code(`import json
import os
import shelve
import tempfile
import tomllib

folder = tempfile.mkdtemp()
path = os.path.join(folder, "events.jsonl")
with open(path, "w") as f:
    for n in range(3):
        f.write(json.dumps({"id": n, "ok": n % 2 == 0}) + "\\n")

with open(path) as f:
    print([json.loads(line)["id"] for line in f])

config = tomllib.loads('''
name = "demo"
[server]
port = 8080
tags = ["a", "b"]
''')
print(config)

with shelve.open(os.path.join(folder, "store")) as db:
    db["numbers"] = [1, 2]
with shelve.open(os.path.join(folder, "store")) as db:
    print(db["numbers"])`, `[0, 1, 2]
{'name': 'demo', 'server': {'port': 8080, 'tags': ['a', 'b']}}
[1, 2]`, { filename: "formats_demo.py", since: "3.11", note: "Each line of the JSON Lines file was a record, read without loading the rest. TOML gave nested dictionaries with real integers. shelve kept a list between two sessions." }),
    ),
  ],
  mistakes: [
    t("Expecting a perfect round trip", "Tuples become lists and integer keys become strings. Test the round trip."),
    t("Putting dates and sets straight into json.dumps", "They raise TypeError. Provide default."),
    t("Decoding class names from data", "It lets the data choose what runs. Use a fixed table."),
    t("Loading a huge JSON list to process it", "Use JSON Lines, or a streaming approach."),
    t("Trusting shelve with data you did not write", "It uses pickle underneath."),
  ],
  exercises: [
    ex("predict-roundtrip", "predict", "What comes back?", "What does this print?",
      `import json

data = {"a": (1, 2), 3: None}
print(json.loads(json.dumps(data)))`, "{'a': [1, 2], '3': None}", ["Keys become strings, and tuples become lists."],
      `import json

data = {"a": (1, 2), 3: None}
print(json.loads(json.dumps(data)))`, "JSON has no tuples and only string keys, so the round trip changes both.", { filename: "e1.py" }),
    ex("predict-indent", "predict", "Compact output", "What does this print?",
      `import json

print(json.dumps([1, {"a": 2}], separators=(",", ":")))`, "[1,{\"a\":2}]", ["No spaces."],
      `import json

print(json.dumps([1, {"a": 2}], separators=(",", ":")))`, "The separators option removes the spaces after commas and colons.", { filename: "e2.py" }),
    ex("fix-default", "fix", "A value that is not JSON", "This raises TypeError. Add a default function that turns a set into a sorted list, so that it prints [1, 2, 3].",
      `import json

print(json.dumps({1, 3, 2}))`, "[1, 2, 3]", ["default is called for objects that json cannot handle."],
      `import json

def encode(obj):
    if isinstance(obj, set):
        return sorted(obj)
    raise TypeError

print(json.dumps({1, 3, 2}, default=encode))`, "default turns the set into a list, which JSON can hold, and re-raising TypeError for other objects keeps the error.", { filename: "e3.py", verify: false, reason: "The starting code raises TypeError." }),
    ex("complete-hook", "complete", "Decode every object", "Replace the underscores with the json.loads argument that gives a function to call on every decoded object. It should print 2.",
      `import json

text = '{"n": 1}'
print(json.loads(text, ___=lambda d: d["n"] + 1))`, "2", ["It is called a hook, and it is for objects."],
      `import json

text = '{"n": 1}'
print(json.loads(text, object_hook=lambda d: d["n"] + 1))`, "object_hook replaces each decoded dictionary with whatever the function returns.", { filename: "e4.py" }),
    ex("build-jsonl", "build", "JSON Lines helpers", "Write dump_lines(records) that returns a string with one JSON object on each line, each ending with a newline, and load_lines(text) that is a generator yielding the records back, skipping blank lines. load_lines(dump_lines(r)) gives back r.",
      `import json

def dump_lines(records):
    ...

def load_lines(text):
    ...

records = [{"a": 1}, {"b": [2, 3]}]
print(list(load_lines(dump_lines(records))) == records)`, "True", ["json.dumps on each record, joined with newlines.", "Skip lines that are empty after strip."],
      `import json

def dump_lines(records):
    """One JSON object on each line."""
    return "".join(json.dumps(record) + "\\n" for record in records)

def load_lines(text):
    """Yield the records, skipping blank lines."""
    for line in text.splitlines():
        if line.strip():
            yield json.loads(line)

records = [{"a": 1}, {"b": [2, 3]}]
print(list(load_lines(dump_lines(records))) == records)`, "Because each record is one line, the reader can handle a file of any size, one record at a time.", { filename: "e5.py", starter: `import json\n\n\ndef dump_lines(records):\n    """One JSON object on each line."""\n    ...\n\n\ndef load_lines(text):\n    """Yield the records, skipping blank lines."""\n    ...`, tests: `def test_roundtrip(self):\n    records = [{"a": 1}, {"b": [2, 3]}]\n    self.assertEqual(list(ex.load_lines(ex.dump_lines(records))), records)\n\ndef test_blank_lines(self):\n    self.assertEqual(list(ex.load_lines('{"a": 1}\\n\\n{"a": 2}\\n')), [{"a": 1}, {"a": 2}])\n\ndef test_lines(self):\n    self.assertEqual(ex.dump_lines([{"x": 1}, {"y": 2}]).count("\\n"), 2)\n\ndef test_is_generator(self):\n    import types\n    self.assertIsInstance(ex.load_lines(""), types.GeneratorType)` }),
    ex("challenge-codec", "challenge", "A safe codec for a type", "Write to_json(obj) and from_json(text) for a dataclass Money(amount: int, currency: str) that is stored as {\"__type__\": \"Money\", ...}. from_json must return a Money for such objects and leave other dictionaries alone, and must not create any other class, even if the data names one, such as {\"__type__\": \"Evil\"}.",
      `import json
from dataclasses import dataclass, asdict

@dataclass
class Money:
    amount: int
    currency: str

def to_json(obj):
    ...

def from_json(text):
    ...

text = to_json({"price": Money(5, "EUR")})
print(from_json(text)["price"], from_json('{"__type__": "Evil", "x": 1}'))`, "Money(amount=5, currency='EUR') {'__type__': 'Evil', 'x': 1}", ["Use a table of accepted types, and leave other dictionaries unchanged."],
      `import json
from dataclasses import dataclass, asdict

@dataclass
class Money:
    amount: int
    currency: str

ACCEPTED = {"Money": Money}

def _encode(obj):
    if isinstance(obj, Money):
        return {"__type__": "Money", **asdict(obj)}
    raise TypeError(f"cannot encode {type(obj).__name__}")

def _decode(data):
    kind = data.get("__type__")
    if kind in ACCEPTED:
        fields = {k: v for k, v in data.items() if k != "__type__"}
        return ACCEPTED[kind](**fields)
    return data

def to_json(obj):
    """Encode, with Money supported."""
    return json.dumps(obj, default=_encode)

def from_json(text):
    """Decode, creating only the accepted types."""
    return json.loads(text, object_hook=_decode)

text = to_json({"price": Money(5, "EUR")})
print(from_json(text)["price"], from_json('{"__type__": "Evil", "x": 1}'))`, "The data names a type, but only a fixed table of accepted types is ever created, so the data cannot choose what runs.", { filename: "e6.py", starter: `import json\nfrom dataclasses import dataclass, asdict\n\n\n@dataclass\nclass Money:\n    amount: int\n    currency: str\n\n\ndef to_json(obj):\n    """Encode, with Money supported."""\n    ...\n\n\ndef from_json(text):\n    """Decode, creating only the accepted types."""\n    ...`, tests: `def test_roundtrip(self):\n    back = ex.from_json(ex.to_json({"price": ex.Money(5, "EUR")}))\n    self.assertEqual(back["price"], ex.Money(5, "EUR"))\n\ndef test_unknown_type_untouched(self):\n    self.assertEqual(ex.from_json('{"__type__": "Evil", "x": 1}'), {"__type__": "Evil", "x": 1})\n\ndef test_plain_data(self):\n    self.assertEqual(ex.from_json('[1, {"a": 2}]'), [1, {"a": 2}])` }),
  ],
  takeaways: ["JSON holds only a few types, and a round trip can change tuples and keys.", "default encodes your types, and object_hook decodes them, with a fixed table of accepted types.", "JSON Lines gives constant-memory reading and appending of many records.", "tomllib reads TOML configuration, with real types and comments.", "shelve is a persistent dictionary built on pickle."],
  next: { id: "m28-pickle-safety", connection: "The last lesson covers pickle, the format that can store almost anything, and the reason it must be handled with care." },
  references: [{ title: "json: JSON encoder and decoder", author: "Python Software Foundation", url: "https://docs.python.org/3/library/json.html", note: "default, object_hook and the options." }, { title: "tomllib: parse TOML files", author: "Python Software Foundation", url: "https://docs.python.org/3/library/tomllib.html", note: "Reading TOML." }],
});
