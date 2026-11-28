// Java course, Module 3 review.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m03-review",
  module: 3,
  title: "Module 3 review: operators, shifts and duration splitter",
  intro:
    "Check that you can trace arithmetic and remainder signs, use short-circuit guards properly, tell >> apart from >>>, and read operator precedence without guessing.",
  objectives: [
    "Summarise all four lessons of Module 3 from memory",
    "Build DurationSplit.java converting whole seconds into hours, minutes and seconds cleanly",
    "Explain how (low + high) >>> 1 fixed Java's famous binarySearch overflow bug",
    "Score at least 12 out of 15 on the Module 3 assessment",
  ],
  ids: [
    "m03-arithmetic-unary",
    "m03-relational-logical",
    "m03-bitwise-shifts",
    "m03-precedence-expressions",
  ],
  notes: [
    "Integer / truncates toward zero, % matches dividend sign, ++x vs x++ and += implicit casting.",
    "No chained comparisons in Java; short-circuit && and || protect division/null checks on the left.",
    "Bitwise &, |, ^, ~ and >> (sign-preserving) vs >>> (unsigned zero-fill right shift).",
    "Ternary ? : picks values, + concatenation vs addition left-to-right, and expression statements.",
  ],
  project: {
    short: "Seconds Duration Splitter",
    block: {
      title: "DurationSplit.java",
      goal: "Read a total number of seconds from the user and break it down into whole hours, remaining minutes and remaining seconds, formatting singular/plural units cleanly.",
      requirements: [
        "Read `totalSeconds` (`int`) via `Scanner`",
        "Compute `hours`, `minutes`, and `seconds` using `/` and `%`",
        "Format singular/plural labels (`hour` vs `hours`, `minute` vs `minutes`, `second` vs `seconds`) using ternary `? :`",
        "Print a single clear summary line like `1 hour, 1 minute, 5 seconds`",
      ],
      steps: [
        "Read `int totalSeconds = Integer.parseInt(in.nextLine().trim());`.",
        "Divide `totalSeconds / 3600` for `hours`, `(totalSeconds % 3600) / 60` for `minutes`, and `totalSeconds % 60` for `seconds`.",
        "Use `n + (n == 1 ? \" unit\" : \" units\")` for each part and print.",
      ],
      starter: {
        filename: "DurationSplit.java",
        code: `import java.util.Scanner;\n\npublic class DurationSplit {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        // TODO: read totalSeconds and split into hours, minutes, seconds\n        in.close();\n    }\n}\n`,
      },
      stretch: [
        "Also print a leading `days` count (`totalSeconds / 86400`).",
        "Validate negative inputs using a ternary or Math.max(0, totalSeconds).",
      ],
      solution: {
        filename: "DurationSplit.java",
        stdin: "3665\n",
        output: "Seconds: 1 hour, 1 minute, 5 seconds",
        code: `import java.util.Scanner;\n\npublic class DurationSplit {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        System.out.print("Seconds: ");\n        int totalSeconds = Integer.parseInt(in.nextLine().trim());\n\n        int hours = totalSeconds / 3600;\n        int minutes = (totalSeconds % 3600) / 60;\n        int seconds = totalSeconds % 60;\n\n        String hText = hours + " " + (hours == 1 ? "hour" : "hours");\n        String mText = minutes + " " + (minutes == 1 ? "minute" : "minutes");\n        String sText = seconds + " " + (seconds == 1 ? "second" : "seconds");\n        System.out.println(hText + ", " + mText + ", " + sText);\n        in.close();\n    }\n}`,
      },
      solutionNote:
        "Using % 3600 before dividing by 60 extracts remaining minutes inside the current hour cleanly, while ternary expressions handle grammar without three separate if/else blocks.",
    },
  },
  real: {
    lead: "Even textbook algorithms written by expert engineers can fail when signed arithmetic meets large array bounds.",
    helps: [
      t("Reason about overflow in midpoints", "Adding two large non-negative ints can exceed 2^31 - 1 and turn negative."),
      t("Know why >>> exists in Java", "Unsigned right shift fills bit 31 with 0 so large sums halve cleanly without branching."),
    ],
    title: "How (low + high) >>> 1 fixed JDK's own Arrays.binarySearch bug (2006)",
    text: "For nearly a decade, Java's own `java.util.Arrays.binarySearch` computed midpoints using `(low + high) / 2`. When arrays grew past a billion elements, `low + high` could exceed `Integer.MAX_VALUE` (2,147,483,647), wrapping negative and causing `/ 2` to produce a negative index (`ArrayIndexOutOfBoundsException`). As Joshua Bloch documented on Google's Research Blog in 2006, replacing `/ 2` with `(low + high) >>> 1` cured the bug in one operator change.",
    takeaway: "Bitwise operators like `>>>` are not academic trivia—they solve real overflow bugs in core standard libraries.",
    tryIt: [
      "Evaluate `(1_500_000_000 + 1_500_000_000) / 2` vs `(1_500_000_000 + 1_500_000_000) >>> 1` in JShell.",
    ],
  },
  quiz: [
    q("concept", "What does `-11 % 4` evaluate to in Java?", [
      "-3",
      "1",
      "-2",
      "3",
    ], 0, "Java remainder keeps the sign of the dividend (-11): -11 = (-2 * 4) + (-3)."),
    q("concept", "What is `x ^ x` for any `int x`?", [
      "0",
      "1",
      "x",
      "x * x",
    ], 0, "Bitwise XOR compares pairs of bits; identical bits cancel out to 0."),
    q("concept", "Which operator shifts bits right and fills 0s from the left regardless of sign?", [
      ">>>",
      ">>",
      "<<",
      "~",
    ], 0, ">>> is the unsigned zero-fill right shift; >> preserves the sign bit."),
    q("concept", "What does `++n` do compared to `n++` inside `int a = n++;`?", [
      "n++ gives the old value to a, then increments n; ++n increments first and gives the new value.",
      "Both always give the new value.",
      "Both give the old value.",
      "n++ increments by 2.",
    ], 0, "Postfix uses the original value before incrementing; prefix increments first."),
    q("concept", "Which operator performs exponentiation (powers) in Java?", [
      "None; use Math.pow(base, exp) (^ is bitwise XOR)",
      "**",
      "^",
      "^^",
    ], 0, "Java uses Math.pow for exponentiation; ^ is bitwise XOR."),
    q("concept", "How must you test `1 <= x <= 10` in Java?", [
      "x >= 1 && x <= 10",
      "1 <= x <= 10",
      "1 < x & < 10",
      "x >= 1 || x <= 10",
    ], 0, "Chained comparisons fail to compile; join two comparisons with &&."),
    q("concept", "Which expression outputs `Sum: 7` instead of `Sum: 34`?", [
      "\"Sum: \" + (3 + 4)",
      "\"Sum: \" + 3 + 4",
      "\"Sum: \" + 3 + \"4\"",
      "\"Sum: \" + \"3\" + 4",
    ], 0, "Parentheses force 3 + 4 = 7 before concatenating with \"Sum: \"."),

    qs("You write `if (ptr != null && ptr.length() > 0)` when `ptr` is `null`.",
      "Does `ptr.length()` throw a NullPointerException?", [
        "No; && short-circuits to false immediately when ptr != null is false.",
        "Yes; Java always evaluates both sides.",
        "Only if ptr is inside a loop.",
        "It throws ArithmeticException instead.",
      ], 0, "Short-circuit && skips the right side as soon as the left side is false."),
    qs("A colleague replaces `&&` with single `&` in `(d != 0) & (10 / d > 1)` when `d = 0`.",
      "What happens at runtime?", [
        "ArithmeticException: / by zero, because single & on booleans evaluates both operands without short-circuiting.",
        "It returns false safely.",
        "javac refuses to compile single & with booleans.",
        "It sets d to 1.",
      ], 0, "Single & evaluates both boolean expressions eagerly."),
    qs("You compute `int x = 1 << 32;` expecting all bits to shift out leaving `0`.",
      "What does `x` actually hold?", [
        "1, because Java masks int shift distances modulo 32 (32 & 31 == 0).",
        "0",
        "-1",
        "Compile error",
      ], 0, "Shift counts on int use only the lower 5 bits; shifting by 32 is equivalent to shifting by 0."),
    qs("Code prints `(flag ? 5 : 5.0)` when `flag` is `true`.",
      "What prints to the console?", [
        "5.0",
        "5",
        "true",
        "Compile error",
      ], 0, "Ternary combines int and double into a common double result type, producing 5.0."),
    qs("You write `byte b = 100; b += 50;` cleanly with zero cast, even though `b = b + 50;` fails to compile.",
      "Why does `+=` compile and what value does `b` hold?", [
        "Compound += inserts an implicit (byte) cast automatically, wrapping 150 modulo 256 to -106.",
        "javac promotes b into an int automatically.",
        "b holds 150.",
        "+= throws OverflowException at runtime.",
      ], 0, "JLS §15.26.2 says E1 op= E2 inserts an implicit cast (byte), so 150 wraps to -106."),

    q("advanced", "In `(a & MASK != 0)`, why does `javac` complain about operator types?", [
      "!= has higher precedence than &, so Java parses MASK != 0 (a boolean) first and fails trying int & boolean.",
      "& cannot accept constants.",
      "!= cannot return boolean.",
      "Java requires | instead of & with != 0.",
    ], 0, "Always parenthesize `(a & MASK) != 0` because equality (`!=`) outranks bitwise AND (`&`)."),
    q("advanced", "What does `i = 3; i = i++;` leave inside `i`?", [
      "3, because postfix evaluates to old 3, increments i to 4, and then = assigns the saved 3 back over i.",
      "4",
      "5",
      "Compile error",
    ], 0, "Postfix returns the pre-increment value (3) as the RHS value; assignment writes that 3 back after the side effect."),
    q("advanced", "How does `(low + high) >>> 1` remain safe when `low + high` overflows `Integer.MAX_VALUE`?", [
      "The 32-bit sum overflows into the sign bit (MSB), and unsigned >>> 1 shifts a 0 into bit 31 instead of copying the negative sign bit.",
      "It turns int into long automatically.",
      "It throws no exception only because / 2 is forbidden.",
      "It rounds up to the next power of two.",
    ], 0, "Unsigned right shift treats all 32 bits including bit 31 as magnitude bits."),
  ],
  takeaways: [
    "Watch integer division `/`, dividend-signed `%`, and left-to-right `+` string concatenation.",
    "Put safety guards on the left of `&&`/`||`, and parenthesize `(flags & MASK) != 0`.",
    "Use `>>> 1` instead of `/ 2` for overflow-safe non-negative integer midpoints.",
  ],
  next: {
    id: "m03-interview",
    label: "Next: Module 3 interview questions",
    connection: "Practise explaining == vs equals, short-circuiting, >> vs >>> and ++ traps clearly.",
  },
  references: [
    { title: "Extra, Extra — Read All About It: Nearly All Binary Searches and Mergesorts are Broken", author: "Joshua Bloch", year: 2006, url: "https://research.google/blog/extra-extra-read-all-about-it-nearly-all-binary-searches-and-mergesorts-are-broken/", note: "Explains the (low + high) >>> 1 fix in JDK Arrays.binarySearch." },
  ],
});

