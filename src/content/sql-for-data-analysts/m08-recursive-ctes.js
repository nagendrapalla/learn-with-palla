import { lesson, part, p, sql, sqlTabs, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m08-recursive-ctes",
  number: 28,
  module: 7,
  title: "Recursive CTEs and loop protection",
  subtitle: "Traversing arbitrary-depth org hierarchies and generating series with anchor + recursive members.",
  minutes: 15,
  introduction:
    "Self-joins only walk fixed hops (manager, grand-manager). When an org chart can go 4, 8, or 15 levels deep—like PeopleOps employees or category trees—a recursive CTE keeps stepping downward until zero new children remain.",
  objectives: [
    "Structure recursive CTEs cleanly with an anchor query, UNION ALL, and recursive step",
    "Understand the RECURSIVE keyword difference across PostgreSQL/MySQL vs Oracle",
    "Protect production queries from infinite cycles with explicit depth bounds or CYCLE clauses",
  ],
  parts: [
    part("recursive-cte", "Anchor + recursive step", "1. Walking arbitrary hierarchy depth", [
      p(
        "Every recursive CTE starts from base root rows (anchor member: WHERE manager_id IS NULL at depth 0), then repeatedly joins newly found rows back to employees via e.manager_id = org.employee_id while incrementing depth + 1:",
      ),
      table(
        ["Recursive syntax", "Default cycle guard"],
        ["PostgreSQL", "WITH RECURSIVE org AS (...)", "CYCLE clause (PG 14+) or WHERE depth < 15"],
        ["MySQL 8.0+", "WITH RECURSIVE org AS (...)", "cte_max_recursion_depth (default 1000) + WHERE depth < 15"],
        ["Oracle 19c/23ai", "WITH org (id, name, depth) AS (...) (NO RECURSIVE!)", "CYCLE col SET is_cycle TO 'Y' DEFAULT 'N'"],
      ),
      sqlTabs(
        sql(
          `WITH RECURSIVE org AS (
  SELECT employee_id, name, department, 0 AS depth
  FROM employees
  WHERE manager_id IS NULL
  UNION ALL
  SELECT e.employee_id, e.name, e.department, o.depth + 1 AS depth
  FROM employees e
  INNER JOIN org o ON o.employee_id = e.manager_id
  WHERE o.depth < 15
)
SELECT employee_id, name, department, depth
FROM org
ORDER BY depth, employee_id;`,
          {
            output: `employee_id | name         | department  | depth
------------+--------------+-------------+------
          1 | Elena Vance  | Executive   |     0
          2 | Marcus Reed  | Analytics   |     1
          3 | Priya Kapoor | Engineering |     1
          4 | Devon Cho    | Analytics   |     2
          7 | Tessa Holt   | Engineering |     2
          5 | Nadia Silva  | Analytics   |     3
          6 | Samir Shah   | Analytics   |     3`,
          },
        ),
        sql(
          `WITH RECURSIVE org AS (
  SELECT employee_id, name, department, 0 AS depth
  FROM employees
  WHERE manager_id IS NULL
  UNION ALL
  SELECT e.employee_id, e.name, e.department, o.depth + 1 AS depth
  FROM employees e
  INNER JOIN org o ON o.employee_id = e.manager_id
  WHERE o.depth < 15
)
SELECT employee_id, name, department, depth
FROM org
ORDER BY depth, employee_id;`,
        ),
        sql(
          `WITH org (employee_id, name, department, depth) AS (
  SELECT employee_id, name, department, 0 AS depth
  FROM employees
  WHERE manager_id IS NULL
  UNION ALL
  SELECT e.employee_id, e.name, e.department, o.depth + 1 AS depth
  FROM employees e
  INNER JOIN org o ON o.employee_id = e.manager_id
  WHERE o.depth < 15
)
SELECT employee_id, name, department, depth
FROM org
ORDER BY depth, employee_id;`,
        ),
      ),
      under("How SQL evaluates recursion under the hood (working table swap)", [
        p(
          "SQL does not re-scan every already-found row on iteration K. Instead, it keeps an intermediate 'working table' holding ONLY the rows emitted by iteration K-1, joins them to employees to discover iteration K, appends to results, and stops the instant the working table comes back empty!",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Omitting a depth cap on dirty org tables",
      "If corrupted data accidentally makes Alice manage Bob while Bob manages Alice, an unguarded recursive CTE spins infinitely until killed. Always put WHERE o.depth < max_depth (such as 15)!",
    ),
    warn(
      "Putting WITH RECURSIVE inside Oracle",
      "Oracle forbids the RECURSIVE keyword and instead requires an explicit column list right after the CTE name: WITH org (employee_id, name, depth) AS (...).",
    ),
  ],
  exercises: [
    ex(
      "m08-l4-ex1",
      "predict",
      "Anchor member in PeopleOps employees",
      "In a top-down recursive CTE starting with WHERE manager_id IS NULL, how many rows does the anchor step emit BEFORE the recursive join runs?",
      "WITH RECURSIVE org AS (\n  SELECT employee_id, name, 0 AS depth FROM employees WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.employee_id, e.name, o.depth + 1 FROM employees e INNER JOIN org o ON o.employee_id = e.manager_id\n)\nSELECT COUNT(*) AS anchor_plus_tree FROM org;",
      `anchor_plus_tree
----------------
               7`,
      ["The anchor finds Elena Vance (1 row, depth 0), then recursion finds the remaining 6 reports across depths 1–3."],
      "WITH RECURSIVE org AS (\n  SELECT employee_id, name, 0 AS depth FROM employees WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.employee_id, e.name, o.depth + 1 FROM employees e INNER JOIN org o ON o.employee_id = e.manager_id\n)\nSELECT COUNT(*) AS anchor_plus_tree FROM org;",
      "The anchor executes once (emitting Elena Vance, depth 0), then each recursive step walks downward through Marcus/Priya, Devon/Tessa, and Nadia/Samir.",
    ),
    ex(
      "m08-l4-ex2",
      "fix",
      "Fix Oracle recursive column list / PostgreSQL RECURSIVE keyword",
      "Someone wrote a recursive query over PeopleOps reps cleanly for Oracle EXCEPT they forgot RECURSIVE when moving it to PostgreSQL/MySQL! Fix it for PostgreSQL/MySQL.",
      "WITH org AS (\n  SELECT rep_id, rep_name, 0 AS depth FROM reps WHERE manager_id IS NULL\n  UNION ALL\n  SELECT r.rep_id, r.rep_name, o.depth + 1 FROM reps r INNER JOIN org o ON o.rep_id = r.manager_id\n)\nSELECT * FROM org ORDER BY depth, rep_id;",
      `rep_id | rep_name      | depth
-------+---------------+------
    10 | Rachel Kim    |     0
    11 | Carlos Vega   |     1
    12 | Hannah Abbott |     1
    13 | Owen Wright   |     2`,
      ["Add RECURSIVE right after WITH for PostgreSQL and MySQL (whereas Oracle requires column list WITH org (rep_id, rep_name, depth) AS without RECURSIVE)."],
      "WITH RECURSIVE org AS (\n  SELECT rep_id, rep_name, 0 AS depth FROM reps WHERE manager_id IS NULL\n  UNION ALL\n  SELECT r.rep_id, r.rep_name, o.depth + 1 FROM reps r INNER JOIN org o ON o.rep_id = r.manager_id\n)\nSELECT * FROM org ORDER BY depth, rep_id;",
      "PostgreSQL and MySQL mandate the RECURSIVE keyword whenever a CTE references itself.",
    ),
    ex(
      "m08-l4-ex3",
      "complete",
      "Increment hierarchy depth",
      "Complete the recursive step so each reporting tier increments depth by 1 over its direct manager.",
      "WITH RECURSIVE org AS (\n  SELECT employee_id, name, manager_id, 0 AS depth\n  FROM employees WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.employee_id, e.name, e.manager_id, ___ AS depth\n  FROM employees e\n  INNER JOIN org o ON o.employee_id = e.manager_id\n)\nSELECT employee_id, name, depth FROM org WHERE depth = 3 ORDER BY employee_id;",
      `employee_id | name        | depth
------------+-------------+------
          5 | Nadia Silva |     3
          6 | Samir Shah  |     3`,
      ["Pass o.depth + 1 to bump the level cleanly."],
      "WITH RECURSIVE org AS (\n  SELECT employee_id, name, manager_id, 0 AS depth\n  FROM employees WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.employee_id, e.name, e.manager_id, o.depth + 1 AS depth\n  FROM employees e\n  INNER JOIN org o ON o.employee_id = e.manager_id\n)\nSELECT employee_id, name, depth FROM org WHERE depth = 3 ORDER BY employee_id;",
      "Incrementing o.depth + 1 cleanly identifies leaf analysts Nadia Silva and Samir Shah at depth 3.",
    ),
    ex(
      "m08-l4-ex4",
      "build",
      "Enforce depth guard in recursive CTE",
      "Walk PeopleOps employees down from Elena Vance, adding a safety guard so recursion stops at maximum depth 2 (excluding depth 3 employees).",
      "WITH RECURSIVE org AS (\n  SELECT employee_id, name, 0 AS depth\n  FROM employees WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.employee_id, e.name, o.depth + 1 AS depth\n  FROM employees e\n  INNER JOIN org o ON o.employee_id = e.manager_id\n  WHERE ___\n)\nSELECT employee_id, name, depth FROM org ORDER BY depth, employee_id;",
      `employee_id | name         | depth
------------+--------------+------
          1 | Elena Vance  |     0
          2 | Marcus Reed  |     1
          3 | Priya Kapoor |     1
          4 | Devon Cho    |     2
          7 | Tessa Holt   |     2`,
      ["Stop generating depth 3 rows by limiting parent rows in recursion with WHERE o.depth < 2."],
      "WITH RECURSIVE org AS (\n  SELECT employee_id, name, 0 AS depth\n  FROM employees WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.employee_id, e.name, o.depth + 1 AS depth\n  FROM employees e\n  INNER JOIN org o ON o.employee_id = e.manager_id\n  WHERE o.depth < 2\n)\nSELECT employee_id, name, depth FROM org ORDER BY depth, employee_id;",
      "Checking WHERE o.depth < max_limit inside the recursive term stops both deep trees and accidental infinite cycles cleanly.",
    ),
    ex(
      "m08-l4-ex5",
      "build",
      "Generate integers 1 through 5 recursively",
      "Write a portable PostgreSQL/MySQL recursive CTE named nums that emits rows 1, 2, 3, 4, 5.",
      "WITH RECURSIVE nums AS (\n  SELECT 1 AS n\n  UNION ALL\n  SELECT ___ FROM nums WHERE ___\n)\nSELECT n FROM nums;",
      `n
-
1
2
3
4
5`,
      ["Start at SELECT 1 AS n, emit n + 1 while n < 5."],
      "WITH RECURSIVE nums AS (\n  SELECT 1 AS n\n  UNION ALL\n  SELECT n + 1 FROM nums WHERE n < 5\n)\nSELECT n FROM nums;",
      "Because n = 4 satisfies n < 5, it produces 5, and n = 5 fails n < 5 cleanly stopping recursion.",
    ),
    ex(
      "m08-l4-ex6",
      "challenge",
      "Department subtree payroll roll-up",
      "Starting from Marcus Reed (employee_id = 2) down his entire Analytics subtree, return total headcount and combined salary across Marcus and all his direct/indirect reports.",
      "WITH RECURSIVE subtree AS (\n  SELECT employee_id, salary, 0 AS depth\n  FROM employees WHERE ___\n  UNION ALL\n  SELECT e.employee_id, e.salary, s.depth + 1\n  FROM employees e\n  INNER JOIN subtree s ON ___\n)\nSELECT COUNT(*) AS headcount, SUM(salary) AS subtree_payroll FROM subtree;",
      `headcount | subtree_payroll
----------+----------------
        4 |          461000`,
      ["Anchor on employee_id = 2 (Marcus Reed).", "Recurse ON s.employee_id = e.manager_id."],
      "WITH RECURSIVE subtree AS (\n  SELECT employee_id, salary, 0 AS depth\n  FROM employees WHERE employee_id = 2\n  UNION ALL\n  SELECT e.employee_id, e.salary, s.depth + 1\n  FROM employees e\n  INNER JOIN subtree s ON s.employee_id = e.manager_id\n)\nSELECT COUNT(*) AS headcount, SUM(salary) AS subtree_payroll FROM subtree;",
      "Marcus Reed (155k) + Devon Cho (118k) + Nadia Silva (92k) + Samir Shah (96k) = 4 Analytics team members totalling 461,000.",
    ),
  ],
  takeaways: [
    "Every recursive CTE joins an anchor base query with a UNION ALL recursive step referencing itself.",
    "Always include a depth bound (WHERE depth < N) or CYCLE guard against infinite loops.",
  ],
  references: [
    {
      title: "PostgreSQL Recursive Queries (WITH RECURSIVE)",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/queries-with.html#QUERIES-WITH-RECURSIVE",
      note: "Working-table evaluation and CYCLE / SEARCH clauses.",
    },
    {
      title: "Oracle Recursive Subquery Factoring",
      author: "Oracle Corporation",
      url: "https://docs.oracle.com/en/database/oracle/oracle-database/23/sqlrf/SELECT.html",
      note: "Column alias list requirement without RECURSIVE keyword.",
    },
  ],
  next: {
    id: "m08-review",
    connection: "Review Module 7 with a CTE reconciliation mini project, real-world case study, and 15-question quiz.",
  },
});
