// Java course, Module 11 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m11-overview",
  module: 11,
  title: "Module 11: Generics and Type Safety",
  subtitle: "Generic classes and methods, bounds, wildcards, PECS, type erasure and heap pollution",
  intro:
    "Level 2 begins with Java's type-safety backbone: Generics. Before Java 5, lists held Object references and runtime ClassCastException crashes lurked behind every cast. Generics move type verification to compile time while writing reusable data structures and algorithms once.",
  objectives: [
    "Declare generic classes, interfaces and methods with type parameters and diamond inference (<>)",
    "Explain why List<Integer> is NOT a subtype of List<Number> (invariance)",
    "Apply upper bounds, lower bounds and PECS (? extends Producer, ? super Consumer)",
    "Trace type erasure, synthetic bridge methods, generic restrictions and @SafeVarargs",
  ],
  fits:
    "Almost every API in Level 2—Collections (Module 12), Functional Interfaces (Module 13), Streams and Optional (Module 14)—is parameterized with generics. Mastering wildcards and erasure now makes the rest of Level 2 effortless.",
  before: ["m10-interview"],
  beforeNotes: ["Complete Level 1 first: inheritance, interfaces, arrays and exceptions appear throughout Generics."],
  ids: [
    "m11-generic-basics",
    "m11-bounds-wildcards",
    "m11-pecs-capture",
    "m11-erasure-restrictions",
    "m11-review",
    "m11-interview",
  ],
  notes: [
    "Why generics exist, generic Box<T>, generic methods and the diamond operator <>.",
    "Bounded type parameters (extends), multiple bounds, invariance and unbounded ?.",
    "? extends T vs ? super T, PECS rule and wildcard capture helpers.",
    "Type erasure, synthetic bridge methods, forbidden new T[] / instanceof and @SafeVarargs.",
    "A recap, GenericPair mini project, heap pollution case and a 15-question quiz.",
    "Interview questions on PECS, invariance, type erasure and bridge methods.",
  ],
  aside: [
    "Using List / ArrayList smoothly before Module 12",
    "Module 11 uses simple `List<T>` / `ArrayList<T>` examples to show variance and wildcards; Module 12 covers every List, Set, Queue and Map implementation in full depth.",
  ],
  takeaways: [
    "Module 11 has four lessons, a review with mini project and quiz, and an interview-questions page.",
    "Tested methods go into the Module 11 practice pack.",
  ],
  next: {
    id: "m11-generic-basics",
    connection: "Start with why raw Object containers failed and how <T> moves cast safety into javac.",
  },
});

