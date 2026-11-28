import { overview } from "./_kit.js";

export default overview({
  id: "m23-overview", module: 23,
  title: "Module 23: Memory Management and Garbage Collection",
  subtitle: "Reference counting, the cyclic collector, weak references, object sizes and memory profiling",
  intro: "Module 23 explains where Python’s memory goes and when it comes back. By the end you can describe reference counting and the cyclic collector, use weak references and finalizers, measure object sizes, shrink many small objects, understand interning, and find a memory leak with tracemalloc.",
  objectives: ["Explain reference counting and the life of an object", "Describe the cyclic collector, generations and the gc module", "Use weak references, weak collections and weakref.finalize", "Measure sizes, and use __slots__, interning and small-integer caching sensibly", "Find where memory grows with tracemalloc, and name the usual causes of leaks", "Apply best practices for memory"],
  fits: "Python manages memory for you, which is why a leak surprises people. This module shows what is behind the automatic management, so that when a long-running program grows, or a big data job runs out of memory, you know where to look.",
  before: ["m22-overview"], beforeNotes: ["Module 22 comes first. Frames, references and the object model matter here."],
  ids: ["m23-refcounting", "m23-garbage-collection", "m23-weakrefs-lifecycle", "m23-sizes-interning", "m23-tracemalloc-leaks", "m23-review", "m23-interview"],
  notes: ["The memory model, reference counts, finalizers and immortal objects.", "Cycles, the cyclic collector, generations, the gc module and pymalloc.", "Weak references, weak collections and finalize.", "getsizeof, over-allocation, __slots__, small integers and interning.", "tracemalloc, snapshots, the causes of leaks and good habits.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  aside: ["Practice packs", "Most exercises come with tests in the practice pack. Memory details differ between Python versions, so the exercises check relationships, such as which object is bigger, and not exact numbers."],
  takeaways: ["Module 23 has five lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises, and most come with tests in the practice pack."],
  next: { id: "m23-refcounting", connection: "Start with the rule that decides when an object goes." },
});
