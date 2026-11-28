// Java course, Module 8 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m08-overview",
  module: 8,
  title: "Module 8: String Handling, Wrapper Classes and Core Utility Classes",
  subtitle: "Immutable Strings, String Pool, StringBuilder, wrappers, BigDecimal and type-safe enums",
  intro:
    "Strings, numeric wrappers, exact decimals and enums sit inside nearly every real Java program. Knowing how they work internally—why String is immutable, why + in a loop allocates O(n^2) garbage, why Integer caching stops at 127, and why BigDecimal beats double for money—prevents costly production surprises.",
  objectives: [
    "Explain String immutability, final String, the String Pool, == vs equals(), and Compact Strings",
    "Use essential String methods, Java 15+ text blocks and formatting helpers fluently",
    "Choose between StringBuilder, StringBuffer and String concatenation in loops",
    "Avoid wrapper caching (-128..127) and unboxing NullPointerException traps",
    "Use BigDecimal, BigInteger, Math, Random/SecureRandom, Objects and rich enums cleanly",
  ],
  fits:
    "Module 7 taught OOP contracts and immutability concepts; Module 8 puts them to work across Java's flagship standard library classes before Module 9 covers exception handling.",
  before: ["m07-review"],
  beforeNotes: ["Understanding Object.equals and final classes from Module 7 makes String and wrappers click immediately."],
  ids: [
    "m08-strings-and-pool",
    "m08-string-methods-blocks",
    "m08-stringbuilder",
    "m08-wrappers-autoboxing",
    "m08-math-bigdecimal-random",
    "m08-enums-and-utilities",
    "m08-review",
    "m08-interview",
  ],
  notes: [
    "String immutability, final String, String Pool, intern(), == vs equals() and Compact Strings.",
    "Essential String methods (strip/split/substring/isBlank), text blocks (\"\"\"...\"\"\") and formatted.",
    "StringBuilder vs StringBuffer, loop concatenation cost and invokedynamic concat.",
    "Wrapper classes, parseInt/valueOf, autoboxing, -128..127 caching and unboxing NPE.",
    "Math, exact money with BigDecimal & BigInteger, SecureRandom and Objects helpers.",
    "Type-safe enums with fields/constructors/methods, and non-instantiable utility classes.",
    "A recap, ReceiptFormatter mini project, BigDecimal billing case and a 15-question quiz.",
    "Interview questions on String Pool, StringBuilder, Integer cache, BigDecimal and enums.",
  ],
  aside: [
    "Why Module 8 covers enums and BigDecimal here",
    "Real Java applications rarely leave money in `double` or status codes in raw ints `1`, `2`. Learning `BigDecimal` and `enum` right now unlocks clean project code in Module 10.",
  ],
  takeaways: [
    "Module 8 has six lessons, a review with a mini project and quiz, and an interview-questions page.",
    "Tested methods go into the Module 8 practice pack.",
  ],
  next: {
    id: "m08-strings-and-pool",
    connection: "Start with Java's most famous class: immutable String, the String Pool and == vs equals().",
  },
});
