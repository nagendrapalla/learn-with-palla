// Module 18, Lesson 101: logging, argparse and subprocess.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m18-logging-cli", n: 101, module: 18,
  title: "Programs that run on their own: logging, argparse and subprocess",
  subtitle: "The logging, argparse and subprocess modules",
  intro: "A script that you run by hand can print what it likes. A program that runs on a server, or inside a scheduled job, or as a tool for other people, needs three things. It must report what it is doing in a way that can be filtered and kept, which is logging. It must take its settings from the command line in a standard way, which is argparse. And sometimes it must run another program and read its answer, which is subprocess. This lesson introduces all three.",
  objectives: ["Write log messages at the right level, and format them", "Direct log output to a handler, and give each module its own logger", "Build a command-line interface with argparse, with options, flags and defaults", "Run another program with subprocess.run, and read its output and exit code", "Avoid the security risk of shell=True"],
  parts: [
    part("logging", "logging: messages with a level", 4,
      p("The logging module replaces scattered print calls with messages that carry a level, so that you decide, in one place, how much to show. There are five levels, from DEBUG, the most detailed, to CRITICAL. A logger only passes on messages at or above its own level."),
      table(["Use it for"], ["DEBUG", "Detail that helps when you hunt a bug"], ["INFO", "Normal events: started, finished, 120 rows read"], ["WARNING", "Something unexpected, but the program carries on"], ["ERROR", "A task failed"], ["CRITICAL", "The program may not be able to continue"]),
      code(`import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s:%(name)s:%(message)s", stream=sys.stdout)
log = logging.getLogger("app")

log.debug("hidden, because the level is INFO")
log.info("starting")
log.warning("careful")
log.error("failed")`, `INFO:app:starting
WARNING:app:careful
ERROR:app:failed`, { filename: "logging_demo.py", note: "basicConfig sets the level, the format and where to write, and by default logging writes to standard error. The debug message was below the level, so it did not appear." }),
      p("Give each module its own logger with logging.getLogger(__name__), so that the name in each message says where it came from. Pass values as arguments, as in log.info(\"read %s rows\", count), and not as an f-string, so that the text is only built if the message is going to be shown."),
      code(`import io
import logging

buffer = io.StringIO()
handler = logging.StreamHandler(buffer)
handler.setFormatter(logging.Formatter("%(levelname)s %(message)s"))

logger = logging.getLogger("demo")
logger.setLevel(logging.INFO)
logger.addHandler(handler)
logger.propagate = False

logger.info("read %s rows", 120)
logger.debug("not shown")
print(buffer.getvalue(), end="")`, "INFO read 120 rows", { filename: "handlers_demo.py", note: "A handler decides where messages go, and a formatter decides how they look. Here the handler writes into memory. The same logger could also have a handler for a file." }),
      note("Logging an error with its traceback", "Inside an except block, logger.exception(\"message\") logs at the ERROR level and adds the traceback. It is the usual way to record a failure without stopping the program."),
    ),
    part("argparse", "argparse: command-line options", 4,
      p("argparse reads the arguments that a program was started with, converts them, checks them, and writes the --help text for you. You declare the arguments, and call parse_args. To keep the examples runnable here, they pass the argument list directly. In a real program, parse_args() with no argument reads sys.argv."),
      code(`import argparse

parser = argparse.ArgumentParser(prog="repeat", description="Repeat a word")
parser.add_argument("word")
parser.add_argument("-n", "--times", type=int, default=2, help="how many times")
parser.add_argument("--shout", action="store_true")

args = parser.parse_args(["hi", "-n", "3", "--shout"])
print(args.word, args.times, args.shout)

args = parser.parse_args(["hi"])
print(args.word, args.times, args.shout)
print(parser.format_usage(), end="")`, `hi 3 True
hi 2 False
usage: repeat [-h] [-n TIMES] [--shout] word`, { filename: "argparse_demo.py", note: "word is positional and required. -n and --times is an option with a number and a default. --shout is a flag, true if it is given, and false if not. -h and --help are added for you." }),
      p("If an argument is missing or wrong, argparse prints a message and exits with code 2, which is the convention for a usage error."),
      sh("python repeat.py hi -n 3 --shout", "Runs in the terminal.", { note: "On macOS and Linux, use python3. The program would print the word three times, in capitals, if it were written to do that." }),
    ),
    part("subprocess", "subprocess: running another program", 3,
      p("subprocess.run starts another program, waits for it, and gives you an object with its exit code and, if you ask, its output. Pass the command as a list, one item for each word, so that no shell is involved and nothing needs quoting."),
      code(`import subprocess
import sys

result = subprocess.run(
    [sys.executable, "-c", "print(6 * 7)"],
    capture_output=True, text=True, check=True,
)
print(result.stdout.strip(), result.returncode)

try:
    subprocess.run([sys.executable, "-c", "raise SystemExit(3)"], check=True)
except subprocess.CalledProcessError as error:
    print("failed with", error.returncode)`, `42 0
failed with 3`, { filename: "subprocess_demo.py", note: "sys.executable is the path of the Python that is running, so the example works on any machine. capture_output and text collect the output as text. check=True turns a nonzero exit code into an exception." }),
      warn("Be careful with shell=True", "It sends the whole command through the system shell, so a value that came from a user, such as a file name with a semicolon in it, can run other commands. Use a list, and leave shell at its default of False. If you cannot, quote every value with shlex.quote."),
    ),
  ],
  mistakes: [
    t("Using print for diagnostics in a program that others run", "Messages cannot be filtered or sent to a file. Use logging."),
    t("Formatting log messages with f-strings", "The text is built even when the message is dropped. Pass values as arguments."),
    t("Calling basicConfig in a library", "A library should create loggers and leave the configuration to the application."),
    t("Reading sys.argv by hand for anything more than one value", "argparse does the checking and the help text for you."),
    t("shell=True with user input", "It allows command injection. Pass a list of arguments."),
  ],
  exercises: [
    ex("predict-level", "predict", "Which messages show?", "What does this print?",
      `import logging
import sys

logging.basicConfig(level=logging.WARNING, format="%(levelname)s %(message)s", stream=sys.stdout)
log = logging.getLogger("x")
log.info("one")
log.warning("two")
log.error("three")`, "WARNING two\nERROR three", ["Only messages at or above WARNING are passed on."],
      `import logging
import sys

logging.basicConfig(level=logging.WARNING, format="%(levelname)s %(message)s", stream=sys.stdout)
log = logging.getLogger("x")
log.info("one")
log.warning("two")
log.error("three")`, "INFO is below the level of WARNING, so the first message is dropped.", { filename: "e1.py" }),
    ex("predict-argparse", "predict", "What did it parse?", "What does this print?",
      `import argparse

parser = argparse.ArgumentParser()
parser.add_argument("name")
parser.add_argument("--count", type=int, default=1)
args = parser.parse_args(["Asha", "--count", "4"])
print(args.name, args.count + 1)`, "Asha 5", ["type=int converts the text to a number."],
      `import argparse

parser = argparse.ArgumentParser()
parser.add_argument("name")
parser.add_argument("--count", type=int, default=1)
args = parser.parse_args(["Asha", "--count", "4"])
print(args.name, args.count + 1)`, "Because of type=int, args.count is the number 4, so adding 1 gives 5. Without it, it would be text.", { filename: "e2.py" }),
    ex("fix-lazy-logging", "fix", "Build the message only if needed", "This logs with an f-string, which builds the text even when the message is dropped. Change the call to pass the value as an argument, keeping the output INFO rows: 5.",
      `import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s", stream=sys.stdout)
log = logging.getLogger("x")
rows = 5
log.info(f"rows: {rows}")`, "INFO rows: 5", ["Use %s in the message, and give the value as a second argument."],
      `import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s", stream=sys.stdout)
log = logging.getLogger("x")
rows = 5
log.info("rows: %s", rows)`, "logging only does the formatting if the message will be shown, which saves work for messages at a level that is switched off.", { filename: "e3.py", verify: false, reason: "Both versions print the same text. The point is the call." }),
    ex("complete-flag", "complete", "A true or false option", "Replace the underscores with the action that makes --verbose a flag, true when it is given. It should print True, then False.",
      `import argparse

parser = argparse.ArgumentParser()
parser.add_argument("--verbose", action="___")
print(parser.parse_args(["--verbose"]).verbose)
print(parser.parse_args([]).verbose)`, "True\nFalse", ["The action name says: store a true value."],
      `import argparse

parser = argparse.ArgumentParser()
parser.add_argument("--verbose", action="store_true")
print(parser.parse_args(["--verbose"]).verbose)
print(parser.parse_args([]).verbose)`, "store_true gives True when the flag is present and False when it is not.", { filename: "e4.py" }),
    ex("build-cli", "build", "A tiny command-line tool", "Write make_parser() that returns an ArgumentParser with a positional argument number, an integer, and an option --times that defaults to 2, an integer. Then write run(argv) that parses argv and returns the number repeated, as text joined with spaces, that many times. run([\"7\", \"--times\", \"3\"]) is 7 7 7.",
      `import argparse

def make_parser():
    ...

def run(argv):
    ...

print(run(["7", "--times", "3"]))
print(run(["5"]))`, "7 7 7\n5 5", ["parser.add_argument(\"number\", type=int)", "\" \".join([str(args.number)] * args.times) builds the text."],
      `import argparse

def make_parser():
    """Return the parser for the tool."""
    parser = argparse.ArgumentParser(prog="repeat")
    parser.add_argument("number", type=int)
    parser.add_argument("--times", type=int, default=2)
    return parser

def run(argv):
    """Parse argv, and return the number repeated."""
    args = make_parser().parse_args(argv)
    return " ".join([str(args.number)] * args.times)

print(run(["7", "--times", "3"]))
print(run(["5"]))`, "Taking argv as a parameter makes the tool easy to test, because a test can pass a list and does not need to start a process.", { filename: "e5.py", starter: `import argparse\n\n\ndef make_parser():\n    """Return the parser for the tool."""\n    ...\n\n\ndef run(argv):\n    """Parse argv, and return the number repeated."""\n    ...`, tests: `def test_with_option(self):\n    self.assertEqual(ex.run(["7", "--times", "3"]), "7 7 7")\n\ndef test_default_times(self):\n    self.assertEqual(ex.run(["5"]), "5 5")\n\ndef test_not_a_number_exits(self):\n    import contextlib\n    import io\n    with contextlib.redirect_stderr(io.StringIO()):\n        with self.assertRaises(SystemExit) as caught:\n            ex.run(["abc"])\n    self.assertEqual(caught.exception.code, 2)` }),
    ex("challenge-run", "challenge", "Run a program and report", "Write run_python(code) that runs the Python code given as text in a new Python process, using subprocess.run with sys.executable and the -c option, and returns a tuple of the text it printed with the final new line removed, and the exit code. It must not raise an error if the program fails. run_python(\"print('hi')\") is ('hi', 0), and for code that calls sys.exit(3), the exit code is 3.",
      `import subprocess
import sys

def run_python(code):
    ...

print(run_python("print('hi')"))
print(run_python("import sys; print('x'); sys.exit(3)"))`, "('hi', 0)\n('x', 3)", ["Do not use check=True, since a failure should be reported and not raised.", "capture_output=True and text=True give the output as text."],
      `import subprocess
import sys

def run_python(code):
    """Run Python code in a new process, and return (output, exit code)."""
    result = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True)
    return result.stdout.rstrip("\\n"), result.returncode

print(run_python("print('hi')"))
print(run_python("import sys; print('x'); sys.exit(3)"))`, "The command is a list, so no shell is involved. Without check=True, a nonzero exit code is returned for the caller to look at.", { filename: "e6.py", starter: `import subprocess\nimport sys\n\n\ndef run_python(code):\n    """Run Python code in a new process, and return (output, exit code)."""\n    ...`, tests: `def test_success(self):\n    self.assertEqual(ex.run_python("print('hi')"), ("hi", 0))\n\ndef test_exit_code(self):\n    self.assertEqual(ex.run_python("import sys; print('x'); sys.exit(3)"), ("x", 3))\n\ndef test_error_gives_nonzero_code(self):\n    output, code = ex.run_python("1 / 0")\n    self.assertEqual(output, "")\n    self.assertNotEqual(code, 0)` }),
  ],
  takeaways: ["logging has five levels, and a logger passes on only the messages at or above its level. Use getLogger(__name__) and pass values as arguments.", "A handler decides where messages go and a formatter decides how they look, and logger.exception records a traceback.", "argparse declares positional arguments, options with types and defaults, and flags, and writes the help text.", "Pass argv to a function that parses it, so that the tool is easy to test.", "subprocess.run with a list runs another program, and capture_output, text and check handle its output and failure. Avoid shell=True."],
  next: { id: "m18-review", connection: "That completes the lessons. The review checks the whole module, with a mini project, a real-world case and a quiz." },
  references: [{ title: "logging: logging facility for Python", author: "Python Software Foundation", url: "https://docs.python.org/3/library/logging.html", note: "Levels, loggers, handlers and formatters." }, { title: "argparse: parser for command-line options", author: "Python Software Foundation", url: "https://docs.python.org/3/library/argparse.html", note: "Arguments, options, actions and types." }, { title: "subprocess: subprocess management", author: "Python Software Foundation", url: "https://docs.python.org/3/library/subprocess.html", note: "run, and the security note about shell=True." }],
});
