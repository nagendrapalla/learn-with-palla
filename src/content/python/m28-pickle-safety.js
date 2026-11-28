// Module 28, Lesson 149: pickle and choosing formats.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m28-pickle-safety", n: 149, module: 28,
  title: "pickle: power, risk and choosing a format",
  subtitle: "How pickle works, __reduce__ and __getstate__, why loading untrusted pickles is unsafe, safer alternatives and choosing formats",
  intro: "pickle is Python’s own serialization format. It can store almost any object, including your own classes, shared references and cycles, which is why multiprocessing uses it. That power has a price: loading a pickle can run code. This lesson shows how pickle works, demonstrates the danger with a harmless example, and gives you rules for deciding which format to use.",
  objectives: ["Pickle and unpickle objects, and control their state", "Explain how a pickle can run code when it is loaded", "State the rule for loading pickles", "Compare pickle, JSON and other formats", "Version stored data so that it can change safely"],
  parts: [
    part("use", "What pickle does", 4,
      p("pickle.dumps(obj) returns bytes, and pickle.loads(data) rebuilds the object. It records the class by name and the instance’s state, so the class must be importable when you load. It keeps shared references and cycles, which JSON cannot. You can control what is stored with __getstate__ and __setstate__, for example to leave out a lock or a connection that cannot be pickled."),
      code(`import pickle
import threading

class Counter:
    def __init__(self):
        self.value = 0
        self.lock = threading.Lock()

    def __getstate__(self):
        state = self.__dict__.copy()
        del state["lock"]
        return state

    def __setstate__(self, state):
        self.__dict__.update(state)
        self.lock = threading.Lock()

c = Counter()
c.value = 5
copy = pickle.loads(pickle.dumps(c))
print(copy.value, type(copy.lock).__name__)

shared = [1, 2]
both = pickle.loads(pickle.dumps([shared, shared]))
print(both[0] is both[1])`, `5 lock
True`, { filename: "pickle_use.py", note: "The lock was left out when pickling, and a new one was made when loading. The shared list stayed shared after the round trip, which JSON could not do." }),
    ),
    part("danger", "Why unpickling untrusted data is unsafe", 4,
      p("A pickle is not data, but a short program for a virtual machine that rebuilds the object. It can say, call this function with these arguments, and a class can choose that function with __reduce__. So a pickle made by someone else can run any code when you load it. The pickle documentation says so plainly: only unpickle data that you trust. The example uses print, which is harmless, to show the mechanism."),
      code(`import pickle

class Demo:
    def __reduce__(self):
        return (print, ("this ran while loading",))

payload = pickle.dumps(Demo())
print("loading...")
pickle.loads(payload)
print("loaded")`, `loading...
this ran while loading
loaded`, { filename: "pickle_danger.py", note: "Nothing in the program called print on its own: the loading did, because the payload asked for it. A real attacker would ask for something other than print." }),
      warn("The rule", "Never unpickle data from an untrusted or unauthenticated source: a network, an upload, a shared folder, a cache that others can write. Signing the data with an HMAC before loading, with a key that only you hold, shows that it came from you."),
    ),
    part("choose", "Choosing a format, and versioning", 4,
      table(["Use it for"], ["JSON", "Data that other programs or people read, and data from outside"], ["JSON Lines", "Large streams of records and logs"], ["TOML", "Configuration that people edit"], ["CSV", "Tables for spreadsheets"], ["struct", "Fixed binary layouts of a protocol"], ["pickle", "Python objects between your own trusted processes, or a cache that only you write"], ["SQLite", "Structured data that is queried and updated"]),
      p("Stored data outlives code. Include a version number in the data, and write a small function that upgrades old versions, so that a file saved last year can still be read. A format that is not versioned breaks the first time that a field changes."),
      code(`import json

def load_settings(text):
    data = json.loads(text)
    version = data.get("version", 1)
    if version == 1:
        data = {"version": 2, "name": data["user"], "theme": "light"}
    return data

old = '{"user": "ada"}'
new = '{"version": 2, "name": "bo", "theme": "dark"}'
print(load_settings(old))
print(load_settings(new))`, `{'version': 2, 'name': 'ada', 'theme': 'light'}
{'version': 2, 'name': 'bo', 'theme': 'dark'}`, { filename: "versioning.py", note: "An old file with no version is treated as version 1 and upgraded. New files pass through unchanged." }),
    ),
  ],
  mistakes: [
    t("Unpickling data from the network or a user", "It can run code. Use JSON for data from outside."),
    t("Using pickle for long-term storage", "It depends on class names and Python versions. Prefer a stable, documented format."),
    t("Pickling objects with locks, files or connections", "They cannot be pickled. Remove them in __getstate__."),
    t("Storing data with no version", "A change in the data breaks old files. Add a version and an upgrade step."),
    t("Trusting a pickle because it looks like a normal file", "Its content decides what runs, whatever it is named."),
  ],
  exercises: [
    ex("predict-pickle", "predict", "A copy", "What does this print?",
      `import pickle

a = {"x": [1, 2]}
b = pickle.loads(pickle.dumps(a))
b["x"].append(3)
print(a, b == a)`, "{'x': [1, 2]} False", ["The round trip made an independent copy."],
      `import pickle

a = {"x": [1, 2]}
b = pickle.loads(pickle.dumps(a))
b["x"].append(3)
print(a, b == a)`, "The loaded object is a deep copy, so changing it does not change the original.", { filename: "e1.py" }),
    ex("predict-shared", "predict", "Shared references", "What does this print?",
      `import pickle

item = []
data = pickle.loads(pickle.dumps({"a": item, "b": item}))
data["a"].append(1)
print(data["b"])`, "[1]", ["Pickle keeps shared references."],
      `import pickle

item = []
data = pickle.loads(pickle.dumps({"a": item, "b": item}))
data["a"].append(1)
print(data["b"])`, "Both keys still point to one list after loading.", { filename: "e2.py" }),
    ex("fix-lock", "fix", "An object that cannot be pickled", "A lock cannot be pickled, so this fails. Add __getstate__ and __setstate__ so that the lock is left out, and made again on loading. It should print 3.",
      `import pickle
import threading

class Box:
    def __init__(self):
        self.n = 3
        self.lock = threading.Lock()

print(pickle.loads(pickle.dumps(Box())).n)`, "3", ["Copy __dict__, and remove the lock.", "In __setstate__, make a new lock."],
      `import pickle
import threading

class Box:
    def __init__(self):
        self.n = 3
        self.lock = threading.Lock()

    def __getstate__(self):
        state = self.__dict__.copy()
        del state["lock"]
        return state

    def __setstate__(self, state):
        self.__dict__.update(state)
        self.lock = threading.Lock()

print(pickle.loads(pickle.dumps(Box())).n)`, "The state that is pickled leaves out the lock, and the loaded object gets a fresh one.", { filename: "e3.py", verify: false, reason: "The starting code raises TypeError." }),
    ex("complete-reduce", "complete", "The method that names a function to call", "Replace the underscores with the special method that a class defines to tell pickle how to rebuild it. It should print 3.",
      `import pickle

class Three:
    def ___(self):
        return (int, (3,))

print(pickle.loads(pickle.dumps(Three())))`, "3", ["It has reduce in its name, between double underscores."],
      `import pickle

class Three:
    def __reduce__(self):
        return (int, (3,))

print(pickle.loads(pickle.dumps(Three())))`, "On loading, pickle called int(3). This is the same mechanism that makes unpickling untrusted data unsafe.", { filename: "e4.py" }),
    ex("build-signed", "build", "Authenticated pickles", "Write dump_signed(obj, key) that returns the pickle bytes with a 32-byte HMAC-SHA256 of them in front, and load_signed(data, key) that checks the signature with hmac.compare_digest and only then unpickles, raising ValueError if the signature is wrong. This shows that the data came from someone who holds the key.",
      `import hmac
import hashlib
import pickle

def dump_signed(obj, key):
    ...

def load_signed(data, key):
    ...

blob = dump_signed({"a": 1}, b"secret")
print(load_signed(blob, b"secret"))`, "{'a': 1}", ["hmac.new(key, payload, hashlib.sha256).digest() is 32 bytes."],
      `import hmac
import hashlib
import pickle

def dump_signed(obj, key):
    """Pickle the object, and put an HMAC-SHA256 signature in front."""
    payload = pickle.dumps(obj)
    return hmac.new(key, payload, hashlib.sha256).digest() + payload

def load_signed(data, key):
    """Check the signature, and only then unpickle."""
    signature, payload = data[:32], data[32:]
    expected = hmac.new(key, payload, hashlib.sha256).digest()
    if not hmac.compare_digest(signature, expected):
        raise ValueError("bad signature")
    return pickle.loads(payload)

blob = dump_signed({"a": 1}, b"secret")
print(load_signed(blob, b"secret"))`, "The signature is checked before loads is called, so a pickle that was not made by a holder of the key is never loaded. compare_digest avoids leaking information through timing.", { filename: "e5.py", starter: `import hmac\nimport hashlib\nimport pickle\n\n\ndef dump_signed(obj, key):\n    """Pickle the object, and put an HMAC-SHA256 signature in front."""\n    ...\n\n\ndef load_signed(data, key):\n    """Check the signature, and only then unpickle."""\n    ...`, tests: `def test_roundtrip(self):\n    self.assertEqual(ex.load_signed(ex.dump_signed({"a": 1}, b"k"), b"k"), {"a": 1})\n\ndef test_wrong_key(self):\n    with self.assertRaises(ValueError):\n        ex.load_signed(ex.dump_signed([1], b"k"), b"other")\n\ndef test_tampered(self):\n    blob = bytearray(ex.dump_signed([1, 2], b"k"))\n    blob[-1] ^= 1\n    with self.assertRaises(ValueError):\n        ex.load_signed(bytes(blob), b"k")\n\ndef test_not_loaded_before_check(self):\n    import pickle\n    payload = pickle.dumps(print)\n    with self.assertRaises(ValueError):\n        ex.load_signed(b"x" * 32 + payload, b"k")` }),
    ex("challenge-version", "challenge", "Upgrade old data", "Write migrate(data) that takes a dictionary of settings and returns it in version 3. Version 1 has \"user\"; version 2 has \"name\" and \"theme\"; version 3 has \"name\", \"theme\" and \"font\" set to 12 by default. Missing version means 1. The function must apply the steps in order, so that a version 1 dictionary passes through both upgrades.",
      `def migrate(data):
    ...

print(migrate({"user": "ada"}))
print(migrate({"version": 2, "name": "bo", "theme": "dark"}))`, "{'version': 3, 'name': 'ada', 'theme': 'light', 'font': 12}\n{'version': 3, 'name': 'bo', 'theme': 'dark', 'font': 12}", ["Use a loop or a chain of if statements that each move one version on."],
      `def migrate(data):
    """Upgrade a settings dictionary to version 3, step by step."""
    data = dict(data)
    version = data.get("version", 1)
    if version == 1:
        data = {"version": 2, "name": data["user"], "theme": "light"}
        version = 2
    if version == 2:
        data = {**data, "version": 3, "font": 12}
    return data

print(migrate({"user": "ada"}))
print(migrate({"version": 2, "name": "bo", "theme": "dark"}))`, "Each step moves the data one version forward, so a very old file passes through every step, and new code only has to understand the newest version.", { filename: "e6.py", starter: `def migrate(data):\n    """Upgrade a settings dictionary to version 3, step by step."""\n    ...`, tests: `def test_from_v1(self):\n    self.assertEqual(ex.migrate({"user": "ada"}), {"version": 3, "name": "ada", "theme": "light", "font": 12})\n\ndef test_from_v2(self):\n    self.assertEqual(ex.migrate({"version": 2, "name": "bo", "theme": "dark"}), {"version": 3, "name": "bo", "theme": "dark", "font": 12})\n\ndef test_v3_unchanged(self):\n    v3 = {"version": 3, "name": "c", "theme": "t", "font": 9}\n    self.assertEqual(ex.migrate(v3), v3)\n\ndef test_input_not_modified(self):\n    old = {"user": "x"}\n    ex.migrate(old)\n    self.assertEqual(old, {"user": "x"})` }),
  ],
  takeaways: ["pickle stores almost any object, with shared references, and __getstate__ and __setstate__ control the state.", "Loading a pickle can run code, so only unpickle data that you trust, or have authenticated.", "A signature with an HMAC, checked first, shows that the data came from a holder of the key.", "Choose JSON for outside data, TOML for configuration, CSV for tables, struct for fixed layouts, pickle for your own trusted use.", "Version stored data, and write upgrade steps."],
  next: { id: "m28-review", connection: "That completes the lessons. The review checks the module with a mini project, a real-world case and a quiz." },
  references: [{ title: "pickle: Python object serialization", author: "Python Software Foundation", url: "https://docs.python.org/3/library/pickle.html", note: "The security warning, __reduce__ and the protocols." }, { title: "hmac: keyed-hashing for message authentication", author: "Python Software Foundation", url: "https://docs.python.org/3/library/hmac.html", note: "HMAC and compare_digest." }],
});
