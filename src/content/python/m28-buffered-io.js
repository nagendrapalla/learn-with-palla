// Module 28, Lesson 146: Buffered I/O, large files, mmap and safe writes.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m28-buffered-io", n: 146, module: 28,
  title: "Files in depth: buffering, large files, memory mapping and safe writes",
  subtitle: "Buffered and binary I/O, reading in chunks, mmap, flush and fsync, and atomic file replacement",
  intro: "You have opened files since Module 9. This lesson looks beneath open: how bytes are buffered, how to read a file that is bigger than memory, how to treat a file as if it were memory, and how to write a file so that a crash never leaves half of it. These are the techniques behind databases, log processors and every program that cannot afford to lose data.",
  objectives: ["Explain the layers of text, buffered binary and raw I/O", "Read a large file in lines or in chunks, with constant memory", "Map a file into memory with mmap", "Make writes durable with flush and fsync", "Replace a file atomically with a temporary file and os.replace"],
  parts: [
    part("layers", "Layers, and reading without loading everything", 4,
      p("open returns a stack. In text mode you get a TextIOWrapper, which decodes bytes into strings, over a BufferedReader or BufferedWriter, which collects bytes in memory and talks to the operating system in larger blocks, over a raw file. The buffer is why a write may not reach the disk at once. To read a big file, never call read() on the whole thing. Iterate over lines, or read fixed-size chunks, and memory stays constant."),
      code(`import os
import tempfile

folder = tempfile.mkdtemp()
path = os.path.join(folder, "big.txt")
with open(path, "w") as f:
    f.write("\\n".join(str(i) for i in range(1000)))

with open(path) as f:
    print(type(f).__name__, type(f.buffer).__name__)

def chunks(path, size=100):
    with open(path, "rb") as f:
        while chunk := f.read(size):
            yield chunk

total = sum(len(c) for c in chunks(path))
print(total == os.path.getsize(path))

with open(path) as f:
    print(sum(1 for _ in f))`, `TextIOWrapper BufferedReader
True
1000`, { filename: "layers_demo.py", note: "A text file object wraps a buffered reader. The generator read a hundred bytes at a time, and the loop over the file object read it line by line, and neither held the whole file." }),
    ),
    part("mmap", "mmap: a file as memory", 4,
      p("mmap asks the operating system to map a file into your address space, so you can index it, slice it and search it like a bytes object, while the system loads pages as you touch them. It is efficient for large files and random access, for example looking things up in a big index. A read-only mapping is safe to share between processes."),
      code(`import mmap
import os
import tempfile

path = os.path.join(tempfile.mkdtemp(), "a.txt")
with open(path, "w") as f:
    f.write("l1\\nl2\\nl3\\n")

with open(path, "rb") as f:
    with mmap.mmap(f.fileno(), 0, access=mmap.ACCESS_READ) as m:
        print(m[:2], m.find(b"l2"), len(m))
        print(m[m.find(b"l3"):m.find(b"l3") + 2])`, `b'l1' 3 9
b'l3'`, { filename: "mmap_demo.py", note: "The mapping behaves like bytes: slicing, find and len all work, without reading the whole file into a string. An empty file cannot be mapped." }),
    ),
    part("safe", "Durable and atomic writes", 4,
      p("flush() empties Python’s buffer into the operating system, and os.fsync(fd) asks the system to write to the disk. For a file that must never be half written, such as a configuration or a data file, write the new content to a temporary file in the same folder, fsync it, and then os.replace it over the old one. The replace is atomic: a reader sees the old file or the new, and never a mixture, even if the program crashes."),
      code(`import os
import tempfile

def save_atomically(path, text):
    folder = os.path.dirname(path)
    fd, temporary = tempfile.mkstemp(dir=folder)
    try:
        with os.fdopen(fd, "w") as f:
            f.write(text)
            f.flush()
            os.fsync(f.fileno())
        os.replace(temporary, path)
    except BaseException:
        os.unlink(temporary)
        raise

folder = tempfile.mkdtemp()
target = os.path.join(folder, "settings.txt")
save_atomically(target, "version 1")
save_atomically(target, "version 2")
print(open(target).read(), os.listdir(folder))`, "version 2 ['settings.txt']", { filename: "atomic_save.py", note: "The temporary file was created beside the target, so that the replace stays on one file system. No temporary files are left." }),
      warn("Temporary file in another folder", "os.replace across file systems is not atomic, and can fail. Keep the temporary file in the same folder."),
    ),
  ],
  mistakes: [
    t("Calling read() on a huge file", "It loads everything. Iterate, or read chunks."),
    t("Opening in text mode for binary data", "Decoding corrupts bytes. Use rb and wb."),
    t("Believing close or flush means the data is on disk", "flush reaches the operating system. Use fsync for the disk."),
    t("Writing directly over an important file", "A crash leaves half a file. Write a temporary file and replace."),
    t("Mapping an empty file", "mmap fails on a file of length zero."),
  ],
  exercises: [
    ex("predict-layers", "predict", "The buffer", "What does this print?",
      `import io

f = io.BytesIO(b"abcdef")
print(f.read(2), f.read(2), f.tell())`, "b'ab' b'cd' 4", ["The position moves with each read."],
      `import io

f = io.BytesIO(b"abcdef")
print(f.read(2), f.read(2), f.tell())`, "Each read continues where the last stopped, and tell reports the position.", { filename: "e1.py" }),
    ex("predict-seek", "predict", "Seek and read", "What does this print?",
      `import io

f = io.StringIO("hello world")
f.seek(6)
print(f.read(), f.tell())`, "world 11", ["seek moves the position."],
      `import io

f = io.StringIO("hello world")
f.seek(6)
print(f.read(), f.tell())`, "After seek(6) the read gave the rest, and the position is at the end.", { filename: "e2.py" }),
    ex("fix-readall", "fix", "Memory use", "This reads the whole file into a list just to count the lines. Change it to count lines without storing them, so that it prints 3.",
      `import io

f = io.StringIO("a\\nb\\nc\\n")
print(len(f.readlines()))`, "3", ["Iterate over the file, and count.", "sum(1 for _ in f) does it."],
      `import io

f = io.StringIO("a\\nb\\nc\\n")
print(sum(1 for _ in f))`, "The generator counts as it goes, so memory use is constant, however large the file is.", { filename: "e3.py" }),
    ex("complete-replace", "complete", "The atomic step", "Replace the underscores with the function that atomically replaces a file with another. It should print new.",
      `import os
import tempfile

folder = tempfile.mkdtemp()
old = os.path.join(folder, "a")
new = os.path.join(folder, "b")
open(old, "w").write("old")
open(new, "w").write("new")
os.___(new, old)
print(open(old).read())`, "new", ["It is not rename, which can fail on some systems."],
      `import os
import tempfile

folder = tempfile.mkdtemp()
old = os.path.join(folder, "a")
new = os.path.join(folder, "b")
open(old, "w").write("old")
open(new, "w").write("new")
os.replace(new, old)
print(open(old).read())`, "os.replace overwrites the target, and does it atomically when both are on the same file system.", { filename: "e4.py" }),
    ex("build-chunks", "build", "Read in chunks", "Write read_chunks(path, size) that is a generator which yields the bytes of the file in pieces of at most size bytes. Joining the pieces gives the whole file.",
      `import os
import tempfile

def read_chunks(path, size):
    ...

path = os.path.join(tempfile.mkdtemp(), "f.bin")
open(path, "wb").write(b"0123456789")
print([c for c in read_chunks(path, 4)])`, "[b'0123', b'4567', b'89']", ["Use the walrus operator in a while loop."],
      `import os
import tempfile

def read_chunks(path, size):
    """Yield the file in pieces of at most size bytes."""
    with open(path, "rb") as f:
        while chunk := f.read(size):
            yield chunk

path = os.path.join(tempfile.mkdtemp(), "f.bin")
open(path, "wb").write(b"0123456789")
print([c for c in read_chunks(path, 4)])`, "An empty read means the end of the file, and ends the loop.", { filename: "e5.py", starter: `def read_chunks(path, size):\n    """Yield the file in pieces of at most size bytes."""\n    ...`, tests: `def _file(self, data):\n    import os, tempfile\n    path = os.path.join(tempfile.mkdtemp(), "f.bin")\n    open(path, "wb").write(data)\n    return path\n\ndef test_pieces(self):\n    self.assertEqual(list(ex.read_chunks(self._file(b"0123456789"), 4)), [b"0123", b"4567", b"89"])\n\ndef test_joined(self):\n    data = bytes(range(200))\n    self.assertEqual(b"".join(ex.read_chunks(self._file(data), 33)), data)\n\ndef test_empty(self):\n    self.assertEqual(list(ex.read_chunks(self._file(b""), 4)), [])` }),
    ex("challenge-atomic", "challenge", "Never half a file", "Write atomic_write(path, text) that writes the text to a temporary file in the same folder, flushes and fsyncs it, replaces the target, and removes the temporary file if anything goes wrong. After a failing write (simulated by text that cannot be encoded as ASCII, with encoding set to ASCII), the old content must still be there.",
      `import os
import tempfile

def atomic_write(path, text, encoding="utf-8"):
    ...

folder = tempfile.mkdtemp()
target = os.path.join(folder, "cfg")
atomic_write(target, "good")
try:
    atomic_write(target, "bad \\u00e9", encoding="ascii")
except UnicodeEncodeError:
    pass
print(open(target).read(), os.listdir(folder))`, "good ['cfg']", ["mkstemp in the same folder, then os.fdopen.", "On any error, unlink the temporary file and raise again."],
      `import os
import tempfile

def atomic_write(path, text, encoding="utf-8"):
    """Write text so that the file is always either the old or the new content."""
    folder = os.path.dirname(os.path.abspath(path))
    fd, temporary = tempfile.mkstemp(dir=folder)
    try:
        with os.fdopen(fd, "w", encoding=encoding) as f:
            f.write(text)
            f.flush()
            os.fsync(f.fileno())
        os.replace(temporary, path)
    except BaseException:
        if os.path.exists(temporary):
            os.unlink(temporary)
        raise

folder = tempfile.mkdtemp()
target = os.path.join(folder, "cfg")
atomic_write(target, "good")
try:
    atomic_write(target, "bad \\u00e9", encoding="ascii")
except UnicodeEncodeError:
    pass
print(open(target).read(), os.listdir(folder))`, "The failure happened while writing the temporary file, so the target was never touched, and the temporary file was removed.", { filename: "e6.py", starter: `import os\nimport tempfile\n\n\ndef atomic_write(path, text, encoding="utf-8"):\n    """Write text so that the file is always either the old or the new content."""\n    ...`, tests: `def test_write_and_overwrite(self):\n    import os, tempfile\n    folder = tempfile.mkdtemp()\n    target = os.path.join(folder, "f")\n    ex.atomic_write(target, "one")\n    ex.atomic_write(target, "two")\n    self.assertEqual(open(target).read(), "two")\n    self.assertEqual(os.listdir(folder), ["f"])\n\ndef test_failure_keeps_old(self):\n    import os, tempfile\n    folder = tempfile.mkdtemp()\n    target = os.path.join(folder, "f")\n    ex.atomic_write(target, "good")\n    with self.assertRaises(UnicodeEncodeError):\n        ex.atomic_write(target, "\\u00e9", encoding="ascii")\n    self.assertEqual(open(target).read(), "good")\n    self.assertEqual(os.listdir(folder), ["f"])` }),
  ],
  takeaways: ["Text files wrap a buffered binary layer, which wraps raw I/O.", "Iterate or read in chunks, to handle files larger than memory.", "mmap treats a file as bytes, and loads pages on demand.", "flush reaches the operating system, and fsync reaches the disk.", "Write a temporary file in the same folder, and os.replace it, for an atomic update."],
  next: { id: "m28-binary-formats", connection: "Next you look at binary data: packing numbers with struct, and working with compressed and archive files." },
  references: [{ title: "io: core tools for working with streams", author: "Python Software Foundation", url: "https://docs.python.org/3/library/io.html", note: "The layers of I/O and buffering." }, { title: "mmap: memory-mapped file support", author: "Python Software Foundation", url: "https://docs.python.org/3/library/mmap.html", note: "Mapping a file into memory." }],
});
