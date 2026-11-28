// Java course, Module 8 review.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m08-review",
  module: 8,
  title: "Module 8 review: Strings, wrappers, BigDecimal and invoice formatter",
  intro:
    "Check that you can explain String immutability and the String Pool, use StringBuilder in loops, dodge the Integer cache and null unboxing traps, compute exact money with BigDecimal, and model constants with enums.",
  objectives: [
    "Summarise all six lessons of Module 8 from memory",
    "Build ReceiptApp.java using BigDecimal, enum Currency/TaxTier and StringBuilder",
    "Explain why financial libraries avoid binary doubles and new BigDecimal(double)",
    "Score at least 12 out of 15 on the Module 8 assessment",
  ],
  ids: [
    "m08-strings-and-pool",
    "m08-string-methods-blocks",
    "m08-stringbuilder",
    "m08-wrappers-autoboxing",
    "m08-math-bigdecimal-random",
    "m08-enums-and-utilities",
  ],
  notes: [
    "String is final and immutable; pool literals share references, == tests address while .equals tests characters, and Compact Strings save ASCII heap.",
    "strip()/isBlank() handle Unicode whitespace; split() takes regex; text blocks + .formatted() handle multiline text.",
    "Use StringBuilder inside loops to avoid O(n^2) concatenation; StringBuffer is legacy synchronized.",
    "Integer caches -128..127 so == breaks at 128; guard null before unboxing wrappers.",
    "Use new BigDecimal(\"...\") + RoundingMode + compareTo() == 0 for exact decimals, and SecureRandom for secrets.",
    "Enums bundle type-safe constants with fields/methods; utility classes use final class + private constructor.",
  ],
  project: {
    short: "Exact Receipt Formatter",
    block: {
      title: "ReceiptApp.java",
      goal: "Write a receipt builder combining an `enum TaxTier` (`ZERO(\"0.00\")`, `STANDARD(\"0.10\")`, `LUXURY(\"0.20\")`), exact `BigDecimal` math, and a `StringBuilder` to format two items read via `Scanner`.",
      requirements: [
        "Declare `enum TaxTier` storing a `BigDecimal` rate parsed from a `String`",
        "Read an item name, unit price (`String`), quantity (`int`), and tier name (`STANDARD`, etc.) via `Scanner`",
        "Compute exact subtotal and tax-inclusive total rounded with `RoundingMode.HALF_UP` to 2 decimals",
        "Format the receipt output using `StringBuilder` cleanly",
      ],
      steps: [
        "Define `enum TaxTier` with field `private final BigDecimal rate;`.",
        "In `main`, read `item`, `priceStr`, `qty`, and `tierStr`.",
        "Multiply `new BigDecimal(priceStr).multiply(BigDecimal.valueOf(qty))`, add tax, scale HALF_UP, and print via `StringBuilder`.",
      ],
      starter: {
        filename: "ReceiptApp.java",
        code: `import java.math.BigDecimal;\nimport java.math.RoundingMode;\nimport java.util.Scanner;\n\n// TODO: enum TaxTier and ReceiptApp\npublic class ReceiptApp {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        // TODO: read item, price, qty, tier and print exact receipt\n        in.close();\n    }\n}\n`,
      },
      stretch: [
        "Loop over multiple items until `done` and print a grand total.",
        "Format columns right-aligned using `printf` / `.formatted`.",
      ],
      solution: {
        filename: "ReceiptApp.java",
        stdin: "Keyboard\n29.99\n2\nSTANDARD\n",
        output: "Item: Keyboard x2\nSubtotal: 59.98\nTotal (STANDARD): 65.98",
        code: `import java.math.BigDecimal;\nimport java.math.RoundingMode;\nimport java.util.Scanner;\n\nenum TaxTier {\n    ZERO("0.00"), STANDARD("0.10"), LUXURY("0.20");\n    private final BigDecimal rate;\n    TaxTier(String rate) { this.rate = new BigDecimal(rate); }\n    BigDecimal rate() { return rate; }\n}\n\npublic class ReceiptApp {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        String item = in.nextLine().trim();\n        BigDecimal price = new BigDecimal(in.nextLine().trim());\n        int qty = Integer.parseInt(in.nextLine().trim());\n        TaxTier tier = TaxTier.valueOf(in.nextLine().trim().toUpperCase());\n\n        BigDecimal subtotal = price.multiply(BigDecimal.valueOf(qty)).setScale(2, RoundingMode.HALF_UP);\n        BigDecimal total = subtotal.multiply(BigDecimal.ONE.add(tier.rate())).setScale(2, RoundingMode.HALF_UP);\n\n        StringBuilder out = new StringBuilder();\n        out.append("Item: ").append(item).append(" x").append(qty).append("\\n");\n        out.append("Subtotal: ").append(subtotal).append("\\n");\n        out.append("Total (").append(tier.name()).append("): ").append(total);\n        System.out.println(out.toString());\n        in.close();\n    }\n}`,
      },
      solutionNote:
        "Passing Strings directly to BigDecimal keeps 29.99 exact, TaxTier replaces magic rate constants, and StringBuilder builds the multi-line output cleanly.",
    },
  },
  real: {
    lead: "Financial bugs rarely crash with an exception—they silently drift by pennies until quarterly audits catch them.",
    helps: [
      t("Avoid binary double rounding drift", "0.10 and 0.05 repeat endlessly in binary; BigDecimal represents exact base-10 currency amounts."),
      t("Make rounding policies explicit", "Supplying RoundingMode.HALF_UP or HALF_EVEN (banker's rounding) keeps every ledger consistent across runs."),
    ],
    title: "Why Effective Java warns: avoid float and double if exact answers are required",
    text: "In *Effective Java* (Item 60), Joshua Bloch demonstrates why using `double` for money leaves pennies behind—starting with `$1.00` and buying candies at `10¢, 20¢, 30¢, ...` produces `$0.3999999999999999` instead of `$0.40`, stopping a greedy purchase loop one item short! The JDK BigDecimal documentation echoes this directly: store currency in integer minor units (`long` cents) or `BigDecimal` constructed from `String` with an explicit `RoundingMode`.",
    takeaway: "Use `long` minor units or `new BigDecimal(\"...\")` for financial math; never `double` and never `new BigDecimal(double)`.",
    tryIt: [
      "Evaluate `new java.math.BigDecimal(0.1)` vs `new java.math.BigDecimal(\"0.1\")` in JShell to see the exact extra digits frozen inside the double constructor!",
    ],
  },
  quiz: [
    q("concept", "Why is `java.lang.String` both immutable and declared `final`?", [
      "So characters never change—enabling String Pool sharing, cached hash codes, security and thread safety—and subclasses cannot alter that contract.",
      "So javac can delete unused strings during compilation.",
      "So Strings live on the stack instead of the heap.",
      "So == and equals() work identically everywhere.",
    ], 0, "Immutability + final together guarantee String invariants cannot be broken."),
    q("concept", "What does `\"   \".isBlank()` vs `\"   \".isEmpty()` return in Java 11+?", [
      "isBlank() returns true; isEmpty() returns false.",
      "Both return true.",
      "Both return false.",
      "isEmpty() returns true; isBlank() returns false.",
    ], 0, "isEmpty checks length == 0 (3 spaces -> false), while isBlank checks zero non-whitespace characters (true)."),
    q("concept", "Which class should you use to concatenate thousands of pieces inside a single-threaded loop?", [
      "StringBuilder",
      "String +=",
      "StringBuffer",
      "String.intern()",
    ], 0, "StringBuilder provides mutable O(n) appending without StringBuffer's unnecessary synchronization lock."),
    q("concept", "For what integer range does `Integer.valueOf(int)` cache wrapper instances by default?", [
      "-128 to 127",
      "0 to 255",
      "-1000 to 1000",
      "All 32-bit integers",
    ], 0, "JLS §5.1.7 guarantees caching for -128..127 so == fails above 127 unless compared with .equals()."),
    q("concept", "What is the safe way to construct an exact `BigDecimal` representing `0.1`?", [
      "new BigDecimal(\"0.1\") or BigDecimal.valueOf(0.1)",
      "new BigDecimal(0.1)",
      "(BigDecimal) 0.1",
      "BigDecimal.parseDouble(0.1)",
    ], 0, "Passing the String \"0.1\" avoids freezing binary double inaccuracy."),
    q("concept", "Which random generator is specifically meant for security tokens, session IDs, or keys?", [
      "java.security.SecureRandom",
      "java.util.Random",
      "Math.random()",
      "ThreadLocalRandom.current()",
    ], 0, "SecureRandom is cryptographically strong, unlike predictable Random or ThreadLocalRandom."),
    q("concept", "Why should you avoid persisting `enumValue.ordinal()` into files or databases?", [
      "Reordering or inserting constants changes ordinal numbers silently; store name() or an explicit code field instead.",
      "ordinal() returns a random number on each JVM run.",
      "ordinal() throws SecurityException on enums.",
      "ordinal() is deprecated in Java 21.",
    ], 0, "An explicit code field or name() remains stable even when enum constants are reordered."),

    qs("You write `String s = \"hello\"; s.toUpperCase(); System.out.println(s);`.",
      "What prints?", [
        "hello, because toUpperCase() returns a new String and does not mutate s.",
        "HELLO",
        "null",
        "Compile error",
      ], 0, "Capture returned Strings: s = s.toUpperCase();."),
    qs("Code parses an IP address using `\"192.168.1.1\".split(\".\")` and receives an array of length `0`.",
      "Why did `.split(\".\")` return zero elements?", [
        "split takes a regex where '.' matches any character; escape it as \"\\\\.\".",
        "split cannot accept single-character strings.",
        "Dots are stripped automatically.",
        "Strings are immutable so split cannot return parts.",
      ], 0, "Regex '.' matches every character; escaping as \"\\\\.\" splits on literal dots."),
    qs("You compare `Integer a = 200; Integer b = 200;` with `a == b` and get `false` (even though `100 == 100` printed `true`).",
      "Why did 100 work while 200 failed?", [
        "Integer caching stops at 127, so 200 allocates two distinct Integer objects whose == addresses differ; use a.equals(b).",
        "Integer overflows at 128.",
        "200 autoboxes to Long instead of Integer.",
        "javac disables == above 127.",
      ], 0, "Always compare wrapper objects with .equals() or Objects.equals()."),
    qs("Code defines `Integer qty = null; int doubled = qty * 2;`.",
      "What happens at runtime?", [
        "NullPointerException when Java attempts to auto-unbox null qty via qty.intValue().",
        "doubled becomes 0.",
        "javac catches null unboxing at compile time.",
        "doubled becomes null.",
      ], 0, "Unboxing a null wrapper reference throws NullPointerException."),
    qs("You evaluate `new BigDecimal(\"2.0\").equals(new BigDecimal(\"2.00\"))`.",
      "What does `.equals()` return and what should you call instead for numerical equality?", [
        "false (because scales 1 and 2 differ); call a.compareTo(b) == 0 instead.",
        "true",
        "Throws ArithmeticException",
        "false, and compareTo also returns 1",
      ], 0, "BigDecimal.equals checks scale too; compareTo compares numerical value ignoring trailing zero scale."),

    q("advanced", "How did Java 9 Compact Strings (JEP 254) reduce heap usage without breaking public `String` APIs?", [
      "It changed String's private storage from 16-bit char[] to byte[] + a 1-byte coder (LATIN1 vs UTF16) while keeping charAt/length identical.",
      "It compressed Strings with gzip on every allocation.",
      "It moved all Strings to stack frames.",
      "It truncated Unicode emojis above 65,535.",
    ], 0, "ASCII/Latin-1 Strings use 1 byte per char instead of 2 bytes per char."),
    q("advanced", "When does `\"a\" + b` NOT allocate a slow intermediate `StringBuilder` chain in Java 9+?", [
      "In non-loop single expressions, javac uses invokedynamic + StringConcatFactory (JEP 280), whereas loops still need explicit StringBuilder.",
      "Never; Java always wraps every + in StringBuffer.",
      "Only when both operands are primitives.",
      "Only inside static blocks.",
    ], 0, "JEP 280 optimizes fixed concatenation expressions via StringConcatFactory; loops still require explicit StringBuilder."),
    q("advanced", "How do you prevent anyone—even reflection or subclasses—from instantiating a pure `static` utility class?", [
      "Declare the class final and give it a private constructor throwing AssertionError.",
      "Declare the class abstract only.",
      "Mark all methods void.",
      "Extend Object with protected constructor.",
    ], 0, "final prevents subclassing and a private constructor throwing AssertionError blocks instantiation."),
  ],
  takeaways: [
    "Respect `String` immutability, use `StringBuilder` in loops, compare wrappers with `.equals()`, and use `BigDecimal` + `RoundingMode` for exact decimals.",
  ],
  next: {
    id: "m08-interview",
    label: "Next: Module 8 interview questions",
    connection: "Practise explaining String Pool, Compact Strings, StringBuilder vs StringBuffer, Integer cache and BigDecimal traps out loud.",
  },
  references: [
    { title: "Effective Java (3rd ed.), Item 60 — Avoid float and double if exact answers are required", author: "Joshua Bloch", year: 2018, note: "Explains currency precision failure with double." },
    { title: "JEP 254 & JEP 280 & JEP 378", author: "OpenJDK", year: 2020, note: "Compact Strings, StringConcatFactory and Text Blocks." },
  ],
});
