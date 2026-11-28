// Module 33, Lesson 167: From Python 2 to Python 3.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m33-python2-to-3", n: 167, module: 33,
  title: "From Python 2 to Python 3: the break that shaped the language",
  subtitle: "Why Python 3 broke compatibility, what changed in print, text, division and iteration, the long migration and the end of Python 2",
  intro: "Python has changed a great deal since the first release, but one change stands apart: Python 3. It was the one time the language broke compatibility on purpose, to fix design mistakes that could not be fixed gently. The move took more than a decade, and shaped how the language is run today. Understanding it explains why old code looks strange, why modern Python is careful about breaking changes, and what the differences were.",
  objectives: ["Explain why Python 3 broke compatibility with Python 2", "Describe the main differences: print, text and bytes, division, and lazy iteration", "Recognise Python 2 code, and say what it becomes", "State when Python 2 reached its end of life", "Explain why later versions avoid breaking changes"],
  parts: [
    part("why", "Why break anything?", 3,
      p("Python 3.0 was released in December 2008. Its goal was to remove accumulated warts that could not be removed without breaking programs. The most important was text: in Python 2, a str was a sequence of bytes, with a separate unicode type for text, and mixing them led to errors that appeared only with non-English data. Python 3 made str hold Unicode text, and made bytes a separate type, so that the difference is always explicit. Other changes were smaller, but together they meant that Python 2 programs did not run unchanged."),
      table(["Python 2", "Python 3"], ["Text", "str is bytes; unicode is text", "str is text; bytes is bytes"], ["print", "A statement: print \"hi\"", "A function: print(\"hi\")"], ["Division", "7 / 2 is 3, an integer", "7 / 2 is 3.5; 7 // 2 is 3"], ["range, zip, map, dict.keys", "Built lists", "Lazy iterators and views"], ["Comparing different types", "Allowed, with odd results", "TypeError"]),
    ),
    part("differences", "The differences, in code", 4,
      p("Each of these is a one-line change in Python 3 that was a long migration for real programs. Division now gives a float with /, and an integer with //. print takes keyword arguments, so that its separator, ending and destination can be chosen. Strings are text, and the bytes type is separate, with an explicit encoding step between them. Functions such as range, zip and map return lazy objects, and a list is built only when you ask."),
      code(`print(7 / 2, 7 // 2)
print("a", "b", sep="-", end="!\\n")

text = "naïve café"
data = text.encode("utf-8")
print(type(text).__name__, type(data).__name__, len(text), len(data))
print(data.decode("utf-8") == text)

try:
    "text" + b"bytes"
except TypeError:
    print("text and bytes do not mix")

print(type(range(3)).__name__, type(zip([1], [2])).__name__)
print(list(range(3)))

try:
    1 < "a"
except TypeError:
    print("no ordering across types")`, `3.5 3
a-b!
str bytes 10 12
True
text and bytes do not mix
range zip
[0, 1, 2]
no ordering across types`, { filename: "python3_differences.py", note: "The encoded form is longer than the text, because the accented letters take two bytes each in UTF-8. The error when mixing text and bytes is the point of the change: the mistake shows at once, in your tests, and not in production with a customer’s name." }),
    ),
    part("migration", "The long migration, and the end of Python 2", 4,
      p("Migration was slow, because large programs and libraries had to change together. Tools helped: the 2to3 program rewrote code, and the six library let one code base run on both versions. Python 2.7, released in 2010, was the last of the 2.x line. Python 2 reached its end of life on 1 January 2020, when the core team stopped maintaining it, and it no longer receives fixes, including security fixes."),
      ul(
        t("Compatibility is a cost for users", "Python 3 showed how much work a break costs the whole community."),
        t("So later versions change gently", "New features arrive in each release, old ones are deprecated first, with warnings, and removed after a period that is stated in advance."),
        t("Old code still teaches", "You will meet Python 2 idioms in old tutorials and code: print statements, xrange, unicode, iteritems. They are not valid Python 3."),
      ),
      code(`import sys

print(sys.version_info.major)

old_to_new = {
    "print \\"hi\\"": "print(\\"hi\\")",
    "xrange(10)": "range(10)",
    "d.iteritems()": "d.items()",
    "unicode(x)": "str(x)",
    "raw_input()": "input()",
    "except E, e:": "except E as e:",
}
for old, new in old_to_new.items():
    print(f"{old:15} -> {new}")`, `3
print "hi"      -> print("hi")
xrange(10)      -> range(10)
d.iteritems()   -> d.items()
unicode(x)      -> str(x)
raw_input()     -> input()
except E, e:    -> except E as e:`, { filename: "py2_idioms.py", note: "A translation table for the old forms you are likely to see. The last one is worth noticing: Python 3.14 later allowed except with a comma for several exception types, with a new meaning, so the old and the new look the same and are not." }),
    ),
  ],
  mistakes: [
    t("Copying Python 2 code from old pages", "print statements, xrange and iteritems are errors in Python 3."),
    t("Treating bytes as text, or text as bytes", "Encode and decode explicitly, and name the encoding."),
    t("Using / when integer division was intended", "Use // for floor division."),
    t("Supporting Python 2 in new code", "It has been unmaintained since 2020. Target a supported Python 3."),
    t("Assuming that old advice about speed or style still holds", "Check the date of the source and the version it was written for."),
  ],
  exercises: [
    ex("predict-division", "predict", "Two divisions", "What does this print?",
      `print(9 / 2, 9 // 2, -9 // 2)`, "4.5 4 -5", ["Floor division rounds down."],
      `print(9 / 2, 9 // 2, -9 // 2)`, "/ always gives a float, and // rounds down, so minus nine floor-divided by two is minus five.", { filename: "e1.py" }),
    ex("predict-bytes", "predict", "Characters and bytes", "What does this print?",
      `s = "é"
print(len(s), len(s.encode("utf-8")), s.encode("utf-8"))`, "1 2 b'\\xc3\\xa9'", ["One character, two bytes in UTF-8."],
      `s = "é"
print(len(s), len(s.encode("utf-8")), s.encode("utf-8"))`, "In Python 3 a string counts characters, and the encoded bytes show the encoding.", { filename: "e2.py" }),
    ex("fix-py2", "fix", "Modernise a Python 2 fragment", "This is written the Python 2 way, as far as Python 3 allows. Fix the division so that it gives the exact average, 2.5, and not the floor.",
      `values = [1, 2, 3, 4]
print(sum(values) // len(values))`, "2.5", ["Use the true division operator."],
      `values = [1, 2, 3, 4]
print(sum(values) / len(values))`, "In Python 3 / is true division. // is for the floor, which loses the fraction.", { filename: "e3.py", verify: false, reason: "The starting code prints 2." }),
    ex("complete-decode", "complete", "From bytes to text", "Replace the underscores with the bytes method that turns bytes into a string. It should print café.",
      `data = "café".encode("utf-8")
print(data.___("utf-8"))`, "café", ["The opposite of encode."],
      `data = "café".encode("utf-8")
print(data.decode("utf-8"))`, "decode turns bytes into text, using the encoding that you name.", { filename: "e4.py" }),
    ex("build-modernise", "build", "A tiny translator", "Write modernise(line) that rewrites a Python 2 line into its Python 3 form, for three cases only: a line that starts with print followed by a space and some text becomes print(text), xrange( becomes range(, and raw_input( becomes input(. Other lines are returned unchanged. modernise('print \"hi\"') is 'print(\"hi\")'.",
      `def modernise(line):
    ...

print(modernise('print "hi"'), modernise("for i in xrange(3):"), modernise("x = raw_input('?')"), modernise("pass"))`, "print(\"hi\") for i in range(3): x = input('?') pass", ["str.replace for the last two.", "startswith(\"print \") for the first."],
      `def modernise(line):
    """Rewrite a few Python 2 forms into Python 3."""
    line = line.replace("xrange(", "range(").replace("raw_input(", "input(")
    if line.startswith("print "):
        line = "print(" + line[len("print "):] + ")"
    return line

print(modernise('print "hi"'), modernise("for i in xrange(3):"), modernise("x = raw_input('?')"), modernise("pass"))`, "A real tool such as 2to3 parses the code, and does not use text replacement. This sketch shows the idea, and its limits: it would also change those names inside strings.", { filename: "e5.py", starter: `def modernise(line):\n    """Rewrite a few Python 2 forms into Python 3."""\n    ...`, tests: `def test_print(self):\n    self.assertEqual(ex.modernise('print "hi"'), 'print("hi")')\n\ndef test_xrange(self):\n    self.assertEqual(ex.modernise("for i in xrange(3):"), "for i in range(3):")\n\ndef test_raw_input(self):\n    self.assertEqual(ex.modernise("x = raw_input('?')"), "x = input('?')")\n\ndef test_unchanged(self):\n    self.assertEqual(ex.modernise("pass"), "pass")\n    self.assertEqual(ex.modernise("print(1)"), "print(1)")` }),
    ex("challenge-text-safe", "challenge", "Text and bytes at the boundary", "Write to_text(value, encoding=\"utf-8\") that returns a str for either a str or a bytes, decoding bytes with the encoding, and raising TypeError for any other type. And write to_bytes(value, encoding=\"utf-8\") the other way. This is the habit that Python 3 asks for: convert at the boundary, and work with text inside.",
      `def to_text(value, encoding="utf-8"):
    ...

def to_bytes(value, encoding="utf-8"):
    ...

print(to_text(b"caf\\xc3\\xa9"), to_text("ok"), to_bytes("é"), to_bytes(b"x"))
try:
    to_text(5)
except TypeError:
    print("TypeError")`, "café ok b'\\xc3\\xa9' b'x'\nTypeError", ["isinstance checks for str and bytes.", "Raise TypeError with a clear message otherwise."],
      `def to_text(value, encoding="utf-8"):
    """Return text for a str or bytes."""
    if isinstance(value, bytes):
        return value.decode(encoding)
    if isinstance(value, str):
        return value
    raise TypeError(f"expected str or bytes, not {type(value).__name__}")

def to_bytes(value, encoding="utf-8"):
    """Return bytes for a str or bytes."""
    if isinstance(value, str):
        return value.encode(encoding)
    if isinstance(value, bytes):
        return value
    raise TypeError(f"expected str or bytes, not {type(value).__name__}")

print(to_text(b"caf\\xc3\\xa9"), to_text("ok"), to_bytes("é"), to_bytes(b"x"))
try:
    to_text(5)
except TypeError:
    print("TypeError")`, "Decoding input as soon as it arrives, and encoding output as late as possible, keeps text handling simple everywhere in between.", { filename: "e6.py", starter: `def to_text(value, encoding="utf-8"):\n    """Return text for a str or bytes."""\n    ...\n\n\ndef to_bytes(value, encoding="utf-8"):\n    """Return bytes for a str or bytes."""\n    ...`, tests: `def test_to_text(self):\n    self.assertEqual(ex.to_text(b"caf\\xc3\\xa9"), "café")\n    self.assertEqual(ex.to_text("ok"), "ok")\n\ndef test_to_bytes(self):\n    self.assertEqual(ex.to_bytes("é"), b"\\xc3\\xa9")\n    self.assertEqual(ex.to_bytes(b"x"), b"x")\n\ndef test_other_encoding(self):\n    self.assertEqual(ex.to_bytes("é", "latin-1"), b"\\xe9")\n    self.assertEqual(ex.to_text(b"\\xe9", "latin-1"), "é")\n\ndef test_wrong_type(self):\n    with self.assertRaises(TypeError):\n        ex.to_text(5)\n    with self.assertRaises(TypeError):\n        ex.to_bytes(None)` }),
  ],
  takeaways: ["Python 3.0, in December 2008, broke compatibility on purpose, mainly to separate text from bytes.", "print became a function, / became true division, and range, zip and map became lazy.", "The migration took more than a decade, with tools such as 2to3 and six.", "Python 2 reached its end of life on 1 January 2020.", "The cost of the break is why later versions change gradually, with deprecation periods."],
  next: { id: "m33-3x-early", connection: "After the break, Python 3 kept growing. Next you follow the releases from 3.5 to 3.9, which brought async, f-strings, dataclasses and the walrus operator." },
  references: [{ title: "Sunsetting Python 2", author: "Python Software Foundation", url: "https://www.python.org/doc/sunset-python-2/", note: "The end of life of Python 2." }, { title: "What’s New In Python 3.0", author: "Python Software Foundation", url: "https://docs.python.org/3/whatsnew/3.0.html", note: "The list of changes of 3.0." }],
});
