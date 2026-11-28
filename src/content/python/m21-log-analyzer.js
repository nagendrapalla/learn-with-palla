// Module 21, Project 5: Log analysis tool.
import { project, p, h3, ul, ol, t, note, warn, code, table } from "./_kit.js";

export default project({
  id: "m21-log-analyzer", n: 117, base: 112, module: 21,
  title: "Project 5: a log analyser built from generators",
  subtitle: "Log analysis tool",
  intro: "A web server writes a line for every request, and a busy one writes millions of them. Reading those lines to find out what is going on is one of the most common jobs for a programmer. This project builds a log analyser as a pipeline of small steps: a generator that parses lines, a generator that filters, and functions that count and group. It uses regular expressions, Counter, groupby, statistics and argparse, and warns about lines that it cannot read, and carries on.",
  uses: "Modules 13, 14, 16, 18 and 20: Counter, generators, itertools, re, argparse, logging and statistics",
  minutes: 40,
  objectives: ["Parse text lines with a regular expression that has named groups", "Write a generator that produces one record at a time", "Count and group with Counter and itertools.groupby", "Summarise numbers with the statistics module", "Take options from the command line with argparse", "Warn about bad lines, without stopping"],
  plan: [
    p("A pipeline is easiest to design from the end. Say what the report must show, and then work back to the data that it needs."),
    h3("The report"),
    ul("The total number of requests.", "How many were of each class of status: 2xx for success, 3xx for a redirect, 4xx for the client’s mistake, and 5xx for the server’s.", "The most requested paths, and how many requests each had.", "The number of requests in each hour of the day.", "The mean and the median response time, in milliseconds.", "The requests that were slower than a limit."),
    h3("The shape of a line"),
    code("2025-03-09T10:15:02 GET /home 200 35ms", undefined, { lang: "text", filename: "one line of the log", verify: false, reason: "A sample line of the log, shown for the plan." }),
    p("A regular expression with named groups reads the hour, the method, the path, the status and the time taken. A line that does not fit is skipped with a warning that gives its number, so that the one damaged line does not spoil the rest."),
    h3("The steps"),
    table(["What it does"], ["parse(lines)", "A generator. Reads each line, matches it, converts the status and the time to integers, and yields a dictionary. Warns about a line that does not match."], ["slow(entries, minimum)", "A generator expression wrapped in a function, which keeps the requests that took at least the minimum."], ["per_hour(entries)", "Counts the entries for each hour with groupby. It relies on the entries being in time order, which a log is."], ["analyse(lines, top, slow_ms)", "Builds the summary dictionary from the other steps."], ["render(summary, slow_ms)", "Turns the summary into text, and only this function knows how the report looks."], ["main(argv)", "Reads the options and prints the report."]),
    note("Separate the numbers from the text", "analyse returns data, and render makes text. That way you can test the numbers without comparing strings, and change the layout without touching the arithmetic."),
  ],
  project: {
    title: "Log analyser",
    goal: "A command-line tool that analyses a web server log held in the program, using a generator pipeline, and prints a report of the requests, the status classes, the top paths, the hours, the response times and the slow requests, with a warning for any damaged line.",
    requirements: ["Starts with a docstring, and every function has one", "A compiled regular expression with named groups, matched with fullmatch", "parse is a generator, and logs a warning with the line number for each line that does not match", "analyse uses Counter for the classes and the paths, groupby for the hours, and statistics for the mean and the median", "argparse takes --top, with a default of 3, and --slow-ms, with a default of 200", "render builds the whole report as text, and main prints it"],
    steps: ["Write the regular expression, and test it with one good line and one bad line.", "Write parse as a generator, and print its first results.", "Write the counting functions, and check them against the sample log by hand.", "Write analyse and render.", "Add argparse, and run the script with the options that are shown in the sample."],
    starter: { filename: "log_analyzer.py", code: `"""..."""\nimport argparse\nimport logging\nimport re\nimport statistics\nimport sys\nfrom collections import Counter\nfrom itertools import groupby\n\nlogging.basicConfig(level=logging.WARNING, format="%(levelname)s %(message)s", stream=sys.stdout)\n\nLOG = """2025-03-09T10:15:02 GET /home 200 35ms\n2025-03-09T10:15:40 GET /about 200 12ms\nthis line is damaged\n"""\n\nLINE = re.compile(r"...")\n\n\ndef parse(lines):\n    ...\n` },
    stretch: ["Add a --file option that reads the log from a file, line by line, with a with statement.", "Report the 95th percentile of the time with statistics.quantiles.", "Add --status to show only the requests with a given status.", "Write unit tests for parse and per_hour with small logs."],
    solution: { filename: "log_analyzer.py", args: ["--top", "2", "--slow-ms", "100"], output: `WARNING line 5 skipped
total requests: 7
by class: 2xx=4, 3xx=1, 4xx=1, 5xx=1
top paths: /home 3, /about 2
per hour: 10:00 4, 11:00 3
latency: mean 63.1 ms, median 35 ms
slow (>= 100 ms): GET /home 500 250ms`, code: `"""Analyse a web server log one line at a time, with generators."""
import argparse
import logging
import re
import statistics
import sys
from collections import Counter
from itertools import groupby

logging.basicConfig(level=logging.WARNING, format="%(levelname)s %(message)s", stream=sys.stdout)

LOG = """2025-03-09T10:15:02 GET /home 200 35ms
2025-03-09T10:15:40 GET /about 200 12ms
2025-03-09T10:42:11 POST /login 302 80ms
2025-03-09T10:59:59 GET /home 200 41ms
this line is damaged
2025-03-09T11:03:20 GET /missing 404 9ms
2025-03-09T11:20:00 GET /home 500 250ms
2025-03-09T11:45:45 GET /about 200 15ms
"""

LINE = re.compile(
    r"(?P<hour>\\d{4}-\\d{2}-\\d{2}T\\d{2}):\\d{2}:\\d{2} (?P<method>[A-Z]+) "
    r"(?P<path>\\S+) (?P<status>\\d{3}) (?P<ms>\\d+)ms"
)


def parse(lines):
    """Yield one dictionary for each good line, and warn about the others."""
    for number, line in enumerate(lines, start=1):
        match = LINE.fullmatch(line.strip())
        if match is None:
            logging.warning("line %d skipped", number)
            continue
        entry = match.groupdict()
        entry["status"] = int(entry["status"])
        entry["ms"] = int(entry["ms"])
        yield entry


def slow(entries, minimum):
    """Yield the entries that took at least minimum milliseconds."""
    return (entry for entry in entries if entry["ms"] >= minimum)


def per_hour(entries):
    """Return {hour: number of requests}, for entries that are in time order."""
    return {hour: sum(1 for _ in group) for hour, group in groupby(entries, key=lambda e: e["hour"])}


def analyse(lines, top, slow_ms):
    entries = list(parse(lines))
    times = [entry["ms"] for entry in entries]
    return {
        "total": len(entries),
        "classes": sorted(Counter(f"{entry['status'] // 100}xx" for entry in entries).items()),
        "top": Counter(entry["path"] for entry in entries).most_common(top),
        "hours": per_hour(entries),
        "mean": round(statistics.mean(times), 1),
        "median": statistics.median(times),
        "slow": list(slow(entries, slow_ms)),
    }


def render(summary, slow_ms):
    lines = [f"total requests: {summary['total']}"]
    lines.append("by class: " + ", ".join(f"{name}={count}" for name, count in summary["classes"]))
    lines.append("top paths: " + ", ".join(f"{path} {count}" for path, count in summary["top"]))
    lines.append("per hour: " + ", ".join(f"{hour[-2:]}:00 {count}" for hour, count in summary["hours"].items()))
    lines.append(f"latency: mean {summary['mean']} ms, median {summary['median']} ms")
    lines.append(f"slow (>= {slow_ms} ms): " + ", ".join(
        f"{e['method']} {e['path']} {e['status']} {e['ms']}ms" for e in summary["slow"]
    ))
    return "\\n".join(lines)


def main(argv):
    parser = argparse.ArgumentParser(description="Summarise a web server log")
    parser.add_argument("--top", type=int, default=3, help="how many paths to list")
    parser.add_argument("--slow-ms", type=int, default=200, help="what counts as slow")
    args = parser.parse_args(argv)
    summary = analyse(LOG.splitlines(), args.top, args.slow_ms)
    print(render(summary, args.slow_ms))


if __name__ == "__main__":
    main(sys.argv[1:])` },
    solutionNote: "Reading the file lazily, a line at a time, is what lets the same pipeline handle a log far bigger than memory. analyse makes a list of the entries because it needs to go over them several times, and a real tool might use one pass with several counters instead. There are many correct answers.",
  },
  extend: ["Run it on a real log, such as the one that your own web server writes, and adapt the pattern to its format.", "Group the requests by minute, and find the busiest minute.", "Output the summary as JSON as an option, for another program to read."],
  extendNote: ["Real log formats", "Real servers use formats such as the Common Log Format, which has different fields in a different order. The shape of the program stays the same, and only the regular expression changes. That is why the parsing is kept in one place."],
  takeaways: ["Design a pipeline from the report backwards, and split it into small steps.", "A generator that parses and a generator that filters keep memory use small, and are easy to test.", "Counter, groupby and statistics do the counting, grouping and summarising.", "Warn about bad lines and carry on, because real data is never perfectly clean.", "Return data from the analysis, and turn it into text in a separate function."],
  next: { id: "m21-multi-file", connection: "A program in one file is easy to read and hard to grow. Next you build one across several files, as a package." },
  references: [{ title: "re: regular expression operations", author: "Python Software Foundation", url: "https://docs.python.org/3/library/re.html", note: "Named groups and fullmatch." }, { title: "itertools.groupby", author: "Python Software Foundation", url: "https://docs.python.org/3/library/itertools.html#itertools.groupby", note: "Grouping consecutive items, and why the input must be in order." }],
});
