// Java course, Module 6 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m06-overview",
  module: 6,
  title: "Module 6: Classes, Objects and Constructors",
  subtitle: "Blueprints, heap objects, pass-by-value semantics, static initialization and records",
  intro:
    "Up to now, every class was just a wrapper holding static main helpers. In Module 6 you start designing your own types—combining state and behavior into objects, understanding Java's strict pass-by-value semantics, and using records for immutable data.",
  objectives: [
    "Design classes with fields, constructors and methods, and predict default field values vs null",
    "Prove why Java is strictly pass-by-value even when passing object references",
    "Chain overloaded constructors with this(...) and trace static vs instance initialization order",
    "Model immutable data carriers cleanly with record (Java 16+) and compact constructors",
    "Explain GC eligibility by reachability and why finalize() is deprecated for removal",
  ],
  fits:
    "Arrays grouped homogeneous values; classes group named fields of mixed types with methods that keep their data consistent, forming the foundation for Module 7's OOP pillars.",
  before: ["m05-review"],
  beforeNotes: ["Reference aliasing from Module 5 applies directly to custom objects in Module 6."],
  ids: [
    "m06-classes-objects",
    "m06-methods-and-passing",
    "m06-constructors-overloading",
    "m06-static-and-init",
    "m06-records-and-lifecycle",
    "m06-review",
    "m06-interview",
  ],
  notes: [
    "Procedural vs OOP, blueprints vs instances, field defaults, null and aliasing.",
    "Defining instance methods, strict pass-by-value for primitives & references, and `this`.",
    "Constructors, default-constructor disappearance, constructor chaining `this(...)` and overloading.",
    "`static` fields/methods/blocks, initialization order and organizing multi-class files.",
    "Java 16+ `record` types, compact constructors, GC reachability and deprecated `finalize()`.",
    "A recap, LibraryBook mini project, pass-by-value misconception case and a 15-question quiz.",
    "Interview questions on pass-by-value, constructor chaining, static init order and records.",
  ],
  aside: [
    "Single-file classes while practising",
    "For small examples in one `.java` file, you can declare helper classes without `public` above or below your `public class Main` (only one `public class` per `.java` file), and `javac` compiles them all automatically.",
  ],
  takeaways: [
    "Module 6 has five lessons, a review with a mini project and quiz, and an interview-questions page.",
    "Tested methods go into the Module 6 practice pack.",
  ],
  next: {
    id: "m06-classes-objects",
    connection: "Start by separating a class blueprint from objects created with new.",
  },
});

