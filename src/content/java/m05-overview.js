// Java course, Module 5 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m05-overview",
  module: 5,
  title: "Module 5: Arrays",
  subtitle: "Fixed-length heap arrays, memory layout, algorithms, 2D jagged arrays, copying and varargs",
  intro:
    "An array holds a fixed-size, ordered block of same-typed elements on the heap. Understanding how stack references point to heap arrays—and how java.util.Arrays and varargs build on them—prepares you for custom objects and Collections.",
  objectives: [
    "Declare, allocate and initialize 1D arrays with default values or literals",
    "Explain stack reference vs heap array layout, aliasing and ArrayIndexOutOfBoundsException",
    "Implement search, min/max and in-place reverse, and use java.util.Arrays helpers",
    "Work with 2D and jagged arrays and distinguish shallow from deep array copies",
    "Write varargs methods (T... items) and parse command-line String[] args safely",
  ],
  fits:
    "Module 4 gave you loops; Module 5 uses loops to store, search and transform indexed groups of values in memory.",
  before: ["m04-review"],
  beforeNotes: ["Ensure classic counting for loops and enhanced for-each loops from Module 4 are comfortable."],
  ids: [
    "m05-arrays-basics",
    "m05-arrays-algorithms",
    "m05-multidimensional-copying",
    "m05-varargs-and-args",
    "m05-review",
    "m05-interview",
  ],
  notes: [
    "Declaration, heap allocation, default values, stack vs heap references and bounds checking.",
    "Linear search, min/max, in-place reverse and java.util.Arrays sort/binarySearch.",
    "2D rectangular and jagged arrays, Arrays.copyOf and shallow vs deep copying.",
    "Varargs (T... values), String[] args parsing and when to prefer ArrayList later.",
    "A recap, GradeAnalyzer mini project, bounds-checking safety case and a 15-question quiz.",
    "Interview questions on array memory layout, Arrays utilities, deep copy and varargs.",
  ],
  aside: [
    "Array length vs String length()",
    "Notice arrays expose a final field `.length` (no parentheses), whereas `String` exposes a method `.length()` (with parentheses). `javac` flags mixing them up right away.",
  ],
  takeaways: [
    "Module 5 has four lessons, a review with a mini project and quiz, and an interview-questions page.",
    "Every lesson ends with six exercises; tested methods go into the Module 5 practice pack.",
  ],
  next: {
    id: "m05-arrays-basics",
    connection: "Start with declaring, allocating and laying out a single array in memory.",
  },
});

