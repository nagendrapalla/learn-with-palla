// Java course, Module 7 review.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m07-review",
  module: 7,
  title: "Module 7 review: OOP pillars, interfaces and sealed shape billing",
  intro:
    "Check that you can use all four access levels, defend invariants, distinguish overriding from static hiding, apply dynamic dispatch, implement equals/hashCode, and model closed sets with sealed types.",
  objectives: [
    "Summarise all six lessons of Module 7 from memory",
    "Build ShapeReport.java using a sealed interface, records and exhaustive pattern switch",
    "Explain why Java's own JDK authors warned against legacy subclassing traps like Properties/Stack",
    "Score at least 12 out of 15 on the Module 7 assessment",
  ],
  ids: [
    "m07-packages-encapsulation",
    "m07-inheritance-super",
    "m07-polymorphism-object",
    "m07-abstract-and-interfaces",
    "m07-sealed-and-composition",
    "m07-clean-hierarchies",
  ],
  notes: [
    "Default visibility is package-private; protect invariants with private fields and defensive copies.",
    "Single class inheritance via extends/super; @Override marks instance overrides, while static methods hide.",
    "Runtime dynamic dispatch runs subtype @Override; override hashCode with equals; use pattern instanceof.",
    "Abstract classes hold state; interfaces allow multiple capabilities and default/private/static helpers.",
    "Sealed types restrict subtypes (Java 17+) for exhaustive switch (Java 21+); composition avoids fragile base classes.",
    "Keep hierarchies shallow, respect behavioral substitutability and leverage covariant returns.",
  ],
  project: {
    short: "Sealed Shape Area Calculator",
    block: {
      title: "ShapeReport.java",
      goal: "Model a `sealed interface Shape permits Circle, Box` with `record Circle(double r)` and `record Box(double w, double h)`. Read a command (`circle 3` or `box 4 5`) via `Scanner`, dispatch with a Java 21 pattern `switch`, and print area to 2 decimals.",
      requirements: [
        "Declare `sealed interface Shape permits Circle, Box` with two `record` implementations",
        "Compute `double area(Shape s)` using a pattern `switch (s)` expression (no `default` needed!)",
        "Parse space-separated input lines until `done` with `Scanner`",
        "Print each shape's formatted area (`Circle: 28.27` / `Box: 20.00`)",
      ],
      steps: [
        "Declare `sealed interface Shape permits Circle, Box`, `record Circle(double r) implements Shape`, `record Box(double w, double h) implements Shape`.",
        "Write `static double area(Shape s)` returning `switch (s) { case Circle c -> Math.PI * c.r() * c.r(); case Box b -> b.w() * b.h(); };`.",
        "Loop reading tokens with `Scanner` until `done` and format with `printf`.",
      ],
      starter: {
        filename: "ShapeReport.java",
        code: `import java.util.Scanner;\n\n// TODO: sealed interface Shape, records Circle & Box, area(Shape) pattern switch\n\npublic class ShapeReport {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        // TODO: read lines until "done"\n        in.close();\n    }\n}\n`,
      },
      stretch: [
        "Add `record Triangle(double base, double height)` to `permits` and watch the compiler remind you to add it to `switch`.",
        "Sum all computed areas and print `Total: ...` at the end.",
      ],
      solution: {
        filename: "ShapeReport.java",
        stdin: "circle 3\nbox 4 5\ndone\n",
        output: "Circle: 28.27\nBox: 20.00",
        code: `import java.util.Scanner;\n\nsealed interface Shape permits Circle, Box {}\nrecord Circle(double r) implements Shape {}\nrecord Box(double w, double h) implements Shape {}\n\npublic class ShapeReport {\n    static double area(Shape s) {\n        return switch (s) {\n            case Circle c -> Math.PI * c.r() * c.r();\n            case Box b -> b.w() * b.h();\n        };\n    }\n\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        while (true) {\n            String line = in.nextLine().trim();\n            if (line.equals("done")) break;\n            String[] parts = line.split(" ");\n            if (parts[0].equals("circle")) {\n                Shape s = new Circle(Double.parseDouble(parts[1]));\n                System.out.printf("Circle: %.2f%n", area(s));\n            } else if (parts[0].equals("box")) {\n                Shape s = new Box(Double.parseDouble(parts[1]), Double.parseDouble(parts[2]));\n                System.out.printf("Box: %.2f%n", area(s));\n            }\n        }\n        in.close();\n    }\n}`,
      },
      solutionNote:
        "Combining sealed interfaces, records, and exhaustive pattern switch turns data variants into clean, compiler-checked logic.",
    },
  },
  real: {
    lead: "Even early Java standard library classes suffered when inheritance was chosen instead of composition.",
    helps: [
      t("Avoid inheriting unwanted public methods", "If class A extends class B just to reuse a map or array, callers inherit every public method of B—breaking invariants."),
      t("Use Javadoc warnings as lessons", "The JDK's own ArrayDeque Javadoc explicitly advises against legacy Stack because Stack extended Vector!"),
    ],
    title: "Why java.util.Properties and java.util.Stack became classic lessons against misusing extends",
    text: "In Java 1.0, `java.util.Properties` extended `Hashtable<Object, Object>` and `java.util.Stack` extended `Vector`. Because `extends` exposes *every* parent method, callers could invoke `props.put(key, nonStringObject)` bypassing `setProperty(String, String)`, or insert/delete from the middle of a `Stack` via `Vector` index methods! The JDK documentation itself recommends `ArrayDeque` for stacks and warns about non-String keys in `Properties`.",
    takeaway: "Always ask whether subtype truly *is-a* parent in every contract—if you just need a backing list or map internally, hold it as a `private` field (composition).",
    tryIt: [
      "Check why `record User(String name) {}` is implicitly `final`—preventing unexpected subclassing.",
    ],
  },
  quiz: [
    q("concept", "Which visibility does a class or field get if you omit any access modifier (`int count;`)?", [
      "Package-private (accessible only within classes in the exact same package)",
      "protected",
      "public",
      "private",
    ], 0, "Omitting an access keyword yields package-private (default) access."),
    q("concept", "Which access modifier allows visibility inside subclasses even in *different* packages, plus same package?", [
      "protected",
      "default (package-private)",
      "private",
      "final",
    ], 0, "protected grants access to the same package AND subclasses in other packages."),
    q("concept", "What is true when a subclass overrides an instance method vs declares a `static` method with the same signature?", [
      "Instance methods dispatch dynamically on the runtime object; static methods hide and resolve statically by variable type.",
      "Both dispatch dynamically.",
      "Static methods cannot share a name with a parent static method.",
      "Instance methods resolve by variable type.",
    ], 0, "Static methods are never polymorphic—they belong to the class and hide rather than override."),
    q("concept", "If you override `equals(Object o)` on a class, what else MUST you override?", [
      "hashCode(), so equal objects produce identical hash codes",
      "finalize()",
      "clone()",
      "getClass()",
    ], 0, "Equal objects must have equal hashCode() values to obey Object's general contract."),
    q("concept", "When is a `default` method inside an interface used?", [
      "When an implementing class does not provide its own implementation of that method.",
      "Whenever a static field is initialized.",
      "To forbid overriding in subclasses.",
      "Only on abstract classes.",
    ], 0, "Default methods give implementing classes a concrete fallback without breaking existing implementors."),
    q("concept", "Which modifiers are legal on a non-record class that directly extends a `sealed class`?", [
      "final, sealed, or non-sealed",
      "abstract only",
      "private or protected only",
      "static only",
    ], 0, "Permitted subtypes of a sealed type must declare final, sealed, or non-sealed (records are implicitly final)."),
    q("concept", "What is a covariant return type?", [
      "An overriding method declaring a narrower subtype as its return type than the parent method (e.g. Circle instead of Shape).",
      "Returning two values from one method.",
      "Changing parameters in an override.",
      "Returning void from a constructor.",
    ], 0, "Covariance allows overriding methods to return a more specific subtype safely."),

    qs("You write `class Child extends Parent` where `Parent` defines only `Parent(String name)` and no zero-arg constructor.",
      "What happens if `Child` does not explicitly call `super(...)`?", [
        "Compile error: javac inserts super() automatically, which does not exist in Parent.",
        "Java passes null automatically.",
        "Runtime NullPointerException.",
        "Parent(String) is skipped.",
      ], 0, "Every subclass constructor must invoke a valid superclass constructor via super(...) as its first line."),
    qs("A class keeps `private int[] items;` yet writes `public int[] getItems() { return items; }`.",
      "Can external callers still modify the private array?", [
        "Yes! Callers can write obj.getItems()[0] = 999 unless getItems() returns a defensive copy.",
        "No; private prevents array mutation anywhere.",
        "It throws UnsupportedOperationException.",
        "javac blocks returning arrays.",
      ], 0, "private protects the field variable, NOT the heap array's contents once its reference is leaked."),
    qs("A subclass implements two interfaces `A` and `B`, both defining `default void ping() { ... }`.",
      "What does `javac` do?", [
        "Refuses to compile until the class overrides ping() itself (optionally calling A.super.ping() or B.super.ping()).",
        "Silently picks A because it comes first.",
        "Runs both A.ping and B.ping in order.",
        "Throws AmbiguousMethodException at runtime.",
      ], 0, "Java refuses ambiguous multiple default inheritance at compile time."),
    qs("Code calls `if (obj instanceof String s && s.length() > 3)` when `obj` is `null`.",
      "What happens at runtime?", [
        "The condition safely evaluates to false without throwing NullPointerException.",
        "NullPointerException when testing instanceof.",
        "ClassCastException.",
        "javac rejects instanceof on nullable variables.",
      ], 0, "null instanceof AnyType is always false, and short-circuit && skips s.length()."),
    qs("A developer writes `class Stack extends ArrayList` just to borrow `size()` and `isEmpty()` quickly.",
      "Why is composition (`private final List` inside `Stack`) safer?", [
        "Extending exposes all ArrayList methods like add(0, item) and get(i), letting callers violate LIFO stack invariants.",
        "Inheritance uses twice as much RAM.",
        "ArrayList is final and cannot be extended.",
        "Composition runs 10x faster at runtime.",
      ], 0, "Composition hides internal representation and exposes only stack operations."),

    q("advanced", "How does `java.lang.Object.getClass()` differ from `instanceof`?", [
      "o.getClass() == Foo.class matches ONLY exact runtime class Foo (false for subclasses), whereas o instanceof Foo matches Foo and any subtype.",
      "getClass() returns compile-time variable type.",
      "instanceof returns false for subclasses.",
      "They are completely identical.",
    ], 0, "instanceof honors subtype polymorphism; exact getClass() comparison rejects subclasses."),
    q("advanced", "Why can't an interface define `default boolean equals(Object o)`?", [
      "Java forbids interfaces from providing default implementations of Object's methods (equals, hashCode, toString) because class hierarchy methods always take precedence.",
      "equals cannot be overridden in Java.",
      "Object is a sealed class.",
      "Interfaces cannot take Object parameters.",
    ], 0, "JLS §9.4.1.2 forbids interface default methods with the same signature as Object's public methods."),
    q("advanced", "Why does a `switch (shape)` over a `sealed interface Shape permits Circle, Rect` NOT need a `default` branch in Java 21+?", [
      "Because sealed guarantees no other subtype can exist, javac proves at compile time that covering Circle and Rect is already exhaustive.",
      "Because all switch expressions treat missing arms as null.",
      "Because records cannot have default values.",
      "Because javac adds throw AssertionError silently unless default is absent.",
    ], 0, "Sealed type exhaustiveness (Java 21 JEP 441) gives compile-time completeness checking."),
  ],
  takeaways: [
    "Protect invariants with `private` + defensive copies, and favor composition over fragile inheritance.",
    "Distinguish dynamic dispatch (`@Override`) from static hiding, obey `equals`/`hashCode`, and use `sealed` + pattern `switch` for closed variants.",
  ],
  next: {
    id: "m07-interview",
    label: "Next: Module 7 interview questions",
    connection: "Practise explaining encapsulation, dynamic dispatch, abstract vs interface and sealed types out loud.",
  },
  references: [
    { title: "Effective Java (3rd ed.), Items 15, 18, 50", author: "Joshua Bloch", year: 2018, note: "Encapsulation, composition over inheritance and defensive copying." },
    { title: "JEP 409 & JEP 441", author: "OpenJDK", year: 2023, note: "Sealed classes and exhaustive pattern switch." },
  ],
});

