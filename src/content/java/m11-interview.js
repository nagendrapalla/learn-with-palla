// Java course, Module 11, Interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m11-interview",
  module: 11,
  title: "Module 11 interview questions",
  about: "Java generics, invariance, PECS, type erasure and bridge methods",
  basic: [
    a("Why were generics added to Java, and how do they improve safety?", "basic", [
      "Before Java 5, collections held `Object`, requiring manual casts at every read and turning type mistakes into runtime `ClassCastException` crashes. Generics parameterize classes and methods (`List<String>`) so `javac` checks element types at compile time and inserts casts automatically.",
    ]),
    a("Why can you not write `List<int>` in Java?", "basic", [
      "Because generics compile via type erasure to `Object` (or bounds), type arguments must be reference types (`List<Integer>`), never primitives (`int`, `double`).",
    ]),
    a("What is the diamond operator `<>`?", "basic", [
      "Introduced in Java 7, `<>` lets `javac` infer constructor type arguments from context (`List<String> list = new ArrayList<>();`) while still maintaining full generic checking—unlike raw `new ArrayList()`, which drops generics.",
    ]),
    a("Why is `List<Integer>` NOT a subtype of `List<Number>` even though `Integer` extends `Number`?", "basic", [
      "Because generics are **invariant**. If `List<Integer>` were assignable to `List<Number>`, you could call `nums.add(3.14)` through the `List<Number>` alias and silently corrupt a `List<Integer>`. Use `List<? extends Number>` for read-only polymorphism.",
    ]),
  ],
  intermediate: [
    a("Explain PECS (`? extends T` vs `? super T`) with a concrete example.", "intermediate", [
      "**Producer Extends, Consumer Super.** If a parameter *produces* `T` values that you read out (`sum(List<? extends Number> src)`), use `? extends`. If a parameter *consumes* `T` values that you write into it (`addInts(List<? super Integer> dst)`), use `? super`.",
    ], code(`import java.util.*;\npublic class PecsCopyEx {\n    public static void main(String[] args) {\n        List<Integer> src = List.of(1, 2);\n        List<Number> dst = new ArrayList<>(Arrays.asList(0, 0));\n        Collections.copy(dst, src);\n        System.out.println(dst);\n    }\n}`, "[1, 2]", { filename: "PecsCopyEx.java" })),
    a("Why can't you call `list.add(x)` on a `List<? extends Number>` (except `null`), and why does reading from `List<? super Integer>` return `Object`?", "intermediate", [
      "`List<? extends Number>` could actually be a `List<Double>` at runtime, so adding an `Integer` isn't safe. Conversely, `List<? super Integer>` could be a `List<Object>`, so writing an `Integer` is safe while reading guarantees only `Object`.",
    ]),
    a("How does type erasure work in Java?", "intermediate", [
      "During compilation, `javac` replaces unbounded `<T>` with `Object` (and `<T extends B>` with `B`), inserts synthetic `(Type)` casts where generic values are read, and removes type arguments so `List<String>` and `List<Integer>` become the single runtime class `List`.",
    ]),
    a("Why can't you write `new T()`, `new T[10]`, or `x instanceof List<String>`?", "intermediate", [
      "All three require knowing `T` at runtime, which type erasure removes. Use a `Supplier<T>` factory for creation, `List<T>` instead of `T[]`, and `x instanceof List<?>` for runtime list checks.",
    ]),
  ],
  advanced: [
    a("What is a synthetic bridge method, and why does type erasure need it?", "advanced", [
      "When a class implements or extends a parameterized type (like `class MyComp implements Comparable<MyComp>` with `compareTo(MyComp)`), after erasure the interface expects `compareTo(Object)`. `javac` synthesizes a bridge method `public int compareTo(Object o) { return compareTo((MyComp) o); }` so polymorphic calls dispatch cleanly.",
    ]),
    a("What is heap pollution, and when is `@SafeVarargs` truly safe?", "advanced", [
      "**Heap pollution** occurs when a parameterized variable refers to an object not of that type (often via raw types or generic varargs arrays). `@SafeVarargs` is safe *only* when the varargs method neither stores elements into nor leaks a reference to the underlying varargs array (and is `static`, `final`, or `private`).",
    ]),
    a("What is wildcard capture?", "advanced", [
      "When a method receives `List<?>` and needs to temporarily name `?` (for instance `T tmp = list.get(i); list.set(i, list.get(j));`), passing `list` into a private generic helper `<T> void helper(List<T> list, ...)` lets `javac` bind `?` to `T` for the call safely.",
    ]),
    a("Why can't a generic class `Box<T>` declare a `static T value;` field?", "advanced", [
      "`static` fields belong to the single runtime erased class `Box` shared across `Box<String>` and `Box<Integer>`, so `T` does not exist at static scope. Static *methods* may declare their own `<U> static U helper(...)` parameter instead.",
    ]),
  ],
  takeaways: [
    "Remember invariance, PECS, erasure casts + bridge methods, and why runtime `new T()` / `instanceof List<String>` fail.",
  ],
  next: {
    id: "m12-overview",
    label: "Next: Module 12 — Collections Framework",
    connection: "Apply generics directly across Java's Collection, SequencedCollection, Set, Queue, Deque and Map implementations.",
  },
  references: [
    { title: "The Java Language Specification — Generics (§4.5, §4.6) & Effective Java Ch. 5", author: "Oracle / Joshua Bloch", year: 2023, note: "Type erasure, bridge methods and wildcards." },
  ],
});

