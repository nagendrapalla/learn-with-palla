import { lesson, part, p, sqlTabs, warn, ex } from "./_kit.js";

export default lesson({
  id: "m07-set-operations",
  number: 24,
  module: 7,
  title: "UNION, INTERSECT, and EXCEPT (MINUS)",
  subtitle: "Stacking and diffing query results across PostgreSQL, MySQL, and Oracle.",
  minutes: 15,
  introduction: "Set operations let you stack results (UNION ALL), find common rows (INTERSECT), or diff two queries (EXCEPT in PostgreSQL/MySQL 8.0.31+, MINUS in Oracle).",
  objectives: ["Choose between UNION and UNION ALL", "Use INTERSECT and EXCEPT / MINUS to compare datasets"],
  parts: [
    part("set-ops", "Set operations", "1. Comparing two queries with EXCEPT / MINUS", [
      p("When refactoring a complex query, check that the old and new versions return identical rows using EXCEPT (PostgreSQL, MySQL 8.0.31+) or MINUS (Oracle):"),
      sqlTabs(
        { type: "code", lang: "sql", code: "SELECT customer_id FROM orders WHERE status = 'shipped'\nEXCEPT\nSELECT customer_id FROM orders WHERE status = 'cancelled';" },
        { type: "code", lang: "sql", code: "SELECT customer_id FROM orders WHERE status = 'shipped'\nEXCEPT\nSELECT customer_id FROM orders WHERE status = 'cancelled';" },
        { type: "code", lang: "sql", code: "SELECT customer_id FROM orders WHERE status = 'shipped'\nMINUS\nSELECT customer_id FROM orders WHERE status = 'cancelled';" },
      ),
    ]),
  ],
  mistakes: [warn("UNION vs UNION ALL", "UNION sorts and deduplicates every row, which is slow. Use UNION ALL whenever duplicates are impossible or acceptable.")],
  exercises: [
    ex("m07-l4-ex1", "predict", "UNION vs UNION ALL", "Which is faster: UNION or UNION ALL?", "SELECT id FROM a UNION ALL SELECT id FROM b;", "UNION ALL, because it skips sorting and deduplication.", ["UNION removes duplicates."], "SELECT id FROM a UNION ALL SELECT id FROM b;", "UNION ALL streams rows directly."),
    ex("m07-l4-ex2", "fix", "Oracle MINUS", "Fix this EXCEPT query for Oracle 19c.", "SELECT customer_id FROM a EXCEPT SELECT customer_id FROM b;", "MINUS", ["Oracle 19c uses MINUS."], "SELECT customer_id FROM a MINUS SELECT customer_id FROM b;", "MINUS is Oracle's set-difference operator."),
    ex("m07-l4-ex3", "complete", "Common customers", "Find customers who bought both Category A and Category B.", "SELECT customer_id FROM cat_a ___ SELECT customer_id FROM cat_b;", "INTERSECT", ["Use INTERSECT."], "SELECT customer_id FROM cat_a INTERSECT SELECT customer_id FROM cat_b;", "INTERSECT returns rows present in both queries."),
    ex("m07-l4-ex4", "build", "Stack two tables", "Combine all rows from orders_2024 and orders_2025 without deduplicating.", "SELECT order_id, order_total FROM orders_2024 ___ SELECT order_id, order_total FROM orders_2025;", "UNION ALL", ["Use UNION ALL."], "SELECT order_id, order_total FROM orders_2024 UNION ALL SELECT order_id, order_total FROM orders_2025;", "Stacks both years cleanly."),
    ex("m07-l4-ex5", "build", "Column count rule", "Why does SELECT a, b FROM t1 UNION ALL SELECT a FROM t2 fail?", "SELECT a, b FROM t1 UNION ALL SELECT a FROM t2;", "Both queries must have the same number of columns.", ["Match column counts."], "SELECT a, b FROM t1 UNION ALL SELECT a, NULL AS b FROM t2;", "Pad missing columns with NULL."),
    ex("m07-l4-ex6", "challenge", "Verify refactoring", "How do you prove query_new returns the exact same rows as query_old?", "query_old EXCEPT query_new", "Run (query_old EXCEPT query_new) UNION ALL (query_new EXCEPT query_old) and check for 0 rows.", ["Check both directions."], "(SELECT * FROM q_old EXCEPT SELECT * FROM q_new) UNION ALL (SELECT * FROM q_new EXCEPT SELECT * FROM q_old);", "Symmetric difference = 0 rows proves equivalence."),
  ],
  takeaways: ["Use UNION ALL by default; use EXCEPT (PostgreSQL/MySQL 8.0.31+) or MINUS (Oracle) for set difference."],
  next: { id: "m07-review", label: "Module 7 review", connection: "Recap Module 7 and take the 15-question quiz." },
});
