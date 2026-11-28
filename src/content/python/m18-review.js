import { review, q, qs } from "./_kit.js";

export default review({
  id: "m18-review", module: 18,
  title: "Module 18 review: check yourself and build a log summary",
  intro: "You have finished the six lessons of Module 18. This page pulls them together: a recap, a program that reads log text and writes a JSON report using six standard-library modules, a real-world case about why the secrets module exists, and a quiz.",
  objectives: ["Recall the main ideas of Module 18 without looking back", "Build a program that combines re, collections, statistics, json, pathlib, tempfile and logging", "See why random is the wrong tool for anything secret", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m18-system-files", "m18-time-dates", "m18-math-random", "m18-data-formats", "m18-regex", "m18-logging-cli"],
  notes: ["sys is the interpreter, os.environ the environment, pathlib builds paths, shutil copies trees, tempfile cleans up after itself.", "datetime does arithmetic, strftime and strptime convert text, aware datetimes name a moment, and UTC is the safe storage.", "math.isclose compares floats, random is for games, secrets is for secrets, and statistics and uuid cover summaries and ids.", "Enum names choices, a dataclass writes a record, json and csv exchange data, and csv values are text.", "re: raw strings, search or fullmatch, groups, sub, and greedy against lazy.", "logging has levels and handlers, argparse parses options, and subprocess.run with a list runs a program."],
  project: {
    short: "a log summary", block: {
      title: "Log summary",
      goal: "Write a program that reads some log text, skips and reports lines that are damaged, and writes a JSON report with the count of each level, the mean time taken, and the message of the slowest entry.",
      requirements: ["Starts with a docstring, and each function has one", "A compiled regular expression with named groups reads lines of the form 2025-03-09 INFO start took=12", "parse(text) returns the entries as dictionaries with took as an integer, and logs a warning with the line number for each line that does not fit", "summarise(entries) returns the count of each level in sorted order, the mean of took rounded to one place, and the message of the slowest entry", "The report is written to a temporary folder as JSON with sorted keys, using pathlib, and then read back and printed", "Logging goes to standard output with the format levelname and message"],
      steps: ["Write the pattern, and test it on one good line and one bad line.", "Write parse with enumerate, fullmatch and a warning for lines that fail.", "Write summarise with Counter, statistics.mean and max with a key.", "Create the temporary folder, write the JSON with Path.write_text, and read it back.", "Check the warning, the info message and the report."],
      starter: { filename: "summary.py", code: `"""..."""\nimport json\nimport logging\nimport re\nimport statistics\nimport sys\nimport tempfile\nfrom collections import Counter\nfrom pathlib import Path\n\nLOG = """2025-03-09 INFO start took=12\n2025-03-09 ERROR disk full took=40\n2025-03-09 INFO ok took=8\n2025-03-10 ERROR timeout took=30\nthis line is damaged\n"""\n\nlogging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s", stream=sys.stdout)\n` },
      stretch: ["Accept the file name as a command-line argument with argparse.", "Add the date of each entry, and report the number of entries for each date.", "Count the entries per level for each date with a dictionary of Counters."],
      solution: { filename: "summary.py", output: "WARNING line 5 skipped\nINFO wrote report.json\n{\"levels\": {\"ERROR\": 2, \"INFO\": 2}, \"mean_ms\": 22.5, \"slowest\": \"disk full\"}", code: `"""Summarise a log with the standard library."""
import json
import logging
import re
import statistics
import sys
import tempfile
from collections import Counter
from pathlib import Path

LOG = """2025-03-09 INFO start took=12
2025-03-09 ERROR disk full took=40
2025-03-09 INFO ok took=8
2025-03-10 ERROR timeout took=30
this line is damaged
"""

LINE = re.compile(r"(?P<date>\\d{4}-\\d{2}-\\d{2}) (?P<level>[A-Z]+) (?P<message>.+?) took=(?P<took>\\d+)")

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s", stream=sys.stdout)


def parse(text):
    """Return the entries of the log as dictionaries."""
    entries = []
    for number, line in enumerate(text.splitlines(), start=1):
        match = LINE.fullmatch(line)
        if match:
            entries.append({**match.groupdict(), "took": int(match["took"])})
        else:
            logging.warning("line %d skipped", number)
    return entries


def summarise(entries):
    """Return the counts of the levels, the mean time and the slowest message."""
    levels = Counter(entry["level"] for entry in entries)
    times = [entry["took"] for entry in entries]
    slowest = max(entries, key=lambda entry: entry["took"])
    return {
        "levels": dict(sorted(levels.items())),
        "mean_ms": round(statistics.mean(times), 1),
        "slowest": slowest["message"],
    }


with tempfile.TemporaryDirectory() as folder:
    report = Path(folder) / "report.json"
    report.write_text(json.dumps(summarise(parse(LOG)), sort_keys=True), encoding="utf-8")
    logging.info("wrote %s", report.name)
    print(report.read_text(encoding="utf-8"))` },
      solutionNote: "Each module does the one job it was made for, and the temporary folder removes the report afterwards. There are many correct answers.",
    },
  },
  real: {
    lead: "Several modules of the standard library exist because a mistake that many people made was serious enough to need its own tool. The secrets module is the clearest case. This module helps in four everyday ways.",
    helps: [
      { title: "Less code to write and fix", text: "A tested module for dates, paths, JSON or logging beats a version of your own." },
      { title: "Correct handling of awkward cases", text: "csv handles quoting, datetime handles leap years, and pathlib handles separators." },
      { title: "Safer programs", text: "secrets, argparse and a list-based subprocess.run close well-known holes." },
      { title: "Programs that can be run and watched", text: "Logging and command-line options make a script fit for a server or a schedule." },
    ],
    title: "Why Python added the secrets module",
    text: ["PEP 506, which proposed the secrets module for Python 3.6, begins with a habit. Developers copy code that uses the random module to make passwords, tokens and reset links. The documentation of random warns against it, but the PEP says that the warning is often missed.", "The reason is how random works. Its default generator is the Mersenne Twister, and the PEP’s FAQ explains that its internal state can be reconstructed from its outputs, so that earlier and later values can be predicted. It cites a practical attack on Zope and Plone that used exactly this, to break their session and reset tokens.", "The module that the PEP proposed takes its randomness from the operating system, through os.urandom and random.SystemRandom, and offers token_bytes, token_hex, token_urlsafe and compare_digest. The PEP is also clear that the default generator of random was not to be changed. The two modules have different jobs."],
    takeaway: "A convenient tool that is wrong for the job is a risk. For anything that protects something, use the tool made for security, and let random stay for games and simulations.",
    tryIt: ["Search a project of yours for random used near the words token, password or secret, and consider replacing it with secrets.", "Generate a reset token with secrets.token_urlsafe, and look at its length.", "Compare two secrets with secrets.compare_digest, and read why it is used."],
  },
  takeaways: ["The standard library covers most everyday jobs, so look there before you write or install.", "Use pathlib and tempfile for files, datetime for time with UTC for storage, and json and csv for data.", "random is for chance and secrets is for secrets, and math.isclose compares floats.", "re finds and rewrites text, and should be kept short and tested.", "logging, argparse and subprocess make a program fit to run on its own."],
  next: { id: "m18-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas, and practise answering them out loud." },
  references: [{ title: "PEP 506: adding a secrets module to the standard library", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0506/", note: "The motivation, the FAQ on the Mersenne Twister, and the module’s design." }],
  quiz: [
    q("concept", "Which module is the modern way to work with paths?", ["os.path only", "pathlib", "glob only", "sys"], 1, "pathlib treats a path as an object, and joins with /."),
    q("concept", "What does strptime do?", ["Formats a datetime as text", "Parses text into a datetime", "Gets the current time", "Adds a time zone"], 1, "strftime formats, and strptime parses."),
    q("concept", "Which module should make a password reset token?", ["random", "secrets", "uuid1", "time"], 1, "secrets takes its randomness from the operating system."),
    q("concept", "What is true of every value that csv reads?", ["It is a number", "It is a string", "It is a float", "It is None if empty"], 1, "csv gives text, and you convert numbers yourself."),
    q("concept", "What does re.fullmatch require?", ["A match anywhere", "A match at the start", "The whole text to match", "No groups"], 2, "fullmatch must match the entire text."),
    q("concept", "What level is below WARNING in logging?", ["ERROR", "INFO", "CRITICAL", "FATAL"], 1, "The order is DEBUG, INFO, WARNING, ERROR, CRITICAL."),
    q("concept", "What should you pass to subprocess.run?", ["One long string", "A list of arguments", "A dictionary", "A generator"], 1, "A list means no shell is involved, and nothing needs quoting."),
    qs("You subtract an aware datetime from a naive one, and get a TypeError.", "What is the fix?", ["Use a different subtraction", "Make both aware, in the same time zone, or both naive", "Convert them to text", "Use time.time"], 1, "Naive and aware datetimes cannot be mixed."),
    qs("0.1 + 0.2 == 0.3 is False in your test.", "What should you use?", ["math.isclose(0.1 + 0.2, 0.3)", "A bigger number", "int()", "A string comparison"], 0, "Floating-point numbers are not exact, so compare with a tolerance."),
    qs("A script must copy a whole folder with its contents to a backup folder that does not exist yet.", "Which call does it?", ["shutil.copytree(source, destination)", "shutil.copy(source, destination)", "os.listdir(source)", "pathlib.Path(source).mkdir()"], 0, "copytree copies the tree. copy is for single files."),
    qs("You search a log line with re.search and call .group() on the result. For some lines, you get an AttributeError.", "What went wrong?", ["The pattern is greedy", "re.search returned None for a line that did not match", "group needs an argument", "The line is too long"], 1, "Check the match object before using it."),
    q("advanced", "What did the PEP for the secrets module say about the random module’s default generator?", ["It is secure", "Its internal state can be reconstructed from its outputs, so values can be predicted", "It is too slow", "It was removed"], 1, "That is why tokens must not be made with random."),
    q("advanced", "What does a handler do in logging?", ["Decides how a message looks", "Decides where messages go", "Sets the level of the program", "Catches exceptions"], 1, "A formatter decides how a message looks, and a handler decides where it goes."),
    q("advanced", "Why store times in UTC?", ["It is faster", "Local offsets change with daylight saving and law, and UTC does not", "Python requires it", "It uses less memory"], 1, "Convert to a local zone only for display."),
  ],
});
