// Java course, Module 6 review.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m06-review",
  module: 6,
  title: "Module 6 review: classes, constructors, records and library card",
  intro:
    "Check that you can model types with classes and records, trace Java's pass-by-value semantics on primitives and references, and predict static vs instance initialization order.",
  objectives: [
    "Summarise all five lessons of Module 6 from memory",
    "Build LibraryApp.java combining a class with constructors and interactive status updates",
    "Explain why pass-by-value reference copying confuses developers switching from C++",
    "Score at least 12 out of 15 on the Module 6 assessment",
  ],
  ids: [
    "m06-classes-objects",
    "m06-methods-and-passing",
    "m06-constructors-overloading",
    "m06-static-and-init",
    "m06-records-and-lifecycle",
  ],
  notes: [
    "Classes are blueprints; new creates heap instances with 0/false/null field defaults and aliasing risks.",
    "Java is always pass-by-value: object arguments copy references, allowing field mutation without rebinding caller variables.",
    "Constructors have no return type, chain via this(...), and overloads match exact -> widen -> box -> varargs.",
    "Static members belong to the class once; static init runs before per-object instance init and constructors.",
    "Records (Java 16+) deliver immutable data carriers cleanly; GC tracks reachability and finalize() is deprecated for removal.",
  ],
  project: {
    short: "Library Book Tracker",
    block: {
      title: "LibraryApp.java",
      goal: "Create a `Book` class with `title`, `author`, and `available` status (default `true`), constructors, and `borrow()` / `summary()` methods. Read a title, author, and action (`borrow` or `keep`) from `Scanner` and print the final book summary.",
      requirements: [
        "Define `class Book` with fields `title`, `author`, and `boolean available`",
        "Provide `Book(String title, String author)` setting `this.available = true`",
        "Add `boolean borrow()` (returns `false` if already checked out; otherwise marks unavailable and returns `true`) and `String summary()`",
        "Read input with `Scanner` and print exact `summary()` status",
      ],
      steps: [
        "Write `class Book` with its fields, 2-arg constructor, `borrow()`, and `summary()`.",
        "In `LibraryApp.main`, read title, author, and action.",
        "Call `book.borrow()` when action equals `\"borrow\"`, then print `book.summary()`.",
      ],
      starter: {
        filename: "LibraryApp.java",
        code: `import java.util.Scanner;\n\nclass Book {\n    // TODO: fields, constructor, borrow(), summary()\n}\n\npublic class LibraryApp {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        // TODO: read title, author, action and print summary\n        in.close();\n    }\n}\n`,
      },
      stretch: [
        "Add an overloaded `Book(String title)` constructor chaining `this(title, \"Unknown\")`.",
        "Track `static int totalBooks` across every created `Book`.",
      ],
      solution: {
        filename: "LibraryApp.java",
        stdin: "Effective Java\nJoshua Bloch\nborrow\n",
        output: "Effective Java by Joshua Bloch [checked out]",
        code: `import java.util.Scanner;\n\nclass Book {\n    String title;\n    String author;\n    boolean available;\n\n    Book(String title, String author) {\n        this.title = title;\n        this.author = author;\n        this.available = true;\n    }\n\n    boolean borrow() {\n        if (!available) return false;\n        available = false;\n        return true;\n    }\n\n    String summary() {\n        return title + " by " + author + (available ? " [available]" : " [checked out]");\n    }\n}\n\npublic class LibraryApp {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        String title = in.nextLine().trim();\n        String author = in.nextLine().trim();\n        String action = in.nextLine().trim();\n\n        Book book = new Book(title, author);\n        if (action.equals("borrow")) {\n            book.borrow();\n        }\n        System.out.println(book.summary());\n        in.close();\n    }\n}`,
      },
      solutionNote:
        "Notice how putting state transitions (borrow()) and formatting (summary()) directly on Book keeps main short and prevents inconsistent available flags.",
    },
  },
  real: {
    lead: "Replacing verbose POJO boilerplate with records removes whole categories of stale equals/hashCode bugs.",
    helps: [
      t("Prevent forgotten fields in equals/hashCode", "When developers add a field to a manual data class and forget to update equals/hashCode, Maps and Sets silently break; record updates both automatically."),
      t("Enforce valid data once at construction", "A compact constructor validates inputs before the object can ever exist in an invalid state."),
    ],
    title: "How Java 16 Records (JEP 395) cured data-class boilerplate and stale equals bugs",
    text: "Before Java 16 (2021), modeling an immutable pair or API payload meant maintaining private final fields, a constructor, getters, `equals()`, `hashCode()`, and `toString()`—dozens of lines where forgetting one field inside `equals()` or `hashCode()` caused subtle lookup bugs. JEP 395 standardized `record` directly in the language and `javac`, guaranteeing consistent structural equality, readable `toString()` output, and compact constructor validation in a few lines.",
    takeaway: "Reach for `record` whenever a type's identity and meaning are simply its immutable components.",
    tryIt: [
      "Declare `record User(String name, int age) {}` in JShell and test `new User(\"Sam\", 22).equals(new User(\"Sam\", 22))`.",
    ],
  },
  quiz: [
    q("concept", "What happens to the implicit no-argument constructor as soon as you add `Book(String title)`?", [
      "javac stops generating the implicit no-arg constructor, so new Book() fails unless you declare Book() explicitly.",
      "javac keeps generating Book() automatically.",
      "Book(String title) becomes private.",
      "new Book() works only inside main.",
    ], 0, "The compiler only generates a default no-arg constructor when a class defines zero explicit constructors."),
    q("concept", "What is true of Java parameter passing for object arguments like `swapBoxes(Box a, Box b)`?", [
      "Java passes copies of the object references by value, so reassigning parameters a = b never affects caller variables.",
      "Java passes objects by reference so a = b swaps the caller's variables.",
      "Java clones the entire object on every method call.",
      "Object fields cannot be changed inside methods.",
    ], 0, "Copying the reference allows mutating fields of the same heap object, not rebinding caller variables."),
    q("concept", "Which rule governs calling `this(...)` inside a constructor?", [
      "It must be the very first statement inside the constructor, and a constructor cannot call both this(...) and super(...).",
      "It can appear anywhere after field validation.",
      "It takes a void return type.",
      "It runs only for static fields.",
    ], 0, "Constructor delegation via this(...) must be statement #1."),
    q("concept", "Which overload resolution sequence does `javac` try from highest priority to lowest?", [
      "Exact match -> primitive widening -> autoboxing -> varargs",
      "Varargs -> autoboxing -> widening -> exact match",
      "Autoboxing -> exact match -> widening -> varargs",
      "Widening -> varargs -> exact match -> autoboxing",
    ], 0, "Java prefers exact types, then primitive widening, then autoboxing, and varargs last."),
    q("concept", "When does a `static { ... }` block run?", [
      "Once when the JVM first initializes the class, before any constructor or instance block.",
      "Every time you call new ClassName().",
      "After every constructor finishes.",
      "Only when main calls System.gc().",
    ], 0, "Static initializers run once per class initialization."),
    q("concept", "How do you read component `x` on `record Point(int x, int y)`?", [
      "p.x()",
      "p.getX()",
      "p.x without parentheses from outside",
      "Point.x(p)",
    ], 0, "Records generate accessor methods named identically to each component (p.x())."),
    q("concept", "Why was `Object.finalize()` deprecated for removal in Java 18 (JEP 421)?", [
      "Unpredictable timing, GC overhead, and object resurrection bugs; use try-with-resources or Cleaner instead.",
      "Because Java stopped using garbage collection.",
      "Because constructors now replace finalize().",
      "Because records cannot have methods.",
    ], 0, "Finalizers run asynchronously at unpredictable times and undermine safe resource cleanup."),

    qs("You write `void Product(String name) { this.name = name; }` inside `class Product` and then call `new Product(\"Pen\")`.",
      "What does `javac` report?", [
        "Compile error: constructor Product(String) is undefined because void turned it into an ordinary method.",
        "It works cleanly.",
        "NullPointerException at runtime.",
        "Warning only.",
      ], 0, "Adding a return type (even void) creates a regular method rather than a constructor."),
    qs("Inside `void setAge(int age)`, a developer writes `age = age;` instead of `this.age = age;`.",
      "What value does `person.age` have after calling `person.setAge(25)` on a fresh `Person`?", [
        "0 (the field's default value, unchanged because the parameter assigned to itself).",
        "25",
        "Compile error",
        "NullPointerException",
      ], 0, "Parameter age shadows field age, so age = age assigns the local parameter to itself."),
    qs("Inside a `static` helper method, you try to read `this.count` (where `count` is a non-static instance field).",
      "Why does `javac` reject this?", [
        "Static methods belong to the class and have no `this` object instance.",
        "Static methods cannot return ints.",
        "Instance fields can only be read inside constructors.",
        "You must declare the method public first.",
      ], 0, "Static context has no receiver object (`this`). Pass an instance or make the field static if class-wide."),
    qs("A `record Email(String addr)` defines a compact constructor `Email { this.addr = addr.trim(); }`.",
      "What does `javac` report?", [
        "Compile error: cannot assign final field this.addr explicitly inside a compact constructor (write addr = addr.trim();).",
        "It compiles and trims addr cleanly.",
        "Runtime IllegalArgumentException.",
        "NullPointerException.",
      ], 0, "Compact constructors mutate the implicit parameter (`addr = ...`), and javac generates `this.addr = addr` at the end."),
    qs("Two lines run: `User a = new User(\"Ana\"); User b = new User(\"Raj\"); a = null;`.",
      "Which object is now eligible for Garbage Collection?", [
        "Ana's User object (assuming no other live variable holds a reference to it).",
        "Both objects.",
        "Raj's User object.",
        "Neither until the JVM exits.",
      ], 0, "Setting a = null drops the last reachable reference to Ana's User object."),

    q("advanced", "In a class with a static field initializer, a static block, an instance initializer block, and a constructor, what runs when `new MyClass()` runs for the *second* time?", [
      "Only the instance field/block initializers followed by the constructor (static parts already ran once).",
      "All four parts run again in full.",
      "Only the constructor runs.",
      "Instance blocks run after the constructor.",
    ], 0, "Static fields and static blocks run only once when the class initializes."),
    q("advanced", "Can a `record` extend another class with `extends`?", [
      "No; every record implicitly extends java.lang.Record and is final (though it can implement interfaces).",
      "Yes, any regular class.",
      "Yes, if the superclass is final.",
      "Only if it has zero components.",
    ], 0, "Records are implicitly final and extend java.lang.Record, though they can implement interfaces."),
    q("advanced", "Which is true about two methods `void log(Integer x)` and `void log(long x)` when called with `log(5)` (`int` literal)?", [
      "log(long) wins because primitive widening outranks autoboxing in Java overload resolution.",
      "log(Integer) wins because Integer wraps int.",
      "Compile error: ambiguous call.",
      "Runtime ClassCastException.",
    ], 0, "Widening (int -> long) has higher overload priority than autoboxing (int -> Integer)."),
  ],
  takeaways: [
    "Java is pass-by-value; constructors guarantee valid initial state; `static` belongs to the class.",
    "Use `record` (Java 16+) for immutable data with compact validation.",
  ],
  next: {
    id: "m06-interview",
    label: "Next: Module 6 interview questions",
    connection: "Practise answering pass-by-value, constructor chaining, static init and record questions out loud.",
  },
  references: [
    { title: "JEP 395: Records", author: "OpenJDK", year: 2021, note: "Canonical vs compact constructors, generated methods and final rules." },
    { title: "JEP 421: Deprecate Finalization for Removal", author: "OpenJDK", year: 2022, note: "Rationale against finalize()." },
  ],
});
