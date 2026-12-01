import { review, q, qScenario } from "./_kit.js";

export default review({
  id: "m06-review",
  module: 5,
  title: "Module 5 review: Advanced Joins and Grain",
  subtitle: "Recap, mini project, real-world case study, and 15-question quiz.",
  minutes: 20,
  introduction:
    "You finished Module 5 on symmetrical FULL JOIN audits, self-joins, NULL-safe NOT EXISTS anti-joins, and date-spine fan-out prevention. Put them together on ShopNova net revenue reconciliation.",
  objectives: [
    "Compare two datasets from both sides via FULL OUTER JOIN and MySQL LEFT/RIGHT UNION ALL",
    "Traverse hierarchies cleanly with self-joins and write safe NOT EXISTS anti-joins",
    "Reconcile net revenue accurately at matching order grain with pre-aggregated CTEs",
  ],
  ids: [
    "m06-full-join-orphans",
    "m06-self-joins",
    "m06-anti-joins-not-exists",
    "m06-calendar-series-fanout",
  ],
  notes: [
    "Use FULL OUTER JOIN (or LEFT ANTI + UNION ALL RIGHT ANTI in MySQL) + COALESCE to surface broken IDs on both sides.",
    "Join a hierarchy table to itself via distinct aliases (`e` vs `m`), keeping root executives visible with LEFT JOIN.",
    "Default to NOT EXISTS rather than NOT IN on anti-joins so hidden NULLs never wipe out results.",
    "Attach sparse dates onto continuous calendar spines and aggregate child tables separately before joining.",
  ],
  project: {
    short: "Fan-out-free category net revenue audit",
    block: {
      title: "Build a fan-out-free ShopNova net revenue audit per product category",
      goal: "Pre-aggregate valid item revenue and return refunds by product_id cleanly so M:N join multiplication never inflates refunds.",
      requirements: [
        "Filter order_items strictly to valid orders (`INNER JOIN orders`) to ignore orphan item 9025 (75)",
        "Pre-aggregate item gross by product_id in CTE 1 and return refunds by product_id in CTE 2",
        "Join both onto products p using LEFT JOIN and compute COALESCE(gross, 0) - COALESCE(refunds, 0)",
        "Roll up by p.category descending by net_rev",
      ],
      steps: [
        "Create `gross_by_prod` summing `oi.line_total` joined to `orders`.",
        "Create `ref_by_prod` summing `refund_amount` from `returns`.",
        "Left-join both CTEs onto `products p` and aggregate per category.",
      ],
      starter: {
        filename: "m05_net_category_audit.sql",
        code: `WITH gross_by_prod AS (
  SELECT oi.product_id, SUM(oi.line_total) AS gross
  FROM order_items oi
  INNER JOIN orders o ON o.order_id = oi.order_id
  GROUP BY oi.product_id
),
ref_by_prod AS (___)
SELECT p.category,
       SUM(COALESCE(g.gross, 0)) AS gross_rev,
       SUM(COALESCE(r.refunds, 0)) AS refund_rev,
       ___ AS net_rev
FROM products p
LEFT JOIN gross_by_prod g ON g.product_id = p.product_id
LEFT JOIN ref_by_prod r ON r.product_id = p.product_id
GROUP BY p.category
ORDER BY net_rev DESC;`,
      },
      stretch: [
        "Run a sibling FULL OUTER JOIN discrepancy query showing why orphan item 9025 (75) and order 5018 (99) explain raw vs valid differences.",
        "Rewrite the net revenue summary in pure customer grain (by state).",
      ],
      solution: {
        filename: "m05_net_category_audit.sql",
        code: `WITH gross_by_prod AS (
  SELECT oi.product_id, SUM(oi.line_total) AS gross
  FROM order_items oi
  INNER JOIN orders o ON o.order_id = oi.order_id
  GROUP BY oi.product_id
),
ref_by_prod AS (
  SELECT product_id, SUM(refund_amount) AS refunds
  FROM returns
  GROUP BY product_id
)
SELECT p.category,
       SUM(COALESCE(g.gross, 0)) AS gross_rev,
       SUM(COALESCE(r.refunds, 0)) AS refund_rev,
       SUM(COALESCE(g.gross, 0) - COALESCE(r.refunds, 0)) AS net_rev
FROM products p
LEFT JOIN gross_by_prod g ON g.product_id = p.product_id
LEFT JOIN ref_by_prod r ON r.product_id = p.product_id
GROUP BY p.category
ORDER BY net_rev DESC;`,
        output: `category    | gross_rev | refund_rev | net_rev
------------+-----------+------------+--------
Electronics |      5036 |        647 |    4389
Home        |      1100 |          0 |    1100
Office      |       155 |          0 |     155`,
      },
      solutionNote:
        "Reconciles cleanly: 4,389 + 1,100 + 155 = 5,644 (6,291 valid line items - 647 refunds = 5,644).",
    },
  },
  real: {
    lead: "Two-sided reconciliation and pre-aggregation catch silent ETL drift long before finance closes the month.",
    helpsTitle: "How Module 5 keeps feeds trustworthy",
    helps: [
      { title: "Symmetric integrity audits", text: "FULL JOIN exposes orphaned orders (5018) and orphaned child records (9025) together nightly." },
      { title: "Hierarchy visibility", text: "LEFT self-joins prevent CEOs and top reps from vanishing from org dashboards." },
      { title: "Gapless charts", text: "Calendar spines ensure quiet weekend zeroes never collapse missing days in moving averages." },
    ],
    title: "The disappearing refund subtraction bug",
    text: [
      "An operations dashboard tracked net margin by joining `order_items -> orders -> returns` directly. When an order containing 4 line items had 1 partial refund, SQL joined that return onto all 4 items—subtracting the refund 4 times.",
      "Pre-aggregating items and returns into separate CTEs at order_id grain fixed the margin variance immediately.",
    ],
    takeaway: "Never join two independent 1-to-many child tables without aggregating at least down to the shared parent key first.",
    tryIt: [
      "Join ShopNova order 5014 raw to order_items and returns vs pre-aggregating both first.",
      "Run a PeopleOps employees LEFT self-join to display manager + skip-level names.",
    ],
  },
  quiz: [
    q("concept", "Which major SQL database lacks native FULL OUTER JOIN syntax?", ["PostgreSQL", "Oracle", "MySQL 8.0", "SQLite"], 2, "MySQL requires emulating FULL OUTER JOIN with LEFT JOIN UNION ALL unmatched RIGHT JOIN."),
    q("concept", "How must you join the `employees` table to itself to attach each employee's manager?", ["Same alias on both sides", "Distinct table aliases (`employees e LEFT JOIN employees m ON m.employee_id = e.manager_id`)", "Using NATURAL JOIN", "Without an ON clause"], 1, "Distinct aliases let SQL treat the table as two independent relations (child vs manager)."),
    q("concept", "Why prefer `LEFT JOIN` over `INNER JOIN` in an org-chart self-join?", ["It executes faster", "Roots (CEO/top exec with manager_id IS NULL) vanish under INNER JOIN", "MySQL rejects INNER self-joins", "Saves memory"], 1, "Top-level leaders have manager_id = NULL, so only LEFT JOIN preserves them."),
    q("concept", "Which anti-join works safely even if the subquery column contains NULL values?", ["WHERE id NOT IN (SELECT fk FROM child)", "WHERE NOT EXISTS (SELECT 1 FROM child WHERE child.fk = parent.id)", "WHERE id <> ALL (SELECT fk FROM child)", "WHERE id != NULL"], 1, "NOT EXISTS ignores unmatched NULLs safely, whereas NOT IN returns 0 rows if any NULL exists."),
    q("concept", "Which PostgreSQL function generates daily calendar spine dates cleanly between start and end?", ["CONNECT BY LEVEL", "generate_series(start, end, INTERVAL '1 day')", "CALENDAR_DAYS()", "RANGE_DATE()"], 1, "PostgreSQL provides `generate_series` set-returning functions cleanly for dates and timestamps."),
    q("concept", "In MySQL's FULL JOIN emulation (`LEFT JOIN ... WHERE b.id IS NULL UNION ALL RIGHT JOIN ... WHERE a.id IS NULL`), why is `UNION ALL` safe and preferred?", ["Both halves are mutually disjoint (cannot duplicate matches), skipping an expensive sort", "MySQL bans UNION", "UNION ALL drops NULLs", "Oracle requires it"], 0, "Keeping left-only rows in branch 1 and right-only rows in branch 2 guarantees zero overlap cleanly."),
    q("concept", "In `SELECT m.rep_name, COUNT(r.rep_id) FROM reps m LEFT JOIN reps r ON r.manager_id = m.rep_id GROUP BY ...`, what does `COUNT(r.rep_id)` measure?", ["Hannah Abbott's manager", "Number of direct reports each rep m manages (0 for ICs)", "Total depth in org chart", "All company employees"], 1, "Putting the manager on the left with `COUNT(r.rep_id)` counts subordinate matches accurately."),
    qScenario("After `cal LEFT JOIN orders o ON o.order_date = cal.day`, Jan 13 has zero ShopNova orders. Someone writes COUNT(*) AS daily_orders.", "What appears on Jan 13?", ["0", "NULL", "1 (wrongly counting the padded calendar row!)", "2025-01-13 is skipped"], 2, "COUNT(*) counts the padded left row; count COUNT(o.order_id) instead!"),
    qScenario("An order (#5014) has 3 item lines and 1 return row. A query runs `SELECT SUM(oi.line_total - COALESCE(r.refund_amount, 0))` directly on raw `orders -> order_items -> returns`.", "What happens to the refund subtraction?", ["It subtracts cleanly once", "It subtracts the refund 3 times across all 3 line items!", "It returns NULL", "It skips item 1"], 1, "Raw child-to-child join duplicates the refund across every line item!"),
    qScenario("You want strictly every customer who NEVER had a returned order. Returns.order_id happens to contain one dirty NULL row.", "What breaks if someone writes `WHERE order_id NOT IN (SELECT order_id FROM returns)`?", ["Returns zero orders because of the dirty NULL", "Returns every order", "Throws divide-by-zero", "Ignores the NULL quietly"], 0, "NOT IN + single NULL contaminates the entire exclusion list into UNKNOWN -> zero rows!"),
    qScenario("Inside `WHERE EXISTS (SELECT 1 FROM returns r WHERE r.order_id = o.order_id)`, a reviewer asks you to change `SELECT 1` to `SELECT *` for 'accuracy'.", "Does changing `SELECT 1` to `SELECT *` alter the output or scan plan?", ["Yes, SELECT * returns every column", "No—EXISTS tests existence only and optimisers ignore the inner projection", "SELECT 1 drops ties", "Oracle rejects SELECT 1"], 1, "EXISTS stops immediately on the first qualifying row regardless of `1`, `NULL`, or `*`."),
    qScenario("You chain `reps r LEFT JOIN reps m ... LEFT JOIN reps gm ...` twice.", "How far up the chain can you read per rep without switching to a recursive CTE?", ["Infinite depth", "Direct manager (`m`) and grand-manager (`gm`, 2 levels)", "Only 1 level", "Same row twice"], 1, "Self-joins walk a fixed hop count equal to the number of joined aliases."),
    q("advanced", "In `Oracle` SQL, how does `SELECT DATE '2025-01-01' + LEVEL - 1 FROM dual CONNECT BY LEVEL <= 7` emit 7 calendar days?", ["CONNECT BY runs once per table", "Hierarchical CONNECT BY increments pseudo-column LEVEL from 1..7 when paired with `dual`", "Oracle treats + as INTERVAL automatically", "dual contains 7 rows"], 1, "Querying single-row `dual` with `CONNECT BY LEVEL <= N` is Oracle's classic series generator."),
    q("advanced", "When subtracting right refunds from left item sums (`COALESCE(i.gross, 0) - r.refunds`), what bug remains if `r` comes from a LEFT JOIN without `COALESCE`?", ["r.refunds is 0", "Every order WITHOUT returns turns `gross - NULL` into NULL!", "Orders duplicate", "COUNT drops rows"], 1, "In SQL arithmetic, `648 - NULL = NULL`—wrap BOTH optional sides in COALESCE(..., 0)."),
    q("advanced", "Suppose `returns` can contain a negative adjustment or partial refund, while some orders in `orders` have 0 rows in `order_items` (order 5018). In `gross_by_ord FULL JOIN ret_by_ord`, why keep `COALESCE(g.order_id, r.order_id)`?", ["It guarantees refunds on orphan/missing-item orders still appear instead of vanishing!", "Faster sorting", "Oracle requires COALESCE inside FULL JOIN", "Prevent divide-by-zero"], 0, "If an unlinked return existed for an order absent from `order_items`, FULL JOIN + COALESCE catches it cleanly."),
  ],
  takeaways: [
    "Audit feeds symmetrically with FULL OUTER JOIN, handle trees via self-joins, and avoid NOT IN traps using NOT EXISTS.",
    "Always match child table grain before combining items and returns.",
  ],
  next: {
    id: "m07-scalar-and-in-subqueries",
    connection: "Move into Module 6 to master scalar benchmarks, correlated EXISTS, derived tables, and set operations.",
  },
});
