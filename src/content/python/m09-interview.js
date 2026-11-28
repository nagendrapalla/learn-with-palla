import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m09-interview", module: 9,
  title: "Module 9 interview questions: File Handling",
  about: "files",
  basic: [
    a("How do you read a text file in Python?", "basic", ["Open it with with open(path, encoding=\"utf-8\") as f: and then call f.read() for everything, f.readline() for one line, or loop over f for one line at a time."], code("with open(\"poem.txt\", encoding=\"utf-8\") as f:\n    first = f.readline().strip()\nprint(first)", "one", { files: { "poem.txt": "one\ntwo\n" } })),
    a("What are the common file modes?", "basic", ["r reads, w writes and empties, a appends, x creates and fails if the file exists, and b added to any of them means binary. r+ reads and writes."]),
    a("Why use the with statement for files?", "basic", ["It closes the file automatically when the block ends, even if an exception occurs, so data is saved and resources are released."]),
    a("What is the difference between read(), readline() and readlines()?", "basic", ["read() returns the whole content as one string, readline() returns the next line, and readlines() returns a list of all the lines. Each line keeps its newline."]),
    a("How do you append to a file?", "basic", ["Open it with mode \"a\" and write. Write mode (\"w\") would erase it first."]),
  ],
  intermediate: [
    a("What is the difference between text mode and binary mode?", "intermediate", ["Text mode decodes the bytes into str, using an encoding, and translates line endings. Binary mode gives raw bytes with no decoding or translation, and is for anything that is not text."]),
    a("Why specify the encoding when opening a text file?", "intermediate", ["Before Python 3.15 the default was platform dependent, so the same code could read or write differently on another computer. encoding=\"utf-8\" removes the surprise."]),
    a("What does pathlib offer over os.path?", "intermediate", ["Path objects that join with /, and carry methods such as exists, is_file, mkdir, iterdir, glob, read_text and write_text, working the same on every operating system."], code("from pathlib import Path\n\nprint(Path(\"a\") / \"b.txt\")", "a/b.txt")),
    a("How do you read and write CSV and JSON?", "intermediate", ["Use the csv module (reader, writer, DictReader, DictWriter), opened with newline=\"\", and the json module (dump and load for files, dumps and loads for strings)."]),
    a("What types can JSON represent, and what happens to a tuple?", "intermediate", ["Objects, arrays, strings, numbers, booleans and null, which map to dict, list, str, int or float, bool and None. A tuple is written as an array and read back as a list, and object keys become strings."]),
    a("What exceptions can file operations raise?", "intermediate", ["FileNotFoundError, PermissionError, IsADirectoryError and FileExistsError are kinds of OSError. A text file with the wrong encoding raises UnicodeDecodeError, and a damaged JSON file raises json.JSONDecodeError."]),
  ],
  advanced: [
    a("How do tell() and seek() work?", "advanced", ["Every open file has a position in bytes from the start. tell() reports it and seek(n) moves it. In text mode only positions from tell, and 0, are safe. seek is how you reread a file or jump to the end."]),
    a("How would you process a file too large for memory?", "advanced", ["Loop over it line by line, or read it in fixed-size chunks, handling each piece and discarding it, so that memory use does not depend on the size of the file."]),
    a("How do you avoid corrupting a file if the program crashes while writing?", "advanced", ["Write the new content to a temporary file in the same folder, and then replace the original with it in one step, for example with Path.replace. The old file stays complete until the new one is ready."]),
    a("Why can text and bytes of the same content have different lengths?", "advanced", ["Because some characters take more than one byte in UTF-8. The text café has four characters and five bytes, since é takes two."], code("s = \"café\"\nprint(len(s), len(s.encode(\"utf-8\")))", "4 5")),
    a("What is PEP 686?", "advanced", ["A proposal, final, to make UTF-8 mode the default from Python 3.15, so that open() uses UTF-8 unless told otherwise. Code that must also run on older versions should still pass the encoding explicitly."]),
  ],
  takeaways: ["with open(path, mode, encoding=\"utf-8\") is the standard way to open a file.", "read, readline and iteration read text. write and print(file=f) write it.", "pathlib for paths, csv and json for formats.", "Binary mode for bytes, with seek and tell to move around.", "Handle FileNotFoundError and damaged data, and write safely."],
  references: [{ title: "Python tutorial: input and output", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/inputoutput.html", note: "Reading and writing files, and JSON." }],
});
