// Java course, Module 2 review.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m02-review",
  module: 2,
  title: "Module 2 review: types, conversions and tip calculator",
  intro:
    "Check that you can choose the right primitive type, spot floating-point rounding traps, read char/boolean rules accurately, and prevent silent overflow or narrowing surprises.",
  objectives: [
    "Summarise all five lessons of Module 2 from memory",
    "Build TipCalculator.java using Scanner, double arithmetic and printf rounding",
    "Explain how an unchecked narrowing conversion caused a famous aerospace failure",
    "Score at least 12 out of 15 on the Module 2 assessment",
  ],
  ids: [
    "m02-variables-and-scope",
    "m02-integer-types",
    "m02-floating-point",
    "m02-char-and-boolean",
    "m02-conversions-and-overflow",
  ],
  notes: [
    "Local variables obey definite assignment and block scope; final locks a binding, and var infers static types from non-null initializers.",
    "All eight primitives have fixed sizes: byte (8b), short (16b), int (32b), long (64b, with L), float, double, char and boolean.",
    "float (f) and double follow IEEE 754: 0.1 + 0.2 != 0.3, and x / 0.0 gives Infinity or NaN.",
    "char is a 16-bit UTF-16 code unit in single quotes; boolean accepts strictly true or false.",
    "Widening is automatic, narrowing requires casts, sub-int operands promote to int, and int overflow wraps silently.",
  ],
  project: {
    short: "Tip calculator",
    block: {
      title: "TipCalculator.java",
      goal: "Build a console program that reads a bill amount and a tip percentage, converts rates cleanly with double, and prints the tip and total rounded to two decimal places.",
      requirements: [
        "Use `java.util.Scanner` with `Double.parseDouble(in.nextLine())` (or `in.nextDouble()`) to read bill and tip percent",
        "Store clear `double` variables (for example `bill`, `tipPercent`, `tip`, `total`) with no single-letter names",
        "Print `Tip: $X.XX` and `Total: $Y.YY` formatted to exactly 2 decimal places using `printf`",
        "Close the Scanner cleanly at the end of `main`",
      ],
      steps: [
        "Prompt for `Bill amount:` and `Tip percentage:` using `System.out.print`.",
        "Parse both lines into `double` variables.",
        "Compute `double tip = bill * (tipPercent / 100.0);` and `double total = bill + tip;`.",
        "Print formatted values with `System.out.printf(\"Tip: $%.2f%n\", tip);` and `System.out.printf(\"Total: $%.2f%n\", total);`.",
      ],
      starter: {
        filename: "TipCalculator.java",
        code: `import java.util.Scanner;\n\npublic class TipCalculator {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        // TODO: read bill and tipPercent, then print Tip and Total formatted to 2 decimal places\n        in.close();\n    }\n}\n`,
      },
      stretch: [
        "Ask for number of diners (`int`) and print each person's split total.",
        "Compute exact cents with `Math.round` so split bills never lose or gain a cent.",
      ],
      solution: {
        filename: "TipCalculator.java",
        stdin: "80\n15\n",
        output: "Bill amount: Tip percentage: \nTip: $12.00\nTotal: $92.00",
        code: `import java.util.Scanner;\n\npublic class TipCalculator {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        System.out.print("Bill amount: ");\n        double bill = Double.parseDouble(in.nextLine().trim());\n        System.out.print("Tip percentage: ");\n        double tipPercent = Double.parseDouble(in.nextLine().trim());\n\n        double tip = bill * (tipPercent / 100.0);\n        double total = bill + tip;\n\n        System.out.printf("%nTip: $%.2f%n", tip);\n        System.out.printf("Total: $%.2f%n", total);\n        in.close();\n    }\n}`,
      },
      solutionNote:
        "Reading whole lines via in.nextLine() and calling Double.parseDouble prevents leftover newline bugs that nextDouble() can leave behind. Dividing tipPercent by 100.0 avoids any risk of integer division even if tipPercent were an int.",
    },
  },
  real: {
    lead: "Fixed-width primitives are fast and predictable, yet silent narrowing and overflow can turn valid math into disastrous wrong numbers.",
    helps: [
      t("Check bit-widths before narrowing", "Converting a wider floating-point or 64-bit integer value into a 16-bit or 32-bit slot requires verifying the value fits first."),
      t("Avoid silent wrap-around in critical math", "Java's Math.toIntExact(long) and Math.addExact(...) fail loudly instead of silently wrapping."),
      t("Match the type to the domain", "Use BigDecimal or integer minor units for finance, and compare physical doubles within tolerance rather than ==."),
    ],
    title: "Ariane 5 Flight 501 (1996): an unprotected 64-bit to 16-bit conversion",
    text: "In June 1996, the European Space Agency's Ariane 5 rocket self-destructed 37 seconds after liftoff. According to the official Inquiry Board report, the inertial reference computer attempted to convert a 64-bit floating-point horizontal bias value into a 16-bit signed integer. Because Ariane 5's horizontal velocity exceeded Ariane 4's limits, the value no longer fit inside 16 bits, triggering an operand conversion failure that halted both active and backup guidance units.",
    takeaway: "Narrowing a wider number into a narrower type is never 'free'—always guard bounds before casting (`Math.toIntExact` or explicit range checks).",
    tryIt: [
      "Test `Math.toIntExact(3_000_000_000L)` in JShell and observe `ArithmeticException: integer overflow` vs `(int) 3_000_000_000L` wrapping silently.",
      "Compare `0.1 + 0.2 == 0.3` and `Math.abs((0.1 + 0.2) - 0.3) < 1e-9` in JShell.",
    ],
  },
  quiz: [
    q("concept", "Which primitive type occupies 64 bits and stores signed whole numbers?", [
      "long",
      "int",
      "double",
      "short",
    ], 0, "long is a 64-bit signed integer; double is 64-bit floating-point."),
    q("concept", "What happens when you read a local `int` variable that has not yet been assigned on every path?", [
      "javac refuses to compile because Java requires definite assignment for locals.",
      "The JVM sets it to 0 automatically.",
      "It prints null at runtime.",
      "It defaults to -1.",
    ], 0, "Java guarantees no uninitialized local reads by rejecting them at compile time."),
    q("concept", "Which statement about `var` (JDK 10+) is true?", [
      "var infers the static type from the initializer at compile time; the variable cannot hold a different type later.",
      "var turns Java into a dynamically typed language.",
      "var can be used on class fields and method parameters.",
      "var x = null; infers Object.",
    ], 0, "var is purely compile-time local-variable type inference and requires a non-null initializer."),
    q("concept", "What suffix is required for a literal assigned to `float` (such as `3.14f`), or a large `long` literal?", [
      "f / F for float, L for long",
      "d / D for float, i for long",
      "No suffix is ever needed in Java.",
      "u for float, b for long",
    ], 0, "Decimal literals default to double (so float needs f) and integer literals default to int (so >2.14B needs L)."),
    q("concept", "What does `0.0 / 0.0` produce in Java?", [
      "Double.NaN without throwing an exception",
      "ArithmeticException",
      "0.0",
      "Double.POSITIVE_INFINITY",
    ], 0, "Floating-point division follows IEEE 754: 0.0 / 0.0 evaluates to NaN; only integer division by 0 throws."),
    q("concept", "Which quotes define a `char` literal in Java?", [
      "Single quotes, such as 'A'",
      "Double quotes, such as \"A\"",
      "Backticks, such as `A`",
      "Either single or double quotes identically",
    ], 0, "Single quotes denote a 16-bit char; double quotes create a String."),
    q("concept", "Which conversion requires an explicit cast?", [
      "double to int",
      "byte to int",
      "int to long",
      "char to int",
    ], 0, "Narrowing conversions (such as double -> int) can lose information and require an explicit cast."),

    qs("You write `float tax = 0.08;` and run `javac`.",
      "What does javac report and why?", [
        "Compile error: possible lossy conversion from double to float because 0.08 is a double literal.",
        "It compiles cleanly and rounds 0.08 at runtime.",
        "Runtime ClassCastException.",
        "It warns only if tax is negative.",
      ], 0, "Decimal literals without f are 64-bit doubles. Write `0.08f` or change the variable type to `double`."),
    qs("You compare `double a = 0.1 + 0.2;` with `0.3` using `a == 0.3` and get `false`.",
      "What is the recommended fix for non-monetary floating-point math?", [
        "Compare within an epsilon tolerance: Math.abs(a - 0.3) < 1e-9.",
        "Cast both numbers to float first.",
        "Add 0.0 to both sides.",
        "Compare Double.toString(a) with Double.toString(0.3).",
      ], 0, "Binary IEEE 754 representation makes 0.1 + 0.2 = 0.30000000000000004; tolerance comparisons handle rounding cleanly (and BigDecimal handles exact finance)."),
    qs("You write `byte x = 10; byte y = 20; byte z = x + y;`.",
      "Why does `byte z = x + y;` fail to compile?", [
        "In arithmetic expressions, byte operands promote to int, so x + y has type int.",
        "Bytes in Java cannot be added at all.",
        "20 exceeds Byte.MAX_VALUE.",
        "byte is only allowed inside arrays.",
      ], 0, "Java promotes byte, short and char to int during binary arithmetic. Either store in `int z` or cast `(byte) (x + y)`."),
    qs("A beginner writes `long secondsInCentury = 100 * 365 * 24 * 60 * 60;`.",
      "What goes wrong?", [
        "All literals are int, so the product overflows 32-bit int silently before widening to long.",
        "javac refuses multi-step multiplication.",
        "long cannot hold 100 * 365 * 24 * 60 * 60.",
        "The JVM throws ArithmeticException on every overflow.",
      ], 0, "Make the first literal `100L` so the multiplications run in 64-bit long arithmetic from the start."),
    qs("Code checks `double val = compute(); if (val == Double.NaN)` to guard against invalid output.",
      "What happens when `val` actually is `NaN`?", [
        "val == Double.NaN still evaluates to false; you must call Double.isNaN(val).",
        "val == Double.NaN evaluates to true.",
        "It throws NullPointerException.",
        "javac rejects comparing against Double.NaN.",
      ], 0, "Under IEEE 754, NaN compares unequal to everything including itself; always use `Double.isNaN(val)`."),

    q("advanced", "What does `(int) -3.9` evaluate to in Java?", [
      "-3",
      "-4",
      "0",
      "Compile error because negative doubles cannot be cast to int",
    ], 0, "Casting floating-point numbers to integers truncates the decimal fraction toward zero (-3.9 -> -3)."),
    q("advanced", "What is printed by `System.out.println('0' + '1');`?", [
      "97 (int sum of UTF-16 code units 48 and 49)",
      "01",
      "1",
      "Compile error",
    ], 0, "Adding two char values triggers numeric promotion to int (48 + 49 = 97) rather than string concatenation."),
    q("advanced", "Why does `long -> float` require no explicit cast even though `long` is 64 bits and `float` is 32 bits?", [
      "Because widening is defined by numeric value range (float covers ~3.4e38, far wider than long), even though precision can be lost.",
      "Because float actually uses 128 bits internally.",
      "Because long and float have identical precision.",
      "Because javac automatically uses BigDecimal behind the scenes.",
    ], 0, "JLS §5.1.2 classifies long -> float as widening by magnitude range, even though float's 24-bit mantissa rounds large 64-bit integers."),
  ],
  takeaways: [
    "Every primitive has a fixed cross-platform bit width; local variables require definite assignment.",
    "Watch binary floating-point rounding (`0.1 + 0.2`) and `NaN` comparisons (`Double.isNaN`).",
    "Promote to `long` (`L`) or check bounds *before* overflow or narrowing can corrupt values.",
  ],
  next: {
    id: "m02-interview",
    label: "Next: Module 2 interview questions",
    connection: "Practise explaining primitives vs references, var, IEEE 754 precision and overflow cleanly out loud.",
  },
  references: [
    { title: "Ariane 5 Flight 501 Failure — Report by the Inquiry Board", author: "ESA / CNES (J. L. Lions)", year: 1996, note: "Documents the 64-bit float to 16-bit integer conversion failure." },
    { title: "The Java Language Specification — Types, Values, and Variables (§4–§5)", author: "Oracle", year: 2023, note: "Definitive reference for primitive ranges, promotion and casts." },
  ],
});

