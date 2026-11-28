// Java course, Module 5 review.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m05-review",
  module: 5,
  title: "Module 5 review: arrays, copying, varargs and score analyzer",
  intro:
    "Check that you can allocate and walk 1D and jagged 2D arrays, explain stack references vs heap objects, avoid shallow-copy traps, and write clean varargs helpers.",
  objectives: [
    "Summarise all four lessons of Module 5 from memory",
    "Build ScoreAnalyzer.java storing grades in an array and summarizing min, max, average and sorted order",
    "Explain why Java enforces runtime array bounds checks unlike C/C++",
    "Score at least 12 out of 15 on the Module 5 assessment",
  ],
  ids: [
    "m05-arrays-basics",
    "m05-arrays-algorithms",
    "m05-multidimensional-copying",
    "m05-varargs-and-args",
  ],
  notes: [
    "Arrays live on the heap with zero/null defaults, fixed .length, and runtime bounds checks.",
    "Track min/max starting from arr[0], reverse in place, and use Arrays.toString/equals/sort/binarySearch.",
    "2D arrays are arrays of row arrays (supporting jagged rows); deep copy clones each row separately.",
    "Varargs (T... x) compile to arrays, must sit last, and String[] args excludes the program name.",
  ],
  project: {
    short: "Score Analyzer",
    block: {
      title: "ScoreAnalyzer.java",
      goal: "Read a count of exam scores followed by each integer score into an array, sort a copy cleanly, and print the minimum, maximum, average (1 decimal), and sorted scores without altering the original order.",
      requirements: [
        "Read `count` (`int`) and allocate `new int[count]`",
        "Read `count` scores into the array",
        "Make a sorted copy with `Arrays.copyOf` + `Arrays.sort` so `Arrays.toString(original)` stays in entry order",
        "Print `Min: ...`, `Max: ...`, `Avg: ...` (`%.1f`), `Original: [...]`, `Sorted: [...]`",
      ],
      steps: [
        "Read `int n = Integer.parseInt(in.nextLine().trim());` and allocate `int[] scores = new int[n];`.",
        "Fill `scores[i]` inside a loop while accumulating `sum`, `min`, `max`.",
        "Copy with `int[] sorted = Arrays.copyOf(scores, scores.length); Arrays.sort(sorted);`.",
        "Print summary lines with `Arrays.toString` and `printf`.",
      ],
      starter: {
        filename: "ScoreAnalyzer.java",
        code: `import java.util.Arrays;\nimport java.util.Scanner;\n\npublic class ScoreAnalyzer {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        // TODO: read n scores, compute min/max/avg, and keep both original and sorted copies\n        in.close();\n    }\n}\n`,
      },
      stretch: [
        "Print the median score from `sorted` cleanly for both odd and even counts.",
        "Count how many scores meet or exceed the average.",
      ],
      solution: {
        filename: "ScoreAnalyzer.java",
        stdin: "4\n85\n62\n94\n75\n",
        output: "Min: 62\nMax: 94\nAvg: 79.0\nOriginal: [85, 62, 94, 75]\nSorted: [62, 75, 85, 94]",
        code: `import java.util.Arrays;\nimport java.util.Scanner;\n\npublic class ScoreAnalyzer {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        int n = Integer.parseInt(in.nextLine().trim());\n        int[] scores = new int[n];\n        int sum = 0;\n        for (int i = 0; i < n; i++) {\n            scores[i] = Integer.parseInt(in.nextLine().trim());\n            sum += scores[i];\n        }\n        int[] sorted = Arrays.copyOf(scores, scores.length);\n        Arrays.sort(sorted);\n        System.out.println("Min: " + sorted[0]);\n        System.out.println("Max: " + sorted[sorted.length - 1]);\n        System.out.printf("Avg: %.1f%n", (double) sum / n);\n        System.out.println("Original: " + Arrays.toString(scores));\n        System.out.println("Sorted: " + Arrays.toString(sorted));\n        in.close();\n    }\n}`,
      },
      solutionNote:
        "Cloning before calling Arrays.sort preserves the original entry sequence, and once sorted, sorted[0] and sorted[length - 1] give min and max directly.",
    },
  },
  real: {
    lead: "Automatic array bounds checking is one of Java's quietest security guarantees.",
    helps: [
      t("Fail loudly instead of leaking memory", "Reading past the end of a C buffer reads adjacent secrets; Java throws ArrayIndexOutOfBoundsException immediately."),
      t("Predictable zero initialization", "A freshly allocated Java array never holds leftover garbage bytes from prior heap allocations."),
    ],
    title: "Why bounds checks prevented out-of-bounds memory reads",
    text: "In systems languages without automatic bounds verification, reading or writing past an array's end silently accesses neighboring heap memory—a class of defect highlighted prominently by vulnerabilities such as OpenSSL's Heartbleed (CVE-2014-0160, where missing bounds validation on a length field exposed neighboring heap memory). In Java, every array object carries its `.length` header and the JVM enforces `0 <= index < length`, throwing `ArrayIndexOutOfBoundsException` instead of exposing adjacent memory.",
    takeaway: "Bounds exceptions feel annoying when debugging `<= length` typos, yet they trade silent memory corruption for an immediate, traceable stack trace.",
    tryIt: [
      "Evaluate `new int[3].length` and inspect `Arrays.toString(new boolean[3])` in JShell to see guaranteed defaults.",
    ],
  },
  quiz: [
    q("concept", "How do you inspect the number of elements in an array `int[] scores`?", [
      "scores.length (no parentheses)",
      "scores.length()",
      "scores.size()",
      "Arrays.len(scores)",
    ], 0, "Arrays have a final int field .length, unlike String.length() or Collection.size()."),
    q("concept", "What default value fills `new String[3]` immediately after allocation?", [
      "null in every slot",
      "\"\" (empty string)",
      "\"null\"",
      "Undefined garbage bytes",
    ], 0, "Object reference arrays default to null; numeric arrays default to 0/0.0, char to '\\u0000', boolean to false."),
    q("concept", "Which call prints `[10, 20, 30]` for `int[] a = {10, 20, 30};`?", [
      "Arrays.toString(a)",
      "a.toString()",
      "System.out.println(a)",
      "Arrays.deepEquals(a)",
    ], 0, "Arrays inherit Object.toString() (printing type@hash); Arrays.toString(a) formats elements cleanly."),
    q("concept", "Which requirement MUST hold before calling `Arrays.binarySearch(arr, key)`?", [
      "arr must already be sorted in ascending order.",
      "arr must have even length.",
      "arr must contain only positive numbers.",
      "arr must be copied with clone() first.",
    ], 0, "Binary search assumes ascending order; unsorted input gives undefined results."),
    q("concept", "What happens when `int[][] copy = grid.clone();` runs on a 2D array?", [
      "It makes a shallow copy: copy has a new outer array, yet copy[r] still points to the same inner row arrays as grid[r].",
      "It deeply clones every nested array automatically.",
      "It fails to compile.",
      "It flattens grid into a 1D array.",
    ], 0, "Object.clone() and Arrays.copyOf on a 2D array copy only the outer array of references."),
    q("concept", "Which rule governs a varargs parameter `Type... args`?", [
      "There can be at most one varargs parameter per method, and it must be the last parameter.",
      "It must be the first parameter.",
      "Callers must pass at least one value.",
      "You cannot pass a Type[] array directly to it.",
    ], 0, "Varargs must sit last in the parameter list and accepts 0+ arguments or an existing array."),
    q("concept", "What does `args[0]` hold in `public static void main(String[] args)` when you run `java App dev 8080`?", [
      "\"dev\"",
      "\"App\"",
      "\"java\"",
      "\"8080\"",
    ], 0, "Unlike C or Python sys.argv, Java's String[] args omits the program and class name."),

    qs("You write `int[] a = {1, 2, 3}; int[] b = a; b[1] = 99;` and print `a[1]`.",
      "What does `a[1]` print?", [
        "99, because a and b refer to the exact same heap array.",
        "2, because b copied a.",
        "0",
        "Compile error",
      ], 0, "Assignment copies the stack reference, creating an alias to the same heap object."),
    qs("You run `for (int i = 0; i <= arr.length; i++) sum += arr[i];`.",
      "What happens on the final step?", [
        "ArrayIndexOutOfBoundsException when i reaches arr.length.",
        "It returns 0 on the extra slot.",
        "javac catches <= arr.length at compile time.",
        "It wraps around to arr[0].",
      ], 0, "Valid indices end at arr.length - 1; always check i < arr.length."),
    qs("Code defines `static void log(int... nums)` and `static void log(int[] nums)` in the same class.",
      "What does `javac` do?", [
        "Refuses to compile because both signatures have identical erased parameter types (int[]).",
        "Prefers int[] when passed an array.",
        "Prefers int... always.",
        "Compiles with a runtime ambiguity warning.",
      ], 0, "Varargs compiles to an array parameter underneath, so overloading both in one class fails."),
    qs("A loop scans a jagged `int[][] triangle` (`{{1}, {2, 3}}`) using `c < triangle[0].length` in the inner loop.",
      "What goes wrong?", [
        "The inner loop stops at column 0 of row 1, silently skipping value 3 (or crashes if row 0 were longer than row 1).",
        "javac rejects jagged arrays.",
        "Java pads row 0 with zeros automatically.",
        "triangle[0].length equals total elements across all rows.",
      ], 0, "Always check `triangle[r].length` inside row `r`."),
    qs("You write `if (arr1.equals(arr2))` on two identical arrays `{5, 6}` and `{5, 6}`.",
      "What does it return?", [
        "false, because Object.equals checks reference identity rather than contents; use Arrays.equals(arr1, arr2).",
        "true",
        "Compile error",
        "NullPointerException",
      ], 0, "Arrays do not override Object.equals; Arrays.equals compares contents element by element."),

    q("advanced", "Why does Java print `[I@372f7a8d` when passing `new int[]{1, 2}` directly to `System.out.println`?", [
      "Arrays use Object.toString(), where '[I' is the JVM binary name for 1D int array followed by its hex identity hash code.",
      "Because ints are unprintable inside arrays.",
      "Because println calls hashCode incorrectly on primitives.",
      "Because the array has not been flushed yet.",
    ], 0, "`[` indicates 1D array, `I` indicates `int`, and `@...` is `Integer.toHexString(hashCode())`."),
    q("advanced", "How do you safely require *at least one* value in a varargs method like `max(...)` without runtime length checks?", [
      "Declare `max(int first, int... rest)` so callers must pass at least `first` at compile time.",
      "Write `max(int+... nums)`.",
      "Add `@NotNull` on `int... nums`.",
      "Only accept `int[]`.",
    ], 0, "Splitting `(first, rest...)` guarantees a first element at compile time."),
    q("advanced", "How does `Arrays.copyOf(arr, newLength)` behave if `newLength > arr.length`?", [
      "It allocates a larger array, copies all original elements, and fills extra trailing slots with the type's default value (0, false, null).",
      "It throws ArrayIndexOutOfBoundsException.",
      "It returns an unmodifiable list.",
      "It mutates arr in place.",
    ], 0, "Arrays.copyOf pads extended slots with the element type's zero/null default."),
  ],
  takeaways: [
    "Arrays have fixed `.length`, default zero/null initialization, and runtime bounds enforcement.",
    "Clone before `Arrays.sort` to keep original order, use `Arrays.equals`/`deepToString`, and clone each row for 2D deep copies.",
  ],
  next: {
    id: "m05-interview",
    label: "Next: Module 5 interview questions",
    connection: "Practise explaining stack vs heap layout, shallow vs deep 2D copies and varargs out loud.",
  },
  references: [
    { title: "The Java Language Specification — Arrays (§10)", author: "Oracle", year: 2023, note: "Specifies array types, initialization and runtime ArrayIndexOutOfBoundsException." },
  ],
});

