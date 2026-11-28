// Module 28, Lesson 147: struct, compression, archives and CSV.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m28-binary-formats", n: 147, module: 28,
  title: "Binary data, compression and tabular files: struct, gzip, zipfile and csv",
  subtitle: "Packing and unpacking binary records with struct, byte order, gzip and zip files, and the csv module in depth",
  intro: "Not everything is text. Network protocols, image headers and many file formats are fixed layouts of bytes, and Python reads and writes them with the struct module. Data is often compressed or bundled, with gzip and zipfile. And the most common exchange format of all, the CSV file, has quoting rules that are easy to get wrong by hand. This lesson covers all three.",
  objectives: ["Pack and unpack binary values with struct, and choose the byte order", "Compute the size of a record with calcsize", "Read and write gzip files, and zip archives", "Use csv.writer and DictReader, and say why you should not split on commas", "Combine them to read a binary record file"],
  parts: [
    part("struct", "struct: records of bytes", 4,
      p("struct.pack(format, *values) makes bytes, and struct.unpack(format, data) makes a tuple back. The format has a prefix for byte order and size, < for little-endian with no padding, > for big-endian, and a letter for each field: B one byte, H two bytes, I four bytes, f a float, s bytes. Byte order matters: the number 258 is the bytes 02 01 in little-endian, and 01 02 in big-endian."),
      code(`import struct

print(struct.pack("<I", 258))
print(struct.pack(">I", 258))
print(struct.unpack("<HH", b"\\x01\\x00\\x02\\x00"))
print(struct.calcsize("<IH"))

record = struct.pack("<H4sf", 7, b"abcd", 1.5)
print(len(record), struct.unpack("<H4sf", record))`, `b'\\x02\\x01\\x00\\x00'
b'\\x00\\x00\\x01\\x02'
(1, 2)
6
10 (7, b'abcd', 1.5)`, { filename: "struct_demo.py", note: "calcsize gives the length of a record, here 4 and 2 bytes with no padding. Always give an explicit prefix, since without one the sizes and the byte order depend on the machine." }),
    ),
    part("compress", "gzip and zip", 4,
      p("gzip compresses one stream, and gzip.open works like open, in text or binary mode. A zip file holds many files, and zipfile.ZipFile reads and writes them with names. Both compress repeated data well. When you extract a zip from an unknown source, check the names, because a name can try to escape the target folder."),
      code(`import gzip
import os
import tempfile
import zipfile

folder = tempfile.mkdtemp()
with gzip.open(os.path.join(folder, "z.gz"), "wt") as f:
    f.write("hello" * 100)
print(os.path.getsize(os.path.join(folder, "z.gz")) < 500)
with gzip.open(os.path.join(folder, "z.gz"), "rt") as f:
    print(f.read()[:5])

archive = os.path.join(folder, "bundle.zip")
with zipfile.ZipFile(archive, "w", zipfile.ZIP_DEFLATED) as z:
    z.writestr("notes/a.txt", "first")
    z.writestr("b.txt", "second")
with zipfile.ZipFile(archive) as z:
    print(z.namelist())
    print(z.read("b.txt"))`, `True
hello
['notes/a.txt', 'b.txt']
b'second'`, { filename: "compress_demo.py", note: "Five hundred repeated characters compressed to far less than five hundred bytes. The archive keeps names and contents together." }),
    ),
    part("csv", "csv: do not split on commas", 4,
      p("A CSV field can contain commas, quotes and newlines, protected by quoting, so line.split(\",\") breaks on real data. The csv module handles the rules. csv.writer quotes where needed, DictReader gives each row as a dictionary keyed by the header, and DictWriter does the reverse. Open CSV files with newline=\"\" so that the module controls line endings."),
      code(`import csv
import io

buffer = io.StringIO()
writer = csv.writer(buffer)
writer.writerow(["a,b", 'say "hi"', 3])
print(repr(buffer.getvalue()))

rows = list(csv.DictReader(io.StringIO("name,score\\nAda,10\\nBo,7\\n")))
print(rows)
print(sum(int(r["score"]) for r in rows))

out = io.StringIO()
w = csv.DictWriter(out, fieldnames=["name", "score"], lineterminator="\\n")
w.writeheader()
w.writerow({"name": "Cy", "score": 5})
print(out.getvalue(), end="")`, `'"a,b","say ""hi""",3\\r\\n'
[{'name': 'Ada', 'score': '10'}, {'name': 'Bo', 'score': '7'}]
17
name,score
Cy,5`, { filename: "csv_demo.py", note: "The writer quoted the comma and doubled the quotes. Every value read from a CSV is a string, so convert numbers yourself." }),
    ),
  ],
  mistakes: [
    t("No byte-order prefix in a struct format", "Native sizes and padding vary. Use < or >."),
    t("Wrong byte order", "A number read the wrong way round is nonsense. Check the specification of the format."),
    t("Splitting CSV lines by hand", "Quoted commas and newlines break it. Use csv."),
    t("Forgetting that CSV values are strings", "Convert them, and handle bad values."),
    t("Extracting an unknown zip into a folder blindly", "Names with .. can escape the folder. Check them, or use extractall only on trusted files."),
  ],
  exercises: [
    ex("predict-pack", "predict", "Bytes of a number", "What does this print?",
      `import struct

print(struct.pack("<H", 513), struct.pack(">H", 513))`, "b'\\x01\\x02' b'\\x02\\x01'", ["513 is 2 * 256 + 1."],
      `import struct

print(struct.pack("<H", 513), struct.pack(">H", 513))`, "Little-endian puts the low byte first, and big-endian puts the high byte first.", { filename: "e1.py" }),
    ex("predict-size", "predict", "Record size", "What does this print?",
      `import struct

print(struct.calcsize("<BHI"), struct.calcsize("<2I"))`, "7 8", ["1 + 2 + 4, and 2 * 4."],
      `import struct

print(struct.calcsize("<BHI"), struct.calcsize("<2I"))`, "With the < prefix there is no padding, so the sizes are the sums of the fields.", { filename: "e2.py" }),
    ex("fix-csv", "fix", "A naive split", "This breaks on the quoted comma. Use the csv module so that it prints ['Smith, John', '42'].",
      `line = '"Smith, John",42'
print(line.split(","))`, "['Smith, John', '42']", ["csv.reader takes an iterable of lines."],
      `import csv

line = '"Smith, John",42'
print(next(csv.reader([line])))`, "csv.reader understands the quotes, so the comma inside the field stays in the field.", { filename: "e3.py", verify: false, reason: "The starting code prints a different list." }),
    ex("complete-unpack", "complete", "Read the bytes back", "Replace the underscores with the struct function that turns bytes into a tuple. It should print (7, 9).",
      `import struct

data = struct.pack("<HH", 7, 9)
print(struct.___("<HH", data))`, "(7, 9)", ["The opposite of pack."],
      `import struct

data = struct.pack("<HH", 7, 9)
print(struct.unpack("<HH", data))`, "unpack always returns a tuple, even for one value.", { filename: "e4.py" }),
    ex("build-records", "build", "Write and read records", "Write pack_points(points) that packs a list of (x, y) integer pairs into bytes, with each pair as two little-endian signed 16-bit numbers, and unpack_points(data) that reads them back as a list of tuples. unpack_points(pack_points([(1, -2), (3, 4)])) is [(1, -2), (3, 4)].",
      `import struct

def pack_points(points):
    ...

def unpack_points(data):
    ...

print(unpack_points(pack_points([(1, -2), (3, 4)])))`, "[(1, -2), (3, 4)]", ["The format letter for signed 16-bit is h.", "struct.iter_unpack reads repeated records."],
      `import struct

RECORD = struct.Struct("<hh")

def pack_points(points):
    """Pack (x, y) pairs as little-endian signed 16-bit integers."""
    return b"".join(RECORD.pack(x, y) for x, y in points)

def unpack_points(data):
    """Read the pairs back."""
    return list(RECORD.iter_unpack(data))

print(unpack_points(pack_points([(1, -2), (3, 4)])))`, "A Struct object holds a compiled format, which is faster and neater when it is used many times. iter_unpack reads every record in the buffer.", { filename: "e5.py", starter: `import struct\n\n\ndef pack_points(points):\n    """Pack (x, y) pairs as little-endian signed 16-bit integers."""\n    ...\n\n\ndef unpack_points(data):\n    """Read the pairs back."""\n    ...`, tests: `def test_roundtrip(self):\n    pts = [(1, -2), (3, 4), (0, 0)]\n    self.assertEqual(ex.unpack_points(ex.pack_points(pts)), pts)\n\ndef test_size(self):\n    self.assertEqual(len(ex.pack_points([(1, 2), (3, 4)])), 8)\n\ndef test_empty(self):\n    self.assertEqual(ex.unpack_points(b""), [])` }),
    ex("challenge-csv-summary", "challenge", "Summarise a CSV", "Write total_by_name(text) that reads CSV text with the columns name and score, with a header, and returns a dictionary of the total score for each name, with scores as integers. Quoted names must work. total_by_name(...) for the sample prints {'Ada': 15, 'Bo, Jr.': 7}.",
      `import csv
import io

def total_by_name(text):
    ...

sample = 'name,score\\nAda,10\\n"Bo, Jr.",7\\nAda,5\\n'
print(total_by_name(sample))`, "{'Ada': 15, 'Bo, Jr.': 7}", ["DictReader on a StringIO.", "Add to a dictionary with get."],
      `import csv
import io

def total_by_name(text):
    """Total the scores for each name in CSV text."""
    totals = {}
    for row in csv.DictReader(io.StringIO(text)):
        totals[row["name"]] = totals.get(row["name"], 0) + int(row["score"])
    return totals

sample = 'name,score\\nAda,10\\n"Bo, Jr.",7\\nAda,5\\n'
print(total_by_name(sample))`, "DictReader handled the quoted comma, and the scores, which are strings, were converted.", { filename: "e6.py", starter: `import csv\nimport io\n\n\ndef total_by_name(text):\n    """Total the scores for each name in CSV text."""\n    ...`, tests: `def test_totals(self):\n    sample = 'name,score\\nAda,10\\n"Bo, Jr.",7\\nAda,5\\n'\n    self.assertEqual(ex.total_by_name(sample), {"Ada": 15, "Bo, Jr.": 7})\n\ndef test_header_only(self):\n    self.assertEqual(ex.total_by_name("name,score\\n"), {})\n\ndef test_single(self):\n    self.assertEqual(ex.total_by_name("name,score\\nX,3\\n"), {"X": 3})` }),
  ],
  takeaways: ["struct packs and unpacks fixed binary layouts, and the prefix chooses byte order and size.", "Struct objects are neater for repeated use, and iter_unpack reads many records.", "gzip compresses a stream, zipfile bundles named files, and untrusted names must be checked.", "Use csv for quoting, DictReader and DictWriter for headers, and convert strings yourself.", "Open binary files with rb and wb, and CSV files with newline=\"\"."],
  next: { id: "m28-serialization", connection: "Next you look at turning whole Python objects into bytes and text: JSON, pickle and the formats between." },
  references: [{ title: "struct: interpret bytes as packed binary data", author: "Python Software Foundation", url: "https://docs.python.org/3/library/struct.html", note: "Format characters and byte order." }, { title: "csv: CSV file reading and writing", author: "Python Software Foundation", url: "https://docs.python.org/3/library/csv.html", note: "reader, writer, DictReader and DictWriter." }],
});
