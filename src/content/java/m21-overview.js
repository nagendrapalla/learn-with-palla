// Java course, Module 21 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m21-overview",
  module: 21,
  title: "Module 21: Intermediate Java Projects",
  subtitle: "Eight real-world Pure Core Java applications bringing together Level 2 engineering",
  intro:
    "Level 2 concludes with eight substantial Core Java applications spanning sockets, async HttpClient, NIO.2 file trees, BigDecimal financial ledgers, generic repositories, JDBC SQL builders, and reflection-driven test runners—all running on the standard JDK with zero frameworks.",
  objectives: [
    "Combine generics, collections, lambdas, streams, java.time and NIO.2 into cohesive multi-piece systems",
    "Build networked loopback servers/clients with clean framing, timeouts and Virtual Threads",
    "Verify file operations safely inside temporary workspaces and clean up deterministically",
    "Combine annotations and runtime reflection safely to validate inputs and run plain-Java test suites",
  ],
  fits:
    "Module 21 synthesizes Modules 11 through 20 without introducing new syntax, proving you can engineer reliable Core Java tools before stepping into Level 3 JVM & concurrency internals.",
  before: ["m20-review"],
  beforeNotes: ["Complete Module 20 so you structure testable helpers, log cleanly and preserve chained exception causes."],
  ids: [
    "m21-socket-chat",
    "m21-async-http-analyzer",
    "m21-log-analyzer",
    "m21-finance-ledger",
    "m21-dir-sync",
    "m21-generic-repo",
    "m21-jdbc-registry",
    "m21-reflection-runner",
    "m21-interview",
  ],
  notes: [
    "Multi-client socket chat server and client: loopback TCP ServerSocket, Virtual Threads and broadcast routing.",
    "Async HTTP client and response analyzer: local HttpServer + CompletableFuture sendAsync fan-out & latency report.",
    "High-volume log file analyzer: streaming Files.lines, pre-compiled Pattern and Collectors aggregation.",
    "Personal finance ledger: immutable records, BigDecimal math, YearMonth reporting and safe file export.",
    "Directory watch and file sync utility: Files.walk, Files.mismatch and incremental atomic syncing.",
    "Generic in-memory repository and query engine: generic CRUD interfaces, PECS filters, Optional and comparators.",
    "JDBC student and course registry CLI: parameterized PreparedStatement plans, ResultSet mapping, allowlists and transaction checks.",
    "Plain-Java reflection validator and test runner: @Retention(RUNTIME) discovery, AssertionError isolation and summary.",
    "Level 2 synthesis interview questions spanning generics, streams, I/O, networking, JDBC and reflection.",
  ],
  aside: [
    "Self-contained runnable solutions",
    "Every Module 21 project solution compiles and runs cleanly on standard JDK 21+—binding loopback `127.0.0.1` ephemeral ports (`0`) and isolated temp directories (`Files.createTempDirectory`) that clean up on exit.",
  ],
  takeaways: [
    "Module 21 has eight complete Intermediate Core Java projects plus a Level 2 synthesis interview guide.",
    "Every reference solution is compiled and output-verified against the real JDK.",
  ],
  next: {
    id: "m21-socket-chat",
    connection: "Start Project 1: build a multi-client loopback TCP chat server and client with Virtual Threads.",
  },
});

