// Java course, Module 2 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m02-overview",
  module: 2,
  title: "Module 2: Variables, Primitive Data Types and Type Conversion",
  subtitle: "The eight primitive types, scope, var, widening, narrowing and overflow",
  intro:
    "Java is statically typed: every variable has a declared type checked at compile time. This module covers how variables live in scopes, all eight primitive types, and what happens when you convert between them.",
  objectives: [
    "Declare, initialize and scope local variables, final constants and var",
    "Choose the right integer type (byte, short, int, long) and read numeric literals with underscores",
    "Explain IEEE 754 float/double precision, NaN, Infinity and safe comparisons",
    "Work with 16-bit char values, Unicode escapes and strict boolean conditions",
    "Distinguish implicit widening, explicit narrowing casts, numeric promotion and integer overflow",
  ],
  fits:
    "This module builds directly on Module 1: you already know how javac and the JVM run a class. Now you learn what kinds of values live inside variables and how Java checks every assignment before your program runs.",
  before: ["m01-review"],
  beforeNotes: ["Complete Module 1 first if you have not yet compiled programs with javac and read input with Scanner."],
  ids: [
    "m02-variables-and-scope",
    "m02-integer-types",
    "m02-floating-point",
    "m02-char-and-boolean",
    "m02-conversions-and-overflow",
    "m02-review",
    "m02-interview",
  ],
  notes: [
    "Declaration, definite assignment, block scope, final constants and var type inference.",
    "The eight primitives overview plus byte, short, int, long and underscored literals.",
    "float vs double, why 0.1 + 0.2 surprises people, NaN and Infinity.",
    "UTF-16 char values, escapes vs Strings, and Java's strict boolean type.",
    "Widening, narrowing casts, expression promotion, overflow and precision loss.",
    "A recap, TipCalculator mini project, a real-world conversion case and a 15-question quiz.",
    "Interview questions on Java primitives, var, casting and overflow, with answers.",
  ],
  aside: [
    "Why String is not in the eight primitives",
    "`String` is a reference class, not a primitive type. You will explore `String` internals in Module 8; for now, remember primitives store raw values directly whereas reference variables hold pointers to objects on the heap.",
  ],
  takeaways: [
    "Module 2 has five lessons, a review with a mini project and 15-question quiz, and an interview-questions page.",
    "Every lesson includes six runnable exercises; tested methods go into the Module 2 practice pack.",
  ],
  next: {
    id: "m02-variables-and-scope",
    connection: "Start with how Java declares variables, enforces definite assignment and limits scope to blocks.",
  },
});

