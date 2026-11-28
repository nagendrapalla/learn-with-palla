// Module 34, Project 7: Memory profiling utility.
import { project, p, h3, ul, ol, t, note, warn, code, table } from "./_kit.js";

export default project({
  id: "m34-memory-profiler", n: 178, base: 171, module: 34,
  title: "Project 7: a memory profiling utility",
  subtitle: "Memory profiling utility",
  intro: "You can ask how long a function took with one line of timing code. Asking how much memory it used is harder, and this project makes it as easy. It builds a context manager and a decorator on top of tracemalloc that report the peak memory of a block, the memory that it left behind, and the line that allocated the most, and uses them to show, with numbers, that a generator uses far less memory than a list.",
  uses: "Modules 15, 23, 31: tracemalloc, context managers, decorators and generators",
  minutes: 35,
  objectives: ["Write a context manager as a class, with __enter__ and __exit__", "Measure peak and net memory with tracemalloc", "Find the line that allocated the most", "Wrap the context manager in a decorator that returns the result and the report", "Test memory behaviour with relations, and not exact numbers"],
  plan: [
    p("tracemalloc has what you need: it can be started and stopped, it reports the current and peak sizes, and it can take a snapshot that lists the lines of code that hold the memory."), h3("The design"), ul("MemoryReport is a small object with the peak, the growth and the biggest line.", "measure_memory starts tracing and resets the peak on entry, and on exit it reads the sizes and the snapshot, stops tracing, and fills the report. It never hides an exception.", "profile_memory is a decorator that runs a function inside measure_memory, and returns the result with the report."), note("Exact numbers are not stable", "The sizes differ between Python versions and machines. Compare relations: this uses at least that much, or twenty times less than that."),
  ],
  project: {
    title: "Memory profiling utility",
    goal: "A utility that measures the memory of a block or a function, shown by comparing a list with a generator, by measuring a function that keeps data alive, and by checking that an empty block costs almost nothing.",
    requirements: ["Starts with a docstring, and every class and function has one", "measure_memory is a class with __enter__ and __exit__, and returns False from __exit__", "The report has the peak and the growth, in bytes, and the file and line of the biggest allocation", "profile_memory uses functools.wraps and returns (result, report)", "tracemalloc is always stopped, even if the block raises", "main prints only facts that hold on every machine"],
    steps: ["Write MemoryReport.", "Write measure_memory, and try it on a block that makes a list.", "Add the biggest line from a snapshot.", "Write the decorator.", "Compare a list with a generator, and write the checks as relations."],
    starter: { filename: "memprofile.py", code: "\"\"\"...\"\"\"\nimport functools\nimport tracemalloc\n\n\nclass MemoryReport:\n    def __init__(self):\n        self.peak = self.growth = 0\n        self.top_line = None\n\n\nclass measure_memory:\n    ...\n" },
    stretch: ["Compare two snapshots, to find which lines grew.", "Print the report as a small table of the top five lines.", "Add a limit, so that the block fails if it uses more than a given size."],
    solution: { filename: "memprofile.py", output: `same answer: True
generator used far less memory at its peak: True
kept data shows as growth: True
biggest line found: True
an empty block is tiny: True`, code: `"""A memory profiling utility: a context manager and a decorator on top of tracemalloc."""
import functools
import tracemalloc


class MemoryReport:
    """What a block of code allocated: the peak and the net growth, in bytes, and the biggest line."""

    def __init__(self):
        self.peak = self.growth = 0
        self.top_line = None

    def kib(self):
        return round(self.peak / 1024, 1)


class measure_memory:
    """Context manager: with measure_memory() as report: ..."""

    def __enter__(self):
        tracemalloc.start()
        tracemalloc.reset_peak()
        self.report = MemoryReport()
        self.before = tracemalloc.get_traced_memory()[0]
        return self.report

    def __exit__(self, exc_type, exc, traceback):
        current, peak = tracemalloc.get_traced_memory()
        snapshot = tracemalloc.take_snapshot()
        tracemalloc.stop()
        self.report.peak = peak - self.before
        self.report.growth = current - self.before
        stats = snapshot.statistics("lineno")
        if stats:
            frame = stats[0].traceback[0]
            self.report.top_line = (frame.filename.rsplit("/", 1)[-1], frame.lineno)
        return False


def profile_memory(function):
    """Decorator: return (result, report) instead of just the result."""
    @functools.wraps(function)
    def wrapper(*args, **kwargs):
        with measure_memory() as report:
            result = function(*args, **kwargs)
        return result, report
    return wrapper


@profile_memory
def total_with_list(n):
    return sum([i * i for i in range(n)])


@profile_memory
def total_with_generator(n):
    return sum(i * i for i in range(n))


@profile_memory
def keep_big(n):
    return [bytes(1000) for _ in range(n)]


def main():
    (a, list_report), (b, gen_report) = total_with_list(50_000), total_with_generator(50_000)
    print("same answer:", a == b)
    print("generator used far less memory at its peak:", gen_report.peak * 20 < list_report.peak)
    kept, keep_report = keep_big(500)
    print("kept data shows as growth:", keep_report.growth >= 500 * 1000)
    print("biggest line found:", keep_report.top_line is not None and keep_report.top_line[1] > 0)
    with measure_memory() as nothing:
        pass
    print("an empty block is tiny:", nothing.peak < 10_000)


if __name__ == "__main__":
    main()` },
    solutionNote: "Peak memory and net growth tell different stories: the list version uses a lot at its peak and gives it all back, and the function that keeps data shows as growth. The checks use factors and bounds, because the exact sizes depend on the version. There are many correct answers.",
  },
  extend: ["Use the utility on a program of your own, and look for the biggest line.", "Show the result in kilobytes and megabytes.", "Compare slots and ordinary classes with the utility."],
  takeaways: ["tracemalloc gives the current size, the peak and a snapshot by line.", "A context manager and a decorator make a measurement easy to apply.", "Peak and growth are different, and both matter.", "Always stop tracing, even after an error.", "Test memory with relations, not with exact numbers."],
  next: { id: "m34-iterator-library", connection: "The next project builds lazy tools, and proves that they are lazy." },
  references: [{ title: "tracemalloc: trace memory allocations", author: "Python Software Foundation", url: "https://docs.python.org/3/library/tracemalloc.html", note: "get_traced_memory and snapshots." }, { title: "contextlib and the data model", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/datamodel.html#context-managers", note: "How with statements call __enter__ and __exit__." }],
});
