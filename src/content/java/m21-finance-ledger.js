// Module 21, Project 4: Personal finance ledger.
import { project, p, h3, table } from "./_kit.js";

export default project({
  id: "m21-finance-ledger",
  n: 99,
  base: 95,
  module: 21,
  title: "Project 4: Personal finance ledger",
  subtitle: "BigDecimal exact currency, YearMonth grouping, SequencedCollection ordering and CSV storage",
  intro:
    "Build an accurate personal finance ledger powered by immutable Transaction records, exact BigDecimal arithmetic (zero double rounding drift), YearMonth/category Stream summaries, and crash-safe CSV persistence.",
  uses: "Modules 12, 14, 15 and 16: Sorted collections, Collectors, LocalDate/YearMonth and NIO.2 CSV export",
  minutes: 25,
  objectives: [
    "Enforce valid non-zero BigDecimal amounts and immutable enums cleanly inside record compact constructors",
    "Aggregate monthly net cashflow and per-category spend via Collectors.reducing / groupingBy",
    "Persist and reload ledger CSV lines safely in temp/workspace storage",
  ],
  plan: [
    p("Track `INCOME` and `EXPENSE` entries cleanly using `record Tx(LocalDate date, Kind kind, String category, BigDecimal amount)`."),
    h3("Pieces"),
    table(["Piece", "Responsibility"],
      ["`Tx` record", "Validates non-null fields and positive `amount` cleanly."],
      ["Ledger engine", "Summarizes totals per `YearMonth` and top expense category accurately with `BigDecimal`."],
    ),
  ],
  project: {
    title: "FinanceLedgerApp",
    goal: "Write and reload a CSV ledger, compute exact `BigDecimal` net balances by `YearMonth`, and identify top expense category.",
    requirements: [
      "Use `BigDecimal` for every dollar/rupee total (never `double`)",
      "Compute signed total (`INCOME` positive, `EXPENSE` negative) cleanly grouped by `YearMonth` in `TreeMap`",
      "Round-trip through CSV via `Files.writeString` / `Files.lines` cleanly and clean up temp files",
    ],
    steps: [
      "Declare `enum Kind { INCOME, EXPENSE }` and `record Tx(...)` with validation.",
      "Serialize transactions to CSV lines and parse them back cleanly.",
      "Print sorted `YearMonth` net totals and top spend category.",
    ],
    starter: {
      filename: "FinanceLedgerApp.java",
      code: `import java.math.BigDecimal;\nimport java.time.*;\n\npublic class FinanceLedgerApp {\n    public static void main(String[] args) throws Exception {\n        // TODO: parse CSV ledger entries, group exact BigDecimal net cashflow by YearMonth\n    }\n}\n`,
    },
    stretch: [
      "Reject corrupted CSV rows cleanly while logging the offending line number.",
      "Support filtering date ranges `[from, to]` via `LocalDate`.",
    ],
    solution: {
      filename: "FinanceLedgerApp.java",
      output: "2026-04 net: 950.50\n2026-05 net: 1850.00\nTop spend category: rent (1200.00)",
      code: `import java.io.IOException;\nimport java.math.BigDecimal;\nimport java.nio.file.*;\nimport java.time.*;\nimport java.util.*;\nimport java.util.stream.Collectors;\n\npublic class FinanceLedgerApp {\n    enum Kind { INCOME, EXPENSE }\n    record Tx(LocalDate date, Kind kind, String category, BigDecimal amount) {\n        Tx {\n            Objects.requireNonNull(date); Objects.requireNonNull(kind); Objects.requireNonNull(category);\n            if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) throw new IllegalArgumentException("bad amount");\n        }\n        BigDecimal signed() { return kind == Kind.INCOME ? amount : amount.negate(); }\n        String toCsv() { return date + "," + kind + "," + category + "," + amount; }\n        static Tx fromCsv(String line) {\n            String[] p = line.split(",");\n            return new Tx(LocalDate.parse(p[0]), Kind.valueOf(p[1]), p[2], new BigDecimal(p[3]));\n        }\n    }\n\n    public static void main(String[] args) throws IOException {\n        Path csv = Files.createTempFile("ledger-", ".csv");\n        try {\n            List<Tx> seed = List.of(\n                new Tx(LocalDate.of(2026, 4, 1), Kind.INCOME, "salary", new BigDecimal("2200.00")),\n                new Tx(LocalDate.of(2026, 4, 3), Kind.EXPENSE, "rent", new BigDecimal("1200.00")),\n                new Tx(LocalDate.of(2026, 4, 9), Kind.EXPENSE, "coffee", new BigDecimal("49.50")),\n                new Tx(LocalDate.of(2026, 5, 1), Kind.INCOME, "salary", new BigDecimal("2200.00")),\n                new Tx(LocalDate.of(2026, 5, 4), Kind.EXPENSE, "groceries", new BigDecimal("350.00"))\n            );\n            Files.writeString(csv, seed.stream().map(Tx::toCsv).collect(Collectors.joining("\\n")));\n            List<Tx> loaded;\n            try (var lines = Files.lines(csv)) { loaded = lines.map(Tx::fromCsv).toList(); }\n            Map<YearMonth, BigDecimal> netByMonth = loaded.stream().collect(Collectors.groupingBy(\n                tx -> YearMonth.from(tx.date()), TreeMap::new,\n                Collectors.reducing(BigDecimal.ZERO, Tx::signed, BigDecimal::add)));\n            netByMonth.forEach((ym, net) -> System.out.println(ym + " net: " + net));\n            var topSpend = loaded.stream().filter(t -> t.kind() == Kind.EXPENSE)\n                .collect(Collectors.groupingBy(Tx::category, Collectors.reducing(BigDecimal.ZERO, Tx::amount, BigDecimal::add)))\n                .entrySet().stream().max(Map.Entry.comparingByValue()).orElseThrow();\n            System.out.println("Top spend category: " + topSpend.getKey() + " (" + topSpend.getValue() + ")");\n        } finally {\n            Files.deleteIfExists(csv);\n        }\n    }\n}`,
    },
    solutionNote:
      "Using Collectors.reducing(BigDecimal.ZERO, Tx::signed, BigDecimal::add) computes exact monthly balances without losing cents.",
  },
  extend: [
    "Serialize monthly snapshots safely using atomic temp-file writes (`ATOMIC_MOVE`).",
    "Add multi-currency conversion via a `Map<Currency, BigDecimal>` rate table.",
  ],
  takeaways: [
    "Always model money with `BigDecimal` constructed from Strings (`new BigDecimal(\"49.50\")`), never binary floats.",
    "`YearMonth` + `TreeMap` gives natural chronological ledger grouping.",
  ],
  next: {
    id: "m21-dir-sync",
    connection: "Next project: compare two directory trees byte-for-byte with Files.mismatch and sync changes cleanly.",
  },
  references: [
    { title: "Java API Documentation — BigDecimal & YearMonth", author: "Oracle", year: 2024, note: "Exact decimal accounting and calendar periods." },
  ],
});

