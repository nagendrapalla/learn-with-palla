import { lesson, part, p, sql, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m08-refactoring-nested",
  number: 27,
  module: 7,
  title: "Refactoring nested subqueries",
  subtitle: "Unnesting deeply indented FROM/WHERE subqueries into descriptive CTE steps and proving row parity.",
  minutes: 15,
  introduction:
    "Legacy SQL scripts often nest derived tables three levels deep—making reviews painful and causing duplicated subqueries. Refactoring them into flat WITH steps makes intent crystal clear, and symmetric EXCEPT checks prove zero rows changed.",
  objectives: [
    "Identify duplicated or deeply nested derived tables ready to lift into named CTEs",
    "Replace repeated IN / scalar subqueries with clean joins to small CTEs (avoiding fan-out with DISTINCT)",
    "Prove refactored CTE queries produce identical rows to legacy SQL using EXCEPT / MINUS",
  ],
  parts: [
    part("refactor-cte", "Flattening nested SQL", "1. From inside-out nesting to clear top-down CTEs", [
      p(
        "Read nested subqueries from the inside out, pull each independent step into its own named CTE, and keep grain checks upfront:",
      ),
      sql(
        `WITH customer_totals AS (
  SELECT customer_id, SUM(order_total) AS total_spend
  FROM orders
  GROUP BY customer_id
),
benchmark AS (
  SELECT AVG(total_spend) AS avg_ltv
  FROM customer_totals
)
SELECT c.customer_id, c.name, ct.total_spend
FROM customers c
INNER JOIN customer_totals ct ON ct.customer_id = c.customer_id
CROSS JOIN benchmark b
WHERE ct.total_spend > b.avg_ltv
ORDER BY ct.total_spend DESC;`,
        {
          output: `customer_id | name       | total_spend
------------+------------+------------
        101 | Ava Chen   |        2178
        118 | Omar Patel |        1047
        104 | Maya Lin   |         973
        105 | Noah Diaz  |         829`,
        },
      ),
      under("Checking equivalence during refactoring", [
        p(
          "Before shipping a refactored CTE query into production, wrap both versions (`old_q` and `new_q`) in `(SELECT * FROM old_q EXCEPT SELECT * FROM new_q) UNION ALL (SELECT * FROM new_q EXCEPT SELECT * FROM old_q)`! Zero rows guarantees bit-for-bit parity (excluding tie ordering).",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Turning IN (subquery) into INNER JOIN without DISTINCT",
      "IN ignores duplicate matches in the subquery! When converting WHERE customer_id IN (SELECT customer_id FROM orders WHERE order_total >= 500) into an INNER JOIN CTE, omitting SELECT DISTINCT duplicates any buyer with multiple big orders.",
    ),
    warn(
      "Giving CTEs generic names like cte1, temp, t2",
      "CTEs document business intent cleanly only when named by their grain and role (such as big_order_buyers or clean_states).",
    ),
  ],
  exercises: [
    ex(
      "m08-l3-ex1",
      "predict",
      "CROSS JOIN with 1-row summary CTE",
      "Benchmark CTE avg_ltv computes a single scalar row (798.75). If customer_totals has 8 rows, how many rows come out of customer_totals CROSS JOIN avg_ltv before WHERE filtering?",
      "WITH customer_totals AS (SELECT customer_id, SUM(order_total) AS spend FROM orders GROUP BY customer_id),\n     avg_ltv AS (SELECT AVG(spend) AS benchmark FROM customer_totals)\nSELECT COUNT(*) AS joined_rows\nFROM customer_totals ct CROSS JOIN avg_ltv a;",
      `joined_rows
-----------
          8`,
      ["8 rows x 1 row = 8 rows without multiplying anything."],
      "WITH customer_totals AS (SELECT customer_id, SUM(order_total) AS spend FROM orders GROUP BY customer_id),\n     avg_ltv AS (SELECT AVG(spend) AS benchmark FROM customer_totals)\nSELECT COUNT(*) AS joined_rows\nFROM customer_totals ct CROSS JOIN avg_ltv a;",
      "CROSS JOIN against a strictly 1-row CTE safely broadcasts summary benchmarks onto every customer row without fan-out.",
    ),
    ex(
      "m08-l3-ex2",
      "fix",
      "Use meaningful CTE names",
      "Rename ambiguous cte1 and t into clear business names (`customer_order_counts`) and return active buyers sorted descending by order count LIMIT 5.",
      "WITH cte1 AS (\n  SELECT customer_id, COUNT(*) AS order_cnt FROM orders GROUP BY customer_id\n)\nSELECT * FROM cte1 ORDER BY order_cnt DESC, customer_id ASC LIMIT 5;",
      `customer_id | order_cnt
------------+----------
        104 |         5
        101 |         3
        118 |         3
        102 |         2
        105 |         2`,
      ["Replace cte1 with a descriptive noun phrase like customer_order_counts."],
      "WITH customer_order_counts AS (\n  SELECT customer_id, COUNT(*) AS order_cnt\n  FROM orders\n  GROUP BY customer_id\n)\nSELECT customer_id, order_cnt\nFROM customer_order_counts\nORDER BY order_cnt DESC, customer_id ASC\nLIMIT 5;",
      "Explicit CTE names clarify query grain immediately for any reviewer.",
    ),
    ex(
      "m08-l3-ex3",
      "complete",
      "Lift nested FROM subquery into a CTE",
      "Lift the nested derived table FROM (SELECT customer_id, SUM(order_total)...) into a named customer_totals CTE and return rounded average LTV.",
      "WITH customer_totals AS (\n  SELECT customer_id, SUM(order_total) AS s FROM orders GROUP BY customer_id\n)\nSELECT ROUND(AVG(___), 2) AS avg_ltv\nFROM ___;",
      `avg_ltv
-------
 798.75`,
      ["Select AVG(s) FROM customer_totals."],
      "WITH customer_totals AS (\n  SELECT customer_id, SUM(order_total) AS s FROM orders GROUP BY customer_id\n)\nSELECT ROUND(AVG(s), 2) AS avg_ltv\nFROM customer_totals;",
      "Every nested derived table lifts cleanly into a top-level CTE step.",
    ),
    ex(
      "m08-l3-ex4",
      "build",
      "Verify equivalence after refactoring",
      "Write the symmetric difference check using EXCEPT verifying that `legacy_in` and `refactored_cte` return identical CA buyer IDs.",
      "WITH legacy_in AS (\n  SELECT customer_id FROM customers\n  WHERE UPPER(TRIM(state)) = 'CA' AND customer_id IN (SELECT customer_id FROM orders)\n),\nrefactored_cte AS (\n  SELECT DISTINCT c.customer_id\n  FROM customers c INNER JOIN orders o ON o.customer_id = c.customer_id\n  WHERE UPPER(TRIM(c.state)) = 'CA'\n)\nSELECT customer_id FROM legacy_in EXCEPT ___\nUNION ALL\nSELECT customer_id FROM refactored_cte EXCEPT ___;",
      "(0 rows)",
      ["Compute legacy_in EXCEPT refactored_cte UNION ALL refactored_cte EXCEPT legacy_in."],
      "WITH legacy_in AS (\n  SELECT customer_id FROM customers\n  WHERE UPPER(TRIM(state)) = 'CA' AND customer_id IN (SELECT customer_id FROM orders)\n),\nrefactored_cte AS (\n  SELECT DISTINCT c.customer_id\n  FROM customers c INNER JOIN orders o ON o.customer_id = c.customer_id\n  WHERE UPPER(TRIM(c.state)) = 'CA'\n)\nSELECT customer_id FROM legacy_in EXCEPT SELECT customer_id FROM refactored_cte\nUNION ALL\nSELECT customer_id FROM refactored_cte EXCEPT SELECT customer_id FROM legacy_in;",
      "Zero discrepancy rows prove both approaches identify the exact same CA buyers (104, 108, 118).",
    ),
    ex(
      "m08-l3-ex5",
      "build",
      "Refactor IN subquery with DISTINCT buyer CTE",
      "Refactor `WHERE customer_id IN (SELECT customer_id FROM orders WHERE order_total >= 499)` into a CTE `big_buyers` joined to `customers`, returning unique customer_id and name sorted ascending.",
      "WITH big_buyers AS (___)\nSELECT c.customer_id, c.name\nFROM customers c\nINNER JOIN big_buyers b ON b.customer_id = c.customer_id\nORDER BY c.customer_id;",
      `customer_id | name       
------------+------------
        101 | Ava Chen   
        102 | Liam Brooks
        105 | Noah Diaz  
        118 | Omar Patel `,
      ["Include DISTINCT customer_id in big_buyers so Ava Chen (who has two orders >= 499: 5001 and 5004) appears only once!"],
      "WITH big_buyers AS (\n  SELECT DISTINCT customer_id\n  FROM orders\n  WHERE order_total >= 499\n)\nSELECT c.customer_id, c.name\nFROM customers c\nINNER JOIN big_buyers b ON b.customer_id = c.customer_id\nORDER BY c.customer_id;",
      "Using SELECT DISTINCT inside big_buyers ensures joining reproduces semi-join uniqueness accurately.",
    ),
    ex(
      "m08-l3-ex6",
      "challenge",
      "Spot duplicate leak when DISTINCT is omitted",
      "Ava Chen (101) placed TWO orders >= 499 (5001 for 1299 and 5004 for 499). If someone forgets DISTINCT in `big_buyers`, how many rows does Ava Chen produce vs with DISTINCT?",
      "WITH with_dups AS (\n  SELECT customer_id FROM orders WHERE order_total >= 499\n)\nSELECT c.customer_id, COUNT(*) AS matched_rows\nFROM customers c\nINNER JOIN with_dups b ON b.customer_id = c.customer_id\nGROUP BY c.customer_id\nORDER BY c.customer_id;",
      `customer_id | name       
------------+------------
        101 | Ava Chen   
        102 | Liam Brooks
        105 | Noah Diaz  
        118 | Omar Patel `,
      ["Fix the query to deduplicate via DISTINCT customer_id and return customer_id and name!"],
      "WITH dedup_buyers AS (\n  SELECT DISTINCT customer_id FROM orders WHERE order_total >= 499\n)\nSELECT c.customer_id, c.name\nFROM customers c\nINNER JOIN dedup_buyers b ON b.customer_id = c.customer_id\nORDER BY c.customer_id;",
      "Without DISTINCT, Ava Chen repeats twice in the join (2 orders >= 499); deduplicating inside the CTE fixes the fan-out.",
    ),
  ],
  takeaways: [
    "Lift complex derived tables and repeated filters into clearly named CTEs.",
    "Deduplicate join keys inside helper CTEs when refactoring IN subqueries into JOINs.",
  ],
  references: [
    {
      title: "PostgreSQL WITH Queries & Readability",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/queries-with.html",
      note: "Chaining CTEs as modular steps.",
    },
    {
      title: "SQL Style Guide: Common Table Expressions",
      author: "GitLab Data Team",
      url: "https://handbook.gitlab.com/handbook/business-technology/data-team/platform/sql-style-guide/",
      note: "Production naming and grain conventions.",
    },
  ],
  next: {
    id: "m08-recursive-ctes",
    connection: "Walk arbitrary-depth hierarchies safely across dialects using recursive CTEs.",
  },
});
