// Java course, Module 13 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m13-overview",
  module: 13,
  title: "Module 13: Functional Programming — Lambdas, Functional Interfaces and Method References",
  subtitle: "Target typing, effectively final capture, java.util.function, composition, method references and invokedynamic",
  intro:
    "Java 8 transformed Java APIs by letting you pass behavior as concise functions rather than verbose anonymous inner classes. Understanding functional interfaces, effectively final capture, primitive specializations and invokedynamic prepares you directly for the Stream API.",
  objectives: [
    "Identify valid @FunctionalInterface SAM types and write concise lambdas using target typing and Java 11 var",
    "Distinguish anonymous inner classes from lambdas (including lexical `this` binding)",
    "Explain effectively final local-variable capture vs instance/static field capture",
    "Use standard java.util.function interfaces (including primitive specializations) and compose them",
    "Convert lambdas cleanly to all four method-reference forms and explain LambdaMetafactory",
  ],
  fits:
    "Module 12 passed Comparators into sort; Module 13 unlocks the full functional-programming toolkit that drives Stream pipelines and CompletableFuture in Modules 14 and 25.",
  before: ["m12-review"],
  beforeNotes: ["Remember Comparator<T> and removeIf from Module 12—both are functional interfaces!"],
  ids: [
    "m13-lambdas-target-typing",
    "m13-capture-and-standard-fi",
    "m13-primitives-composition",
    "m13-method-refs-indify",
    "m13-review",
    "m13-interview",
  ],
  notes: [
    "Behavior parameterization, @FunctionalInterface, anonymous class vs lambda `this`, target typing and var.",
    "Effectively final local capture, Predicate, Function, Consumer, Supplier, Operators and Bi-variants.",
    "IntPredicate/ToIntFunction/IntSupplier avoiding boxing, and andThen/compose/and/or/negate composition.",
    "Four method-reference kinds (static, bound, unbound, constructor) and invokedynamic / LambdaMetafactory.",
    "A recap, FilterPipeline mini project, invokedynamic lambda performance case and a 15-question quiz.",
    "Interview questions on @FunctionalInterface, effectively final, boxing interfaces and method references.",
  ],
  aside: [
    "Why lambdas are NOT syntactic sugar for anonymous inner classes",
    "Unlike an anonymous inner class, a lambda compiles via `invokedynamic` + `LambdaMetafactory`, avoids generating extra `.class` files on disk, and binds `this` to the enclosing class!",
  ],
  takeaways: [
    "Module 13 has four lessons, a review with mini project and quiz, and an interview-questions page.",
    "Tested methods go into the Module 13 practice pack.",
  ],
  next: {
    id: "m13-lambdas-target-typing",
    connection: "Start with behavior parameterization, @FunctionalInterface and target typing.",
  },
});

