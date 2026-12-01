import { project, p, sql, sqlTabs } from "./_kit.js";

export default project({
  id: "m11-p03",
  number: 56,
  module: 14,
  projectNo: 8,
  title: "Project 8: Org-chart depth with loop protection",
  subtitle: "Traverse PeopleOps employees down from the executive root with explicit cycle guards across dialects.",
  minutes: 25,
  introduction:
    "HR systems store hierarchies via `manager_id` pointers that can stretch arbitrarily deep across acquisitions or teams. Walk every employee's reporting depth below Elena Vance (`manager_id IS NULL`) while guaranteeing infinite loops terminate safely.",
  objectives: [
    "Start recursion cleanly from `manager_id IS NULL` at `depth = 0`",
    "Increment hierarchy depth downward (`o.depth + 1`) across all tiers",
    "Adapt `WITH RECURSIVE` (PG/MySQL) vs `WITH org (cols...)` (Oracle) safely with `depth < 20`",
  ],
  plan: [
    p("Review recursive CTE anatomy and Oracle syntax rules before coding:"),
    {
      type: "pages",
      ids: ["m06-self-joins", "m08-recursive-ctes"],
      notes: [
        "Compare fixed self-joins vs unbounded hierarchy traversal.",
        "Anchor + UNION ALL + cycle-safe `WHERE o.depth < 20`.",
      ],
    },
  ],
  project: {
    title: "Build a cycle-guarded PeopleOps org-chart depth table",
    goal: "Walk PeopleOps `employees` top-down from Elena Vance outputting employee_id, name, department, salary, and depth.",
    requirements: [
      "Anchor at root (`WHERE manager_id IS NULL`) with `0 AS depth`",
      "Recursive step joins `employees e` onto parent `org o` via `o.employee_id = e.manager_id`",
      "Guard recursion against corrupt cyclic pointers with `WHERE o.depth < 20`",
      "Sort output deterministically by `depth ASC, employee_id ASC`",
    ],
    steps: [
      "Write anchor selecting top executive row with `depth = 0`.",
      "Union All recursive step incrementing `o.depth + 1` where `o.depth < 20`.",
      "Select all 7 PeopleOps employees across depths 0–3 in clean order.",
    ],
    starter: {
      filename: "p08_recursive_org_depth.sql",
      code: `WITH RECURSIVE org AS (
  SELECT employee_id, name, department, salary, 0 AS depth
  FROM employees
  WHERE ___
  UNION ALL
  SELECT e.employee_id, e.name, e.department, e.salary, ___ AS depth
  FROM employees e
  INNER JOIN org o ON ___
  WHERE ___
)
SELECT employee_id, name, department, salary, depth
FROM org
ORDER BY depth ASC, employee_id ASC;`,
    },
    stretch: [
      "Carry a breadcrumb string `'Elena Vance > Marcus Reed > Devon Cho'` down the recursion path (`CAST(name AS VARCHAR(500))` in anchor, concatenated with `' > ' || e.name`).",
      "Compute headcount and average salary per org depth level.",
    ],
    solution: sqlTabs(
      sql(
        `WITH RECURSIVE org AS (
  SELECT employee_id, name, department, salary, 0 AS depth
  FROM employees
  WHERE manager_id IS NULL
  UNION ALL
  SELECT e.employee_id, e.name, e.department, e.salary, o.depth + 1 AS depth
  FROM employees e
  INNER JOIN org o ON o.employee_id = e.manager_id
  WHERE o.depth < 20
)
SELECT employee_id, name, department, salary, depth
FROM org
ORDER BY depth ASC, employee_id ASC;`,
        {
          filename: "p08_recursive_org_depth.sql",
          output: `employee_id | name         | department  | salary | depth
------------+--------------+-------------+--------+------
          1 | Elena Vance  | Executive   | 210000 |     0
          2 | Marcus Reed  | Analytics   | 155000 |     1
          3 | Priya Kapoor | Engineering | 162000 |     1
          4 | Devon Cho    | Analytics   | 118000 |     2
          7 | Tessa Holt   | Engineering | 128000 |     2
          5 | Nadia Silva  | Analytics   |  92000 |     3
          6 | Samir Shah   | Analytics   |  96000 |     3`,
        },
      ),
      sql(
        `WITH RECURSIVE org AS (
  SELECT employee_id, name, department, salary, 0 AS depth
  FROM employees
  WHERE manager_id IS NULL
  UNION ALL
  SELECT e.employee_id, e.name, e.department, e.salary, o.depth + 1 AS depth
  FROM employees e
  INNER JOIN org o ON o.employee_id = e.manager_id
  WHERE o.depth < 20
)
SELECT employee_id, name, department, salary, depth
FROM org
ORDER BY depth ASC, employee_id ASC;`,
        { filename: "p08_recursive_org_depth.sql" },
      ),
      sql(
        `WITH org (employee_id, name, department, salary, depth) AS (
  SELECT employee_id, name, department, salary, 0 AS depth
  FROM employees
  WHERE manager_id IS NULL
  UNION ALL
  SELECT e.employee_id, e.name, e.department, e.salary, o.depth + 1 AS depth
  FROM employees e
  INNER JOIN org o ON o.employee_id = e.manager_id
  WHERE o.depth < 20
)
SELECT employee_id, name, department, salary, depth
FROM org
ORDER BY depth ASC, employee_id ASC;`,
        { filename: "p08_recursive_org_depth.sql" },
      ),
    ),
    solutionNote:
      "Compare the PostgreSQL/MySQL `WITH RECURSIVE org AS` syntax cleanly against Oracle's column-declared `WITH org (col1, col2, ...) AS` syntax—both enforce `o.depth < 20`.",
  },
  extend: [
    "Adapt the exact same pattern to PeopleOps `reps` (`rep_id`, `rep_name`) and verify all 4 sales reps resolve cleanly.",
  ],
  takeaways: [
    "Oracle requires explicit CTE column lists instead of the `RECURSIVE` keyword.",
    "Always include `depth < cap` (plus `CYCLE` clause where available) on tree walks.",
  ],
  references: [
    {
      title: "PostgreSQL WITH RECURSIVE",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/queries-with.html#QUERIES-WITH-RECURSIVE",
      note: "Tree traversal and depth bounds.",
    },
  ],
  next: {
    id: "m11-p04",
    connection: "Move on to Project 9 to extract strictly one latest order per buyer with ROW_NUMBER().",
  },
});
