// Java course, Module 8, Interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m08-interview",
  module: 8,
  title: "Module 8 interview questions",
  about: "Strings, StringBuilder, wrappers, BigDecimal and enums",
  basic: [
    a("Why is `String` immutable in Java, and why is the class declared `final`?", "basic", [
      "Because `String` values cannot change after creation, the JVM can safely share string literals in the String Pool, cache `hashCode()` once (making Strings fast `HashMap` keys), keep security checks valid (file paths, URLs), and guarantee thread safety. Marking `String` `final` stops subclasses from overriding methods to fake mutability.",
    ]),
    a("What is the difference between `==` and `.equals()` on `String`?", "basic", [
      "`==` checks **reference identity** (whether both variables point to the same object). `.equals()` compares **character sequence contents**. Always use `.equals()` for String comparison.",
    ]),
    a("What is the difference between `String`, `StringBuilder` and `StringBuffer`?", "basic", [
      "`String` is immutable. `StringBuilder` is mutable and fast (no synchronization) for single-threaded loop building. `StringBuffer` is an older mutable class whose methods are `synchronized`, adding locking overhead rarely needed today.",
    ]),
    a("Why should you never use `double` or `float` for money?", "basic", [
      "Binary IEEE 754 floating-point cannot represent decimal fractions like `0.10` exactly (`0.1 + 0.2 != 0.3`). Use `BigDecimal` (constructed from `String`) or integer minor units (`long` cents).",
    ]),
    a("Why are Java `enum`s better than `public static final int` constants?", "basic", [
      "`enum` constants are compile-time type-checked (you cannot pass an arbitrary `int`), print readable `name()` values instead of magic numbers, can carry fields/methods, and work with exhaustive `switch` checks.",
    ]),
  ],
  intermediate: [
    a("Where does the String Pool live, and what does `String.intern()` do?", "intermediate", [
      "In modern Java (8+), the String Pool lives in main Heap memory (no longer PermGen). String literals go into the pool automatically; calling `s.intern()` on a dynamically constructed `String` returns the canonical pooled instance if present, or adds it to the pool and returns it.",
    ]),
    a("Why does `Integer a = 100, b = 100; a == b` print `true`, yet `200 == 200` prints `false`?", "intermediate", [
      "`Integer.valueOf(int)` (used by autoboxing) caches `-128` through `127`. Values in that range reuse the same object (`==` is `true`), while `200` allocates distinct `Integer` objects (`==` is `false`). Always compare wrapper objects with `.equals()` or `Objects.equals()`.",
    ], code(`public class BoxCompare {\n    public static void main(String[] args) {\n        Integer x = 200, y = 200;\n        System.out.println((x == y) + " " + x.equals(y));\n    }\n}`, "false true", { filename: "BoxCompare.java" })),
    a("What is the trap when constructing `new BigDecimal(0.1)` vs `new BigDecimal(\"0.1\")`?", "intermediate", [
      "`new BigDecimal(0.1)` converts the exact binary value stored in `double 0.1` (`0.10000000000000000555...`). Always pass `\"0.1\"` as a `String` or use `BigDecimal.valueOf(0.1)` (which delegates to `Double.toString`).",
    ]),
    a("Why does `new BigDecimal(\"2.0\").equals(new BigDecimal(\"2.00\"))` return `false`?", "intermediate", [
      "`BigDecimal.equals` checks both unscaled value AND scale (`2.0` has scale 1, `2.00` has scale 2). Use `a.compareTo(b) == 0` for numeric equality.",
    ]),
    a("What distinguishes `isBlank()` / `strip()` (Java 11+) from `isEmpty()` / `trim()`?", "intermediate", [
      "`isEmpty()` checks only `length() == 0`; `isBlank()` returns `true` for whitespace-only strings too. `trim()` removes only ASCII control/space characters (`<= '\\u0020'`), whereas `strip()` removes all Unicode whitespace (`Character.isWhitespace`).",
    ]),
  ],
  advanced: [
    a("How do Java 9+ Compact Strings (JEP 254) store characters internally?", "advanced", [
      "Instead of a 2-bytes-per-char `char[]`, `String` stores `private final byte[] value` and a 1-byte `coder` (`LATIN1` = 0 or `UTF16` = 1). Pure Latin-1 text takes half the heap footprint and cuts GC pressure automatically.",
    ]),
    a("If `javac` optimizes `+` concatenation with `invokedynamic` (JEP 280), why is `s += item` inside a loop still slow?", "advanced", [
      "`StringConcatFactory` optimizes a single concatenation expression with a known number of operands. Inside a loop whose trip count is dynamic, each iteration still constructs a brand-new concatenated `String` copying everything built so far ($O(n^2)$ total copies) unless you allocate one `StringBuilder` outside the loop.",
    ]),
    a("What happens when an `Integer` is auto-unboxed while `null`—for example `Integer n = null; int x = flag ? n : 0;`?", "advanced", [
      "Ternary unboxing or assignment invokes `n.intValue()` silently at runtime, throwing `NullPointerException`. Even `flag ? nullInt : 0` unboxes `nullInt` because the `0` branch forces the ternary type to primitive `int`!",
    ]),
    a("How do you design a utility class cleanly so no caller or subclass can instantiate it?", "advanced", [
      "Declare it `public final class MyUtils` with a `private MyUtils() { throw new AssertionError(); }` constructor. `final` blocks subclassing and `private` + throwing blocks instantiation.",
    ]),
  ],
  takeaways: [
    "Know String immutability, Compact Strings (`byte[]` + `coder`), `StringBuilder` vs `invokedynamic`, `-128..127` wrapper cache, `BigDecimal(\"...\")` + `compareTo`, and `enum`s.",
  ],
  next: {
    id: "m09-overview",
    label: "Next: Module 9 — Exception Handling Fundamentals",
    connection: "Learn how Java structures recoverable errors vs bugs with Throwable, checked vs unchecked exceptions, try-with-resources and custom exceptions.",
  },
  references: [
    { title: "Effective Java (3rd ed.), Items 34, 60, 61, 63", author: "Joshua Bloch", year: 2018, note: "Enums, BigDecimal vs double, primitives vs wrappers, StringBuilder." },
  ],
});

