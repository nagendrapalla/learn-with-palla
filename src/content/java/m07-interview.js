// Java course, Module 7, Interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m07-interview",
  module: 7,
  title: "Module 7 interview questions",
  about: "encapsulation, inheritance, polymorphism, interfaces and sealed classes",
  basic: [
    a("What are Java's four access modifiers and how do they differ?", "basic", [
      "`private` (same class only), package-private / no keyword (same class + same package), `protected` (same package + subclasses even in different packages), and `public` (everywhere).",
    ]),
    a("Why does Java allow extending only one class yet implementing multiple interfaces?", "basic", [
      "Multiple class inheritance creates the **diamond problem** for shared mutable fields and constructor initialization order. Interfaces have no instance state, so implementing multiple interfaces avoids state ambiguity cleanly.",
    ]),
    a("What is the difference between method overloading and method overriding?", "basic", [
      "**Overloading** defines multiple methods with the same name and *different parameter lists* in the same class/hierarchy (resolved at compile time). **Overriding** (`@Override`) redefines an inherited instance method with the *same signature* in a subclass (dispatched at runtime).",
    ]),
    a("What is runtime polymorphism (dynamic method dispatch)?", "basic", [
      "Holding a subtype object in a parent variable (`Shape s = new Circle();`) and calling an overridden method (`s.area()`). The JVM selects which `@Override` body runs based on the actual object created on the heap at runtime, not the variable's declared type.",
    ]),
    a("When do you choose an `abstract class` over an `interface`?", "basic", [
      "Choose an `abstract class` when closely related classes need shared mutable fields, constructors, or protected template helpers along a single inheritance chain. Choose an `interface` to define a capability contract that unrelated classes or `record`s can share.",
    ]),
  ],
  intermediate: [
    a("What happens if you override `equals(Object)` without overriding `hashCode()`?", "intermediate", [
      "Two equal objects may return different `hashCode()` integers from `Object.hashCode()` (memory-derived identity hashes), violating `Object`'s contract and breaking `HashMap` / `HashSet` lookups.",
    ]),
    a("How do `static` methods behave in subclasses compared to instance methods?", "intermediate", [
      "`static` methods are **hidden**, not overridden. Calling `Parent ref = new Child(); ref.staticMethod();` executes `Parent.staticMethod()` based on the variable's compile-time type rather than dynamic dispatch.",
    ]),
    a("What is defensive copying and why does encapsulation sometimes require it?", "intermediate", [
      "If a class stores a mutable field like `int[]` or `Date` and either accepts it directly in a constructor or returns `return this.scores;`, callers keep a reference to mutate private state externally. Defensive copying (`Arrays.copyOf`) on entry and exit prevents that leak.",
    ]),
    a("What happens when a class implements two interfaces that share an identical `default` method signature?", "intermediate", [
      "`javac` refuses to compile with an ambiguity error until the class explicitly overrides the method and chooses or combines behavior (e.g. `return InterfaceA.super.m();`).",
    ]),
    a("How does pattern matching for `instanceof` (Java 16+) improve downcasting?", "intermediate", [
      "Writing `if (obj instanceof String s)` combines the runtime type check and variable binding into one safe step so `s` is already typed as `String` in scope—preventing unchecked `ClassCastException` casts.",
    ], code(`public class PatternDemo {\n    static int lenOrZero(Object o) {\n        return (o instanceof String s) ? s.length() : 0;\n    }\n    public static void main(String[] args) {\n        System.out.println(lenOrZero("java") + " " + lenOrZero(99));\n    }\n}`, "4 0", { filename: "PatternDemo.java" })),
  ],
  advanced: [
    a("What is the fragile base class problem, and why does composition help?", "advanced", [
      "If a subclass overrides methods on a superclass whose internal methods call each other (`addAll` calling `this.add`), seemingly harmless changes to the superclass's internal self-calls silently break or double-execute subclass logic. Composition (`private final Delegate`) wraps behavior without exposing internal self-calls.",
    ]),
    a("How do `sealed` classes/interfaces (Java 17+) interact with pattern `switch` (Java 21+)?", "advanced", [
      "`sealed ... permits ...` enumerates every legal subtype at compile time (`final`, `sealed`, `non-sealed`, or `record`). `javac` then proves `switch` expressions covering all permitted subtypes are exhaustive without requiring a `default` branch.",
    ]),
    a("What are covariant return types, and can parameter types vary similarly on `@Override`?", "advanced", [
      "An overriding method may narrow its **return type** to a subtype of the parent's return type (`Number` -> `Integer`). Parameter types must match *exactly*—changing a parameter type creates an **overload**, not an override.",
    ]),
    a("Why cannot an `interface` declare a `default` method overriding `Object.equals` or `Object.toString`?", "advanced", [
      "Java's class-wins rule gives `java.lang.Object` precedence over interface `default` methods, so an interface default for `equals` or `toString` could never be inherited cleanly by any class.",
    ]),
  ],
  takeaways: [
    "Connect encapsulation, dynamic dispatch, `equals`/`hashCode`, interfaces, `sealed` hierarchies and composition.",
    "Always verify `@Override` signatures and never leak mutable private arrays without defensive copies.",
  ],
  next: {
    id: "m08-overview",
    label: "Next: Module 8 — Strings, Wrappers and Core Utilities",
    connection: "Apply OOP contracts directly to Java's most used built-in classes: immutable Strings, StringBuilder, wrappers, BigDecimal and enums.",
  },
  references: [
    { title: "The Java Language Specification (§8, §9, §15.12)", author: "Oracle", year: 2023, note: "Inheritance, interfaces, sealed classes and dispatch." },
  ],
});

