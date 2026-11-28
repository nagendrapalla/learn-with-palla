import { overview } from "./_kit.js";

export default overview({
  id: "m31-overview", module: 31,
  title: "Module 31: Python Performance Optimization",
  subtitle: "Complexity, measuring, profiling, optimization techniques and the workflow",
  intro: "Module 31 teaches you to make programs faster in the right order, and to know when to stop. By the end you can reason about how work grows, measure code fairly, profile a program to find its bottleneck, apply the main techniques, and follow a workflow that keeps a program correct while it gets faster.",
  objectives: ["Explain big-O growth and choose data structures by their costs", "Time code with timeit and perf_counter, and avoid benchmarking mistakes", "Profile time with cProfile and memory with tracemalloc", "Apply caching, built-ins, comprehensions, generators and compact data", "Follow the workflow: define, measure, profile, change, verify", "Describe what is changing in Python’s own speed, accurately"],
  fits: "Most slow programs have one slow part, and most of the gain comes from a better algorithm and not a cleverer loop. The skill is to find that part with evidence. This module gives you the evidence-gathering tools, and the habits that keep optimisation honest.",
  before: ["m30-overview"], beforeNotes: ["Module 30 comes first. This module relies on data structures, generators and the idea of measuring from earlier modules."],
  ids: ["m31-complexity", "m31-measuring", "m31-profiling", "m31-optimizing", "m31-practice", "m31-review", "m31-interview"],
  notes: ["Big-O, counting steps, and the cost of lists, sets, dicts and deques.", "timeit, perf_counter, fair benchmarks and tests that do not flake.", "cProfile, pstats, tracemalloc and reading a profile.", "Caching, built-ins, generators, slots and arrays.", "The workflow, escape hatches, and what is changing in Python.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  aside: ["Practice packs", "Timing tests compare relations with wide margins, such as whether one version is much faster than another, and never absolute times, so they pass on slow and fast machines alike."],
  takeaways: ["Module 31 has five lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises, and most come with tests in the practice pack."],
  next: { id: "m31-complexity", connection: "Start with how work grows, the idea that matters most." },
});
