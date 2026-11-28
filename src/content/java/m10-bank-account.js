// Module 10, Project 8: Simple bank account simulator.
import { project, p, h3, ul, table } from "./_kit.js";

export default project({
  id: "m10-bank-account",
  n: 53,
  base: 45,
  module: 10,
  title: "Project 8: Simple bank account simulator",
  subtitle: "Encapsulated balance invariants, BigDecimal transactions, custom exception and audit history",
  intro:
    "Pull every Level 1 pillar together in one capstone console simulator: an encapsulated BankAccount storing exact BigDecimal cents, throwing a custom InsufficientFundsException when a withdrawal exceeds balance, and maintaining an encapsulated transaction log.",
  uses: "All Level 1 modules: encapsulation, invariants, BigDecimal, custom exceptions, arrays and Scanner",
  minutes: 30,
  objectives: [
    "Protect account balance strictly behind private BigDecimal state and domain methods",
    "Raise a custom InsufficientFundsException carrying shortfall details when withdrawing too much",
    "Record every successful deposit and withdrawal in an encapsulated audit array",
  ],
  plan: [
    p("A bank simulator is the quintessential Level 1 capstone because money math (`BigDecimal`), invariant defense (`private` balance, non-negative rules), custom domain errors (`InsufficientFundsException`) and clean command loops all interact cleanly."),
    h3("Commands"),
    ul("`deposit <amount>` — adds strictly positive `BigDecimal`.", "`withdraw <amount>` — throws `InsufficientFundsException` if exceeding balance.", "`balance` — prints current formatted balance.", "`history` — prints transaction log.", "`quit`."),
    table(["Piece", "Responsibility"],
      ["`InsufficientFundsException`", "Custom `RuntimeException` recording requested amount vs available balance."],
      ["`BankAccount`", "Private `BigDecimal balance` + private `String[] log`, exposing safe `deposit`, `withdraw`, `balance()` and `printHistory()`."],
      ["`BankApp.main`", "Processes commands in `try (Scanner)` catching invalid amounts and insufficient funds cleanly."],
    ),
  ],
  project: {
    title: "BankApp",
    goal: "A safe console bank account simulator enforcing exact `BigDecimal` balance invariants with custom exception handling and audit log.",
    requirements: [
      "Define `class InsufficientFundsException extends RuntimeException`",
      "Keep `BankAccount.balance` `private BigDecimal` and validate positive amounts on deposit/withdraw",
      "Support `deposit <amt>`, `withdraw <amt>`, `balance`, `history` and `quit` cleanly",
      "Print exact two-decimal balances (`$125.00`) and clear domain error messages without crashing",
    ],
    steps: [
      "Create `InsufficientFundsException(BigDecimal requested, BigDecimal available)`.",
      "Implement `BankAccount` with `deposit`, `withdraw`, `balance`, and `printHistory`.",
      "Drive commands inside `try (Scanner)` handling `InsufficientFundsException` and `IllegalArgumentException`.",
    ],
    starter: {
      filename: "BankApp.java",
      code: `import java.math.BigDecimal;\nimport java.math.RoundingMode;\nimport java.util.Scanner;\n\nclass InsufficientFundsException extends RuntimeException {\n    InsufficientFundsException(String msg) { super(msg); }\n}\n\npublic class BankApp {\n    public static void main(String[] args) {\n        // TODO: BankAccount + interactive deposit/withdraw/balance/history/quit loop\n    }\n}\n`,
    },
    stretch: [
      "Add a `transfer` between two named accounts (`Checking` and `Savings`) atomically (withdraw first, deposit only if withdraw succeeds).",
      "Assign an auto-incremented account number using a `static` counter.",
    ],
    solution: {
      filename: "BankApp.java",
      stdin: "deposit 100.00\nwithdraw 35.50\nwithdraw 200.00\nbalance\nhistory\nquit\n",
      output: "Deposited $100.00\nWithdrew $35.50\nError: Insufficient funds (requested $200.00, available $64.50)\nBalance: $64.50\n1. DEPOSIT +$100.00 -> $100.00\n2. WITHDRAW -$35.50 -> $64.50",
      code: `import java.math.BigDecimal;\nimport java.math.RoundingMode;\nimport java.util.Arrays;\nimport java.util.Scanner;\n\nclass InsufficientFundsException extends RuntimeException {\n    InsufficientFundsException(BigDecimal requested, BigDecimal available) {\n        super("Insufficient funds (requested $" + requested + ", available $" + available + ")");\n    }\n}\n\nclass BankAccount {\n    private BigDecimal balance = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);\n    private String[] history = new String[8];\n    private int logSize = 0;\n\n    private static BigDecimal requirePositive(String raw) {\n        BigDecimal amt = new BigDecimal(raw).setScale(2, RoundingMode.HALF_UP);\n        if (amt.compareTo(BigDecimal.ZERO) <= 0) {\n            throw new IllegalArgumentException("Amount must be positive");\n        }\n        return amt;\n    }\n\n    private void appendLog(String entry) {\n        if (logSize == history.length) history = Arrays.copyOf(history, history.length * 2);\n        history[logSize++] = entry;\n    }\n\n    BigDecimal deposit(String raw) {\n        BigDecimal amt = requirePositive(raw);\n        balance = balance.add(amt);\n        appendLog("DEPOSIT +$" + amt + " -> $" + balance);\n        return amt;\n    }\n\n    BigDecimal withdraw(String raw) {\n        BigDecimal amt = requirePositive(raw);\n        if (amt.compareTo(balance) > 0) {\n            throw new InsufficientFundsException(amt, balance);\n        }\n        balance = balance.subtract(amt);\n        appendLog("WITHDRAW -$" + amt + " -> $" + balance);\n        return amt;\n    }\n\n    BigDecimal balance() { return balance; }\n\n    void printHistory() {\n        if (logSize == 0) { System.out.println("No transactions."); return; }\n        for (int i = 0; i < logSize; i++) {\n            System.out.println((i + 1) + ". " + history[i]);\n        }\n    }\n}\n\npublic class BankApp {\n    public static void main(String[] args) {\n        BankAccount account = new BankAccount();\n        try (Scanner in = new Scanner(System.in)) {\n            while (in.hasNextLine()) {\n                String line = in.nextLine().trim();\n                if (line.equals("quit")) break;\n                String[] parts = line.split("\\\\s+", 2);\n                try {\n                    switch (parts[0]) {\n                        case "deposit" -> System.out.println("Deposited $" + account.deposit(parts[1]));\n                        case "withdraw" -> System.out.println("Withdrew $" + account.withdraw(parts[1]));\n                        case "balance" -> System.out.println("Balance: $" + account.balance());\n                        case "history" -> account.printHistory();\n                        default -> System.out.println("Unknown command");\n                    }\n                } catch (InsufficientFundsException | IllegalArgumentException e) {\n                    System.out.println("Error: " + e.getMessage());\n                }\n            }\n        }\n    }\n}`,
    },
    solutionNote:
      "Notice how balance stays private and unmodifiable except through deposit() and withdraw()—guaranteeing that every balance update matches an entry in history!",
  },
  extend: [
    "Wrap `BankApp` operations in a `Transaction` record (`Type`, `BigDecimal amount`, `BigDecimal balanceAfter`).",
    "Proceed to Level 2 (Module 11+) to unlock Generics, Collections, Streams, NIO.2 file persistence and JDBC!",
  ],
  takeaways: [
    "Encapsulating both balance and audit history inside one class guarantees they never fall out of sync.",
    "Level 1 complete: you now master Java syntax, primitives, OOP, Strings, BigDecimal, enums, exceptions and standalone CLI builds.",
  ],
  next: {
    id: "m10-interview",
    connection: "Synthesize everything in Level 1 with the Module 10 review interview questions.",
  },
  references: [
    { title: "Effective Java (3rd ed.), Items 15, 60 & 72", author: "Joshua Bloch", year: 2018, note: "Encapsulation, exact money with BigDecimal, and standard vs custom exceptions." },
  ],
});

