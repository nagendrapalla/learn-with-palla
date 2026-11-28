// Module 21, Project 3: High-volume log file analyzer.
import { project, p, h3, table } from "./_kit.js";

export default project({
  id: "m21-log-analyzer",
  n: 98,
  base: 95,
  module: 21,
  title: "Project 3: High-volume log file analyzer",
  subtitle: "Streaming Files.lines, pre-compiled Pattern named groups and Collectors frequency maps",
  intro:
    "Build a constant-memory log analyzer that streams structured log entries line by line without loading whole files into heap, parses timestamp/level/service via a pre-compiled Pattern, and ranks noisy error sources cleanly.",
  uses: "Modules 12, 14, 16 and 17: Map/TreeMap, Collectors.groupingBy, Files.lines and Pattern",
  minutes: 25,
  objectives: [
    "Keep Pattern pre-compiled as a private static final constant",
    "Stream arbitrary-sized files safely inside try (Stream<String> lines = Files.lines(path))",
    "Aggregate level counts cleanly into sorted deterministic reports",
  ],
  plan: [
    p("Log line format: `2026-05-01T10:15:00Z [ERROR] billing Timeout connecting DB`."),
    h3("Pieces"),
    table(["Piece", "Responsibility"],
      ["`LOG_LINE` Pattern", "Named capture groups `level`, `service`, `msg`"],
      ["`analyze(Path)`", "Streams lines lazily inside `try-with-resources`, counts by level & error service"],
    ),
  ],
  project: {
    title: "LogAnalyzerApp",
    goal: "Generate a sample log file, stream it lazily via `Files.lines` + `Pattern`, and report sorted severity counts plus top failing service.",
    requirements: [
      "Pre-compile `Pattern` with named groups (`level`, `service`)",
      "Use `try (var lines = Files.lines(logFile))` so file descriptors never leak",
      "Clean up temp log file in `finally`",
    ],
    steps: [
      "Write temporary structured log lines using `Files.writeString`.",
      "Parse matching lines into `LogEntry` records and collect into `TreeMap<String, Long>`.",
      "Print sorted level counts and top `ERROR` service.",
    ],
    starter: {
      filename: "LogAnalyzerApp.java",
      code: `import java.nio.file.*;\nimport java.util.regex.Pattern;\n\npublic class LogAnalyzerApp {\n    public static void main(String[] args) throws Exception {\n        // TODO: parse log lines lazily with Files.lines and aggregate counts\n    }\n}\n`,
    },
    stretch: [
      "Add gzipped `.log.gz` reading via `GZIPInputStream` + `BufferedReader.lines()`.",
      "Aggregate error counts per hour using `Instant.parse(...).truncatedTo(ChronoUnit.HOURS)`.",
    ],
    solution: {
      filename: "LogAnalyzerApp.java",
      output: "Levels: {ERROR=2, INFO=2, WARN=1}\nTop error service: billing (2)",
      code: `import java.io.IOException;\nimport java.nio.file.*;\nimport java.util.*;\nimport java.util.regex.*;\nimport java.util.stream.Collectors;\n\npublic class LogAnalyzerApp {\n    private static final Pattern LINE = Pattern.compile("^\\\\S+ \\\\[(?<level>[A-Z]+)] (?<service>[a-z-]+) (?<msg>.+)$");\n    record Entry(String level, String service, String msg) {}\n\n    static Optional<Entry> parse(String raw) {\n        Matcher m = LINE.matcher(raw);\n        return m.matches() ? Optional.of(new Entry(m.group("level"), m.group("service"), m.group("msg"))) : Optional.empty();\n    }\n\n    public static void main(String[] args) throws IOException {\n        Path log = Files.createTempFile("app-", ".log");\n        try {\n            Files.writeString(log, String.join("\\n",\n                "2026-05-01T10:00:00Z [INFO] auth User login ok",\n                "2026-05-01T10:00:05Z [ERROR] billing Timeout on DB",\n                "2026-05-01T10:00:09Z [WARN] auth Slow token sign",\n                "2026-05-01T10:00:12Z [ERROR] billing Connection refused",\n                "2026-05-01T10:00:20Z [INFO] orders Order placed"\n            ));\n            List<Entry> entries;\n            try (var lines = Files.lines(log)) {\n                entries = lines.map(LogAnalyzerApp::parse).flatMap(Optional::stream).toList();\n            }\n            Map<String, Long> byLevel = entries.stream()\n                .collect(Collectors.groupingBy(Entry::level, TreeMap::new, Collectors.counting()));\n            var topError = entries.stream()\n                .filter(e -> e.level().equals("ERROR"))\n                .collect(Collectors.groupingBy(Entry::service, Collectors.counting()))\n                .entrySet().stream().max(Map.Entry.comparingByValue()).orElseThrow();\n            System.out.println("Levels: " + byLevel);\n            System.out.println("Top error service: " + topError.getKey() + " (" + topError.getValue() + ")");\n        } finally {\n            Files.deleteIfExists(log);\n        }\n    }\n}`,
    },
    solutionNote:
      "flatMap(Optional::stream) (Java 9+) cleanly drops malformed lines without null checks.",
  },
  extend: [
    "Filter entries within a caller-specified `Instant` window.",
    "Accept multiple `.log` paths by walking a directory with `Files.find`.",
  ],
  takeaways: [
    "Combining `Files.lines` with `Pattern` + `Collectors` builds fast log CLI tools with constant line-streaming footprint.",
    "Always clean up lazy `Files.lines` streams in `try-with-resources`.",
  ],
  next: {
    id: "m21-finance-ledger",
    connection: "Next project: model immutable BigDecimal transactions and monthly summaries in a Personal Finance Ledger.",
  },
  references: [
    { title: "Java API Documentation — Files.lines, Pattern & Collectors", author: "Oracle", year: 2024, note: "Lazy I/O stream aggregation." },
  ],
});

