import { review, q, qs } from "./_kit.js";

export default review({
  id: "m33-review", module: 33,
  title: "Module 33 review: check yourself and build a minimum-version finder",
  intro: "You have finished the five lessons of Module 33. This page pulls them together: a recap, a program that reads source code and works out the oldest Python that can run it, a real-world case about the end of Python 2, and a quiz.",
  objectives: ["Recall the main ideas of Module 33 without looking back", "Build a tool that reads syntax with ast, and reports the minimum version", "See how the end of Python 2 was handled, and what it teaches", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m33-python2-to-3", "m33-3x-early", "m33-3x-middle", "m33-3x-recent", "m33-how-python-changes"],
  notes: ["Python 3 separated text from bytes, and broke compatibility on purpose. Python 2 ended on 1 January 2020.", "3.6 f-strings, 3.7 dataclasses, 3.8 walrus, 3.9 dictionary union and built-in generics.", "3.10 match, 3.11 exception groups and tomllib, 3.12 generic syntax and f-string grammar.", "3.13 JIT and free-threaded builds, 3.14 t-strings and deferred annotations, 3.15 lazy imports and frozendict.", "PEPs, the Steering Council, the yearly cycle, deprecation, and warnings as errors."],
  project: {
    short: "a minimum-version finder", block: {
      title: "Minimum-version finder",
      goal: "Parse Python source with the ast module, find the features that it uses, and report the oldest Python version that has all of them.",
      requirements: ["Starts with a docstring, and each function has one", "A table of rules: a feature name, the version, and a test on an ast node", "Rules for async def, f-strings, the walrus operator, positional-only parameters, match, except*, the type statement and the generic syntax", "features(source) walks the tree and returns a dictionary of feature to version", "oldest_version(source) returns the greatest version tuple, or (3, 0) for none", "main prints one line for each of five sample sources, with the version and the sorted feature names"],
      steps: ["Write the table of rules, with a lambda for each.", "Write features with ast.walk.", "Write oldest_version with max and a default.", "Make five small samples, and print the report.", "Add a feature of your own."],
      starter: { filename: "min_version.py", code: `"""..."""\nimport ast\n\nRULES = [\n    ("async def", (3, 5), lambda n: isinstance(n, ast.AsyncFunctionDef)),\n]\n\n\ndef features(source):\n    ...\n` },
      stretch: ["Detect dictionary union, using ast.BinOp with ast.BitOr, with care for false positives.", "Read a file name from sys.argv, and report on a real file.", "Compare the answer with the python_requires of a project."],
      solution: { filename: "min_version.py", output: `plain       needs 3.0+  []
fstring     needs 3.6+  ['f-string']
walrus      needs 3.8+  ['walrus :=']
match       needs 3.10+  ['match statement']
everything  needs 3.12+  ['except*', 'generic syntax [T]', 'type statement']`, code: `"""Read Python source with the ast module, and report the oldest version that could run it."""
import ast

# (feature name, first version, test on a node)
RULES = [
    ("async def", (3, 5), lambda n: isinstance(n, ast.AsyncFunctionDef)),
    ("f-string", (3, 6), lambda n: isinstance(n, ast.JoinedStr)),
    ("walrus :=", (3, 8), lambda n: isinstance(n, ast.NamedExpr)),
    ("positional-only /", (3, 8), lambda n: isinstance(n, ast.arguments) and bool(n.posonlyargs)),
    ("match statement", (3, 10), lambda n: isinstance(n, ast.Match)),
    ("except*", (3, 11), lambda n: isinstance(n, ast.TryStar)),
    ("type statement", (3, 12), lambda n: isinstance(n, ast.TypeAlias)),
    ("generic syntax [T]", (3, 12), lambda n: isinstance(n, (ast.FunctionDef, ast.ClassDef)) and bool(n.type_params)),
]


def features(source):
    """Return {feature name: version} for the features that the source uses."""
    found = {}
    for node in ast.walk(ast.parse(source)):
        for name, version, test in RULES:
            if test(node):
                found[name] = version
    return found


def oldest_version(source):
    """The oldest version that has every feature the source uses, or 3.0 if none."""
    return max(features(source).values(), default=(3, 0))


SAMPLES = {
    "plain": "def add(a, b):\\n    return a + b\\n",
    "fstring": "name = 'x'\\nprint(f'hi {name}')\\n",
    "walrus": "if (n := 3) > 2:\\n    pass\\n",
    "match": "match 1:\\n    case 1:\\n        pass\\n",
    "everything": "type Row = tuple[int, int]\\n\\ndef first[T](xs: list[T]) -> T:\\n    return xs[0]\\n\\ntry:\\n    pass\\nexcept* ValueError:\\n    pass\\n",
}


def main():
    for name, source in SAMPLES.items():
        version = oldest_version(source)
        print(f"{name:11} needs {version[0]}.{version[1]}+  {sorted(features(source))}")


if __name__ == "__main__":
    main()` },
      solutionNote: "Reading the syntax tree is more reliable than searching the text for keywords, since the tree knows what is code and what is a string. The rules table makes it easy to add a feature. The tool can only find syntax, and not features that are new functions or modules, which would need another kind of check. There are many correct answers.",
    },
  },
  real: {
    lead: "The end of Python 2 was the largest planned change in the history of the language. How it was announced and carried out is a case study in managing a change that affects millions of people. This module helps in four everyday ways.",
    helps: [
      { title: "Reading old and new code", text: "You can tell which version a piece of code was written for, and what it needs." },
      { title: "Using new features early", text: "You know what each release offers, and how to check that your target version has it." },
      { title: "Upgrading with confidence", text: "Warnings as errors, release notes and CI make upgrades routine." },
      { title: "Joining the discussion", text: "You can read a PEP and follow the argument for a change." },
    ],
    title: "Sunsetting Python 2",
    text: ["The Python Software Foundation published a page called Sunsetting Python 2. It states a firm date: Python 2 would no longer be maintained after 1 January 2020. From that date, the core team would not improve it, even to fix security problems that others found. The page tells users plainly to move, and points to the porting guides and tools that existed.", "The date had been announced years in advance, and the end of life of Python 2.7 was moved once, from 2015 to 2020, because the community needed more time. After 2020 it held. The page is useful as an example of the form of a good announcement: a fixed date, a clear statement of what stops, the reason, and a path to follow.", "The experience shaped the later practice that the lessons describe: a regular yearly release, deprecation periods with warnings, support windows that are stated in advance, and changes made in steps."],
    takeaway: "A change that affects many people needs a date, a reason and a path. Python learnt that from the move to Python 3, and applies it now to every release.",
    tryIt: ["Read the Sunsetting Python 2 page, and note the date and what it says will stop.", "Find the end-of-life date of the Python version you use, on the Python download pages.", "Search a project of yours for syntax that needs a newer version than you expected, with the tool from this module."],
  },
  takeaways: ["Python 3 broke compatibility on purpose, and the move took more than a decade.", "Each release brought features that set a minimum version for the code that uses them.", "PEPs record why a change was made, and a Steering Council decides.", "Deprecation warnings give notice, and tests can turn them into errors.", "A good change has a date, a reason and a path."],
  next: { id: "m33-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas." },
  references: [
    { title: "Sunsetting Python 2", author: "Python Software Foundation", url: "https://www.python.org/doc/sunset-python-2/", note: "The announcement of the end of life of Python 2." },
    { title: "What’s New In Python 3.15", author: "Python Software Foundation", url: "https://docs.python.org/3/whatsnew/3.15.html", note: "The release notes for the newest version covered in this module." },
  ],
  quiz: [
    q("concept", "What does Python 3 separate that Python 2 mixed?", ["Lists and tuples", "Text and bytes", "Integers and floats", "Classes and functions"], 1, "str is text, bytes is bytes."),
    q("concept", "What does 7 / 2 give in Python 3?", ["3", "3.5", "4", "Error"], 1, "// gives 3."),
    q("concept", "Which release added f-strings?", ["3.4", "3.6", "3.9", "3.12"], 1, "PEP 498."),
    q("concept", "Which release added the walrus operator?", ["3.5", "3.8", "3.10", "3.13"], 1, "PEP 572."),
    q("concept", "Which release added match statements?", ["3.8", "3.9", "3.10", "3.11"], 2, "Structural pattern matching."),
    q("concept", "What does except* handle?", ["Syntax errors", "Errors inside an ExceptionGroup", "Keyboard interrupts", "Warnings"], 1, "From 3.11."),
    q("concept", "What does sys.version_info >= (3, 9) check?", ["The platform", "That the interpreter is 3.9 or later", "A package version", "The file version"], 1, "A tuple comparison."),
    qs("A script uses a match statement, and fails on Python 3.9 with a SyntaxError.", "What is the cause?", ["A typo", "match needs 3.10 or later", "Missing import", "Wrong file name"], 1, "Raise the minimum, or avoid it."),
    qs("A team wants to know what will break when moving to a new Python.", "What should they do first?", ["Upgrade and see", "Run the tests with deprecation warnings as errors, and read the release notes", "Rewrite everything", "Wait five years"], 1, "Deprecations come before removals."),
    qs("A library needs to build SQL safely from a template.", "Which 3.14 feature helps?", ["f-strings", "t-strings, which keep values apart from text", "match", "walrus"], 1, "PEP 750."),
    qs("An application starts slowly because of many imports at the top.", "Which 3.15 feature addresses it?", ["Lazy imports", "frozendict", "sentinel", "UTF-8 mode"], 0, "PEP 810."),
    q("advanced", "When did Python 2 reach its end of life?", ["1 January 2015", "1 January 2020", "1 January 2022", "It has not"], 1, "The PSF announced the date."),
    q("advanced", "What does the release schedule since PEP 602 look like?", ["Every ten years", "A feature release every year, in October", "Whenever ready", "Every month"], 1, "About five years of support."),
    q("advanced", "Who decides on the language today?", ["One person, for life", "A five-person Steering Council, under PEP 13", "A company", "A vote of all users"], 1, "Since 2018."),
    q("advanced", "Why does a deprecated function use stacklevel=2 when it warns?", ["Speed", "So that the warning points at the caller’s line", "It is required", "To hide it"], 1, "The caller needs to know which line to change."),
  ],
});
