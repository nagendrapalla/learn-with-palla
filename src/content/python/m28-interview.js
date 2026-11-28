import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m28-interview", module: 28,
  title: "Module 28 interview questions: Advanced File Handling and Serialization",
  about: "file handling and serialization",
  basic: [
    a("How do you read a file that is bigger than memory?", "basic", ["Iterate over the file object line by line, or read fixed-size chunks in a loop, so that only a small piece is in memory at a time."]),
    a("What is serialization?", "basic", ["Turning objects in memory into bytes or text that can be stored or sent, and back again."]),
    a("What can JSON represent?", "basic", ["Objects, arrays, strings, numbers, booleans and null. Tuples come back as lists, keys must be strings, and sets, bytes, dates and classes need custom handling."]),
    a("Why not split a CSV line on commas?", "basic", ["Fields can be quoted and contain commas, quotes or newlines. The csv module handles those rules."]),
    a("What is the difference between text and binary mode?", "basic", ["Text mode decodes bytes into strings with an encoding and translates line endings. Binary mode gives raw bytes."]),
  ],
  intermediate: [
    a("What is the difference between flush and fsync?", "intermediate", ["flush empties Python’s buffer into the operating system. os.fsync asks the system to write the data to the disk. Only after fsync is it safe against a power cut."]),
    a("How do you update a file atomically?", "intermediate", ["Write the new content to a temporary file in the same folder, flush and fsync it, then os.replace it over the target. Readers see the old or the new file, never half of one."], code("import os, tempfile\n\nd = tempfile.mkdtemp()\ntarget = os.path.join(d, 'f')\nopen(target, 'w').write('old')\ntmp = os.path.join(d, 'f.tmp')\nopen(tmp, 'w').write('new')\nos.replace(tmp, target)\nprint(open(target).read())", "new")),
    a("What is mmap for?", "intermediate", ["It maps a file into memory so that you can index, slice and search it like bytes, with the system loading pages on demand. It suits large files and random access."]),
    a("What does the prefix in a struct format do?", "intermediate", ["It sets the byte order, size and alignment. < and > give little-endian and big-endian with standard sizes and no padding. Without a prefix the layout depends on the machine."]),
    a("What is JSON Lines, and why use it?", "intermediate", ["One JSON object per line. It can be appended to, and read one record at a time with constant memory, so it suits logs and big datasets."]),
  ],
  advanced: [
    a("Why is unpickling untrusted data dangerous?", "advanced", ["A pickle is a program for a small virtual machine, and it can ask to call any function, for example through __reduce__. Loading it runs that code. The documentation says to unpickle only data that you trust."]),
    a("How can you make loading a pickle safer?", "advanced", ["Do not load pickles from sources you do not control. If pickles must cross a boundary, sign them with an HMAC and verify the signature before loading, or restrict the classes with a custom Unpickler. Better, use a data-only format such as JSON."]),
    a("How do you encode your own types in JSON safely?", "advanced", ["Use default to turn them into dictionaries with a type tag, and object_hook to rebuild them from a fixed table of accepted types. Never create classes by name from the data."]),
    a("How do you let stored data change over time?", "advanced", ["Put a version number in it, and write upgrade functions that move old data one version forward at a time, so that new code only needs to understand the latest version."]),
    a("When would you choose pickle, JSON, SQLite or struct?", "advanced", ["JSON for data that others read or that comes from outside, SQLite for data that is queried and updated, struct for fixed binary protocols, and pickle only for Python objects between your own trusted processes."]),
  ],
  takeaways: ["Explain buffering, flush and fsync, and make writes atomic.", "Process big files with constant memory.", "Pack binary data, and handle CSV properly.", "Encode custom types safely in JSON.", "Explain the danger of pickle, and choose a format."],
  references: [{ title: "pickle", author: "Python Software Foundation", url: "https://docs.python.org/3/library/pickle.html", note: "The security warning and restricting globals." }, { title: "io", author: "Python Software Foundation", url: "https://docs.python.org/3/library/io.html", note: "Buffered I/O." }],
});
