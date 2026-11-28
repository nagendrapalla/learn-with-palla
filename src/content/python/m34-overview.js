import { overview } from "./_kit.js";

export default overview({
  id: "m34-overview", module: 34,
  title: "Module 34: Advanced Python Projects",
  subtitle: "Ten advanced programs that combine everything in Level 3",
  intro: "This is where Level 3 comes together. You will build ten programs that use the tools of the level: a concurrent crawler, an asynchronous file engine, a threaded log processor, a cache, a key-value store, a task scheduler, a memory profiler, an iterator library, an event bus and a parallel data tool. Each is built from a design, checked against a simple version, and tested with data that is the same on every run.",
  objectives: ["Choose among threads, processes and asyncio for a task, and say why", "Design a small system from its rules before writing it", "Keep a simple version as the specification, and compare a faster one with it", "Test concurrent and time-dependent code deterministically, with injected clocks and sorted output", "Write code that cleans up after itself, even after errors", "Measure and report without depending on the speed of the machine"],
  fits: "Level 3 gave you the deep parts of Python: how it runs, how it uses memory, how to run work concurrently, how to be careful with outside data, and how to make programs fast. This module has no new tools. Its job is practice in using them together, which is a different skill from knowing each one.",
  before: ["m33-review"], beforeNotes: ["Finish Module 33 first. The projects use threads, processes, asyncio, the data model, serialization, networking, security habits and the profiling workflow together."],
  ids: ["m34-crawler", "m34-async-files", "m34-log-threads", "m34-cache-engine", "m34-kv-store", "m34-scheduler", "m34-memory-profiler", "m34-iterator-library", "m34-event-bus", "m34-data-processing", "m34-interview"],
  notes: ["Threads, a pool and a server on your own machine.", "asyncio, to_thread and a semaphore, with a proof of the limit.", "A queue, workers, and a check against the serial version.", "LRU eviction, expiry and an injected clock.", "Expiry, transactions and atomic snapshots.", "Dependencies, priorities, retries and cycles.", "tracemalloc as a context manager and a decorator.", "Lazy tools, with proof that they are lazy.", "A bus with priorities, async handlers and isolated failures.", "Chunks, a process pool and a merge, checked against the serial answer.", "The questions asked at the end of Level 3, with answers."],
  aside: ["How to use these projects", "Read the plan, close the page, and try to build the program yourself first. Only open the sample solution when you are stuck, or when yours works and you want to compare. The sample output on each page is what the sample solution printed when it was run, so you can compare your own."],
  takeaways: ["Module 34 has ten projects and an interview-questions page.", "Each project has a plan, a sample solution that was run and checked, and ideas for extending it."],
  next: { id: "m34-crawler", connection: "Start with a program that waits for the network, and uses threads to do it faster." },
});
