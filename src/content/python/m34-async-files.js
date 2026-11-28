// Module 34, Project 2: Async file processing engine.
import { project, p, h3, ul, ol, t, note, warn, code, table } from "./_kit.js";

export default project({
  id: "m34-async-files", n: 173, base: 171, module: 34,
  title: "Project 2: an asynchronous file processing engine",
  subtitle: "Async file processing engine",
  intro: "Reading files blocks, and asyncio does not like blocking. The way out is to hand each file to a thread, and to await the result, with a limit on how many are being read at once. This project builds an engine that counts words in many files with asyncio, a semaphore and to_thread, collects the errors without stopping, and proves that it never had more files open than the limit.",
  uses: "Modules 9, 25, 27: files, Counter, asyncio, semaphores and to_thread",
  minutes: 40,
  objectives: ["Run blocking file code from asyncio with to_thread", "Limit the work in flight with a Semaphore", "Collect results and errors with gather and return_exceptions", "Merge Counters", "Measure the highest number of tasks that were active at once"],
  plan: [
    p("The engine has a blocking part, which reads one file, and an asynchronous part, which decides how many files to read at once and gathers the results."), h3("The pieces"), table(["What it does"], ["count_words(path)", "Blocking. Reads a file and returns a Counter of its words."], ["process(path, gate, active)", "Takes the semaphore, records how many tasks are active, runs count_words in a thread, and releases."], ["run(paths, limit)", "Starts every task with gather, adds up the Counters of those that worked, and lists the files that failed."]), note("Proof, not hope", "The program counts the tasks that are active, and reports the highest number. A limit that is not measured is only a hope."),
  ],
  project: {
    title: "Async file processing engine",
    goal: "An engine that counts the words in several files with asyncio, never reading more than two at once, and reports the top words, the total, the files that failed and a check that the limit held.",
    requirements: ["Starts with a docstring, and every function has one", "count_words is an ordinary blocking function", "process uses async with on a Semaphore, and asyncio.to_thread", "The number of active tasks is counted, and the highest value is returned", "run uses gather with return_exceptions=True and does not stop on a missing file", "Files are made in a temporary directory, which is removed at the end"],
    steps: ["Write make_files, with one missing path.", "Write count_words, and test it alone.", "Write process with the semaphore and the counter.", "Write run, and merge the results.", "Print the report, and check the limit."],
    starter: { filename: "async_files.py", code: "\"\"\"...\"\"\"\nimport asyncio\nimport os\nimport tempfile\nfrom collections import Counter\n\n\ndef count_words(path):\n    ...\n" },
    stretch: ["Add a timeout for each file, with asyncio.timeout.", "Use a TaskGroup in place of gather, and compare how errors behave.", "Read very large files in chunks, so that memory use stays flat."],
    solution: { filename: "async_files.py", output: `files: 5
top words: [('the', 4), ('cat', 2), ('sat', 2)]
total words: 17
errors: ['missing.txt']
never more than 2 at once: True`, code: `"""An asynchronous file processing engine: count words in many files, a few at a time."""
import asyncio
import os
import tempfile
from collections import Counter


def make_files(folder):
    """Write a few small text files, and return their paths."""
    texts = {
        "a.txt": "the cat sat on the mat",
        "b.txt": "the dog sat on the log",
        "c.txt": "a cat and a dog",
        "empty.txt": "",
    }
    paths = []
    for name, text in texts.items():
        path = os.path.join(folder, name)
        with open(path, "w") as f:
            f.write(text)
        paths.append(path)
    paths.append(os.path.join(folder, "missing.txt"))
    return paths


def count_words(path):
    """Blocking work: read a file and count its words."""
    with open(path) as f:
        return Counter(f.read().split())


async def process(path, gate, active):
    """Count the words of one file in a thread, with at most a few files at a time."""
    async with gate:
        active["now"] += 1
        active["max"] = max(active["max"], active["now"])
        try:
            return path, await asyncio.to_thread(count_words, path)
        finally:
            active["now"] -= 1


async def run(paths, limit=2):
    gate = asyncio.Semaphore(limit)
    active = {"now": 0, "max": 0}
    outcomes = await asyncio.gather(*(process(p, gate, active) for p in paths), return_exceptions=True)
    total, errors = Counter(), []
    for path, outcome in zip(paths, outcomes):
        if isinstance(outcome, Exception):
            errors.append(os.path.basename(path))
        else:
            total += outcome[1]
    return total, errors, active["max"]


def main():
    with tempfile.TemporaryDirectory() as folder:
        paths = make_files(folder)
        total, errors, most = asyncio.run(run(paths, limit=2))
    print("files:", len(paths))
    print("top words:", total.most_common(3))
    print("total words:", sum(total.values()))
    print("errors:", errors)
    print("never more than 2 at once:", most <= 2)


if __name__ == "__main__":
    main()` },
    solutionNote: "The blocking read runs in a thread, so the event loop stays free. The semaphore is the limit, and the counter proves it. Errors become values with return_exceptions, so that one missing file does not hide the rest. There are many correct answers.",
  },
  extend: ["Process a real folder of text files, found with pathlib.", "Write the results to a JSON file with an atomic write.", "Show progress as each file finishes, with as_completed."],
  takeaways: ["Blocking calls go to threads, so that the event loop stays free.", "A semaphore limits the work in flight, and a counter can prove that it held.", "gather with return_exceptions turns errors into values.", "Counters add, which makes merging results easy.", "Temporary directories keep examples tidy."],
  next: { id: "m34-log-threads", connection: "The next project processes a log with threads and a queue, and compares the result with the serial version." },
  references: [{ title: "asyncio.to_thread", author: "Python Software Foundation", url: "https://docs.python.org/3/library/asyncio-task.html#asyncio.to_thread", note: "Running blocking code from asyncio." }, { title: "collections.Counter", author: "Python Software Foundation", url: "https://docs.python.org/3/library/collections.html#collections.Counter", note: "Counting and adding counts." }],
});
