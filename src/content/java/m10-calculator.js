// Module 10, Project 1: Safe CLI calculator.
import { project, p, h3, ul, t, note, table } from "./_kit.js";

export default project({
  id: "m10-calculator",
  n: 46,
  base: 45,
  module: 10,
  title: "Project 1: Safe CLI calculator",
  subtitle: "Parsing expressions, switch dispatch and handling bad input without crashing",
  intro:
    "Build an interactive CLI calculator that reads lines like `12 + 7`, computes the answer, handles invalid numbers, unknown operators or division by zero politely, and exits cleanly when the user types `quit`.",
  uses: "Modules 2, 3, 4 and 9: numeric types, switch expressions, loops and exceptions",
  minutes: 25,
  objectives: [
    "Separate expression parsing (`parse`) and math (`calculate`) from the input loop",
    "Use an exhaustive switch expression cleanly across +, -, * and /",
    "Catch malformed lines, NumberFormatException and ArithmeticException cleanly",
    "Verify interactive behavior against scripted stdin test lines",
  ],
  plan: [
    p("Before writing code, define the valid input grammar and every way user input can fail."),
    h3("What the user types"),
    ul("Three whitespace-separated tokens: `number operator number` (e.g. `12 + 7`, `2 * 3.5`).", "The command `quit` to exit cleanly."),
    h3("Failure cases to handle without crashing"),
    ul("Fewer or more than three tokens.", "A number token that fails `Double.parseDouble`.", "An unknown operator outside `+`, `-`, `*`, `/`.", "Division by `0` (`b == 0` with `/`)."),
    h3("Pieces"),
    table(["Piece", "Responsibility"],
      ["`calculate(a, op, b)`", "Applies `+`, `-`, `*`, `/` via `switch`; throws `IllegalArgumentException` on unknown operator or `ArithmeticException` on `/ 0`."],
      ["`formatResult(double v)`", "Prints whole results cleanly without `.0` (`19` instead of `19.0`)."],
      ["`main` loop", "Reads lines in `try (Scanner)`, skips blanks, stops on `quit`, catches errors politely."],
    ),
  ],
  project: {
    title: "SafeCalculator",
    goal: "A command-line calculator looping until `quit` that evaluates `+ - * /`, formats whole numbers without `.0`, and prints helpful errors on invalid tokens or division by zero.",
    requirements: [
      "Prompt/start banner: `Calculator: type '<num> <op> <num>', or quit`",
      "Support `+`, `-`, `*`, `/` cleanly in a helper method `calculate(double a, String op, double b)`",
      "Print `Cannot divide by zero`, `Unknown operator <op>`, or `Please type: number operator number` on bad input",
      "Print whole results without trailing `.0` (`19`, not `19.0`) and end with `Goodbye`",
    ],
    steps: [
      "Write `calculate(double a, String op, double b)` checking `op.equals(\"/\") && b == 0` first.",
      "Write `formatNum(double v)` checking `v == (long) v` to drop `.0`.",
      "Build the `while` loop splitting on `\"\\\\s+\"` and handling `NumberFormatException` / `IllegalArgumentException` / `ArithmeticException`.",
    ],
    starter: {
      filename: "SafeCalculator.java",
      code: `import java.util.Scanner;\n\npublic class SafeCalculator {\n    static double calculate(double a, String op, double b) {\n        // TODO: switch on op (+, -, *, /) and guard divide-by-zero\n        return 0;\n    }\n\n    public static void main(String[] args) {\n        // TODO: try (Scanner) loop reading lines until quit\n    }\n}\n`,
    },
    stretch: [
      "Add `%` remainder and `^` power (via `Math.pow`).",
      "Remember the previous valid answer in `ans` so users can type `ans + 5`.",
    ],
    solution: {
      filename: "SafeCalculator.java",
      stdin: "12 + 7\n8 / 0\n5 x 3\n2 * 3.5\noops\nquit\n",
      output: "Calculator: type '<num> <op> <num>', or quit\n12 + 7 = 19\nCannot divide by zero\nUnknown operator x\n2 * 3.5 = 7\nPlease type: number operator number\nGoodbye",
      code: `import java.util.Scanner;\n\npublic class SafeCalculator {\n    static double calculate(double a, String op, double b) {\n        if (op.equals("/") && b == 0.0) {\n            throw new ArithmeticException("Cannot divide by zero");\n        }\n        return switch (op) {\n            case "+" -> a + b;\n            case "-" -> a - b;\n            case "*" -> a * b;\n            case "/" -> a / b;\n            default -> throw new IllegalArgumentException("Unknown operator " + op);\n        };\n    }\n\n    static String formatNumber(double v) {\n        if (v == (long) v) return Long.toString((long) v);\n        return Double.toString(v);\n    }\n\n    public static void main(String[] args) {\n        System.out.println("Calculator: type '<num> <op> <num>', or quit");\n        try (Scanner in = new Scanner(System.in)) {\n            while (in.hasNextLine()) {\n                String line = in.nextLine().trim();\n                if (line.equalsIgnoreCase("quit")) break;\n                if (line.isEmpty()) continue;\n                String[] parts = line.split("\\\\s+");\n                if (parts.length != 3) {\n                    System.out.println("Please type: number operator number");\n                    continue;\n                }\n                try {\n                    double a = Double.parseDouble(parts[0]);\n                    double b = Double.parseDouble(parts[2]);\n                    double res = calculate(a, parts[1], b);\n                    System.out.println(line + " = " + formatNumber(res));\n                } catch (NumberFormatException e) {\n                    System.out.println("Please type: number operator number");\n                } catch (ArithmeticException | IllegalArgumentException e) {\n                    System.out.println(e.getMessage());\n                }\n            }\n        }\n        System.out.println("Goodbye");\n    }\n}`,
    },
    solutionNote:
      "Note how checking b == 0.0 manually before / prevents IEEE 754 Infinity, while multi-catch ArithmeticException | IllegalArgumentException keeps error reporting compact.",
  },
  extend: [
    "Support integer-mode BigDecimal division for exact money math.",
    "Accept chained operations like `1 + 2 * 3` by writing a small precedence parser.",
  ],
  takeaways: [
    "Separate calculation logic from I/O loops so math can be verified independently.",
    "Check floating-point division by zero explicitly if `Infinity` is undesired.",
  ],
  next: {
    id: "m10-guessing-game",
    connection: "Next project: add randomness, attempt limits and scoring in a number guessing game.",
  },
  references: [
    { title: "JEP 361 & Multi-Catch Exceptions", author: "OpenJDK", year: 2023, note: "Switch expressions and clean error dispatching." },
  ],
});

