// Module 9, Lesson 46: Opening, reading and writing text files.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m09-text-files", n: 46, module: 9,
  title: "Opening, reading and writing text files",
  subtitle: "Introduction to file handling, opening, closing, modes, reading, writing, appending and the with statement",
  intro: "A program that forgets everything when it stops is only half useful. Files are how it remembers: settings, notes, logs, results. This lesson shows the whole round trip for text files: open one, read it, write to it, add to it, and close it properly, with the with statement doing the closing for you.",
  objectives: ["Open a text file in a chosen mode", "Read all of a file, one line, or line by line", "Write and append text", "Use with so that the file is always closed", "Say why you should pass encoding=\"utf-8\""],
  parts: [
    part("open", "Opening a file", 3,
      p("open(path, mode, encoding=…) returns a file object. The mode says what you plan to do with it, and the path says where it is. A relative path is read from the folder where the program is run."),
      table(["Means", "If the file…"], ["\"r\"", "Read (the default)", "must exist, or FileNotFoundError"], ["\"w\"", "Write", "is created, or emptied if it exists"], ["\"a\"", "Append", "is created, or added to at the end"], ["\"x\"", "Create and write", "must not exist, or FileExistsError"], ["\"r+\"", "Read and write", "must exist"]),
      warn("\"w\" erases", "Opening an existing file in write mode empties it at once, before you have written anything. If you only want to add to the end, use \"a\"."),
      p("Every file you open should be closed, so that data written to it is saved and the operating system gets its resources back. The with statement does that for you, even if an error occurs inside the block."),
      code(`with open("hello.txt", "w", encoding="utf-8") as f:
    f.write("Hello, file!\\n")

with open("hello.txt", "r", encoding="utf-8") as f:
    text = f.read()
print(text, end="")
print(f.closed)`, `Hello, file!
True`, { filename: "roundtrip.py", note: "f.closed is True after the with block. The \\n in the text is a new line character, which write does not add for you." }),
    ),
    part("read", "Reading", 3,
      p("There are three common ways to read. read() gives the whole file as one string, which suits small files. readline() gives the next line. Looping over the file object gives one line at a time, which is the right way to handle large files, because only one line is in memory at once."),
      code(`with open("poem.txt", encoding="utf-8") as f:
    first = f.readline()
    rest = f.read()
print(repr(first))
print(rest.count("\\n"))`, `'one\\n'
2`, { filename: "read.py", files: { "poem.txt": "one\ntwo\nthree\n" }, note: "repr shows the new line character at the end of the first line. Each line you read keeps its newline." }),
      code(`with open("poem.txt", encoding="utf-8") as f:
    for line in f:
        print(line.strip().upper())`, `ONE
TWO
THREE`, { filename: "lines.py", files: { "poem.txt": "one\ntwo\nthree\n" }, note: "strip() removes the new line each line ends with." }),
      p("readlines() returns all the lines as a list, and read().splitlines() returns them without their endings. Prefer the loop unless you need the list."),
    ),
    part("write", "Writing and appending", 3,
      p("write(text) writes a string and returns the number of characters. It never adds a new line, so you add it yourself. print can write to a file too, with file=f, and adds the line ending for you."),
      code(`with open("log.txt", "w", encoding="utf-8") as f:
    f.write("first\\n")
    f.write("second\\n")
    print("third", file=f)

with open("log.txt", "a", encoding="utf-8") as f:
    f.write("appended\\n")

with open("log.txt", encoding="utf-8") as f:
    print(f.read(), end="")`, `first
second
third
appended`, { filename: "write.py" }),
      p("Several lines can be written at once with writelines, which does not add endings either, so give it strings that already end with a new line."),
    ),
    part("encoding", "Always say the encoding", 2,
      p("A text file is bytes, and the encoding says how bytes become characters. UTF-8 is the encoding to use. If you leave encoding out, Python uses the platform’s default, which on older versions of Python on Windows is not UTF-8, so a file with accents or other non-English letters that works on one computer can fail or be misread on another. Python 3.15 makes UTF-8 the default, and the safe habit that works on every version is to write encoding=\"utf-8\" each time."),
      under("Finding the places that forget", p("Python 3.10 added an optional warning, called EncodingWarning, for calls to open that omit the encoding. You switch it on with python -X warn_default_encoding. It was created because this very mistake was common: the PEP behind it counted 82 of the 4,000 most downloaded packages on PyPI failing to install from source on computers whose default encoding was not UTF-8.")),
    ),
  ],
  mistakes: [
    t("Using \"w\" when you meant \"a\"", "Write mode empties the file the moment it is opened."),
    t("Forgetting to close a file", "Use with."),
    t("Forgetting the new line when writing", "write does not add one. print does."),
    t("Leaving out the encoding", "Say encoding=\"utf-8\"."),
    t("Reading a huge file with read()", "Loop over the file instead."),
    t("Forgetting that each line keeps its newline", "Use strip() or rstrip(\"\\n\")."),
  ],
  exercises: [
    ex("predict-modes", "predict", "Write, then append", "What does this print?",
      `with open("a.txt", "w", encoding="utf-8") as f:
    f.write("x")
with open("a.txt", "a", encoding="utf-8") as f:
    f.write("y")
with open("a.txt", "w", encoding="utf-8") as f:
    f.write("z")
with open("a.txt", encoding="utf-8") as f:
    print(f.read())`, "z", ["Write mode empties the file."],
      `with open("a.txt", "w", encoding="utf-8") as f:
    f.write("x")
with open("a.txt", "a", encoding="utf-8") as f:
    f.write("y")
with open("a.txt", "w", encoding="utf-8") as f:
    f.write("z")
with open("a.txt", encoding="utf-8") as f:
    print(f.read())`, "The third open uses \"w\", which empties the file before writing z, so x and y are gone.", { filename: "e1.py" }),
    ex("predict-lines", "predict", "Count the lines", "The file words.txt holds three lines: red, green and blue. What does this print?",
      `with open("words.txt", encoding="utf-8") as f:
    lines = f.readlines()
print(len(lines), repr(lines[0]))`, "3 'red\\n'", ["Each line keeps its new line."],
      `with open("words.txt", encoding="utf-8") as f:
    lines = f.readlines()
print(len(lines), repr(lines[0]))`, "readlines returns a list with one item per line, and each still ends with \\n.", { filename: "e2.py", files: { "words.txt": "red\ngreen\nblue\n" } }),
    ex("fix-close", "fix", "Close it properly", "This opens a file and never closes it. Rewrite it with with, so that the file is closed automatically. It should print 5.",
      `f = open("n.txt", encoding="utf-8")
text = f.read()
print(len(text))`, "5", ["with open(...) as f: closes the file when the block ends."],
      `with open("n.txt", encoding="utf-8") as f:
    text = f.read()
print(len(text))`, "The file is closed as soon as the with block ends, even if an error happened inside it.", { filename: "e3.py", files: { "n.txt": "hello" } }),
    ex("complete-mode", "complete", "Add to the end", "Replace the underscores with the mode that adds to the end of the file, so that the program prints 2.",
      `with open("log.txt", "___", encoding="utf-8") as f:
    f.write("second\\n")

with open("log.txt", encoding="utf-8") as f:
    print(len(f.readlines()))`, "2", ["The mode that does not erase."],
      `with open("log.txt", "a", encoding="utf-8") as f:
    f.write("second\\n")

with open("log.txt", encoding="utf-8") as f:
    print(len(f.readlines()))`, "Append mode keeps the existing line and adds the new one after it.", { filename: "e4.py", files: { "log.txt": "first\n" } }),
    ex("build-count", "build", "Count the lines with a word", "Write count_lines_with(path, word) that returns how many lines of the file contain the word. Check it with the pack’s tests.",
      `def count_lines_with(path, word):
    ...

print(count_lines_with("notes.txt", "python"))`, "2", ["Loop over the file, and test each line with in."],
      `def count_lines_with(path, word):
    """Return how many lines of the file contain the word."""
    count = 0
    with open(path, encoding="utf-8") as f:
        for line in f:
            if word in line:
                count += 1
    return count

print(count_lines_with("notes.txt", "python"))`, "Looping over the file reads one line at a time, so the function works for files of any size.", { filename: "e5.py", files: { "notes.txt": "learn python\nbuy milk\npython exercises\n" }, starter: `def count_lines_with(path, word):\n    """Return how many lines of the file contain the word."""\n    ...`, tests: `import os\nimport tempfile\n\ndef setUp(self):\n    handle, self.path = tempfile.mkstemp(suffix=".txt")\n    os.close(handle)\n    with open(self.path, "w", encoding="utf-8") as f:\n        f.write("a cat\\nthe dog\\nthe cat and the dog\\n")\n\ndef tearDown(self):\n    os.remove(self.path)\n\ndef test_counts_lines(self):\n    self.assertEqual(ex.count_lines_with(self.path, "cat"), 2)\n\ndef test_no_match(self):\n    self.assertEqual(ex.count_lines_with(self.path, "bird"), 0)` }),
    ex("challenge-copy", "challenge", "Copy a file in upper case", "Write copy_upper(source, target) that reads the source file and writes its text, in capitals, to the target file. Then print the target file’s content for a source that holds hello. It should print HELLO.",
      `def copy_upper(source, target):
    ...

copy_upper("in.txt", "out.txt")
with open("out.txt", encoding="utf-8") as f:
    print(f.read())`, "HELLO", ["Open both files with with, one inside the other, or one after the other."],
      `def copy_upper(source, target):
    """Copy source to target, in capitals."""
    with open(source, encoding="utf-8") as src:
        text = src.read()
    with open(target, "w", encoding="utf-8") as dst:
        dst.write(text.upper())

copy_upper("in.txt", "out.txt")
with open("out.txt", encoding="utf-8") as f:
    print(f.read())`, "The first with ends before the second begins, so each file is closed as soon as it is no longer needed.", { filename: "e6.py", files: { "in.txt": "hello" } }),
  ],
  takeaways: ["open(path, mode, encoding=\"utf-8\") returns a file object. r reads, w writes (and erases), a appends and x creates.", "with closes the file for you, even after an error.", "read() gives all, readline() one line, and a for loop goes through lines one at a time.", "write does not add a new line, print(file=f) does.", "Always pass encoding=\"utf-8\"."],
  next: { id: "m09-paths-folders", connection: "You can read and write a file that you can name. Next you learn to build file paths properly, and to find and manage files and folders." },
  packTitle: "Module 9: File Handling",
  references: [{ title: "Python tutorial: reading and writing files", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/inputoutput.html#reading-and-writing-files", note: "open, read, write and with." }, { title: "PEP 597: Add optional EncodingWarning", author: "Inada Naoki", url: "https://peps.python.org/pep-0597/", note: "Why to pass an encoding." }],
});
