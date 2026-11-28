import { overview } from "./_kit.js";

export default overview({
  id: "m25-overview", module: 25,
  title: "Module 25: Multithreading and Concurrency",
  subtitle: "Threads, locks, synchronization tools, queues, thread pools and the GIL",
  intro: "Module 25 teaches you to run several things at once with threads, and, as important, to do it safely. By the end you can start and join threads, protect shared data with locks, coordinate with events, conditions and barriers, pass work through queues, use thread pools and futures, explain the GIL and free-threaded Python, and choose the right tool for the work.",
  objectives: ["Tell concurrency from parallelism, and a thread from a process", "Start, join and collect results from threads", "Explain race conditions and deadlocks, and prevent them with locks and ordering", "Use RLock, Semaphore, Event, Condition and Barrier", "Use queues, ThreadPoolExecutor and futures", "Explain the GIL and the status of free-threaded Python"],
  fits: "Programs spend much of their time waiting. Threads are the first tool for using that time, and the dangers that they bring, races and deadlocks, are lessons for every kind of concurrent programming that follows: processes, asyncio and distributed systems.",
  before: ["m24-overview"], beforeNotes: ["Module 24 comes first. This module relies on classes, context managers and exceptions."],
  ids: ["m25-threads-basics", "m25-race-locks", "m25-sync-primitives", "m25-queue-communication", "m25-executors-futures", "m25-gil-free-threading", "m25-review", "m25-interview"],
  notes: ["Concurrency, processes, threads, start, join and results.", "Races, locks, thread safety and deadlocks.", "RLock, Semaphore, Event, Condition and Barrier.", "queue.Queue, producers, consumers, sentinels and back-pressure.", "ThreadPoolExecutor, futures, map, as_completed and cancellation.", "The GIL, the switch interval, free-threaded Python and best practices.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  aside: ["Practice packs", "Most exercises come with tests in the practice pack. Threaded tests use short waits and checks that always hold, so that they pass on any machine, and they may take a second or two to run."],
  takeaways: ["Module 25 has six lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises, and most come with tests in the practice pack."],
  next: { id: "m25-threads-basics", connection: "Start with the vocabulary, and your first threads." },
});
