// Module 9, Lesson 48: Binary files, and moving around in a file.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m09-binary-position", n: 48, module: 9,
  title: "Binary files, and moving around in a file",
  subtitle: "Binary files, bytes, file position and pointers",
  intro: "Not every file is text. Pictures, audio, archives and programs are bytes that mean nothing as letters. Python reads and writes them in binary mode, as bytes objects. You also learn how a file remembers where you are, and how to move that place.",
  objectives: ["Open a file in binary mode and read bytes", "Explain what a bytes object is, and how it differs from text", "Convert between text and bytes with encode and decode", "Use tell and seek to move around a file", "Copy a file in chunks"],
  parts: [
    part("bytes", "Text and bytes", 3,
      p("A byte is a number from 0 to 255, and a bytes object is a sequence of them, written like text with a b in front. Indexing a bytes object gives a number, not a character. Text becomes bytes by encoding it, and bytes become text by decoding them, and both need an encoding, which is UTF-8 in almost every case."),
      code(`data = b"Hi!"
print(data[0], list(data))
print(len(data), type(data).__name__)

text = "café"
raw = text.encode("utf-8")
print(len(text), len(raw), raw)
print(raw.decode("utf-8"))`, `72 [72, 105, 33]
3 bytes
4 5 b'caf\\xc3\\xa9'
café`, { filename: "bytes.py", note: "The letter é takes two bytes in UTF-8, so the text has four characters and five bytes. That difference is why file sizes are counted in bytes, not characters." }),
    ),
    part("binary", "Reading and writing binary files", 3,
      p("Add b to the mode: rb to read, wb to write, ab to append. There is no encoding, and no translation of line endings, so what you write is exactly what you read back."),
      code(`payload = bytes([0, 1, 2, 255, 10, 13])

with open("data.bin", "wb") as f:
    written = f.write(payload)
print(written)

with open("data.bin", "rb") as f:
    back = f.read()
print(back == payload, list(back))`, `6
True [0, 1, 2, 255, 10, 13]`, { filename: "binary.py" }),
      p("Many file types announce themselves in their first few bytes, called a signature or magic number. A PNG image always starts with the same eight bytes."),
      code(`PNG_SIGNATURE = b"\\x89PNG\\r\\n\\x1a\\n"

def looks_like_png(first_bytes):
    return first_bytes[:8] == PNG_SIGNATURE

print(looks_like_png(PNG_SIGNATURE + b"more"))
print(looks_like_png(b"GIF89a"))`, `True
False`, { filename: "signature.py", note: "The same idea lets a program tell file types apart without trusting their names." }),
      under("Why text mode and binary mode differ", p("In text mode Python decodes the bytes into characters, and translates line endings: a file that has \\r\\n at the end of each line, as Windows files often do, is read with a plain \\n. When you write, the reverse happens on Windows. Binary mode does none of that, so use it for anything that is not text, and also whenever the exact bytes matter.")),
    ),
    part("position", "Where you are in a file", 3,
      p("An open file has a current position, a number of bytes from the start. Reading and writing move it forward. tell() reports it, and seek(offset) moves it. seek(0) goes back to the start, which lets you read a file twice without reopening it."),
      code(`with open("alphabet.bin", "rb") as f:
    print(f.read(3))
    print(f.tell())
    f.seek(10)
    print(f.read(2))
    f.seek(0)
    print(f.read(1))`, `b'abc'
3
b'kl'
b'a'`, { filename: "seek.py", files: { "alphabet.bin": "abcdefghijklmnopqrstuvwxyz" }, note: "read(3) reads three bytes, and the position moves on to 3. seek(10) jumps to the eleventh byte." }),
      p("In text mode, tell and seek are more limited, because a character can be several bytes: only seek to 0, or to a number that tell gave you earlier. For jumping around a file, binary mode is the straightforward choice."),
    ),
    part("copy", "Copying in chunks", 2,
      p("A large file should not be read into memory in one go. Read it a piece at a time, and write each piece out. An empty result means that the end of the file has been reached."),
      code(`def copy_file(source, target, chunk_size=4):
    with open(source, "rb") as src, open(target, "wb") as dst:
        while True:
            chunk = src.read(chunk_size)
            if not chunk:
                break
            dst.write(chunk)

copy_file("in.bin", "out.bin")
with open("out.bin", "rb") as f:
    print(f.read())`, "b'0123456789'", { filename: "copy.py", files: { "in.bin": "0123456789" }, note: "A real copy would use a bigger chunk, such as 64 kilobytes. The tiny size here only shows the loop. The standard library also has shutil.copyfile." }),
    ),
  ],
  mistakes: [
    t("Opening a picture in text mode", "It may raise a UnicodeDecodeError, or silently damage the data. Use \"rb\"."),
    t("Adding an encoding to a binary open", "A binary file has no encoding, and Python raises a ValueError."),
    t("Mixing bytes and text", "b\"a\" + \"b\" is a TypeError. Decode or encode first."),
    t("Counting characters when you mean bytes", "len of text and len of its bytes can differ."),
    t("Forgetting to seek back", "After reading a file to the end, a second read returns nothing."),
  ],
  exercises: [
    ex("predict-bytes", "predict", "Text and its bytes", "What does this print?",
      `s = "naïve"
print(len(s), len(s.encode("utf-8")))`, "5 6", ["Which letter needs more than one byte?"],
      `s = "naïve"
print(len(s), len(s.encode("utf-8")))`, "ï is one character but two bytes in UTF-8, so the text has five characters and six bytes.", { filename: "e1.py" }),
    ex("predict-seek", "predict", "Where is the position?", "The file nums.bin holds the digits 0123456789. What does this print?",
      `with open("nums.bin", "rb") as f:
    f.read(4)
    print(f.tell())
    f.seek(7)
    print(f.read())`, `4
b'789'`, ["read() with no number reads to the end."],
      `with open("nums.bin", "rb") as f:
    f.read(4)
    print(f.tell())
    f.seek(7)
    print(f.read())`, "After reading four bytes the position is 4. seek(7) moves to the digit 7, and read() takes the rest.", { filename: "e2.py", files: { "nums.bin": "0123456789" } }),
    ex("fix-mode", "fix", "Count bytes, not characters", "The file blob.bin holds the text café. This should print its size in bytes, which is 5, but it prints 4, the number of characters. Fix it by opening the file in binary mode.",
      `with open("blob.bin", encoding="utf-8") as f:
    data = f.read()
print(len(data))`, "5", ["Binary read mode is \"rb\", and it takes no encoding.", "In binary mode, read() gives bytes, and len counts them."],
      `with open("blob.bin", "rb") as f:
    data = f.read()
print(len(data))`, "In binary mode there is no decoding, so len counts the bytes. The letter é takes two of them.", { filename: "e3.py", files: { "blob.bin": "café" }, verify: false, reason: "Starting code prints the wrong thing on purpose." }),
    ex("complete-decode", "complete", "Back to text", "Replace the underscore with the method that turns bytes back into text, so that the program prints hello.",
      `raw = b"hello"
print(raw.___("utf-8"))`, "hello", ["Bytes are decoded, and text is encoded."],
      `raw = b"hello"
print(raw.decode("utf-8"))`, "decode turns bytes into text using the encoding you name.", { filename: "e4.py" }),
    ex("build-header", "build", "Check a signature", "Write is_zip(first_bytes) that returns True if the bytes start with PK followed by the bytes 3 and 4, the signature of a ZIP file (b\"PK\\x03\\x04\"). Check it with the pack’s tests.",
      `def is_zip(first_bytes):
    ...

print(is_zip(b"PK\\x03\\x04rest"), is_zip(b"%PDF"))`, "True False", ["bytes have startswith, just like text."],
      `def is_zip(first_bytes):
    """Return True if the bytes start with the ZIP signature."""
    return first_bytes.startswith(b"PK\\x03\\x04")

print(is_zip(b"PK\\x03\\x04rest"), is_zip(b"%PDF"))`, "startswith works on bytes as on text, as long as the argument is bytes too.", { filename: "e5.py", starter: `def is_zip(first_bytes):\n    """Return True if the bytes start with the ZIP signature."""\n    ...`, tests: `def test_zip(self):\n    self.assertTrue(ex.is_zip(b"PK\\x03\\x04and more"))\n\ndef test_not_zip(self):\n    self.assertFalse(ex.is_zip(b"%PDF-1.7"))\n\ndef test_too_short(self):\n    self.assertFalse(ex.is_zip(b"PK"))\n\ndef test_empty(self):\n    self.assertFalse(ex.is_zip(b""))` }),
    ex("challenge-tail", "challenge", "Read the last bytes", "Write last_bytes(path, n) that returns the last n bytes of a file, without reading the whole file. Use seek with a position of the file size minus n. Check it with the pack’s tests.",
      `def last_bytes(path, n):
    ...`, undefined, ["Find the size with f.seek(0, 2) followed by f.tell(), or with os.path.getsize.", "Then seek to size - n, with a minimum of 0."],
      `import os

def last_bytes(path, n):
    """Return the last n bytes of a file."""
    size = os.path.getsize(path)
    with open(path, "rb") as f:
        f.seek(max(size - n, 0))
        return f.read()`, "seek moves straight to the position, so a huge file is no slower than a small one. max keeps the position from going below zero.", { filename: "e6.py", starter: `import os\n\n\ndef last_bytes(path, n):\n    """Return the last n bytes of a file."""\n    ...`, tests: `import os\nimport tempfile\n\ndef setUp(self):\n    handle, self.path = tempfile.mkstemp()\n    os.close(handle)\n    with open(self.path, "wb") as f:\n        f.write(b"0123456789")\n\ndef tearDown(self):\n    os.remove(self.path)\n\ndef test_last_three(self):\n    self.assertEqual(ex.last_bytes(self.path, 3), b"789")\n\ndef test_more_than_the_file(self):\n    self.assertEqual(ex.last_bytes(self.path, 50), b"0123456789")\n\ndef test_zero(self):\n    self.assertEqual(ex.last_bytes(self.path, 0), b"")` }),
  ],
  takeaways: ["bytes are numbers from 0 to 255. Text.encode makes bytes, and bytes.decode makes text.", "Open non-text files in binary mode (rb, wb, ab). Binary mode does no decoding or line-ending changes.", "A file has a position. tell reports it and seek moves it.", "Copy large files in chunks, until read returns empty.", "File sizes are counted in bytes, not characters."],
  next: { id: "m09-csv-json", connection: "You can read bytes and text. Next you work with two formats that programs share data in every day: CSV and JSON, and you see how file operations fail." },
  references: [{ title: "Built-in types: bytes objects", author: "Python Software Foundation", url: "https://docs.python.org/3/library/stdtypes.html#bytes-objects", note: "What bytes can do." }, { title: "io: core tools for working with streams", author: "Python Software Foundation", url: "https://docs.python.org/3/library/io.html", note: "Text and binary files, seek and tell." }],
});
