import { review, q, qs } from "./_kit.js";

export default review({
  id: "m28-review", module: 28,
  title: "Module 28 review: check yourself and build an indexed record store",
  intro: "You have finished the four lessons of Module 28. This page pulls them together: a recap, a record store that combines JSON Lines, a struct index and atomic writes, a real-world case about the pickle warning, and a quiz.",
  objectives: ["Recall the main ideas of Module 28 without looking back", "Build a store that reads one record without loading the file", "See why the Python documentation warns about pickle, and what it advises", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m28-buffered-io", "m28-binary-formats", "m28-serialization", "m28-pickle-safety"],
  notes: ["Layers of buffering, chunks, mmap, fsync, and write-then-replace.", "struct for records, gzip and zip for compression, csv for tables.", "JSON limits, default and object_hook with a fixed table, JSON Lines, TOML.", "pickle is powerful and unsafe on untrusted input. Sign it, or avoid it, and version your data."],
  project: {
    short: "an indexed record store", block: {
      title: "Indexed record store",
      goal: "Save 1,000 records as JSON Lines, build a binary index of where each record starts, and read any one of them by number without reading the whole file. Save with atomic writes.",
      requirements: ["Starts with a docstring, and each function has one", "A struct format for the index entry, with an explicit byte order: an offset and a length, each four bytes", "atomic_write writes a temporary file in the same folder, flushes, fsyncs and replaces", "save writes the data file and the index file", "load_one seeks in the index, and then in the data file, and reads only one record", "The program prints the count, the first and last records, the size of an index entry, whether chosen records match, and the files in the folder"],
      steps: ["Choose the struct format, and compute its size.", "Write atomic_write.", "Write save, building the body and the index together.", "Write load_one with two seeks.", "Check that the records match, and that no temporary files remain."],
      starter: { filename: "log_store.py", code: `"""..."""\nimport json\nimport os\nimport struct\nimport tempfile\n\nINDEX = struct.Struct("<II")\n\n\ndef atomic_write(path, data):\n    ...\n` },
      stretch: ["Add an append function that adds records without rewriting the data file.", "Compress the data file with gzip, and see what happens to random access.", "Add a version number at the start of the index, and a migration."],
      solution: { filename: "log_store.py", output: `records: 1000
record 0: {'id': 0, 'name': 'item-0', 'tags': []}
record 999: {'id': 999, 'name': 'item-999', 'tags': []}
index entry size: 8
all match: True
files: ['data.idx', 'data.jsonl']`, code: `"""A small record store: JSON Lines for data, struct for an index, and atomic saves."""
import json
import os
import struct
import tempfile

INDEX = struct.Struct("<II")  # offset and length of each record


def atomic_write(path, data):
    """Write bytes so that the file is always either the old or the new content."""
    folder = os.path.dirname(os.path.abspath(path))
    fd, temporary = tempfile.mkstemp(dir=folder)
    try:
        with os.fdopen(fd, "wb") as f:
            f.write(data)
            f.flush()
            os.fsync(f.fileno())
        os.replace(temporary, path)
    except BaseException:
        if os.path.exists(temporary):
            os.unlink(temporary)
        raise


def save(folder, records):
    """Save records as JSON Lines, with a binary index of where each one is."""
    body = b""
    index = b""
    for record in records:
        line = json.dumps(record, sort_keys=True).encode() + b"\\n"
        index += INDEX.pack(len(body), len(line))
        body += line
    atomic_write(os.path.join(folder, "data.jsonl"), body)
    atomic_write(os.path.join(folder, "data.idx"), index)


def load_one(folder, number):
    """Read record number n using the index, without reading the whole data file."""
    with open(os.path.join(folder, "data.idx"), "rb") as f:
        f.seek(number * INDEX.size)
        offset, length = INDEX.unpack(f.read(INDEX.size))
    with open(os.path.join(folder, "data.jsonl"), "rb") as f:
        f.seek(offset)
        return json.loads(f.read(length))


def count(folder):
    """Number of records, from the size of the index."""
    return os.path.getsize(os.path.join(folder, "data.idx")) // INDEX.size


def main():
    folder = tempfile.mkdtemp()
    records = [{"id": n, "name": f"item-{n}", "tags": ["a", "b"][: n % 3]} for n in range(1000)]
    save(folder, records)
    print("records:", count(folder))
    print("record 0:", load_one(folder, 0))
    print("record 999:", load_one(folder, 999))
    print("index entry size:", INDEX.size)
    print("all match:", all(load_one(folder, n) == records[n] for n in (0, 1, 500, 999)))
    print("files:", sorted(os.listdir(folder)))


if __name__ == "__main__":
    main()` },
      solutionNote: "The index has a fixed size for each entry, so the position of entry n is n times the entry size, and one seek finds it. The data file is read only for the one record wanted. Both files are written atomically, so a crash never leaves a half-written file. There are many correct answers.",
    },
  },
  real: {
    lead: "Python’s own documentation spends more words warning about one module than about almost any other. Reading the warning shows how a convenience can become a danger. This module helps in four everyday ways.",
    helps: [
      { title: "Handling big data", text: "Chunks, lines and mmap keep memory use flat, however big the file is." },
      { title: "Safe saving", text: "Atomic replacement means a crash never destroys the only copy of your data." },
      { title: "Choosing formats", text: "You can pick a format for the job, and explain why." },
      { title: "Security awareness", text: "You know which data you may load, and which you must not." },
    ],
    title: "The warning at the top of the pickle documentation",
    text: ["The page for the pickle module opens with a warning: the pickle module is not secure, and you should only unpickle data that you trust. It explains the reason in the same place: it is possible to construct malicious pickle data that will execute arbitrary code during unpickling, and so you should never unpickle data that could have come from an untrusted source, or that could have been tampered with.", "The page goes on to suggest ways to reduce the risk. It describes restricting which globals can be loaded by writing a subclass of Unpickler and overriding find_class, and it suggests signing data with the hmac module so that you can verify it before loading. For data that has to be exchanged with others, it points to formats that cannot run code, with JSON as the usual example.", "The case teaches a general rule about design: the more a format can express, the more it can be made to do. A data-only format is limited on purpose, and that limit is a protection."],
    takeaway: "Treat what you load as input, not as part of your program. Use the least powerful format that does the job.",
    tryIt: ["Run the pickle danger example from Lesson 149, and note what ran during loading.", "Write a restricted Unpickler that allows only a few classes, and test it with a payload.", "Find a place in a program that you know that loads data, and ask where the data comes from."],
  },
  takeaways: ["Buffering, chunks, mmap and fsync are the tools of careful file handling.", "Atomic replacement keeps data safe through crashes.", "struct, gzip, zip, csv and JSON each fit a kind of data.", "pickle can run code on load, so trust or sign what you load.", "Version data, so that it can change."],
  next: { id: "m28-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas." },
  references: [
    { title: "pickle: Python object serialization", author: "Python Software Foundation", url: "https://docs.python.org/3/library/pickle.html", note: "The security warning, restricting globals and signing data." },
    { title: "os.replace", author: "Python Software Foundation", url: "https://docs.python.org/3/library/os.html#os.replace", note: "Replacing a file." },
  ],
  quiz: [
    q("concept", "How do you read a huge file safely?", ["f.read()", "Iterate, or read chunks", "readlines()", "Copy it first"], 1, "Constant memory."),
    q("concept", "What does fsync do?", ["Closes the file", "Asks the system to write the data to disk", "Flushes Python’s buffer only", "Locks the file"], 1, "flush is the earlier step."),
    q("concept", "What makes a file update atomic?", ["Writing fast", "Writing a temporary file and os.replace", "Closing twice", "Using seek"], 1, "A reader sees old or new."),
    q("concept", "Which struct prefix gives little-endian with no padding?", [">", "<", "@", "!"], 1, "< is little-endian."),
    q("concept", "What type does a value read by csv.DictReader have?", ["int", "str", "float", "Depends on the data"], 1, "Convert it yourself."),
    q("concept", "What does JSON do to a tuple?", ["Keeps it", "Turns it into a list", "Raises", "Drops it"], 1, "On a round trip."),
    q("concept", "What does JSON Lines put on each line?", ["A key", "A whole JSON object", "A table", "A comment"], 1, "One record each."),
    qs("A program saves its only data file by opening it for writing, and the power fails mid-write.", "What went wrong?", ["Nothing", "The file is half written, and the old data is gone", "The file is read-only", "A lock"], 1, "Use write and replace."),
    qs("A service loads a pickle that a user uploaded.", "What is the risk?", ["Slowness", "Running attacker code on load", "Large memory", "None"], 1, "Never unpickle untrusted data."),
    qs("A 40 GB log file must be searched for a word.", "Which approach works?", ["Read it all into a string", "Iterate over lines", "Pickle it", "Use json.loads"], 1, "Line by line."),
    qs("A binary protocol sends a 16-bit length, big-endian.", "Which format reads it?", ["<H", ">H", "H", "I"], 1, "Big-endian is >."),
    q("advanced", "What does the pickle documentation advise about untrusted data?", ["Load it in a thread", "Only unpickle data that you trust", "Compress it first", "Use protocol 0"], 1, "It can execute code during unpickling."),
    q("advanced", "How can you show that a pickle came from you?", ["Check its size", "Sign it with an HMAC and verify before loading", "Rename it", "Compress it"], 1, "Using compare_digest."),
    q("advanced", "Why keep the temporary file in the same folder?", ["Style", "So the replace stays on one file system and is atomic", "Speed only", "To hide it"], 1, "Across file systems it may not be atomic."),
    q("advanced", "Why do object_hook decoders use a fixed table of types?", ["Speed", "So that the data cannot choose what code runs", "Smaller files", "Python requires it"], 1, "Never create classes by name from data."),
  ],
});
