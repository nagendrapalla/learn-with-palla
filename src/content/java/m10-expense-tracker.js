// Module 10, Project 6: Personal expense tracker.
import { project, p, h3, ul, table } from "./_kit.js";

export default project({
  id: "m10-expense-tracker",
  n: 51,
  base: 45,
  module: 10,
  title: "Project 6: Personal expense tracker",
  subtitle: "Exact BigDecimal money math, category enums and category totals",
  intro:
    "Build an expense ledger that records purchases under fixed categories (FOOD, TRAVEL, BOOKS, OTHER), rejects negative amounts cleanly, and calculates exact category totals and overall spend using BigDecimal.",
  uses: "Modules 5, 8 and 9: BigDecimal, enums, records and exception handling",
  minutes: 25,
  objectives: [
    "Store exact monetary amounts with BigDecimal constructed from Strings (never double)",
    "Categorize entries cleanly with enum ExpenseCategory",
    "Aggregate totals per category cleanly across a plain array of entries",
  ],
  plan: [
    p("Since `double` drifts on cents like `0.10 + 0.20`, every expense amount is parsed directly into `BigDecimal` from the user's string token."),
    h3("Commands"),
    ul("`add <CATEGORY> <amount> <note>` — parses category (`valueOf`) and positive `BigDecimal`.", "`summary` — prints each category's subtotal and grand total.", "`quit`."),
    table(["Piece", "Responsibility"],
      ["`enum Category`", "`FOOD`, `TRAVEL`, `BOOKS`, `OTHER`."],
      ["`record Expense(Category cat, BigDecimal amount, String note)`", "Validates `amount > 0` and non-blank note."],
      ["`ExpenseLedger`", "Stores entries and sums per category with `BigDecimal.ZERO`."],
    ),
  ],
  project: {
    title: "ExpenseTracker",
    goal: "A personal expense tracker storing exact `BigDecimal` entries by `Category` and printing per-category and grand totals.",
    requirements: [
      "Use `enum Category { FOOD, TRAVEL, BOOKS, OTHER }`",
      "Use `BigDecimal` constructed from `String`, rejecting non-positive (`<= 0`) or unparseable amounts",
      "Print category breakdown for non-zero categories plus `Total: $X.XX` (scale 2, `HALF_UP`)",
      "Support `add <CATEGORY> <amount> <note>`, `summary`, and `quit`",
    ],
    steps: [
      "Declare `enum Category` and `record Expense` validating `amount.compareTo(BigDecimal.ZERO) > 0`.",
      "Write `ExpenseLedger` storing entries in a growing `Expense[]` array.",
      "In `summary()`, sum totals for each `Category.values()` constant and the grand total.",
    ],
    starter: {
      filename: "ExpenseTracker.java",
      code: `import java.math.BigDecimal;\nimport java.math.RoundingMode;\nimport java.util.Scanner;\n\nenum Category { FOOD, TRAVEL, BOOKS, OTHER }\n\npublic class ExpenseTracker {\n    public static void main(String[] args) {\n        // TODO: implement ExpenseLedger and command loop\n    }\n}\n`,
    },
    stretch: [
      "Print percentage share of total spend next to each category.",
      "Add a `filter <CATEGORY>` command listing individual entries in that category.",
    ],
    solution: {
      filename: "ExpenseTracker.java",
      stdin: "add FOOD 12.50 Lunch\nadd BOOKS 29.99 Java Guide\nadd FOOD 4.25 Coffee\nadd TRAVEL -5 Bus\nsummary\nquit\n",
      output: "Logged FOOD $12.50\nLogged BOOKS $29.99\nLogged FOOD $4.25\nError: Amount must be positive\nFOOD: $16.75\nBOOKS: $29.99\nTotal: $46.74",
      code: `import java.math.BigDecimal;\nimport java.math.RoundingMode;\nimport java.util.Arrays;\nimport java.util.Scanner;\n\nenum Category { FOOD, TRAVEL, BOOKS, OTHER }\n\nrecord Expense(Category category, BigDecimal amount, String note) {\n    Expense {\n        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {\n            throw new IllegalArgumentException("Amount must be positive");\n        }\n        amount = amount.setScale(2, RoundingMode.HALF_UP);\n    }\n}\n\nclass ExpenseLedger {\n    private Expense[] list = new Expense[8];\n    private int size = 0;\n\n    void add(Expense e) {\n        if (size == list.length) list = Arrays.copyOf(list, list.length * 2);\n        list[size++] = e;\n    }\n\n    void printSummary() {\n        BigDecimal grand = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);\n        for (Category c : Category.values()) {\n            BigDecimal sub = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);\n            for (int i = 0; i < size; i++) {\n                if (list[i].category() == c) sub = sub.add(list[i].amount());\n            }\n            if (sub.compareTo(BigDecimal.ZERO) > 0) {\n                System.out.println(c.name() + ": $" + sub);\n                grand = grand.add(sub);\n            }\n        }\n        System.out.println("Total: $" + grand);\n    }\n}\n\npublic class ExpenseTracker {\n    public static void main(String[] args) {\n        ExpenseLedger ledger = new ExpenseLedger();\n        try (Scanner in = new Scanner(System.in)) {\n            while (in.hasNextLine()) {\n                String line = in.nextLine().trim();\n                if (line.equals("quit")) break;\n                String[] parts = line.split("\\\\s+", 4);\n                try {\n                    switch (parts[0]) {\n                        case "add" -> {\n                            Category cat = Category.valueOf(parts[1].toUpperCase());\n                            Expense exp = new Expense(cat, new BigDecimal(parts[2]), parts.length > 3 ? parts[3] : "");\n                            ledger.add(exp);\n                            System.out.println("Logged " + cat + " $" + exp.amount());\n                        }\n                        case "summary" -> ledger.printSummary();\n                        default -> System.out.println("Unknown command");\n                    }\n                } catch (IllegalArgumentException e) {\n                    System.out.println("Error: " + e.getMessage());\n                }\n            }\n        }\n    }\n}`,
    },
    solutionNote:
      "Notice NumberFormatException extends IllegalArgumentException, so catching IllegalArgumentException handles bad categories, bad numbers and <= 0 amounts uniformly!",
  },
  extend: [
    "Add monthly budget caps per category warning whenever spend exceeds the cap.",
    "Support `max` command finding the single largest expense.",
  ],
  takeaways: [
    "Keep financial sums exact from input parsing to reporting using `BigDecimal`.",
    "`NumberFormatException` is a subclass of `IllegalArgumentException`.",
  ],
  next: {
    id: "m10-quiz-app",
    connection: "Next project: turn immutable Question records into an interactive Quiz Engine.",
  },
  references: [
    { title: "Java API Documentation — BigDecimal & RoundingMode", author: "Oracle", year: 2024, note: "Scale normalization and compareTo." },
  ],
});
