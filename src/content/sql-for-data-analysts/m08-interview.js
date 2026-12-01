import { interview, qa } from "./_kit.js";

export default interview({
  id: "m08-interview",
  module: 16,
  topicModule: 7,
  title: "Interview questions: CTEs and Recursive Queries",
  about: "CTE pipelines, recursion termination, cycle protection, and materialisation vs inlining",
  introduction:
    "Questions from Module 7 examine whether you structure multi-stage SQL cleanly with CTEs, avoid derived-table scoping errors, and build safe recursive hierarchy queries.",
  basic: [
    qa(
      "basic",
      "What is a Common Table Expression (CTE), and why prefer it over deeply nested subqueries?",
      [
        "A CTE (`WITH name AS (...)`) defines a temporary named result set scoped to a single statement. Reading steps top-to-bottom mirrors how analysts reason about pipelines—clean filters first, then aggregations, then joins—without inside-out indentation.",
      ],
      "WITH valid_orders AS (\n  SELECT customer_id, order_total\n  FROM orders\n  WHERE status IN ('shipped', 'delivered')\n)\nSELECT customer_id, SUM(order_total) AS valid_spend\nFROM valid_orders\nGROUP BY customer_id\nORDER BY valid_spend DESC;",
    ),
    qa(
      "basic",
      "Can one query chain multiple CTEs, and can CTE #2 reference CTE #1?",
      [
        "Yes. Write `WITH` once at the top, separate additional CTEs with commas, and each later CTE (plus the final `SELECT`) can read any earlier CTE in the same statement.",
      ],
    ),
    qa(
      "basic",
      "What is the lifetime of a CTE compared to a `VIEW` or `TEMP TABLE`?",
      [
        "A CTE exists only during the execution of that single query and writes no persistent catalogue entry or intermediate table unless the planner chooses to spool it internally.",
      ],
    ),
    qa(
      "basic",
      "What two query branches make up every recursive CTE?",
      [
        "An anchor (non-recursive) member that seeds depth `0` rows (e.g., `WHERE manager_id IS NULL`), joined via `UNION ALL` to a recursive member that references the CTE name itself until no new rows match.",
      ],
      "WITH RECURSIVE org AS (\n  SELECT employee_id, name, manager_id, 0 AS lvl\n  FROM employees\n  WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.employee_id, e.name, e.manager_id, o.lvl + 1\n  FROM employees e\n  JOIN org o ON e.manager_id = o.employee_id\n)\nSELECT employee_id, name, lvl\nFROM org\nORDER BY lvl, employee_id;",
    ),
    qa(
      "basic",
      "Which SQL keyword does Oracle omit when declaring a recursive CTE?",
      [
        "PostgreSQL and MySQL 8+ require `WITH RECURSIVE cte_name (...) AS (...)`. Oracle uses plain `WITH cte_name (...) AS (...)` with no `RECURSIVE` keyword and requires column aliases listed in the CTE header.",
      ],
    ),
  ],
  intermediate: [
    qa(
      "intermediate",
      "Why should a recursive CTE almost always combine `UNION ALL` instead of `UNION` unless deduplication is intentional?",
      [
        "`UNION` performs a sort/hash deduplication pass across all columns on every iteration, adding overhead and silently dropping valid duplicate nodes if no path ID exists. `UNION ALL` appends each tree level directly.",
      ],
    ),
    qa(
      "intermediate",
      "How do you guarantee a recursive CTE never loops forever on cyclic graph or dirty `manager_id` data?",
      [
        "Always add a depth guard (`WHERE o.lvl < 20`) AND, on real hierarchies, check cycle paths—via PostgreSQL `CYCLE` clause, path arrays (`NOT e.employee_id = ANY(path)`), or `INSTR`/string path delimiters—so circular rows terminate immediately.",
      ],
    ),
    qa(
      "intermediate",
      "Can you generate a gapless calendar spine without querying an existing table?",
      [
        "Yes: seed `DATE '2025-01-01'` in the anchor branch and add 1 day per recursion step while `< DATE '2025-01-31'`, or use PostgreSQL `generate_series()` / MySQL 8 recursive CTE.",
      ],
    ),
    qa(
      "intermediate",
      "Can you reference a CTE inside a subsequent CTE only once, or multiple times?",
      [
        "You can reference a CTE multiple times in downstream CTEs or self-joins—for instance comparing month-over-month cohorts or joining current metrics back to baseline metrics from the same clean CTE.",
      ],
    ),
  ],
  advanced: [
    qa(
      "advanced",
      "Does a CTE automatically cache its rows in memory so referencing it three times only computes it once?",
      [
        "Not guaranteed across modern planners! Since PostgreSQL 12+, single-reference non-recursive CTEs are folded (inlined) into the main plan so outer `WHERE` filters push inside them. Multi-reference CTEs are materialised once by default; you can override explicitly in PostgreSQL with `AS MATERIALIZED` or `AS NOT MATERIALIZED`.",
      ],
    ),
    qa(
      "advanced",
      "Why can wrapping a `SELECT` inside an un-materialised CTE actually run FASTER than computing a `TEMP TABLE`?",
      [
        "Inlining lets the query optimiser push outer `WHERE` predicates and `LIMIT` bounds straight down to base-table indexes instead of materialising millions of rows into a temp buffer first.",
      ],
    ),
    qa(
      "advanced",
      "How can you compute total team headcount or total salary rolled up under each manager from a recursive tree?",
      [
        "Propagate `root_id` (each node's ancestor) downward in the recursive CTE alongside every descendant's `employee_id` and `salary`, then `GROUP BY root_id` once outside recursion to count subordinates or sum salaries per subtree.",
      ],
      "WITH RECURSIVE descendants AS (\n  SELECT employee_id AS root_id, employee_id AS member_id, salary\n  FROM employees\n  UNION ALL\n  SELECT d.root_id, e.employee_id, e.salary\n  FROM employees e\n  JOIN descendants d ON e.manager_id = d.member_id\n)\nSELECT root_id, COUNT(*) - 1 AS reports_count, SUM(salary) AS subtree_payroll\nFROM descendants\nGROUP BY root_id\nORDER BY root_id;",
    ),
  ],
  takeaways: [
    "Keep multi-step analytics readable via top-to-bottom CTE pipelines (`WITH a AS (...), b AS (...)`).",
    "Never ship a recursive CTE without a depth cap (`WHERE lvl < ...`) or cycle check, and omit `AS` on `FROM` aliases cleanly.",
  ],
  references: [
    { title: "PostgreSQL WITH Queries (CTEs)", author: "PostgreSQL Global Development Group", url: "https://www.postgresql.org/docs/16/queries-with.html", note: "Recursive evaluation, CYCLE detection, and MATERIALIZED modifiers." },
  ],
  next: {
    id: "m09-interview",
    connection: "Move on to Module 8 interview questions covering ROW_NUMBER, RANK, DENSE_RANK, and window partitions.",
  },
});
