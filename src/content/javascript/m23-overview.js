import { overview } from "./_kit.js";

export default overview({
  id: "m23-overview",
  module: 23,
  title: "Module 23: Generators",
  subtitle: "Generator functions, yield, two-way communication, delegation and state machines.",
  intro:
    "Writing { next() { ... } } state machines by hand gets tedious quickly. Generator functions (function*) let you write normal loops and conditionals that pause at yield and resume on the next pull—automatically returning an iterable iterator.",
  fits:
    "Builds directly on Module 22 (Iterators) and explains the cooperative suspension mechanics that later inspired async/await.",
  objectives: [
    "Write generator functions with function* and yield",
    "Pass values back into a suspended generator via next(value) and handle return()/throw()",
    "Compose generators with yield* delegation into lazy data pipelines",
    "Model finite state machines and cooperative coroutines using generators",
  ],
  ids: [
    "m23-basics",
    "m23-delegation-and-pipelines",
    "m23-state-machines",
    "m23-review",
    "m23-interview",
  ],
  notes: {
    "m23-basics": "function*, yield, iterator interface, next(value) and generator lifecycle.",
    "m23-delegation-and-pipelines": "yield* delegation, tree traversal and lazy generator pipelines.",
    "m23-state-machines": "State machines, cooperative yielding and historical async/await roots.",
    "m23-review": "FibGenerator mini project, real-world case and 15-question quiz.",
    "m23-interview": "Interview Q&A on generators, yield, next(value) and pipeline patterns.",
  },
  aside: [
    "Generator = iterable + iterator",
    "Calling a generator function does not run its body yet; it returns a Generator object that already implements both .next() and [Symbol.iterator]().",
  ],
  takeaways: [
    "function* pauses at each yield and preserves local variables across calls.",
    "next(value) sends a value back into the previous yield expression.",
    "yield* delegates iteration cleanly to any other iterable or generator.",
  ],
  next: {
    id: "m23-basics",
    title: "Generator functions, yield and lifecycle",
    why: "Start by tracing how function* pauses, resumes, and exchanges values.",
  },
});
