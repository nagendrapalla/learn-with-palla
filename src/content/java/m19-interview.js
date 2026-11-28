// Java course, Module 19, Interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m19-interview",
  module: 19,
  title: "Module 19 interview questions",
  about: "PreparedStatement SQL-injection safety, NULL/java.time mapping, transactions, batching and DataSource pooling",
  basic: [
    a("Why should you almost always choose `PreparedStatement` over `Statement`?", "basic", [
      "`PreparedStatement` prevents **SQL injection** by separating compiled SQL syntax from parameter data (`?`), pre-compiles/caches query execution plans cleanly for repeated queries, handles proper binary/timestamp bindings cleanly, and supports cleaner batching.",
    ]),
    a("Why doesn't modern JDBC require `Class.forName(\"com.mysql.cj.jdbc.Driver\")` anymore?", "basic", [
      "Since **JDBC 4.0** (Java 6+), compliant Type-4 vendor JARs ship `META-INF/services/java.sql.Driver`, so `DriverManager` loads registered drivers automatically via `ServiceLoader`.",
    ]),
    a("What is the trap with `rs.getInt(\"count\")` when a SQL column contains `NULL`?", "basic", [
      "`rs.getInt` cannot return `null` because `int` is primitive—so it returns `0`! You must immediately call `rs.wasNull()` to distinguish real `0` from `NULL`, or better yet call `rs.getObject(\"count\", Integer.class)` which returns actual `null`.",
    ]),
  ],
  intermediate: [
    a("Why can't `PreparedStatement` `?` placeholders protect dynamic `ORDER BY` columns or table names, and how do you handle them safely?", "intermediate", [
      "`?` binds literal **values**, never structural SQL identifiers (table names, column names, ASC/DESC). If sorting is user-driven, validate the input strictly against an explicit immutable **allowlist** (`Set.of(\"name\", \"created_at\")`) before assembling the SQL string.",
    ], code(`import java.util.Set;\npublic class SafeSort {\n    private static final Set<String> ALLOWED = Set.of("name", "created_at");\n    public static String orderClause(String col, boolean asc) {\n        if (!ALLOWED.contains(col)) throw new IllegalArgumentException("bad col");\n        return "ORDER BY " + col + (asc ? " ASC" : " DESC");\n    }\n    public static void main(String[] args) { System.out.println(orderClause("name", false)); }\n}`, "ORDER BY name DESC", { filename: "SafeSort.java" })),
    a("Write out the canonical JDBC transaction error-handling flow.", "intermediate", [
      "Save `boolean prev = conn.getAutoCommit();`, set `conn.setAutoCommit(false);`, run updates in `try`, call `conn.commit()`, roll back in `catch` (attaching any rollback exception via `ex.addSuppressed(rbEx)` before rethrowing `ex`), and restore `conn.setAutoCommit(prev)` inside `finally`—all within `try-with-resources`.",
    ]),
    a("Compare `DriverManager` vs `javax.sql.DataSource`.", "intermediate", [
      "`DriverManager` creates a brand-new database TCP/auth session per call (fine for CLI tools). `DataSource` is the standard abstraction used with connection pools in applications: `ds.getConnection()` leases a warm connection and `conn.close()` returns it cleanly to the pool rather than tearing down TCP.",
    ]),
    a("How do you safely insert 100,000 rows in Core Java JDBC?", "intermediate", [
      "Disable `autoCommit`, reuse one `PreparedStatement`, call `addBatch()`, flush `executeBatch()` + clear batch in chunks (e.g. every 500–1,000 rows) to avoid OOM, call `executeBatch()` once more after the loop for trailing rows, and `conn.commit()`.",
    ]),
  ],
  advanced: [
    a("Why is `SELECT MAX(id)` after `INSERT` unsafe in concurrent apps, and how does JDBC solve it?", "advanced", [
      "Another connection could commit an `INSERT` between your `INSERT` and `SELECT MAX(id)`, causing you to attach child rows to someone else's parent row! Always use `conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)` and read `ps.getGeneratedKeys()`.",
    ]),
    a("Why does `SQLException` implement `Iterable<Throwable>`, and what is `SQLState`?", "advanced", [
      "Batch errors and driver failures can attach chained `SQLException` causes (`setNextException`); iterating `for (Throwable t : sqlEx)` logs every underlying database message. `getSQLState()` gives standardized 5-character ANSI codes (`08*` = connection, `23*` = constraint violation) portable across vendors.",
    ]),
  ],
  takeaways: [
    "Use `PreparedStatement` + identifier allowlists, `getObject(..., LocalDate.class)` / boxed nulls, chunked batching, explicit transaction `rollback()`, and short-lived `DataSource` leases.",
  ],
  next: {
    id: "m20-overview",
    label: "Next: Module 20 — Debugging, Logging & Plain-Java Testing",
    connection: "Learn diagnostic stack traces, assertions, java.util.logging, System.Logger and dependency-free testing before building all 8 Level 2 projects.",
  },
  references: [
    { title: "JDBC 4.3 Specification — Core API & Security", author: "Oracle", year: 2024, note: "PreparedStatement, Connection, Savepoint and DataSource." },
  ],
});

