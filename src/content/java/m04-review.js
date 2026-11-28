// Java course, Module 4 review.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m04-review",
  module: 4,
  title: "Module 4 review: control flow and number stats",
  intro:
    "Check that you can pick between if ladders and switch expressions, write bug-free for/while/do-while loops, handle sentinels safely, and escape nested loops cleanly.",
  objectives: [
    "Summarise all five lessons of Module 4 from memory",
    "Build NumberStats.java reading a stream of integers until sentinel 0",
    "Explain Edsger Dijkstra's case for 0-based half-open [0, N) loop bounds",
    "Score at least 12 out of 15 on the Module 4 assessment",
  ],
  ids: [
    "m04-conditionals",
    "m04-switch",
    "m04-for-loops",
    "m04-while-loops",
    "m04-jumps-and-patterns",
  ],
  notes: [
    "Order else-if thresholds strictest first, always brace bodies, and avoid stray semicolons.",
    "Prefer modern arrow switch expressions (no fall-through, exhaustive, yield for multi-line arms).",
    "Use for (int i = 0; i < n; i++) for indexed counting and for-each for read-only traversal.",
    "Use while for 0+ passes, do-while for 1+ passes, and break on sentinel values.",
    "continue skips to next pass (watch while updates!); break outer; exits nested loops.",
  ],
  project: {
    short: "Interactive Number Stats",
    block: {
      title: "NumberStats.java",
      goal: "Build a sentinel-controlled console program that keeps reading integers from the user until they enter `0`, then prints the count, sum, and largest number entered.",
      requirements: [
        "Loop with `while (true)` and break immediately when the user enters `0`",
        "Track `count`, `sum`, and `max` across valid inputs",
        "If `0` is entered right away (`count == 0`), print `No numbers entered.`",
        "Otherwise print `Count: X`, `Sum: Y`, and `Max: Z`",
      ],
      steps: [
        "Open `Scanner(System.in)` and read trimmed lines inside `while (true)`.",
        "Parse each integer and stop when `value == 0`.",
        "Initialize `max` on the first valid entry (`count == 0 || value > max`).",
        "After the loop, print summary stats or the empty message.",
      ],
      starter: {
        filename: "NumberStats.java",
        code: `import java.util.Scanner;\n\npublic class NumberStats {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        // TODO: read integers until 0, tracking count, sum and max\n        in.close();\n    }\n}\n`,
      },
      stretch: [
        "Also compute and print the average rounded to 2 decimal places with `printf`.",
        "Ignore non-integer lines cleanly instead of crashing.",
      ],
      solution: {
        filename: "NumberStats.java",
        stdin: "14\n-3\n27\n0\n",
        output: "Count: 3\nSum: 38\nMax: 27",
        code: `import java.util.Scanner;\n\npublic class NumberStats {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        int count = 0;\n        int sum = 0;\n        int max = Integer.MIN_VALUE;\n\n        while (true) {\n            int val = Integer.parseInt(in.nextLine().trim());\n            if (val == 0) break;\n            if (count == 0 || val > max) {\n                max = val;\n            }\n            sum += val;\n            count++;\n        }\n\n        if (count == 0) {\n            System.out.println("No numbers entered.");\n        } else {\n            System.out.println("Count: " + count);\n            System.out.println("Sum: " + sum);\n            System.out.println("Max: " + max);\n        }\n        in.close();\n    }\n}`,
      },
      solutionNote:
        "Initializing max with count == 0 || val > max works correctly even if every entered number is negative! Breaking on 0 keeps the sentinel out of count and sum.",
    },
  },
  real: {
    lead: "Off-by-one bugs sit behind countless boundary crashes, buffer bugs, and skipped final elements.",
    helps: [
      t("Make loop count immediate", "A half-open range `0 <= i && i < N` runs exactly `N - 0 = N` times with zero +/- 1 guesswork."),
      t("Prevent invalid index errors", "Because Java arrays of length `N` occupy indices `0` through `N - 1`, `for (int i = 0; i < arr.length; i++)` aligns 1-to-1."),
    ],
    title: "Why half-open intervals `0 <= i < N` eliminate off-by-one ambiguity",
    text: "In his 1982 note *Why numbering should start at zero* (EWD 831), computer scientist Edsger Dijkstra compared four ways of writing integer ranges `2..12` and proved why `a <= i < b` is cleanest: the length is simply `b - a`, adjacent intervals share exact endpoints without gaps or overlaps, and starting `a = 0` keeps the lower bound natural even for empty ranges (`0 <= i < 0`). Java's standard `for (int i = 0; i < n; i++)` and `String.substring(start, end)` follow this exact convention.",
    takeaway: "Default to `int i = 0; i < limit; i++`—whenever you reach for `<= limit`, pause and double check you truly want `limit + 1` iterations.",
    tryIt: [
      "Verify `\"Java\".substring(1, 3)` in JShell returns `\"av\"` (length `3 - 1 == 2`) using the same half-open convention.",
    ],
  },
  quiz: [
    q("concept", "Which `switch` syntax prevents accidental fall-through without requiring `break;`?", [
      "Arrow labels: case 1 -> ...",
      "Classic case 1: ... without break",
      "Adding continue; at the end of each case",
      "Writing if inside every case:",
    ], 0, "Modern arrow labels (->, Java 14+) execute only the matched arm and never fall through."),
    q("concept", "Which keyword returns a value from inside a multi-line `{ ... }` block of a `switch` expression?", [
      "yield",
      "break",
      "return",
      "emit",
    ], 0, "Use yield inside a switch expression block; return exits the entire enclosing method instead."),
    q("concept", "How many times does `do { ... } while (false);` run its body?", [
      "1 time",
      "0 times",
      "Infinitely",
      "Compile error",
    ], 0, "do-while executes its body once before checking the condition."),
    q("concept", "Which primitive types are NOT allowed as the selector of a Java `switch`?", [
      "long, float, double and boolean",
      "byte, short, char and int",
      "String and int",
      "short and char",
    ], 0, "switch supports byte, short, char, int, String, enum (and pattern types in Java 21+), never long, float, double or boolean."),
    q("concept", "How does an unlabeled `break;` behave inside a double-nested `for` loop?", [
      "It exits only the inner loop; the outer loop keeps running.",
      "It exits both loops immediately.",
      "It exits the entire method.",
      "It skips to the next iteration of the outer loop.",
    ], 0, "Unlabeled break always targets the innermost enclosing loop or switch."),
    q("concept", "What does `continue;` do inside a standard `for (int i = 0; i < 5; i++)` loop?", [
      "Skips the rest of the current body, runs i++, and tests i < 5.",
      "Exits the loop immediately.",
      "Skips i++ too and causes an infinite loop.",
      "Restarts from i = 0.",
    ], 0, "In a for loop, continue jumps past the remaining body straight to the update expression (i++)."),
    q("concept", "Why can't an enhanced `for (int x : arr)` loop overwrite elements of `int[] arr`?", [
      "x is a local copy of each primitive value, not a reference to the array slot.",
      "Enhanced for loops only read constants.",
      "Arrays in Java are always immutable.",
      "arr throws an exception if modified during for-each.",
    ], 0, "Assigning x = 99 only updates the local loop variable copy."),

    qs("You write `if (x > 0); { System.out.println(\"Positive\"); }` and pass `x = -5`.",
      "What prints to the console?", [
        "Positive, because the stray semicolon ends an empty if body and { ... } runs unconditionally.",
        "Nothing prints.",
        "javac refuses to compile.",
        "It prints -5.",
      ], 0, "A semicolon directly after if (...) terminates the conditional with an empty body."),
    qs("A classic `switch (menuChoice)` handles `case 1:`, `case 2:`, `default:` and forgets `break;` after `case 1:`.",
      "What happens when `menuChoice == 1`?", [
        "Both case 1 and case 2 run until a break or the end of the switch.",
        "Only case 1 runs.",
        "javac gives a compile error for missing break.",
        "case 1 is skipped.",
      ], 0, "Classic colon cases fall through into subsequent arms until break or return."),
    qs("In a `while (i < 5)` loop, a colleague writes `if (i == 2) continue;` *before* `i++;` at the bottom of the loop.",
      "What happens at runtime?", [
        "An infinite loop once i reaches 2, because continue jumps over i++.",
        "i still increments automatically.",
        "javac turns it into a for loop.",
        "The loop exits cleanly when i == 2.",
      ], 0, "Unlike for loops, while loops jump straight back to the condition on continue, skipping updates below it."),
    qs("You write an `else if` ladder checking `if (n >= 10)` first and `else if (n >= 100)` second.",
      "What prints when `n = 250`?", [
        "The n >= 10 branch runs and the >= 100 branch is skipped.",
        "Both branches run.",
        "The >= 100 branch runs because it is more specific.",
        "javac flags unreachable branches automatically on if.",
      ], 0, "if/else-if executes strictly the first matching branch top to bottom; order strictest thresholds first."),
    qs("You write `String choice = in.nextLine();` inside a loop and stop with `if (choice == \"quit\") break;`.",
      "Why does typing `quit` fail to exit the loop?", [
        "== compares String object references rather than characters; use choice.equals(\"quit\").",
        "Scanner.nextLine() always adds a trailing newline.",
        "break cannot be used inside if.",
        "in.nextLine() returns null on \"quit\".",
      ], 0, "Always compare Java Strings with .equals(...) for content equality."),

    q("advanced", "Which is true of `for-each` (`for (var x : items)`) vs classic indexed `for`?", [
      "for-each eliminates off-by-one bounds checks, while indexed for is needed for element replacement, reverse stepping, or tracking index i.",
      "for-each is always twice as slow on arrays.",
      "for-each cannot traverse primitive int[] arrays.",
      "Classic for loops cannot break early.",
    ], 0, "Both compile efficiently for arrays; choose for-each when index and slot mutation are unnecessary."),
    q("advanced", "What happens if a `switch` expression has a `String` selector and omits `default`?", [
      "Compile error: the switch expression does not cover all possible input values.",
      "It returns null automatically at runtime.",
      "It throws MatchException only on unknown strings.",
      "It compiles cleanly like a classic switch statement.",
    ], 0, "Unlike switch statements, switch expressions MUST be exhaustive at compile time."),
    q("advanced", "Why does extracting nested loops into a helper method often beat labeled `break outer;`?", [
      "A plain `return value;` exits any loop nesting depth cleanly and documents the loop's single goal.",
      "Labeled break is deprecated in Java 21.",
      "return is faster than break at the CPU level.",
      "Labeled break cannot jump out of two for loops.",
    ], 0, "Helper methods with early return improve readability, while labeled break remains useful when you do not want a new method."),
  ],
  takeaways: [
    "Prefer arrow `switch` expressions for multi-way dispatch with zero fall-through bugs.",
    "Use `for (int i = 0; i < n; i++)` (half-open `[0, n)`) or `for-each` to prevent off-by-one bugs.",
    "Keep loop updates ahead of `continue` in `while` loops, and extract helper methods instead of deep nesting.",
  ],
  next: {
    id: "m04-interview",
    label: "Next: Module 4 interview questions",
    connection: "Practise explaining switch expressions, yield, do-while and labeled breaks out loud.",
  },
  references: [
    { title: "Why numbering should start at zero (EWD 831)", author: "Edsger W. Dijkstra", year: 1982, url: "https://www.cs.utexas.edu/~EWD/transcriptions/EWD08xx/EWD831.html", note: "Formal argument for half-open [0, N) loop conventions." },
    { title: "JEP 361: Switch Expressions", author: "OpenJDK", year: 2020, note: "Arrow switch and yield specification." },
  ],
});

