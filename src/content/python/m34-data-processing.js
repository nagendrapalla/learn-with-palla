// Module 34, Project 10: High-performance data processing tool.
import { project, p, h3, ul, ol, t, note, warn, code, table } from "./_kit.js";

export default project({
  id: "m34-data-processing", n: 181, base: 171, module: 34,
  title: "Project 10: a high-performance data processing tool",
  subtitle: "High-performance data processing tool",
  intro: "The last project brings the level together. A table of two hundred thousand sales is summarised by region, first by the plain serial loop, and then by splitting the table into chunks, processing the chunks in worker processes, and merging the partial results. The point is not only speed, which depends on the machine, but the discipline: keep the serial version as the specification, check that the parallel version gives the same answer, and choose a chunk size that keeps the overhead low.",
  uses: "Modules 18, 26, 31: Counter, random, processes, pools and the performance workflow",
  minutes: 40,
  objectives: ["Generate repeatable test data with a seeded random generator", "Split a table into chunks, and map them over a process pool", "Merge partial results, using Counter addition", "Check that the parallel answer equals the serial one", "Choose the number of chunks for a pool"],
  plan: [
    p("This is the workflow of Module 31, in full: write the simple version, check it, then change one thing and check again."), h3("The pieces"), table(["What it does"], ["make_rows(count)", "Fake sales of region and amount in cents, from random.Random(42), so that every run has the same data."], ["summarise(rows)", "For one chunk, the total and the count for each region. A function at the top level, so that it can be sent to a worker."], ["merge(partials)", "Adds the Counters of all the chunks."], ["split(rows, parts)", "Cuts the table into nearly equal chunks."], ["run_serial and run_parallel", "The same job done in two ways. The parallel one uses more chunks than workers, so that an uneven chunk does not leave a worker idle."]), note("Print what is always true", "The speed-up depends on the machine, so the program prints only whether the answers are the same, and how many chunks there were. Time it yourself, as Module 31 showed, and compare the relation."),
  ],
  project: {
    title: "High-performance data processing tool",
    goal: "A tool that summarises two hundred thousand rows serially and in parallel with two processes, checks that the answers are identical, and prints the number of rows and the average amount for each region.",
    requirements: ["Starts with a docstring, and every function has one", "Data comes from random.Random(42), and is the same on every run", "summarise is at the top level, and returns two Counters", "run_parallel uses ProcessPoolExecutor with more chunks than workers", "The program runs under the main guard", "main prints the sizes, whether the totals and counts match, and the averages, sorted by region"],
    steps: ["Write make_rows, summarise and run_serial, and print the result.", "Write split and merge, and check them with a serial run on chunks.", "Write run_parallel.", "Compare the results.", "Time the two versions with perf_counter, on your own machine, and look at the relation."],
    starter: { filename: "dataproc.py", code: "\"\"\"...\"\"\"\nimport random\nfrom collections import Counter\nfrom concurrent.futures import ProcessPoolExecutor\n\nREGIONS = [\"north\", \"south\", \"east\", \"west\"]\n\n\ndef make_rows(count=200_000):\n    ...\n" },
    stretch: ["Read the rows from a CSV file, in chunks, without loading it all.", "Try different numbers of chunks, and find where more stops helping.", "Use shared memory for the amounts, and compare with copying."],
    solution: { filename: "dataproc.py", output: `rows: 200000 chunks: 8
same totals: True same counts: True
east    50105 rows, average 50.47
north   50170 rows, average 50.44
south   49960 rows, average 50.62
west    49765 rows, average 50.43
all rows counted: True`, code: `"""A data processing tool: split a big table into chunks, and process the chunks in parallel."""
import random
from collections import Counter
from concurrent.futures import ProcessPoolExecutor

REGIONS = ["north", "south", "east", "west"]


def make_rows(count=200_000):
    """Repeatable fake sales: (region, amount in cents)."""
    rng = random.Random(42)
    return [(rng.choice(REGIONS), rng.randrange(100, 10_000)) for _ in range(count)]


def summarise(rows):
    """Total and count for each region, for one chunk. Runs in a worker process."""
    totals, counts = Counter(), Counter()
    for region, amount in rows:
        totals[region] += amount
        counts[region] += 1
    return totals, counts


def merge(partials):
    totals, counts = Counter(), Counter()
    for part_totals, part_counts in partials:
        totals += part_totals
        counts += part_counts
    return totals, counts


def split(rows, parts):
    size = -(-len(rows) // parts)
    return [rows[i:i + size] for i in range(0, len(rows), size)]


def run_serial(rows):
    return summarise(rows)


def run_parallel(rows, workers=2):
    chunks = split(rows, workers * 4)
    with ProcessPoolExecutor(max_workers=workers) as pool:
        return merge(pool.map(summarise, chunks)), len(chunks)


def main():
    rows = make_rows()
    serial = run_serial(rows)
    (totals, counts), chunks = run_parallel(rows)
    print("rows:", len(rows), "chunks:", chunks)
    print("same totals:", serial[0] == totals, "same counts:", serial[1] == counts)
    for region in sorted(totals):
        print(f"{region:6} {counts[region]:6} rows, average {totals[region] / counts[region] / 100:.2f}")
    print("all rows counted:", sum(counts.values()) == len(rows))


if __name__ == "__main__":
    main()` },
    solutionNote: "The partial results are small, a few numbers for each region, so almost no data returns from the workers, which is what makes the split pay. The input rows are copied to the workers, which is the main overhead; chunking keeps the number of transfers low. The serial version is both the specification and the test. There are many correct answers.",
  },
  extend: ["Time the two versions, and compute the speed-up and the efficiency.", "Add a second summary, such as the largest sale in each region, that is also merged.", "Replace the process pool with threads, and see what the GIL does."],
  takeaways: ["Keep the serial version as the specification, and compare the parallel answer with it.", "Chunks and a process pool spread calculation over processors.", "Partial results that are small and mergeable are the best fit.", "Use more chunks than workers, to even out the load.", "Seeded data makes every run repeatable."],
  next: { id: "m34-interview", connection: "That completes the projects. The last page has the questions that interviewers ask about advanced Python, with answers." },
  references: [{ title: "concurrent.futures.ProcessPoolExecutor", author: "Python Software Foundation", url: "https://docs.python.org/3/library/concurrent.futures.html#processpoolexecutor", note: "The pool." }, { title: "random.Random", author: "Python Software Foundation", url: "https://docs.python.org/3/library/random.html", note: "Seeded generators." }],
});
