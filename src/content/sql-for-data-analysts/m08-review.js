import { review, q, qScenario } from "./_kit.js";

export default review({
  id: "m08-review",
  module: 7,
  title: "Module 7 review: CTEs and Recursive Queries",
  subtitle: "Recap, mini project, real-world case study, and 15-question quiz.",
  minutes: 20,
  introduction:
    "You have moved from nested subqueries into clean, readable WITH pipelines, net-revenue reconciliation, and recursive hierarchies. Lock those habits in by walking PeopleOps salaries recursively and taking the 15-question check.",
  objectives: [
    "Structure multi-stage analytics queries cleanly using WITH CTEs separated by commas",
    "Avoid double-counting when chaining item sales and returns in separate CTEs",
    "Write recursive CTEs across PostgreSQL/MySQL and Oracle with explicit depth guards",
  ],
  ids: [
    "m08-cte-pipelines",
    "m08-multi-cte-reconciliation",
    "m08-refactoring-nested",
    "m08-recursive-ctes",
  ],
  notes: [
    "Write WITH once at the top, separate CTEs with commas, and never leave a comma before SELECT.",
    "Pre-aggregate items, returns, and customer metrics in dedicated CTEs before joining.",
    "Use DISTINCT when converting IN subqueries into JOIN helpers, and verify parity via EXCEPT.",
    "Walk trees recursively (anchor UNION ALL recursive step) with a depth guard; omit RECURSIVE in Oracle.",
  ],
  project: {
    short: "PeopleOps recursive org & net customer LTV check",
    block: {
      title: "Build a recursive PeopleOps tree showing depth and manager name",
      goal: "Start from Elena Vance (manager_id IS NULL) at depth 0, walk downward across all PeopleOps reporting layers capped cleanly at depth < 15, and attach each person's direct manager name.",
      requirements: [
        "Use WITH RECURSIVE (PostgreSQL/MySQL) or Oracle WITH org (...) column-list recursion",
        "Keep root node Elena Vance cleanly at depth 0 with CAST(NULL AS VARCHAR(100)) AS manager_name",
        "Carry parent's name down each step (`o.name AS manager_name`) without needing an extra self-join",
        "Guard recursion with WHERE o.depth < 15 and sort by depth ASC, employee_id ASC",
      ],
      steps: [
        "Anchor on `WHERE manager_id IS NULL` selecting employee_id, name, department, 0 AS depth, CAST(NULL AS VARCHAR(100)) AS manager_name.",
        "Join `employees e INNER JOIN org o ON o.employee_id = e.manager_id` and bump `o.depth + 1`.",
        "Project all columns in the final SELECT sorted by depth, employee_id.",
      ],
      starter: {
        filename: "m07_recursive_org.sql",
        code: `WITH RECURSIVE org AS (
  SELECT employee_id, name, department, 0 AS depth, CAST(NULL AS VARCHAR(100)) AS manager_name
  FROM employees
  WHERE ___
  UNION ALL
  SELECT e.employee_id, e.name, e.department, ___ AS depth, ___ AS manager_name
  FROM employees e
  INNER JOIN org o ON ___
  WHERE o.depth < 15
)
SELECT employee_id, name, department, depth, COALESCE(manager_name, 'Executive Root') AS manager_name
FROM org
ORDER BY depth, employee_id;`,
      },
      stretch: [
        "Add a second Analytics CTE rolling up subtree payroll cost starting cleanly at Marcus Reed (`employee_id = 2`).",
        "Verify total headcount matches SELECT COUNT(*) FROM employees (7).",
      ],
      solution: {
        filename: "m07_recursive_org.sql",
        code: `WITH RECURSIVE org AS (
  SELECT employee_id, name, department, 0 AS depth, CAST(NULL AS VARCHAR(100)) AS manager_name
  FROM employees
  WHERE manager_id IS NULL
  UNION ALL
  SELECT e.employee_id, e.name, e.department, o.depth + 1 AS depth, o.name AS manager_name
  FROM employees e
  INNER JOIN org o ON o.employee_id = e.manager_id
  WHERE o.depth < 15
)
SELECT employee_id, name, department, depth, COALESCE(manager_name, 'Executive Root') AS manager_name
FROM org
ORDER BY depth, employee_id;`,
        output: `employee_id | name         | department  | depth | manager_name  
------------+--------------+-------------+-------+---------------
          1 | Elena Vance  | Executive   |     0 | Executive Root
          2 | Marcus Reed  | Analytics   |     1 | Elena Vance   
          3 | Priya Kapoor | Engineering |     1 | Elena Vance   
          4 | Devon Cho    | Analytics   |     2 | Marcus Reed   
          7 | Tessa Holt   | Engineering |     2 | Priya Kapoor  
          5 | Nadia Silva  | Analytics   |     3 | Devon Cho     
          6 | Samir Shah   | Analytics   |     3 | Devon Cho     `,
      },
      solutionNote:
        "Carrying o.name directly inside the recursive member gives you manager_name alongside depth in one single tree traversal!",
    },
  },
  real: {
    lead: "Modular CTE pipelines turn 300-line legacy queries into self-documenting code that teammates can inspect step by step.",
    helpsTitle: "How Module 7 helps analytics teams ship faster",
    helps: [
      { title: "Step-by-step debugging", text: "Swapping the final SELECT to inspect an intermediate CTE shows exact counts before downstream joins run." },
      { title: "Clean multi-source metrics", text: "Keeping gross sales, refunds, and acquisition channels in separate single-grain CTEs avoids inflation bugs." },
      { title: "Unlimited depth hierarchies", text: "Recursive CTEs replace fragile 5-level self-joins when categories or reporting lines grow dynamically." },
    ],
    title: "When a circular manager_id crashed the weekly BI sync",
    text: [
      "During an HR reorganization, an import left two managers pointing to each other (`manager_id` A -> B and B -> A). A nightly recursive org query lacked both depth limit and CYCLE clause.",
      "Every Monday morning the pipeline pegged database CPU at 100% until cancelled. Adding `WHERE o.depth < 15` (and PostgreSQL `CYCLE` protection) capped failures safely while alerting ops immediately.",
    ],
    takeaway: "Every recursive CTE in production MUST carry a depth limit or cycle-detection clause.",
    tryIt: [
      "Audit every CTE in your ShopNova folder by naming what one row represents.",
      "Check whether PostgreSQL 12+ inlines single-use CTEs cleanly inside EXPLAIN.",
    ],
  },
  quiz: [
    q("concept", "How long does a named CTE in a WITH clause persist?", ["Until session logout", "Permanently as a temp view", "Only for the single SQL statement that defines it", "Across all tabs in your editor"], 2, "A CTE exists solely inside the single SQL query where WITH is defined."),
    q("concept", "When chaining three CTEs (`a`, `b`, `c`), where do commas and the `WITH` keyword go?", ["Write WITH before all three", "Write WITH ONCE before a, separate a/b/c with commas, and put NO comma after c before SELECT", "Put semicolons between CTEs", "Use AND between CTEs"], 1, "Trailing commas right before the outer SELECT cause immediate syntax errors."),
    q("concept", "Can a later CTE `step2` read from an earlier CTE `step1` defined in the same WITH block?", ["No—CTEs cannot reference each other", "Yes—forward flow (`step2` querying `step1`) works in PostgreSQL, MySQL 8, and Oracle", "Only in PostgreSQL", "Only if RECURSIVE is set"], 1, "Sequential chaining (`step1 -> step2 -> SELECT`) is the primary strength of WITH pipelines."),
    q("concept", "Which two dialects REQUIRE `WITH RECURSIVE` while Oracle forbids the `RECURSIVE` word?", ["PostgreSQL and MySQL require RECURSIVE; Oracle uses `WITH cte (col1, col2) AS (...)` without RECURSIVE", "All three require WITH RECURSIVE", "Only MySQL uses RECURSIVE", "PostgreSQL and Oracle match while MySQL omits RECURSIVE"], 0, "Oracle requires explicit column names inside parentheses without the RECURSIVE keyword."),
    q("concept", "What are the two halves inside a recursive CTE joined by UNION ALL?", ["Header and Footer", "Anchor (non-recursive base) member and Recursive (self-referencing) member", "Left and Right", "Static and Dynamic"], 1, "Anchor emits row level 0 once; recursive member joins previous iteration's working table repeatedly until empty."),
    q("concept", "Why do recursive CTEs use `WHERE o.depth < 15`?", ["Speeds up INNER JOIN", "Prevents infinite loops if dirty data introduces a cyclic edge (`A -> B -> A`)", "Required syntax in MySQL", "Forces depth 0 to skip"], 1, "Without a depth cap or CYCLE clause, bad parent-child pointers loop endlessly until timeout/limit crashes."),
    q("concept", "Which helper should be verified when combining gross_by_cust and refunds_by_cust (`LEFT JOIN`ed)?", ["`COALESCE(refunds, 0)` before subtracting from gross", "NATURAL JOIN", "CROSS JOIN", "HAVING IS NULL"], 0, "Zero-return buyers have NULL refunds, turning `gross - NULL` into NULL cleanly unless wrapped in COALESCE."),
    qScenario("You convert `WHERE customer_id IN (SELECT customer_id FROM orders WHERE order_total >= 500)` into `WITH big AS (SELECT customer_id FROM orders WHERE order_total >= 500) SELECT c.* FROM customers c JOIN big b ON b.customer_id = c.customer_id`.", "Customer 101 Ava Chen has TWO orders >= 500. What happens?", ["She appears once as intended", "She duplicates twice in the result because big lacked DISTINCT!", "SQL throws cardinality error", "Order 5004 drops"], 1, "IN deduplicates matches automatically; converting IN into an INNER JOIN CTE requires SELECT DISTINCT customer_id inside the CTE!"),
    qScenario("A legacy query nests 4 `FROM (SELECT ... FROM (SELECT ...))` layers. You lift each into a named CTE and run `(SELECT * FROM old_q EXCEPT SELECT * FROM new_q)` returning 3 rows.", "What does that prove?", ["New query is faster", "Three rows differ between old_q and new_q—do NOT ship until symmetric EXCEPT returns 0 rows!", "Both are equal", "Only tie order differs"], 1, "Always check both `old EXCEPT new` AND `new EXCEPT old` before trusting a refactor."),
    qScenario("In a recursive employee query, someone accidentally leaves out the recursion join condition (`JOIN org o ON o.employee_id = e.manager_id`) writing `FROM employees e CROSS JOIN org o`.", "What happens?", ["Depth increments cleanly", "Combinatorial blowup hitting max recursion limit immediately!", "Returns CEO only", "Returns empty set"], 1, "Missing the parent-child link replicates the whole employees table on every single iteration!"),
    qScenario("In PostgreSQL 16, you write a tiny helper CTE `WITH ca AS (SELECT customer_id FROM customers WHERE state = 'CA')` referenced once in a JOIN to 50M `orders`.", "Will PostgreSQL automatically push state = 'CA' and inline it, or force temp materialisation?", ["PostgreSQL 12+ automatically inlines non-recursive single-use CTEs unless annotated `AS MATERIALIZED`", "Always writes CTEs to disk first", "Rejects indexes inside CTEs", "Executes CTEs last"], 0, "Modern PostgreSQL inlines single-reference CTEs cleanly (or use `AS MATERIALIZED` deliberately when caching expensive calls used twice)."),
    qScenario("In an Oracle recursive CTE, `WITH org AS (SELECT employee_id, 0 AS depth FROM employees ...)` throws ORA-32039.", "What Oracle rule did you violate?", ["Missing `RECURSIVE` keyword", "Oracle recursive CTEs MUST declare output column names right after the CTE name: `WITH org (employee_id, depth) AS (...)`", "Cannot use depth integer", "UNION ALL must be UNION"], 1, "Oracle mandates explicit column aliases `WITH cte_name (col1, col2, ...)` whenever a CTE references itself."),
    q("advanced", "When do PostgreSQL/MySQL recursive CTEs use `UNION` (instead of `UNION ALL`) cleanly?", ["Never—UNION isn't supported inside recursion", "When traversing cyclic graphs where `UNION` deduplicates already-visited nodes (`PostgreSQL 14+` also offers explicit `CYCLE`)", "Only for integers", "To sort results DESC"], 1, "UNION inside recursive terms deduplicates working-table nodes across iterations, preventing graph cycles from revisiting seen nodes."),
    q("advanced", "Suppose `cust_gross` has 8 buyers (`ORDER_TOTAL`) and `cust_refunds` has 2 returned buyers (`112, 118`). Joining `customers LEFT JOIN cust_gross LEFT JOIN cust_refunds` reconciles what vs summing `orders` directly?", ["Includes 0-order Hana/Lucas cleanly with net_ltv = 0 while gross sums match 6,390 and refunds match 647!", "Multiplies Ava Chen by 3", "Drops Ethan Cole", "Adds orphan item 9025"], 0, "1-row-per-customer grain keeps all 10 customers intact with zero fan-out."),
    q("advanced", "What happens in MySQL 8 if `WITH RECURSIVE` exceeds 1000 iterations cleanly without a cycle?", ["Loops infinitely", "Terminates cleanly with error 3636 (`Recursive query aborted after 1001 iterations`) controlled by `cte_max_recursion_depth`", "Silently stops at 1000 without warning", "Truncates rows"], 1, "MySQL protects servers with a built-in default recursion limit of 1,000 unless raised per session."),
  ],
  takeaways: [
    "Keep every CTE focused on one step and explicit about its grain.",
    "Always add a depth/cycle guard on recursive queries and verify refactored pipelines with EXCEPT.",
  ],
  next: {
    id: "m09-over-partition-by",
    connection: "Move into Module 8 to rank, deduplicate, and share-calculate across rows with window functions.",
  },
});
