import { lesson, part, p, sqlTabs, warn, ex } from "./_kit.js";

export default lesson({
  id: "m14-reading-explain-plans",
  number: 61,
  module: 14,
  title: "Reading execution plans",
  subtitle: "EXPLAIN ANALYZE in PostgreSQL/MySQL and EXPLAIN PLAN in Oracle.",
  minutes: 15,
  introduction: "An execution plan shows how the database actually executes your query—whether it scans the whole table (Seq Scan / ALL / TABLE ACCESS FULL) or uses an index.",
  objectives: ["Run EXPLAIN in PostgreSQL, MySQL, and Oracle", "Spot full table scans on large tables"],
  parts: [
    part("explain", "EXPLAIN", "1. Running EXPLAIN across dialects", [
      p("PostgreSQL and MySQL use EXPLAIN ANALYZE; Oracle uses EXPLAIN PLAN FOR + DBMS_XPLAN.DISPLAY:"),
      sqlTabs(
        { type: "code", lang: "sql", code: "EXPLAIN ANALYZE\nSELECT order_id, order_total\nFROM orders\nWHERE customer_id = 104;" },
        { type: "code", lang: "sql", code: "EXPLAIN ANALYZE\nSELECT order_id, order_total\nFROM orders\nWHERE customer_id = 104;" },
        { type: "code", lang: "sql", code: "EXPLAIN PLAN FOR\nSELECT order_id, order_total\nFROM orders\nWHERE customer_id = 104;\n\nSELECT * FROM TABLE(DBMS_XPLAN.DISPLAY);" },
      ),
    ]),
  ],
  mistakes: [warn("EXPLAIN ANALYZE actually runs the query", "Plain EXPLAIN only estimates; EXPLAIN ANALYZE executes the query (be careful with UPDATE/DELETE!).")],
  exercises: [
    ex("m14-l1-ex1", "predict", "Seq Scan meaning", "What does 'Seq Scan on orders' in PostgreSQL mean?", "Seq Scan on orders", "The database is reading every row of orders sequentially.", ["Equivalent to TABLE ACCESS FULL in Oracle."], "Seq Scan", "Full table scan."),
    ex("m14-l1-ex2", "fix", "Oracle EXPLAIN", "Fix this PostgreSQL EXPLAIN ANALYZE for Oracle.", "EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id = 1;", "EXPLAIN PLAN FOR ... DBMS_XPLAN.DISPLAY", ["Oracle uses EXPLAIN PLAN FOR."], "EXPLAIN PLAN FOR SELECT * FROM orders WHERE customer_id = 1;\nSELECT * FROM TABLE(DBMS_XPLAN.DISPLAY);", "Displays the Oracle plan."),
    ex("m14-l1-ex3", "complete", "PostgreSQL actual timing", "Run EXPLAIN with actual execution times in PostgreSQL.", "___ ANALYZE SELECT * FROM orders WHERE customer_id = 1;", "EXPLAIN", ["Use EXPLAIN ANALYZE."], "EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id = 1;", "Shows actual rows and ms."),
    ex("m14-l1-ex4", "build", "Check index usage", "Write EXPLAIN ANALYZE for filtering orders by status = 'shipped'.", "EXPLAIN ANALYZE SELECT order_id FROM orders WHERE status = 'shipped';", "Plan output", ["Prefix with EXPLAIN ANALYZE."], "EXPLAIN ANALYZE SELECT order_id FROM orders WHERE status = 'shipped';", "Reveals Seq Scan vs Index Scan."),
    ex("m14-l1-ex5", "build", "Spot bad row estimate", "What does it mean if estimated rows = 10 but actual rows = 500,000?", "rows=10 actual rows=500000", "Table statistics are stale (run ANALYZE / ANALYZE TABLE / DBMS_STATS).", ["Stale stats cause bad join choices."], "ANALYZE orders;", "Refresh table statistics."),
    ex("m14-l1-ex6", "challenge", "Why Index Scan isn't always chosen", "Why might the planner choose a Seq Scan even when an index exists?", "WHERE status = 'shipped' (90% of rows)", "When a filter matches a large % of the table, sequential I/O is faster than random index lookups.", ["Selectivity matters."], "Seq Scan on low-selectivity filter", "Planner picks the cheapest cost."),
  ],
  takeaways: ["Use EXPLAIN ANALYZE (PostgreSQL/MySQL) or EXPLAIN PLAN + DBMS_XPLAN (Oracle) to verify index usage."],
  next: { id: "m14-indexes-and-sargability", label: "Lesson 2: Indexes and sargability", connection: "Write WHERE clauses that can use indexes." },
});
