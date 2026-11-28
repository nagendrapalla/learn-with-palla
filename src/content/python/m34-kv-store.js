// Module 34, Project 5: In-memory key-value store.
import { project, p, h3, ul, ol, t, note, warn, code, table } from "./_kit.js";

export default project({
  id: "m34-kv-store", n: 176, base: 171, module: 34,
  title: "Project 5: an in-memory key-value store",
  subtitle: "In-memory key-value store",
  intro: "A key-value store is the simplest database: it maps names to values. Real ones, such as Redis, add expiry times, counters, transactions and saving to disk. This project builds a small store with all of those, in one class, with a clock that you control for the expiry, a stack of copies for nested transactions, and a snapshot that is written atomically, as Module 28 taught.",
  uses: "Modules 15, 17, 28: classes, JSON, files, atomic writes and exceptions",
  minutes: 45,
  objectives: ["Design a small command set around one class", "Expire keys lazily, using an injected clock", "Implement transactions with begin, commit and rollback", "Save and load a snapshot as JSON with an atomic write", "Refuse operations that make no sense, with clear errors"],
  plan: [
    p("List the commands first. Each becomes a method: set, get, delete, incr, expire, keys, begin, commit, rollback, save and load."), h3("The decisions"), ul("Expiry is lazy: a key is removed when it is looked at after its deadline, so that nothing needs a background thread.", "A transaction is a saved copy of the data and the deadlines. begin pushes a copy, rollback restores the last one, and commit throws it away, so transactions can nest.", "incr on a value that is not an integer raises ValueError, and does not change the store.", "A snapshot is JSON, written to a temporary file in the same folder, flushed, synced, and then renamed over the old one."), note("Copy before you change", "The copy that begin makes must be a real copy, one level deep at least. Check what happens if you copy the dictionary, and then change a list stored inside it."),
  ],
  project: {
    title: "In-memory key-value store",
    goal: "A key-value store with expiry, counters, transactions and snapshots, shown by a session in which a transaction is rolled back, a key expires when the clock is moved, and the store is saved and loaded again.",
    requirements: ["Starts with a docstring, and every class and method has one", "Store takes a clock function", "get, set, delete, incr, expire and keys, with lazy expiry", "begin, commit and rollback use a stack of copies", "save writes atomically, and load restores both the data and the deadlines", "Errors are ValueError with a clear message", "main prints a session, and the temporary files are removed at the end"],
    steps: ["Write set, get and delete.", "Add incr and expire with lazy purging.", "Add the transactions, and test a rollback.", "Add save and load, with the atomic write.", "Write the session, and compare with the sample."],
    starter: { filename: "kv_store.py", code: "\"\"\"...\"\"\"\nimport json\nimport os\nimport tempfile\n\n\nclass Store:\n    def __init__(self, clock):\n        self.clock = clock\n        self.data = {}\n        self.deadlines = {}\n        self.stack = []\n" },
    stretch: ["Add a command language, so that set name ada is parsed from text.", "Add a log of every change, and rebuild the store from it.", "Add a maximum number of keys, with eviction."],
    solution: { filename: "kv_store.py", output: `1 5
in transaction: ['name']
after rollback: ['name', 'visits'] 5
after 11 seconds: ['visits']
loaded: ['visits'] 5 ['snapshot.json']
refused: word is not a number`, code: `"""An in-memory key-value store with expiry, transactions and atomic snapshots."""
import json
import os
import tempfile


class Store:
    """Commands: set, get, delete, incr, expire, keys, begin, commit, rollback, save, load."""

    def __init__(self, clock):
        self.clock = clock
        self.data = {}
        self.deadlines = {}
        self.stack = []  # saved copies for open transactions

    def _purge(self, key):
        if key in self.deadlines and self.clock() >= self.deadlines[key]:
            self.data.pop(key, None)
            del self.deadlines[key]

    def set(self, key, value):
        self.data[key] = value
        self.deadlines.pop(key, None)

    def get(self, key):
        self._purge(key)
        return self.data.get(key)

    def delete(self, key):
        self._purge(key)
        self.deadlines.pop(key, None)
        return self.data.pop(key, None) is not None

    def incr(self, key, by=1):
        value = self.get(key) or 0
        if not isinstance(value, int):
            raise ValueError(f"{key} is not a number")
        self.data[key] = value + by
        return self.data[key]

    def expire(self, key, seconds):
        self._purge(key)
        if key not in self.data:
            return False
        self.deadlines[key] = self.clock() + seconds
        return True

    def keys(self):
        for key in list(self.data):
            self._purge(key)
        return sorted(self.data)

    def begin(self):
        self.stack.append((dict(self.data), dict(self.deadlines)))

    def commit(self):
        self.stack.pop()

    def rollback(self):
        self.data, self.deadlines = self.stack.pop()

    def save(self, path):
        """Write a snapshot atomically: a temporary file, then a replace."""
        folder = os.path.dirname(path)
        fd, temporary = tempfile.mkstemp(dir=folder)
        with os.fdopen(fd, "w") as f:
            json.dump({"data": self.data, "deadlines": self.deadlines}, f, sort_keys=True)
            f.flush()
            os.fsync(f.fileno())
        os.replace(temporary, path)

    def load(self, path):
        with open(path) as f:
            snapshot = json.load(f)
        self.data, self.deadlines = snapshot["data"], snapshot["deadlines"]


def main():
    now = [0.0]
    store = Store(lambda: now[0])
    store.set("name", "ada")
    print(store.incr("visits"), store.incr("visits", 4))
    store.expire("name", 10)
    store.begin()
    store.set("name", "bo")
    store.delete("visits")
    print("in transaction:", store.keys())
    store.rollback()
    print("after rollback:", store.keys(), store.get("visits"))
    now[0] = 11
    print("after 11 seconds:", store.keys())

    with tempfile.TemporaryDirectory() as folder:
        path = os.path.join(folder, "snapshot.json")
        store.save(path)
        other = Store(lambda: now[0])
        other.load(path)
        print("loaded:", other.keys(), other.get("visits"), os.listdir(folder))
    try:
        store.set("word", "x")
        store.incr("word")
    except ValueError as error:
        print("refused:", error)


if __name__ == "__main__":
    main()` },
    solutionNote: "Lazy expiry means that no thread is needed, and that a key is gone as far as any caller can tell. The transaction stack is a stack of copies, which is simple and costs memory in proportion to the size of the store; a real database keeps a log of changes instead. The snapshot is written to a temporary file and renamed, so a crash never leaves half a file. There are many correct answers.",
  },
  extend: ["Make the store accept commands over a socket, as in the Module 29 project.", "Add a list type with push and pop, and see how it changes transactions.", "Compress the snapshot with gzip."],
  takeaways: ["A small command set around one class is a complete design.", "Lazy expiry needs no background thread.", "A stack of copies makes nested transactions easy to get right.", "Atomic snapshots protect the data from crashes.", "An injected clock makes expiry testable."],
  next: { id: "m34-scheduler", connection: "The next project schedules tasks that depend on each other." },
  references: [{ title: "graphlib and json", author: "Python Software Foundation", url: "https://docs.python.org/3/library/json.html", note: "Saving the snapshot." }, { title: "os.replace", author: "Python Software Foundation", url: "https://docs.python.org/3/library/os.html#os.replace", note: "Atomic replacement." }],
});
