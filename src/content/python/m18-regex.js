// Module 18, Lesson 100: Regular expressions with the re module.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m18-regex", n: 100, module: 18,
  title: "Searching text with patterns: the re module",
  subtitle: "Regular expressions: search, match, findall, groups, substitution and flags",
  intro: "Plain string methods such as find and split cover simple cases. When the text you want follows a pattern, such as a date, a phone number or a line of a log, a regular expression describes the pattern in one short string, and the re module finds it. Regular expressions have a reputation for being cryptic, and they can be, but a small set of building blocks covers most real uses, and this lesson teaches that set.",
  objectives: ["Write patterns from the basic building blocks and use raw strings", "Choose between search, match, fullmatch, findall and finditer", "Capture parts of a match with groups and named groups", "Replace text with sub, including with a function", "Use flags, and compile a pattern that you reuse"],
  parts: [
    part("blocks", "The building blocks", 3,
      p("A pattern is made of ordinary characters, which match themselves, and special ones. Write patterns as raw strings, with an r in front, so that backslashes reach the re module untouched."),
      table(["Matches"], [".", "Any character except a new line"], ["\\d, \\w, \\s", "A digit, a word character (letter, digit or underscore), a whitespace character"], ["\\D, \\W, \\S", "The opposite of each"], ["[abc], [a-z], [^abc]", "One character from a set, a range, or not in the set"], ["*, +, ?", "Zero or more, one or more, zero or one of what comes before"], ["{3}, {2,4}", "Exactly three, or two to four"], ["^, $", "The start and the end of the text"], ["\\b", "A boundary between a word and a non-word character"], ["a|b, (...)", "Either one, and a group"]),
    ),
    part("find", "Finding matches", 4,
      p("re.search finds the first match anywhere. re.match only matches at the start, and re.fullmatch has to match the whole text. re.findall returns every match as a list, and re.finditer gives match objects one at a time. A failed search returns None, so check before you use the result."),
      code(`import re

text = "Order 123 shipped on 2025-03-09, order 456 on 2025-03-12."

print(re.findall(r"\\b\\d{3}\\b", text))
print(re.findall(r"(\\d{4})-(\\d{2})-(\\d{2})", text))

print(re.match("a", "ba"), re.search("a", "ba").group())
print(bool(re.fullmatch(r"\\d+", "2025")), bool(re.fullmatch(r"\\d+", "2025a")))`, `['123', '456']
[('2025', '03', '09'), ('2025', '03', '12')]
None a
True False`, { filename: "find_demo.py", note: "With groups in the pattern, findall returns tuples of what the groups matched. match found nothing, because the text does not start with a." }),
      code(`import re

line = "2025-03-09 ERROR disk full"
match = re.search(r"(?P<date>\\d{4}-\\d{2}-\\d{2}) (?P<level>[A-Z]+) (?P<message>.*)", line)

if match:
    print(match.group("level"))
    print(match.groupdict())
    print(match.start("message"), match.end())`, `ERROR
{'date': '2025-03-09', 'level': 'ERROR', 'message': 'disk full'}
17 26`, { filename: "named_groups.py", note: "(?P<name>...) names a group, so that you read it by name and not by number. groupdict gives them all as a dictionary. start and end give the positions in the text." }),
    ),
    part("sub", "Replacing and splitting", 3,
      p("re.sub replaces every match. In the replacement, \\1 and \\g<name> refer to groups. If you give a function instead of text, it is called with each match, and what it returns is used. re.split splits on a pattern."),
      code(`import re

print(re.sub(r"(\\w+)@(\\w+)\\.com", r"\\1 at \\2", "mail asha@example.com now"))
print(re.sub(r"\\d+", lambda m: str(int(m.group()) * 2), "a1 b22 c333"))
print(re.split(r"[,;]\\s*", "a, b;c,   d"))
print(re.sub(r"\\s+", " ", "too    many   spaces"))`, `mail asha at example now
a2 b44 c666
['a', 'b', 'c', 'd']
too many spaces`, { filename: "sub_demo.py" }),
    ),
    part("greedy", "Greedy, lazy and flags", 3,
      p("Quantifiers are greedy: they take as much as they can. Adding a question mark makes one lazy, so that it takes as little as it can. This matters when you match between two markers."),
      code(`import re

html = "<a><b>"
print(re.search(r"<.+>", html).group())
print(re.search(r"<.+?>", html).group())

print(re.findall(r"cat", "Cat cat CAT", re.IGNORECASE))
pattern = re.compile(r"""
    ^\\w+          # the name
    @              # an at sign
    \\w+\\.\\w+$    # the domain
""", re.VERBOSE)
print(bool(pattern.match("asha@example.com")), bool(pattern.match("not an email")))`, `<a><b>
<a>
['Cat', 'cat', 'CAT']
True False`, { filename: "flags_demo.py", note: "re.IGNORECASE ignores case, and re.VERBOSE lets a pattern have spaces and comments, which makes a long one readable. re.compile builds the pattern once, for reuse." }),
      warn("Regular expressions are not a parser", "They are good for finding and cleaning text of a regular shape. They are the wrong tool for nested structures such as HTML, or for strict checks such as validating an email address, where a library or a simple check is safer. Keep patterns short, and test them."),
    ),
  ],
  mistakes: [
    t("Forgetting the r in front of the pattern", "\"\\d\" is not what you mean in a normal string. Write r\"\\d\" so that the backslash reaches re."),
    t("Using match when you meant search", "match only looks at the start of the text. search looks anywhere."),
    t("Using the result without checking for None", "A failed search returns None, and None.group() is an AttributeError. Test with if match:."),
    t("A greedy pattern that takes too much", ".+ between two markers swallows everything up to the last one. Use .+? to stop at the first."),
    t("Parsing structured formats with patterns", "Use a real parser for HTML, and the json and csv modules for those formats."),
  ],
  exercises: [
    ex("predict-findall", "predict", "What is found?", "What does this print?",
      `import re

print(re.findall(r"[aeiou]", "education"))
print(re.findall(r"\\d+", "a1b22c333"))`, "['e', 'u', 'a', 'i', 'o']\n['1', '22', '333']", ["Each match is one vowel, and then one run of digits."],
      `import re

print(re.findall(r"[aeiou]", "education"))
print(re.findall(r"\\d+", "a1b22c333"))`, "The first pattern matches one character at a time, and the second takes as many digits as it can in a row.", { filename: "e1.py" }),
    ex("predict-sub", "predict", "Back-references", "What does this print?",
      `import re

print(re.sub(r"(\\w+) (\\w+)", r"\\2 \\1", "hello world"))
print(re.sub(r"a+", "-", "caaandy aa"))`, "world hello\nc-ndy -", ["\\1 and \\2 refer to the first and second groups.", "a+ takes a whole run of a’s."],
      `import re

print(re.sub(r"(\\w+) (\\w+)", r"\\2 \\1", "hello world"))
print(re.sub(r"a+", "-", "caaandy aa"))`, "The first call swaps the two words, and the second turns each run of a’s into one dash.", { filename: "e2.py" }),
    ex("fix-none", "fix", "A search that finds nothing", "This raises an AttributeError when there is no number. Fix it so that it prints 42 for the first text and none for the second.",
      `import re

for text in ["answer: 42", "no digits here"]:
    print(re.search(r"\\d+", text).group())`, "42\nnone", ["re.search returns None when nothing matches.", "Check the result before you call group."],
      `import re

for text in ["answer: 42", "no digits here"]:
    match = re.search(r"\\d+", text)
    print(match.group() if match else "none")`, "A failed search gives None, which has no group method, so the result must be checked.", { filename: "e3.py", verify: false, reason: "The starting code fails on purpose." }),
    ex("complete-raw", "complete", "A raw string", "Replace the underscore so that the pattern is a raw string. It should print ['2025', '12'].",
      `import re

print(re.findall(_"\\d+", "2025-12"))`, "['2025', '12']", ["One letter in front of the opening quote."],
      `import re

print(re.findall(r"\\d+", "2025-12"))`, "A raw string leaves the backslash alone, so re sees \\d.", { filename: "e4.py" }),
    ex("build-extract", "build", "Pull out the prices", "Write prices(text) that returns a list of the amounts, as floats, of every price written like $12.50 or $3 in the text. prices(\"Tea $3, cake $12.50\") is [3.0, 12.5].",
      `import re

def prices(text):
    ...

print(prices("Tea $3, cake $12.50"))`, "[3.0, 12.5]", ["A dollar sign has to be escaped in a pattern: \\$.", "\\d+(?:\\.\\d+)? matches digits with an optional fraction."],
      `import re

def prices(text):
    """Return the amounts of the prices written like $12.50 in text."""
    return [float(amount) for amount in re.findall(r"\\$(\\d+(?:\\.\\d+)?)", text)]

print(prices("Tea $3, cake $12.50"))`, "The group captures only the number, so findall returns the text of the amounts and not the dollar sign. (?:...) groups without capturing.", { filename: "e5.py", starter: `import re\n\n\ndef prices(text):\n    """Return the amounts of the prices written like $12.50 in text."""\n    ...`, tests: `def test_prices(self):\n    self.assertEqual(ex.prices("Tea $3, cake $12.50"), [3.0, 12.5])\n\ndef test_none(self):\n    self.assertEqual(ex.prices("free"), [])\n\ndef test_ignores_other_numbers(self):\n    self.assertEqual(ex.prices("5 items at $2.25"), [2.25])` }),
    ex("challenge-log", "challenge", "Parse a log line", "Write parse_line(line) that reads a log line such as 2025-03-09 ERROR disk full and returns a dictionary with the keys date, level and message, using named groups. A line that does not fit the shape returns None. The level is capital letters only.",
      `import re

def parse_line(line):
    ...

print(parse_line("2025-03-09 ERROR disk full"))
print(parse_line("garbage"))`, "{'date': '2025-03-09', 'level': 'ERROR', 'message': 'disk full'}\nNone", ["Use fullmatch, so that the whole line must fit.", "groupdict gives the named groups as a dictionary."],
      `import re

PATTERN = re.compile(r"(?P<date>\\d{4}-\\d{2}-\\d{2}) (?P<level>[A-Z]+) (?P<message>.+)")

def parse_line(line):
    """Return the parts of a log line as a dictionary, or None."""
    match = PATTERN.fullmatch(line)
    return match.groupdict() if match else None

print(parse_line("2025-03-09 ERROR disk full"))
print(parse_line("garbage"))`, "The pattern is compiled once, at module level, and reused for every line. fullmatch rejects lines that only partly fit.", { filename: "e6.py", starter: `import re\n\n\ndef parse_line(line):\n    """Return the parts of a log line as a dictionary, or None."""\n    ...`, tests: `def test_valid_line(self):\n    self.assertEqual(ex.parse_line("2025-03-09 ERROR disk full"), {"date": "2025-03-09", "level": "ERROR", "message": "disk full"})\n\ndef test_garbage(self):\n    self.assertIsNone(ex.parse_line("garbage"))\n\ndef test_lower_case_level_rejected(self):\n    self.assertIsNone(ex.parse_line("2025-03-09 error disk full"))\n\ndef test_extra_prefix_rejected(self):\n    self.assertIsNone(ex.parse_line("x 2025-03-09 ERROR disk full"))` }),
  ],
  takeaways: ["Write patterns as raw strings, and build them from . \\d \\w \\s, sets, quantifiers, anchors and groups.", "search looks anywhere, match at the start, fullmatch for the whole text. findall and finditer give every match.", "Groups capture, and named groups with (?P<name>...) are read by name or with groupdict.", "sub replaces, with \\1 back-references or a function, and split splits on a pattern.", "Greedy quantifiers take as much as they can, and ? makes them lazy. Compile a pattern that you reuse."],
  next: { id: "m18-logging-cli", connection: "You can search text. The last lesson covers the modules that make a program fit to run on its own: logging, argparse and subprocess." },
  references: [{ title: "re: regular expression operations", author: "Python Software Foundation", url: "https://docs.python.org/3/library/re.html", note: "The syntax and every function." }, { title: "Regular Expression HOWTO", author: "Python Software Foundation", url: "https://docs.python.org/3/howto/regex.html", note: "A gentle introduction." }],
});
