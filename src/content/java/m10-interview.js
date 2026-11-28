// Java course, Module 10, Interview questions: Level 1 Beginner Java synthesis.
import { interview, a } from "./_kit.js";

export default interview({
  id: "m10-interview",
  module: 10,
  title: "Module 10 interview questions: Beginner Java synthesis",
  about: "program structure, data modeling, defensive design and Beginner Core Java trade-offs",
  basic: [
    a("Why separate domain logic (like `BankAccount` or `calculate`) from the `Scanner` input loop?", "basic", [
      "Separating business logic and invariant validation into methods/classes keeps `main` readable and lets you test rules directly in unit checks without feeding simulated keyboard lines for every edge case.",
    ]),
    a("When building a console menu with fixed commands, why prefer `enum` + modern `switch`?", "basic", [
      "`enum` constrains valid choices at compile time instead of loose integers or magic strings, and arrow `switch` removes `break` fall-through bugs while checking exhaustiveness.",
    ]),
    a("Why choose `record` for data entries like `Student` or `Expense` while using a regular `class` for `BankAccount`?", "basic", [
      "`Student` and `Expense` represent immutable facts/snapshots (`record` gives compact validation, `equals`, `hashCode`, `toString` automatically). `BankAccount` owns mutable encapsulated state (`balance` + audit log) evolving safely through controlled methods.",
    ]),
    a("How can you make programs using `Random` repeatable during testing?", "basic", [
      "Inject the target or accept a `Random` seed (`new Random(seed)`) in a helper method while passing `new Random()` in production gameplay.",
    ]),
  ],
  intermediate: [
    a("Why do several Level 1 projects clear freed tail array slots to `null` after shifting elements on `remove`?", "intermediate", [
      "If you only decrement `size--` without setting `entries[size] = null`, the backing array retains an obsolete object reference past `size`, preventing the garbage collector from reclaiming removed objects.",
    ]),
    a("Why construct `BigDecimal` from trimmed `String` tokens and store scale `2` with `RoundingMode.HALF_UP` in `ExpenseTracker` and `BankApp`?", "intermediate", [
      "Converting user input via `double` introduces binary IEEE 754 representation drift (`0.1 + 0.2 != 0.3`). Parsing `new BigDecimal(raw)` keeps every cent exact.",
    ]),
    a("How did you protect `Question.options()` in the Quiz Engine from external mutation even inside an immutable `record`?", "intermediate", [
      "`final String[] options` inside a `record` stops reassigning the array reference, NOT mutating elements `options[0] = \"x\"`. Adding `Arrays.copyOf` in both the compact constructor and the `options()` accessor makes `Question` deeply safe.",
    ]),
    a("Why use `try (Scanner in = new Scanner(System.in))` cleanly at top-level `main` rather than opening multiple `Scanner(System.in)` inside helper methods?", "intermediate", [
      "Closing a `Scanner` closes its underlying `InputStream` (`System.in`), which cannot be reopened cleanly in the same JVM process. Opening one `Scanner` at `main` and passing it into helpers avoids premature stream closure.",
    ]),
  ],
  advanced: [
    a("What distinguishes a defensive check throwing `IllegalArgumentException` from a domain check throwing a custom exception like `InsufficientFundsException`?", "advanced", [
      "`IllegalArgumentException` signals the caller violated a method precondition (e.g. negative deposit amount `-10`). `InsufficientFundsException` signals a valid request (`withdraw 200`) failed due to business state—giving callers a catchable semantic type with domain context.",
    ]),
    a("When growing a plain `Object[]` manually via `Arrays.copyOf(arr, arr.length * 2)`, why double capacity instead of growing by `+1`?", "advanced", [
      "Growing by `+1` copies $1 + 2 + \\dots + n = O(n^2)$ elements across $n$ insertions. Doubling capacity spreads the occasional copy across exponentially larger batches, achieving $O(1)$ amortized insertion—the exact strategy used internally by `ArrayList` (Module 22).",
    ]),
    a("How do `sealed interface` + `record` + pattern `switch` work together compared to classic `if (x instanceof ...)` chains?", "advanced", [
      "A `sealed interface` declares the closed set of permitted variants upfront so `javac` checks `switch` completeness at compile time without needing fragile catch-all `else` / `default` branches when a new variant is added.",
    ]),
  ],
  takeaways: [
    "Good Beginner Java pairs immutable `record`s, `enum`s and `BigDecimal` with clean encapsulation, explicit exceptions and separated I/O.",
    "You are ready to advance to Level 2 (Generics, Collections, Streams, `java.time`, NIO.2, Networking and JDBC).",
  ],
  next: {
    id: "m11-overview",
    label: "Next: Level 2 (Intermediate Java) once published",
    connection: "Module 10 finishes Level 1: Beginner Java. Next in the curriculum is Module 11: Generics and Type Safety.",
  },
  references: [
    { title: "Effective Java (3rd ed.)", author: "Joshua Bloch", year: 2018, note: "Core Java best practices underlying every Level 1 project." },
  ],
});

