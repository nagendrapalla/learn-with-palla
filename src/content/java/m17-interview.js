// Java course, Module 17, Interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m17-interview",
  module: 17,
  title: "Module 17 interview questions",
  about: "Regex ReDoS & anchors, annotation RetentionPolicy, Reflection encapsulation and MethodHandles",
  basic: [
    a("Why shouldn't you call `String.matches(regex)` inside a tight loop?", "basic", [
      "`String.matches` calls `Pattern.compile(regex)` on every single invocation, rebuilding the regex automaton and allocating memory each time. Hoist `Pattern.compile` into a `private static final Pattern` (which is thread-safe) and create `Matcher`s from it.",
    ]),
    a("What is the difference between `Matcher.matches()` and `Matcher.find()`?", "basic", [
      "`matches()` tries to match the **entire** input sequence from index 0 to end. `find()` scans forward for the next matching substring anywhere in the text.",
    ]),
    a("What happens if you create a custom annotation without specifying `@Retention`?", "basic", [
      "Java defaults to `RetentionPolicy.CLASS`, meaning the annotation stays in the `.class` file for bytecode tools, but is **invisible at runtime** (`getAnnotation(...)` returns `null`). Add `@Retention(RetentionPolicy.RUNTIME)` for runtime reflection.",
    ]),
    a("What is the difference between `Class.getMethods()` and `Class.getDeclaredMethods()`?", "basic", [
      "`getMethods()` returns all `public` methods on the class **and its superclasses/interfaces** (including `Object`). `getDeclaredMethods()` returns methods of **all visibilities** (`public`, `protected`, package-private, `private`) declared directly on that single class.",
    ]),
  ],
  intermediate: [
    a("What is ReDoS (catastrophic backtracking) in `java.util.regex` and how do you fix it?", "intermediate", [
      "Java's `Pattern` uses a backtracking NFA engine. Nested ambiguous quantifiers like `(a+)+b` explore `O(2^n)` permutations when failing near the end of input, pinning a CPU core. Eliminate nested quantifiers, use explicit negated character classes (`[^x]+`), or switch to possessive quantifiers (`a++b`) so invalid input fails linearly.",
    ]),
    a("Why does `Method.invoke(...)` throw `InvocationTargetException` instead of the underlying exception?", "intermediate", [
      "Reflection separates reflective invocation failures (`IllegalAccessException`, `IllegalArgumentException`) from exceptions thrown inside the invoked target body (`InvocationTargetException`). Unwrap `e.getCause()` to handle the real business exception cleanly.",
    ]),
    a("Why should you avoid calling `proxy.toString()` inside a dynamic proxy `InvocationHandler`?", "intermediate", [
      "Every method call on `proxy`—including `toString()`, `equals()` and `hashCode()`—dispatches right back into `InvocationHandler.invoke(...)`, triggering infinite recursion (`StackOverflowError`). Delegate to `target` or handle `Object.class` methods specially.",
    ]),
    a("How do Java 16+ records simplify runtime inspection compared to plain classes?", "intermediate", [
      "`Class.getRecordComponents()` exposes canonical component names, types, annotations (`ElementType.RECORD_COMPONENT`) and public accessor `Method`s without ever needing `setAccessible(true)` on private fields.",
    ], code(`public class RecInspect {\n    record Item(String sku, int qty) {}\n    public static void main(String[] args) {\n        for (var rc : Item.class.getRecordComponents()) System.out.print(rc.getName() + " ");\n    }\n}`, "sku qty ", { filename: "RecInspect.java" })),
  ],
  advanced: [
    a("How do strong encapsulation (`--add-opens`) and JEP 500 impact reflection in modern Java?", "advanced", [
      "Since Java 16/17 (JEP 396/403), `setAccessible(true)` fails with `InaccessibleObjectException` across module boundaries (like `java.base`) unless explicitly opened via `--add-opens`. Furthermore, Java 26 (JEP 500) warns when reflectively mutating `final` fields because altering `final` state violates JMM freeze safety and JIT constant folding.",
    ]),
    a("Compare `java.lang.reflect.Method` vs `java.lang.invoke.MethodHandle`.", "advanced", [
      "`Method` checks caller accessibility on each `.invoke(...)` call and boxes primitive arguments/varargs every time unless optimized heavily by inflation. `MethodHandle` validates access once at `MethodHandles.lookup()` creation and encodes exact unboxed signatures in `MethodType`, allowing `static final MethodHandle` calls via `invokeExact` to JIT-inline nearly identically to direct method calls.",
    ]),
  ],
  takeaways: [
    "Pre-compile safe regexes, mark runtime annotations explicitly, respect strong encapsulation, and prefer direct contracts or `MethodHandles` over intrusive reflection.",
  ],
  next: {
    id: "m18-overview",
    label: "Next: Module 18 — Core Java Networking",
    connection: "Move from runtime metadata to TCP/UDP sockets, HttpClient sync/async APIs and Java's Simple Web Server.",
  },
  references: [
    { title: "Java API Documentation — Pattern, Annotation, Reflection & MethodHandles", author: "Oracle", year: 2025, note: "Core Java metadata and dynamic dispatch specifications." },
  ],
});

