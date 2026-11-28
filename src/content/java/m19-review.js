// Java course, Module 19 review.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m19-review",
  module: 19,
  title: "Module 19 review: JDBC Core Database Connectivity",
  intro:
    "Check that you can wire Type-4 drivers cleanly, prevent SQL injection with PreparedStatement + allowlists, handle SQL NULL and java.time mappings, commit/rollback transactions safely, and avoid connection-pool leaks.",
  objectives: [
    "Summarise all four lessons of Module 19 from memory",
    "Build SqlQueryHelperApp.java generating safe parameterized INSERT/SELECT/IN SQL + parameter binding plans",
    "Explain why concatenation + leaked pool Connections collapse production databases under load",
    "Score at least 12 out of 15 on the Module 19 assessment",
  ],
  ids: [
    "m19-jdbc-architecture",
    "m19-prepared-statements-and-resultset",
    "m19-transactions-and-batching",
    "m19-datasource-and-dao-patterns",
  ],
  notes: [
    "JDBC 4.0+ discovers Type-4 drivers via ServiceLoader; declare Connection -> PreparedStatement -> ResultSet in try-with-resources.",
    "PreparedStatement '?' uses 1-based indexing and prevents SQL injection; use getObject(col, Integer.class) / LocalDate.class for NULL & java.time.",
    "Transactions require setAutoCommit(false), commit(), suppressed-preserving rollback(), and chunked executeBatch() every ~500 rows.",
    "Inject javax.sql.DataSource rather than raw DriverManager; close pooled connections promptly after SQL work finishes.",
  ],
  project: {
    short: "Pure Core Java Parameterized Query & Batch Planner",
    block: {
      title: "SqlQueryHelperApp.java",
      goal: "Build a zero-driver Core Java helper that builds safe parameterized SQL statements (`INSERT`, allowlisted `SELECT ... WHERE ... IN (...)`), plans 500-row batch chunks, and formats `SQLException` chain diagnostics.",
      requirements: [
        "Reject unknown table/column identifiers via immutable `Set` allowlists",
        "Build exact `?` placeholders matching argument counts (never concatenating values)",
        "Demonstrate transaction + suppressed-exception error chain formatting cleanly",
      ],
      steps: [
        "Implement `selectIn(String table, String col, int n)` with strict allowlists.",
        "Implement `chunkCounts(int rows, int batchSize)`.",
        "Run against valid/invalid cases and verify exact printed output.",
      ],
      starter: {
        filename: "SqlQueryHelperApp.java",
        code: `import java.util.*;\n\npublic class SqlQueryHelperApp {\n    public static void main(String[] args) {\n        // TODO: validate allowlisted table/column, generate SELECT ... IN (?, ...), chunk 5 rows by 2\n    }\n}\n`,
      },
      stretch: [
        "Add `formatSqlException(SQLException ex)` collecting `SQLState`, `ErrorCode` and chained messages.",
        "Plug in a real SQLite or H2 JAR via `javac -cp .:h2.jar` on your own machine to execute the generated SQL!",
      ],
      solution: {
        filename: "SqlQueryHelperApp.java",
        output: "SQL: SELECT * FROM students WHERE id IN (?, ?, ?)\nBatches: [2, 2, 1]\nBlocked bad col: true",
        code: `import java.util.*;\n\npublic class SqlQueryHelperApp {\n    private static final Set<String> TABLES = Set.of("students", "courses");\n    private static final Set<String> COLS = Set.of("id", "email", "code");\n\n    static String selectIn(String table, String col, int count) {\n        if (!TABLES.contains(table) || !COLS.contains(col) || count <= 0)\n            throw new IllegalArgumentException("Invalid identifier");\n        return "SELECT * FROM " + table + " WHERE " + col + " IN (" + String.join(", ", Collections.nCopies(count, "?")) + ")";\n    }\n\n    static List<Integer> chunkCounts(int total, int size) {\n        List<Integer> out = new ArrayList<>();\n        for (int rem = total; rem > 0; rem -= size) out.add(Math.min(size, rem));\n        return out;\n    }\n\n    public static void main(String[] args) {\n        System.out.println("SQL: " + selectIn("students", "id", 3));\n        System.out.println("Batches: " + chunkCounts(5, 2));\n        boolean blocked = false;\n        try { selectIn("students", "id; DROP TABLE students", 1); } catch (IllegalArgumentException e) { blocked = true; }\n        System.out.println("Blocked bad col: " + blocked);\n    }\n}`,
      },
      solutionNote:
        "Safe JDBC apps validate structural table/column names with allowlists while binding all runtime values with PreparedStatement ? slots.",
    },
  },
  real: {
    lead: "Skipping try-with-resources on just one rarely hit catch path silently drains a 20-connection database pool in hours.",
    helps: [
      t("Pool exhaustion halts healthy requests", "Even a tiny leak—one missed close() on an early return—eventually leaves every worker blocked waiting for a free connection."),
      t("SQLState diagnostics isolate DB constraints from bugs", "Checking SQLState 23* vs 08* separates duplicate-key business conflicts cleanly from dead networks."),
    ],
    title: "Why one unclosed Connection takes down an entire Java backend",
    text: "Imagine a pool configured with `maximumPoolSize = 20`. A developer writes `Connection c = ds.getConnection(); PreparedStatement ps = ...; if (empty) return Optional.empty(); c.close();`. Under normal traffic, `empty` returns skip `c.close()` only occasionally. Over 20 occurrences, zero connections remain idle—and suddenly *every* endpoint times out with `Connection is not available, request timed out`! Putting every `Connection`, `PreparedStatement` and `ResultSet` inside `try-with-resources` eliminates lease leaks completely.",
    takeaway: "Never acquire `ds.getConnection()` outside a `try (...)` header.",
    tryIt: [
      "Audit every helper in your own repositories: `Connection`, `Statement`/`PreparedStatement`, and `ResultSet` must ALWAYS sit inside `try (...)`.",
    ],
  },
  quiz: [
    q("concept", "How does `DriverManager` discover Type-4 JDBC drivers in modern Java without `Class.forName(...)`?", [
      "Via ServiceLoader reading META-INF/services/java.sql.Driver inside vendor JARs on the classpath/modulepath.",
      "By downloading drivers automatically from Maven Central.",
      "Only through environment variables.",
      "Type-4 drivers live in java.base.",
    ], 0, "JDBC 4.0+ standardized automatic driver discovery using ServiceLoader."),
    q("concept", "Why are JDBC `PreparedStatement` `?` bindings immune to classic SQL injection values?", [
      "The SQL structure and bound parameter payloads are transmitted/compiled separately, so quotes/semicolons inside values cannot alter SQL syntax.",
      "PreparedStatement encrypts the database disk.",
      "PreparedStatement strips all punctuation automatically.",
      "PreparedStatement rejects Strings over 50 characters.",
    ], 0, "Parameter binding keeps code (SQL AST) strictly separated from data."),
    q("concept", "Are JDBC `?` parameters and `ResultSet` column indices 0-based or 1-based?", [
      "1-based (first parameter / column is index 1)",
      "0-based like Java arrays",
      "Parameters are 0-based, columns are 1-based",
      "Only named parameters work in JDBC",
    ], 0, "Always start ps.set*(1, ...) and rs.get*(1) at index 1."),
    q("concept", "What trap occurs when reading a nullable SQL integer column with `rs.getInt(\"score\")`?", [
      "SQL NULL converts silently to primitive 0 unless you call rs.wasNull() immediately afterward—or use rs.getObject(\"score\", Integer.class).",
      "rs.getInt throws NullPointerException automatically.",
      "rs.getInt returns -1 for SQL NULL.",
      "SQL columns cannot contain NULL.",
    ], 0, "Use getObject(col, Integer.class) to preserve null cleanly."),
    q("concept", "In JDBC 4.2+, how should you read a SQL `DATE` column into `LocalDate`?", [
      "rs.getObject(\"created_on\", LocalDate.class)",
      "rs.getDate(\"created_on\").toInstant()",
      "Integer.parseInt(rs.getString(\"created_on\"))",
      "new java.util.Date()",
    ], 0, "Never call toInstant() on java.sql.Date (it throws UnsupportedOperationException)."),
    q("concept", "What happens in JDBC's default mode (`autoCommit == true`) if an exception occurs after 1 of 2 `UPDATE` statements?", [
      "The first UPDATE is ALREADY permanently committed to the database and cannot be rolled back!",
      "Both statements roll back automatically.",
      "JDBC buffers writes until JVM exit.",
      "DriverManager discards both updates.",
    ], 0, "Multi-step atomic work MUST set conn.setAutoCommit(false) and commit/rollback explicitly."),
    q("concept", "Why should huge `PreparedStatement.addBatch()` inserts execute in chunks of e.g. 500 rather than all 500,000 rows at once?", [
      "Keeping huge batch queues in memory triggers OOM or exceeds driver packet limits.",
      "JDBC forbids batches larger than 100 rows.",
      "executeBatch() ignores duplicate inserts.",
      "Batches only run with autoCommit=true.",
    ], 0, "Chunk batches cleanly and never forget the trailing post-loop executeBatch()."),
    q("concept", "How does calling `conn.close()` behave when `conn` came from a pooled `javax.sql.DataSource` vs `DriverManager`?", [
      "A pooled wrapper resets/returns the underlying physical socket to the idle pool; DriverManager physically closes the TCP DB session.",
      "Pooled connections ignore close() forever.",
      "Both always kill the JVM.",
      "DataSource connections cannot run transactions.",
    ], 0, "try (Connection c = ds.getConnection()) works seamlessly for both pooled and unpooled providers."),

    qs("Code attempts to parameterize dynamic table names with `conn.prepareStatement(\"SELECT * FROM ? WHERE id = ?\")` and calls `ps.setString(1, \"users\")`.",
      "What happens?", [
        "Fails with SQL syntax error because JDBC '?' only binds literal values, NOT structural table or column identifiers!",
        "Executes safely.",
        "Escapes table names automatically.",
        "Deletes the table.",
      ], 0, "Validate table/column/ORDER BY names against a strict compile-time Set allowlist."),
    qs("A transaction catch block runs `conn.rollback()` directly without preserving the primary exception when `rollback()` itself throws due to a dropped socket.",
      "Why is `ex.addSuppressed(rollbackEx)` superior?", [
        "Without preserving primary `ex`, the original constraint/business failure disappears behind the secondary network error.",
        "addSuppressed commits the transaction.",
        "JVM crashes otherwise.",
        "rollback() suppresses checked exceptions permanently.",
      ], 0, "Attach rollback failures as suppressed while rethrowing the original cause."),
    qs("A batch loop runs `if (count % 100 == 0) ps.executeBatch();` for `250` rows and exits.",
      "How many rows actually reached the database?", [
        "Only 200—the trailing 50 rows sit unexecuted unless ps.executeBatch() is also called after the loop!",
        "All 250.",
        "Only 50.",
        "Zero.",
      ], 0, "Always call executeBatch() after the loop if pending count > 0."),
    qs("Code declares `Connection` and `ResultSet` inside `try (ResultSet rs = ...; Connection c = ...)` in reverse order.",
      "Why is `try (Connection c = ...; PreparedStatement ps = ...; ResultSet rs = ...)` safer?", [
        "try-with-resources closes in LIFO reverse order: declaring Connection first guarantees ResultSet closes first, then Statement, then Connection.",
        "Java requires ResultSet to be declared last to compile.",
        "Closing Connection first leaks Java heap.",
        "Order has zero effect.",
      ], 0, "Nested/LIFO declaration closes child cursors cleanly before releasing parent connections."),

    q("advanced", "Which isolation level prevents dirty reads and non-repeatable reads, while still permitting phantom reads on range queries?", [
      "Connection.TRANSACTION_REPEATABLE_READ",
      "Connection.TRANSACTION_READ_UNCOMMITTED",
      "Connection.TRANSACTION_READ_COMMITTED",
      "Connection.TRANSACTION_SERIALIZABLE",
    ], 0, "SERIALIZABLE is required in standard SQL isolation to eliminate phantom range anomalies."),
    q("advanced", "Why does calling `PreparedStatement.RETURN_GENERATED_KEYS` avoid race conditions compared to running `SELECT MAX(id) FROM orders` after an `INSERT`?", [
      "SELECT MAX(id) can pick up another concurrent transaction's inserted ID; getGeneratedKeys() returns the exact sequence key assigned to YOUR INSERT safely.",
      "MAX(id) returns a String instead of long.",
      "RETURN_GENERATED_KEYS encrypts primary keys.",
      "MAX(id) only works inside PostgreSQL.",
    ], 0, "Never query MAX(id) after an INSERT in multi-user databases!"),
    q("advanced", "Why should DAOs never hold a pooled `Connection` open while making outbound third-party HTTP API calls?", [
      "Slow external network calls tie up scarce database pool slots and database row locks, starving unrelated requests.",
      "HTTP calls fail inside JDBC classes.",
      "Java Virtual Threads disallow sockets inside try-with-resources.",
      "Pools reject HTTP packets.",
    ], 0, "Keep DB transactions strictly short—perform HTTP I/O outside transaction/connection boundaries."),
  ],
  takeaways: [
    "Parameterize values (`PreparedStatement`), allowlist SQL identifiers, isolate errors with transactions, chunk batches, and never leak `Connection` leases.",
  ],
  next: {
    id: "m19-interview",
    label: "Next: Module 19 interview questions",
    connection: "Practise answering Statement vs PreparedStatement, SQL injection, NULL traps, transactions and pooling questions.",
  },
  references: [
    { title: "JDBC 4.3 Specification", author: "Oracle", year: 2024, note: "PreparedStatement, Connection pooling, Savepoint and JSR-310 mapping." },
  ],
});

