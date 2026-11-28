// Module 33, Lesson 170: Python 3.13 to 3.15.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m33-3x-recent", n: 170, module: 33,
  title: "Python 3.13 to 3.15: free threading, template strings, lazy imports and more",
  subtitle: "The new interactive interpreter, the experimental JIT, free-threaded Python, template strings, deferred annotations, zstd, lazy imports, frozendict and UTF-8 by default",
  intro: "The newest releases carry changes that reach into the foundations: how threads run, how strings are built, how modules load, what the default encoding is. These pages are marked with the version that introduced each feature, and the examples that need a recent Python say so. Where a claim is about a release, it comes from the release notes of that release.",
  objectives: ["Describe the main changes of 3.13, 3.14 and 3.15", "Use template strings, from 3.14", "Use sentinel, frozendict, lazy imports and unpacking in comprehensions, from 3.15", "Say what removed modules, and the new defaults, mean for old code", "Read the release notes of a new version for what matters to you"],
  parts: [
    part("three13", "Python 3.13", 4,
      ul(
        t("A new interactive interpreter", "The REPL gained multi-line editing and colour, and, with it, a friendlier experience for learning."),
        t("Experimental free-threaded build", "A separate build without the GIL, described in PEP 703, was offered for testing. Module 25 explained it."),
        t("Experimental JIT compiler", "A just-in-time compiler, from PEP 744, optional and off by default."),
        t("Dead batteries removed", "PEP 594 removed many old standard library modules, for example cgi, telnetlib and crypt, which had been deprecated for years."),
      ),
      code(`import importlib

removed = []
for name in ("cgi", "telnetlib", "crypt"):
    try:
        importlib.import_module(name)
    except ModuleNotFoundError:
        removed.append(name)
print(removed)`, "['cgi', 'telnetlib', 'crypt']", { filename: "removed_modules.py", since: "3.13", note: "On Python 3.13 and later these old modules are gone, and code that imported them must use another way. On earlier versions the imports work, and the list would be empty." }),
    ),
    part("three14", "Python 3.14", 4,
      p("Python 3.14 made free-threaded Python officially supported, as its release notes state, with a single-thread cost of roughly 5 to 10 percent. It brought deferred evaluation of annotations, in PEP 649, with the annotationlib module, and template strings, PEP 750, which look like f-strings with a t prefix but do not produce a string: they produce a Template object that keeps the literal parts and the values apart, so that a library can escape the values properly for HTML or SQL. It also added a compression.zstd module for the Zstandard format, support for several interpreters in one process in concurrent.interpreters, a change of the default multiprocessing start method on Linux to forkserver, and the data filter as the default for tarfile extraction."),
      code(`name = "<b>Ada</b>"
template = t"Hello, {name}!"

print(type(template).__name__)
print(template.strings)
print([i.expression for i in template.interpolations])
print(template.interpolations[0].value)

import html

def render(t):
    parts = []
    for text, interpolation in zip(t.strings, t.interpolations):
        parts.append(text)
        parts.append(html.escape(str(interpolation.value)))
    parts.append(t.strings[-1])
    return "".join(parts)

print(render(template))

import compression.zstd as zstd
data = b"abc" * 100
print(zstd.decompress(zstd.compress(data)) == data)`, `Template
('Hello, ', '!')
['name']
<b>Ada</b>
Hello, &lt;b&gt;Ada&lt;/b&gt;!
True`, { filename: "from_314.py", since: "3.14", note: "A t-string is not text. It holds the pieces, so that render could escape the value, which an f-string, having already joined everything, cannot do. That makes injection harder to write by accident." }),
    ),
    part("three15", "Python 3.15", 4,
      p("Python 3.15 was released on 9 October 2026. Its release notes list, among others, explicit lazy imports, PEP 810, in which a lazy import statement postpones loading a module until it is first used, to speed up start-up; a frozendict built-in type, PEP 814, an immutable dictionary; a sentinel built-in, PEP 661, for unique marker values; unpacking in comprehensions, PEP 798; UTF-8 as the default encoding, PEP 686; and a dedicated profiling package with a sampling profiler, PEP 799. The experimental JIT was significantly upgraded."),
      code(`lazy import json
import sys

print("json" in sys.modules)
print(json.dumps([1, 2]))
print("json" in sys.modules)

MISSING = sentinel("MISSING")
print(repr(MISSING))

settings = frozendict({"debug": True})
print(settings["debug"], type(settings).__name__)

print([*row for row in [[1, 2], [3]]])
print(sys.flags.utf8_mode)`, `False
[1, 2]
True
MISSING
True frozendict
[1, 2, 3]
1`, { filename: "from_315.py", since: "3.15", note: "The lazy import did not load json until its first use. The sentinel is a unique object with a clear repr, in place of the old trick of using a bare object(). The unpacking in the comprehension flattened the rows. utf8_mode is 1 because UTF-8 is now the default encoding." }),
      note("Read the notes, not the headlines", "A release note says what changed, in which version, and often what it costs or what breaks. For each new version, read the sections on deprecations and removals first, since those are the ones that can break your code."),
    ),
  ],
  mistakes: [
    t("Using a new feature and not stating the minimum version", "State it in the package metadata, and test on the oldest version you support."),
    t("Treating experimental features as stable", "The JIT is optional and, as its notes say, not meant for production in 3.13. Read the status."),
    t("Importing a module that was removed", "Look at the removals list before upgrading, and fix the imports."),
    t("Assuming that a t-string is a str", "It is a Template. Pass it to code that knows how to render it."),
    t("Relying on the default encoding", "Even with UTF-8 as the default, name the encoding when you open files, so that the code works on older versions too."),
  ],
  exercises: [
    ex("predict-removed", "predict", "A removed module", "What does this print, on Python 3.13 or later?",
      `try:
    import telnetlib
    print("present")
except ModuleNotFoundError:
    print("removed")`, "removed", ["PEP 594 removed it."],
      `try:
    import telnetlib
    print("present")
except ModuleNotFoundError:
    print("removed")`, "telnetlib was one of the old modules that PEP 594 removed in 3.13.", { filename: "e1.py", since: "3.13" }),
    ex("predict-template", "predict", "What is a t-string?", "What does this print, on Python 3.14 or later?",
      `x = 3
t = t"v={x}"
print(type(t).__name__, t.strings, t.interpolations[0].value)`, "Template ('v=', '') 3", ["The literal parts and the values are kept apart."],
      `x = 3
t = t"v={x}"
print(type(t).__name__, t.strings, t.interpolations[0].value)`, "The strings tuple has one more item than the interpolations, and here the last one is empty.", { filename: "e2.py", since: "3.14" }),
    ex("fix-sentinel", "fix", "A trusty marker", "This uses a bare object() as a marker for no value, whose repr is unhelpful. Replace it with a sentinel, so that it prints MISSING.",
      `MISSING = object()
print(repr(MISSING)[:8] == "<object ")`, "MISSING", ["sentinel(\"MISSING\")"],
      `MISSING = sentinel("MISSING")
print(repr(MISSING))`, "A sentinel is a unique object that prints with the name you gave it.", { filename: "e3.py", since: "3.15", verify: false, reason: "The starting code prints a different line, and the answer needs 3.15." }),
    ex("complete-frozen", "complete", "An immutable mapping", "Replace the underscores with the built-in type, from 3.15, that is an immutable dictionary. It should print 1.",
      `d = ___({"a": 1})
print(d["a"])`, "1", ["It is a frozen dictionary."],
      `d = frozendict({"a": 1})
print(d["a"])`, "A frozendict cannot be changed after it is made, and can be used as a key or put in a set.", { filename: "e4.py", since: "3.15" }),
    ex("build-feature-table", "build", "Which version introduced it?", "Write introduced_in(feature) that returns the version tuple in which a feature appeared, from this table: \"match\" is (3, 10), \"except*\" is (3, 11), \"type statement\" is (3, 12), \"t-strings\" is (3, 14), \"lazy import\" is (3, 15), and raises KeyError for an unknown feature. And write newer_than(version) that returns the sorted list of the features introduced after that version.",
      `FEATURES = {"match": (3, 10), "except*": (3, 11), "type statement": (3, 12), "t-strings": (3, 14), "lazy import": (3, 15)}

def introduced_in(feature):
    ...

def newer_than(version):
    ...

print(introduced_in("match"), newer_than((3, 12)))`, "(3, 10) ['lazy import', 't-strings']", ["Compare tuples.", "sorted on the names."],
      `FEATURES = {"match": (3, 10), "except*": (3, 11), "type statement": (3, 12), "t-strings": (3, 14), "lazy import": (3, 15)}

def introduced_in(feature):
    """Version tuple in which the feature appeared."""
    return FEATURES[feature]

def newer_than(version):
    """Features introduced after the given version, sorted by name."""
    return sorted(name for name, added in FEATURES.items() if added > version)

print(introduced_in("match"), newer_than((3, 12)))`, "Version tuples compare in the order of releases, so a greater tuple means a later version.", { filename: "e5.py", starter: `FEATURES = {"match": (3, 10), "except*": (3, 11), "type statement": (3, 12), "t-strings": (3, 14), "lazy import": (3, 15)}\n\n\ndef introduced_in(feature):\n    """Version tuple in which the feature appeared."""\n    ...\n\n\ndef newer_than(version):\n    """Features introduced after the given version, sorted by name."""\n    ...`, tests: `def test_introduced(self):\n    self.assertEqual(ex.introduced_in("match"), (3, 10))\n    self.assertEqual(ex.introduced_in("t-strings"), (3, 14))\n\ndef test_unknown(self):\n    with self.assertRaises(KeyError):\n        ex.introduced_in("teleport")\n\ndef test_newer_than(self):\n    self.assertEqual(ex.newer_than((3, 12)), ["lazy import", "t-strings"])\n    self.assertEqual(ex.newer_than((3, 15)), [])\n    self.assertEqual(len(ex.newer_than((3, 0))), 5)` }),
    ex("challenge-escape-render", "challenge", "Render a template safely", "Write render_html(template) for a t-string, that returns a string with the literal parts as they are and the values escaped with html.escape, and with None values shown as nothing. It must work for any t-string. The demonstration passes a name that contains markup, and prints Hi, &lt;i&gt;x&lt;/i&gt;!.",
      `import html

def render_html(template):
    ...

name = "<i>x</i>"
print(render_html(t"Hi, {name}!"))
print(render_html(t"{None}|{3}"))`, "Hi, &lt;i&gt;x&lt;/i&gt;!\n|3", ["Strings and interpolations alternate: string, value, string, value, string.", "Use zip, and add the last string."],
      `import html

def render_html(template):
    """Join the parts of a t-string, escaping the values."""
    out = []
    for text, interpolation in zip(template.strings, template.interpolations):
        out.append(text)
        value = interpolation.value
        out.append("" if value is None else html.escape(str(value)))
    out.append(template.strings[-1])
    return "".join(out)

name = "<i>x</i>"
print(render_html(t"Hi, {name}!"))
print(render_html(t"{None}|{3}"))`, "Because the template keeps the literal text and the values apart, only the values are escaped. With an f-string the markup of the author and the markup of the user are already mixed together, and cannot be told apart.", { filename: "e6.py", since: "3.14", starter: `import html\n\n\ndef render_html(template):\n    """Join the parts of a t-string, escaping the values."""\n    ...`, tests: `def test_escapes(self):\n    name = "<i>x</i>"\n    self.assertEqual(ex.render_html(t"Hi, {name}!"), "Hi, &lt;i&gt;x&lt;/i&gt;!")\n\ndef test_none_and_numbers(self):\n    self.assertEqual(ex.render_html(t"{None}|{3}"), "|3")\n\ndef test_literal_markup_kept(self):\n    v = "a&b"\n    self.assertEqual(ex.render_html(t"<p>{v}</p>"), "<p>a&amp;b</p>")\n\ndef test_no_values(self):\n    self.assertEqual(ex.render_html(t"plain"), "plain")` }),
  ],
  takeaways: ["3.13 added a new interactive interpreter, experimental free threading and JIT, and removed many dead modules.", "3.14 made free-threaded Python official, deferred annotations, added t-strings, zstd, subinterpreters, and changed some defaults.", "3.15, released on 9 October 2026, added lazy imports, frozendict, sentinel, unpacking in comprehensions and UTF-8 as the default.", "Check the status of every feature: experimental, supported, or default.", "Read the deprecations and removals of each release first."],
  next: { id: "m33-how-python-changes", connection: "The last lesson explains how these changes come about: PEPs, governance, the release cycle and how to upgrade safely." },
  references: [{ title: "What’s New In Python 3.14", author: "Python Software Foundation", url: "https://docs.python.org/3/whatsnew/3.14.html", note: "Template strings, deferred annotations and free-threaded Python." }, { title: "What’s New In Python 3.15", author: "Python Software Foundation", url: "https://docs.python.org/3/whatsnew/3.15.html", note: "Lazy imports, frozendict and the other additions." }, { title: "PEP 594: removing dead batteries from the standard library", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0594/", note: "The modules that were removed." }],
});
