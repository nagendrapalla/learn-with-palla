// Module 34, Project 3: Multithreaded log processor.
import { project, p, h3, ul, ol, t, note, warn, code, table } from "./_kit.js";

export default project({
  id: "m34-log-threads", n: 174, base: 171, module: 34,
  title: "Project 3: a multithreaded log processor",
  subtitle: "Multithreaded log processor",
  intro: "A log processor reads lines, parses them, and counts what it finds. This project does it with a producer that cuts the lines into batches, a bounded queue, and worker threads that parse the batches and merge their counts at the end. The most important part is the check: the threaded result must be exactly the same as the simple, serial one.",
  uses: "Modules 14, 18, 25: regular expressions, Counter, threads, queues and locks",
  minutes: 40,
  objectives: ["Split work into batches, and pass them through a bounded queue", "Write worker threads that stop on a sentinel", "Merge results under a lock", "Compare a concurrent result with a serial reference", "Explain why this speeds up waiting work, but not pure calculation"],
  plan: [
    p("Write the simple serial version first. It is the specification, and the test, for everything that follows."), h3("The design"), ul("parse_all(lines) is the serial reference. It counts pairs of level and service, and counts the damaged lines.", "process(lines) cuts the lines into batches, and puts them on a queue with a maximum size, so that the producer cannot run far ahead.", "Each worker parses its batches, with the same parse_all, into its own Counter, and merges it into the shared result once, under a lock, when it ends.", "One None for each worker tells the workers that there is no more work."), note("Share as little as possible", "Each worker keeps private counts, and touches the shared result only once. That is both faster and easier to get right than a lock around every line."),
  ],
  project: {
    title: "Multithreaded log processor",
    goal: "A processor that parses two thousand fake log lines with four threads, counts the levels and services, counts the damaged lines, and shows that its answer equals that of the serial version.",
    requirements: ["Starts with a docstring, and every function has one", "A compiled regular expression with named groups, matched with fullmatch", "parse_all is the serial reference", "process uses a bounded queue.Queue, a fixed number of threads, one sentinel for each, and join", "Results are merged under a lock, once for each worker", "main prints whether the threaded and serial results are the same"],
    steps: ["Write make_log with a few damaged lines.", "Write parse_all, and print its counts.", "Write worker, and process.", "Compare with the serial version.", "Change the number of workers and the batch size, and check that the answer stays the same."],
    starter: { filename: "log_threads.py", code: "\"\"\"...\"\"\"\nimport queue\nimport re\nimport threading\nfrom collections import Counter\n\nLINE = re.compile(r\"(?P<level>[A-Z]+) (?P<service>\\w+): (?P<message>.*)\")\n\n\ndef parse_all(lines):\n    ...\n" },
    stretch: ["Add a time limit for the whole run, with join timeouts.", "Report the batch that each worker handled, and check the balance.", "Replace the threads with a process pool, and compare the time."],
    solution: { filename: "log_threads.py", output: `lines: 2000
same as the serial version: True
bad lines: 8
errors in db: 167
combinations: 12`, code: `"""A multithreaded log processor: workers parse lines from a queue, and the results are merged."""
import queue
import re
import threading
from collections import Counter

LINE = re.compile(r"(?P<level>[A-Z]+) (?P<service>\\w+): (?P<message>.*)")


def make_log(lines=2000):
    """Repeatable fake log lines, with a few damaged ones."""
    levels, services = ["INFO", "WARN", "ERROR"], ["auth", "db", "web", "cache"]
    out = []
    for i in range(lines):
        if i % 250 == 0:
            out.append("### damaged line")
        else:
            out.append(f"{levels[i % 3]} {services[i % 4]}: event {i}")
    return out


def parse_all(lines):
    """Serial reference: count (level, service) pairs, and the bad lines."""
    counts, bad = Counter(), 0
    for line in lines:
        match = LINE.fullmatch(line)
        if match:
            counts[(match["level"], match["service"])] += 1
        else:
            bad += 1
    return counts, bad


def worker(jobs, results, lock):
    counts, bad = Counter(), 0
    while True:
        batch = jobs.get()
        if batch is None:
            break
        part, wrong = parse_all(batch)
        counts += part
        bad += wrong
    with lock:
        results["counts"] += counts
        results["bad"] += bad


def process(lines, workers=4, batch_size=100):
    """Split the lines into batches, and parse them in several threads."""
    jobs = queue.Queue(maxsize=8)
    results = {"counts": Counter(), "bad": 0}
    lock = threading.Lock()
    threads = [threading.Thread(target=worker, args=(jobs, results, lock)) for _ in range(workers)]
    for thread in threads:
        thread.start()
    for start in range(0, len(lines), batch_size):
        jobs.put(lines[start:start + batch_size])
    for _ in threads:
        jobs.put(None)
    for thread in threads:
        thread.join()
    return results["counts"], results["bad"]


def main():
    lines = make_log()
    serial = parse_all(lines)
    threaded = process(lines)
    print("lines:", len(lines))
    print("same as the serial version:", serial == threaded)
    print("bad lines:", threaded[1])
    print("errors in db:", threaded[0][("ERROR", "db")])
    print("combinations:", len(threaded[0]))


if __name__ == "__main__":
    main()` },
    solutionNote: "The workers use the same parse_all as the reference, so a difference in the results could only come from the threading. The bounded queue gives back-pressure, and the sentinels end the workers. Parsing is calculation, so in the standard build threads do not make it faster; the lesson here is correctness, and the next steps show how to go faster. There are many correct answers.",
  },
  extend: ["Read the lines from a real log file, a batch at a time, without loading it all.", "Add a counter of messages by minute.", "Make the same program with processes, and compare the speed."],
  takeaways: ["Write the simple version first, and use it as the test.", "A bounded queue, sentinels and join are the basic shape of a threaded pipeline.", "Merge private results once, instead of sharing a counter.", "Threads help with waiting, and not with pure calculation.", "Compare concurrent output with serial output, always."],
  next: { id: "m34-cache-engine", connection: "The next project builds a cache: a data structure with rules about what to keep." },
  references: [{ title: "queue: a synchronized queue class", author: "Python Software Foundation", url: "https://docs.python.org/3/library/queue.html", note: "Bounded queues and task_done." }, { title: "threading", author: "Python Software Foundation", url: "https://docs.python.org/3/library/threading.html", note: "Threads and locks." }],
});
