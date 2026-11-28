import { overview } from "./_kit.js";

export default overview({
  id: "m27-overview", module: 27,
  title: "Module 27: Asynchronous Programming",
  subtitle: "Coroutines, the event loop, tasks, cancellation, timeouts, queues and async iteration",
  intro: "Module 27 teaches asyncio, Python’s way of handling very many waiting operations in one thread. By the end you can write coroutines, run many together with tasks and TaskGroup, cancel work and set time limits, coordinate with locks, semaphores and queues, use async iterators and context managers, and mix asyncio with threads and processes.",
  objectives: ["Write coroutines with async and await, and start them with asyncio.run", "Run many coroutines together with create_task, gather and TaskGroup", "Cancel tasks cleanly, and put time limits on work", "Use async locks, semaphores and queues, with back-pressure", "Use async generators and async context managers", "Run blocking code with to_thread and process pools"],
  fits: "Threads and processes use the operating system to do many things at once. asyncio does it in one thread, with the program itself deciding where to wait. That is cheap enough for tens of thousands of connections, and it is the model behind most modern Python web servers and clients.",
  before: ["m26-overview"], beforeNotes: ["Module 26 comes first. This module relies on generators, context managers and the idea of concurrency from Modules 25 and 26."],
  ids: ["m27-coroutines", "m27-tasks", "m27-cancel-timeouts", "m27-sync-queues", "m27-async-iteration", "m27-integration", "m27-review", "m27-interview"],
  notes: ["async def, await, the event loop, and why blocking is harmful.", "create_task, gather, as_completed and TaskGroup.", "Cancellation, CancelledError, timeout, wait_for and shield.", "Lock, Semaphore, Event, Queue and back-pressure.", "Async generators, async for, and async context managers.", "to_thread, run_in_executor, debug mode and testing.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  aside: ["Practice packs", "Async tests call asyncio.run and use short waits, so that they are quick, and check relations, such as whether tasks overlapped, and not exact times."],
  takeaways: ["Module 27 has six lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises, and most come with tests in the practice pack."],
  next: { id: "m27-coroutines", connection: "Start with the core idea: a function that can pause." },
});
