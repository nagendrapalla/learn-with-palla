import { lesson, part, p, sqlTabs, warn, ex } from "./_kit.js";

export default lesson({
  id: "m08-recursive-ctes",
  number: 28,
  module: 8,
  title: "Recursive CTEs and loop protection",
  subtitle: "Walking hierarchies with WITH RECURSIVE (PostgreSQL/MySQL) and Oracle recursive WITH.",
  minutes: 15,
  introduction: "A recursive CTE has an anchor member (the root, e.g. CEO) and a recursive member joined by UNION ALL. Always include a depth limit or CYCLE/path check to prevent infinite loops on dirty data.",
  objectives: ["Write a recursive CTE in PostgreSQL, MySQL, and Oracle", "Add depth-limit loop protection"],
  parts: [
    part("recursive", "Recursive CTE", "1. Org-chart depth across dialects", [
      p("PostgreSQL and MySQL use WITH RECURSIVE; Oracle uses WITH cte(cols) without RECURSIVE:"),
      sqlTabs(
        { type: "code", lang: "sql", code: "WITH RECURSIVE org AS (\n  SELECT employee_id, manager_id, 0 AS depth\n  FROM employees\n  WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.employee_id, e.manager_id, o.depth + 1\n  FROM employees e\n  JOIN org o ON o.employee_id = e.manager_id\n  WHERE o.depth < 20\n)\nSELECT * FROM org;" },
        { type: "code", lang: "sql", code: "WITH RECURSIVE org AS (\n  SELECT employee_id, manager_id, 0 AS depth\n  FROM employees\n  WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.employee_id, e.manager_id, o.depth + 1\n  FROM employees e\n  JOIN org o ON o.employee_id = e.manager_id\n  WHERE o.depth < 20\n)\nSELECT * FROM org;" },
        { type: "code", lang: "sql", code: "WITH org (employee_id, manager_id, depth) AS (\n  SELECT employee_id, manager_id, 0 AS depth\n  FROM employees\n  WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.employee_id, e.manager_id, o.depth + 1\n  FROM employees e\n  JOIN org o ON o.employee_id = e.manager_id\n  WHERE o.depth < 20\n)\nSELECT * FROM org;" },
      ),
    ]),
  ],
  mistakes: [warn("Infinite recursion on cycles", "If employee A manages B and B manages A, a recursive CTE without a depth cap or CYCLE clause loops forever.")],
  exercises: [
    ex("m08-l4-ex1", "predict", "Anchor member", "Which part of a recursive CTE runs first?", "Anchor UNION ALL Recursive", "The anchor member (before UNION ALL) runs first.", ["Then the recursive member repeats until no new rows are produced."], "Anchor UNION ALL Recursive", "Anchor seeds the recursion."),
    ex("m08-l4-ex2", "fix", "Oracle recursive syntax", "Fix this recursive CTE for Oracle.", "WITH RECURSIVE org (id, depth) AS (...) SELECT * FROM org;", "WITH org (id, depth) AS (...)", ["Remove RECURSIVE in Oracle."], "WITH org (id, depth) AS (...) SELECT * FROM org;", "Oracle omits the RECURSIVE keyword."),
    ex("m08-l4-ex3", "complete", "Increment depth", "Increment depth in the recursive step.", "SELECT e.employee_id, e.manager_id, ___ AS depth FROM employees e JOIN org o ON o.employee_id = e.manager_id", "o.depth + 1", ["Add 1 to o.depth."], "SELECT e.employee_id, e.manager_id, o.depth + 1 AS depth FROM employees e JOIN org o ON o.employee_id = e.manager_id", "Tracks hierarchy level."),
    ex("m08-l4-ex4", "build", "Depth guard", "Add a WHERE clause to stop recursion at depth 15.", "WHERE ___", "o.depth < 15", ["Guard o.depth < 15."], "WHERE o.depth < 15", "Prevents infinite loops."),
    ex("m08-l4-ex5", "build", "Number generator 1..5", "Generate numbers 1 to 5 in PostgreSQL/MySQL.", "WITH RECURSIVE nums AS (SELECT 1 AS n UNION ALL SELECT n + 1 FROM nums WHERE ___) SELECT * FROM nums;", "n < 5", ["Stop when n < 5."], "WITH RECURSIVE nums AS (SELECT 1 AS n UNION ALL SELECT n + 1 FROM nums WHERE n < 5) SELECT * FROM nums;", "Generates 1, 2, 3, 4, 5."),
    ex("m08-l4-ex6", "challenge", "UNION vs UNION ALL in recursion", "Why do recursive CTEs usually use UNION ALL?", "Anchor UNION ALL Recursive", "UNION ALL is faster and standard; use UNION only if you want to deduplicate visited nodes.", ["Most dialects require UNION ALL or UNION."], "UNION ALL", "Standard for recursive CTEs."),
  ],
  takeaways: ["Always add a depth guard or CYCLE check to recursive CTEs."],
  next: { id: "m08-review", label: "Module 8 review", connection: "Recap Module 8 and take the 15-question quiz." },
});
