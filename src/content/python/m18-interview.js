import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m18-interview", module: 18,
  title: "Module 18 interview questions: The Python Standard Library",
  about: "the standard library",
  basic: [
    a("What does “batteries included” mean for Python?", "basic", ["That a standard installation comes with a large library for common jobs, such as files, dates, JSON, CSV, regular expressions, logging, networking and testing, so that many programs need no outside packages."]),
    a("Why prefer pathlib to joining paths as text?", "basic", ["pathlib builds paths with the right separator for the system, treats a path as an object with useful properties and methods, such as name, suffix, exists and read_text, and reads clearly. Gluing text breaks on other operating systems."]),
    a("How do you read and write JSON?", "basic", ["json.loads and json.dumps convert between text and Python data, and json.load and json.dump do the same with a file. JSON objects become dictionaries and arrays become lists, and a tuple is written as an array."], code("import json\n\nprint(json.dumps({'a': (1, 2)}))", '{"a": [1, 2]}')),
    a("How do you work with dates?", "basic", ["With datetime: date, datetime and timedelta for values and arithmetic, strftime and strptime for text, and zoneinfo or timezone for time zones. Store and calculate in UTC, and convert only for display."]),
    a("What does the logging module offer over print?", "basic", ["Levels, so you choose how much to show, formats and handlers, so that messages go to the console, a file or a service, and a logger for each module with a name. You can change all of it without editing the calls."]),
  ],
  intermediate: [
    a("What is the difference between a naive and an aware datetime?", "intermediate", ["A naive datetime has no time zone, and is only a clock reading. An aware datetime has a tzinfo, and names an exact moment. They cannot be subtracted or compared with each other, which raises a TypeError."]),
    a("Why must you not use random for passwords or tokens?", "intermediate", ["random is a pseudo-random generator, whose internal state can be reconstructed from its outputs, so the next values can be predicted. The secrets module takes randomness from the operating system and is made for tokens, passwords and keys."]),
    a("What is the difference between re.search, re.match and re.fullmatch?", "intermediate", ["search finds a match anywhere in the text. match only matches at the start. fullmatch requires the whole text to match. All return a match object or None."], code("import re\n\nprint(bool(re.match('a', 'ba')), bool(re.search('a', 'ba')))", "False True")),
    a("How does argparse help, and how do you test a command-line tool?", "intermediate", ["It declares arguments, options and flags, converts and checks them, and writes the help text and the error messages. For testing, write a function that takes the list of arguments, as in main(argv), and pass a list in a test."]),
    a("How do you run another program safely?", "intermediate", ["With subprocess.run and a list of arguments, with capture_output and text to read the output, and check=True to raise on failure. Avoid shell=True, because a value from a user could run other commands."]),
    a("What are the options for temporary files, and why use tempfile?", "intermediate", ["TemporaryDirectory and NamedTemporaryFile make unique, safe temporary names and, used with with, delete them afterwards. Making your own names risks clashes between programs, and leaves files behind."]),
  ],
  advanced: [
    a("Why is comparing floats with == risky, and what do you use instead?", "advanced", ["Binary floating point cannot store most decimal fractions exactly, so 0.1 + 0.2 is not 0.3. Use math.isclose with a tolerance, or round both sides, or use decimal for money."]),
    a("What are the problems with catching and handling time zones yourself?", "advanced", ["Offsets change with daylight saving and with law, so a fixed offset is not a place. Use zoneinfo and the IANA database, store UTC, and convert for display. On Windows, zoneinfo needs the tzdata package."]),
    a("When would you choose a dataclass, a namedtuple or an Enum?", "advanced", ["A dataclass for a record with behaviour or defaults, which may be mutable, or frozen. A namedtuple for a small unchangeable record that must also be a tuple. An Enum for a fixed set of named choices, where you want typos to be errors."]),
    a("What are the risks of regular expressions?", "advanced", ["They are hard to read, so keep them short, use VERBOSE and named groups, and compile and test them. They are the wrong tool for nested formats such as HTML, or for strict validation. A poorly written pattern can also be very slow on some input."]),
    a("How would you make a long-running script observable?", "advanced", ["Log at sensible levels with a logger per module, include context such as ids and counts, send errors with tracebacks using logger.exception, and configure the handlers once in the main program, so that the level and the destination can change without editing the code."]),
  ],
  takeaways: ["Know which module to reach for: pathlib, datetime, json, csv, re, logging, argparse, subprocess and so on.", "Explain naive and aware datetimes, and why random is not for secrets.", "Know the difference between search, match and fullmatch.", "Describe how to build a testable command-line tool.", "Explain how to run other programs safely, and how to log properly."],
  references: [{ title: "The Python Standard Library", author: "Python Software Foundation", url: "https://docs.python.org/3/library/index.html", note: "The complete reference." }],
});
