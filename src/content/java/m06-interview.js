// Java course, Module 6, Interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m06-interview",
  module: 6,
  title: "Module 6 interview questions",
  about: "classes, pass-by-value semantics, constructors, static init and records",
  basic: [
    a("What is the difference between a class and an object?", "basic", [
      "A **class** is a blueprint defining fields and methods. An **object** is a concrete runtime instance created on the heap with `new` holding its own instance field values.",
    ]),
    a("When does Java generate a default no-argument constructor, and when does it stop?", "basic", [
      "`javac` generates a no-arg default constructor **only if you declare zero constructors** in the class. As soon as you add any constructor—even one with parameters—the implicit no-arg constructor disappears unless you declare it yourself.",
    ]),
    a("What are the two rules for constructor syntax?", "basic", [
      "Its name must match the class name identically, and it has **no return type** (not even `void`).",
    ]),
    a("What does `this` mean inside a constructor or instance method?", "basic", [
      "`this` refers to the current object instance on which the method or constructor was invoked (`this.name = name;`). Inside a constructor, `this(...)` delegates to another overloaded constructor in the same class and must be statement #1.",
    ]),
    a("Why does a local variable fail if uninitialized while a class field prints `0` or `null`?", "basic", [
      "Heap object fields and static fields automatically receive safe zero/false/null defaults upon allocation or class preparation. Method-local variables live on the stack and obey compile-time definite assignment instead.",
    ]),
  ],
  intermediate: [
    a("Is Java pass-by-value or pass-by-reference for objects?", "intermediate", [
      "**Strictly pass-by-value.** For primitives, the number itself is copied. For objects, the **reference value** (pointer to the heap object) is copied—so the method can mutate the object's fields (`box.x = 5`), yet reassigning the parameter (`box = new Box()`) leaves the caller's variable unchanged.",
    ], code(`class Holder { int v = 1; }\npublic class RefCheck {\n    static void test(Holder h) { h.v = 2; h = new Holder(); h.v = 9; }\n    public static void main(String[] args) {\n        Holder x = new Holder();\n        test(x);\n        System.out.println(x.v);\n    }\n}`, "2", { filename: "RefCheck.java" })),
    a("Why cannot a `static` method directly access an instance field?", "intermediate", [
      "`static` methods belong to the class itself rather than any instance, so there is no `this` reference pointing to an object's heap fields. Pass an object reference or create an instance to read instance fields.",
    ]),
    a("What is the initialization order of static initializers, instance initializers and constructors?", "intermediate", [
      "First (once per class load): `static` fields and `static { }` blocks in top-to-bottom source order. Second (on every `new`): instance fields and `{ }` initializer blocks in source order. Third: the constructor body.",
    ]),
    a("What does `record` generate for you automatically in Java 16+?", "intermediate", [
      "A `private final` field per component, a canonical constructor, public accessor methods named after the components (`point.x()`, no `get` prefix), plus value-based `equals`, `hashCode` and `toString`.",
    ]),
    a("How do you validate or normalize fields in a `record` without rewriting the full constructor header?", "intermediate", [
      "Use a **compact constructor** (`Point { if (x < 0) x = 0; }`). You reassign parameters cleanly without repeating parameter types or writing `this.x = x;`—`javac` assigns all fields after your checks.",
    ]),
  ],
  advanced: [
    a("In method overloading, if `void f(long x)` and `void f(Integer x)` both exist, which wins for `f(5)`?", "advanced", [
      "`f(long)` wins. JLS §15.12.2 resolves overloads in phases: exact match & widening *without* boxing run in Phase 1 before boxing/unboxing is even considered (Phase 2) and before varargs (Phase 3).",
    ]),
    a("When is an object eligible for Garbage Collection in Java?", "advanced", [
      "When it is no longer reachable along any chain of strong references from live GC roots (such as stack local variables, active threads, or static fields)—including cyclic islands of objects referencing only each other.",
    ]),
    a("Why is `finalize()` deprecated for removal in Java 18+ (JEP 421)?", "advanced", [
      "`finalize()` runs at unpredictable GC times (or never), can accidentally resurrect dead objects, hurts GC throughput, and lacks exception safety. Deterministic resource cleanup uses `try-with-resources` (`AutoCloseable`), while native handle fallback uses `java.lang.ref.Cleaner`.",
    ]),
    a("Can a `record` have mutable state or extend another class?", "advanced", [
      "A `record` implicitly extends `java.lang.Record` and is `final`, so it cannot extend another class (though it may implement interfaces). Its component fields are `final` (shallowly immutable), and adding mutable instance fields is forbidden (only static fields are permitted).",
    ]),
  ],
  takeaways: [
    "Pass-by-value copies object references, never caller variables.",
    "Use `this(...)`, understand static-once -> instance-per-new init order, and leverage `record` for immutable data.",
  ],
  next: {
    id: "m07-overview",
    label: "Next: Module 7 — OOP Pillars and Interfaces",
    connection: "Step up from single classes to packages, encapsulation, inheritance, runtime polymorphism, abstract classes, interfaces and sealed hierarchies.",
  },
  references: [
    { title: "The Java Language Specification (§8, §12, §15.12.2)", author: "Oracle", year: 2023, note: "Classes, initialization, overload resolution and records." },
  ],
});

