import { overview } from "./_kit.js";

export default overview({
  id: "m26-overview", module: 26,
  title: "Module 26: Multiprocessing and Parallel Computing",
  subtitle: "Processes, communication, pools and when parallelism pays",
  intro: "Module 26 teaches you to use all the processors of a machine. Processes have their own interpreter and their own GIL, so they run Python code in parallel. By the end you can start and join processes, send data between them, use pools and the process executor, and judge honestly whether parallelism will make a program faster.",
  objectives: ["Create and join processes, and explain the start methods", "Share data with queues, pipes, shared values and shared memory", "Use Pool and ProcessPoolExecutor, with chunks and initializers", "Use Amdahl’s law to estimate a speed-up", "Avoid the traps of processes: pickling, zombies, shared state and forking threads"],
  fits: "Module 25 showed that threads cannot speed up pure Python calculation in the standard build. Processes are the answer, at the price of copying data. This module teaches the price, and how to keep it low.",
  before: ["m25-overview"], beforeNotes: ["Module 25 comes first. This module relies on threads, queues and executors."],
  ids: ["m26-processes-basics", "m26-communication", "m26-pools", "m26-parallel-practice", "m26-review", "m26-interview"],
  notes: ["Process, the main guard, start methods and the lifecycle.", "Queue, Pipe, Value, Array, Manager and shared memory.", "Pool, ProcessPoolExecutor, chunks and initializers.", "Amdahl’s law, measuring, traps and choosing the tool.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  aside: ["Practice packs", "Tests for process code start real processes, so they take a little longer than other tests, and use answers that do not depend on how fast your machine is."],
  takeaways: ["Module 26 has four lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises, and most come with tests in the practice pack."],
  next: { id: "m26-processes-basics", connection: "Start with your first processes, and the line of code that every one needs." },
});
