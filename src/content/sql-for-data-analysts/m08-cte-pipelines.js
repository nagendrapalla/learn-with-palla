import { lesson, part, p, sql, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m08-cte-pipelines",
  number: 25,
  module: 7,
  title: "Readable CTE pipelines",
  subtitle: "Naming intermediate query steps cleanly with WITH so analytics logic reads top-to-bottom.",
  minutes: 15,
  introduction:
    "When a stakeholder asks for 'high-value California customers who ordered electronics in Q1', stuffing four subqueries into WHERE makes debugging misery. A WITH clause breaks the calculation into clean, named pipeline stages.",
  objectives: [
    "Write single and multi-step WITH pipelines separated strictly by commas",
    "Understand CTE lifetime (query-scoped temporary result, never persisted)",
    "Keep CTE grain explicit by naming what each CTE row represents",
  ],
  parts: [
    part("cte-basics", "Top-to-bottom steps", "1. Structuring linear CTE pipelines", [
      p(
        "Notice how clean SQL reads top-to-bottom when each step sits in its own CTE: step 1 cleans customer states, step 2 summarises orders per buyer, and step 3 joins them at matching customer grain:",
      ),
      sql(
        `WITH clean_customers AS (
  SELECT customer_id,
         name,
         UPPER(TRIM(state)) AS state_clean,
         COALESCE(channel, 'direct') AS channel_clean
  FROM customers
),
customer_orders AS (
  SELECT customer_id,
         COUNT(*) AS total_orders,
         SUM(order_total) AS total_spend
  FROM orders
  GROUP BY customer_id
)
SELECT c.customer_id,
       c.name,
       c.state_clean,
       COALESCE(o.total_orders, 0) AS total_orders,
       COALESCE(o.total_spend, 0) AS total_spend
FROM clean_customers c
LEFT JOIN customer_orders o ON o.customer_id = c.customer_id
ORDER BY total_spend DESC, c.customer_id ASC
LIMIT 6;`,
        {
          output: `customer_id | name        | state_clean | total_orders | total_spend
------------+-------------+-------------+--------------+------------
        101 | Ava Chen    | TX          |            3 |        2178
        118 | Omar Patel  | CA          |            3 |        1047
        104 | Maya Lin    | CA          |            5 |         973
        105 | Noah Diaz   | NY          |            2 |         829
        102 | Liam Brooks | WA          |            2 |         772
        108 | Priya Nair  | CA          |            1 |         294`,
        },
      ),
      under("How query optimisers compile CTEs (inlined vs materialised)", [
        p(
          "In PostgreSQL 12+, MySQL 8+, and Oracle, simple non-recursive CTEs are usually inlined into the execution plan unless forced with AS MATERIALIZED (PostgreSQL) or referred to multiple times—so readable CTEs rarely hurt speed and let you push filters directly down to indexes.",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Putting WITH twice or leaving a trailing comma before SELECT",
      "Only write WITH ONCE at the top of the query, separate multiple CTEs with commas, and put NO comma after the final closing parenthesis before SELECT!",
    ),
    warn(
      "Expecting a CTE to stay saved in the schema",
      "A CTE is NOT a temp table or view—it disappears immediately after the query executes.",
    ),
  ],
  exercises: [
    ex(
      "m08-l1-ex1",
      "predict",
      "CTE lifetime and scope",
      "Can a later SQL statement in your session run SELECT * FROM shipped_only if shipped_only was defined via WITH in the previous query?",
      "WITH shipped_only AS (\n  SELECT COUNT(*) AS shipped_cnt FROM orders WHERE status = 'shipped'\n)\nSELECT shipped_cnt FROM shipped_only;",
      `shipped_cnt
-----------
         11`,
      ["A WITH CTE exists only within its single statement."],
      "WITH shipped_only AS (\n  SELECT COUNT(*) AS shipped_cnt FROM orders WHERE status = 'shipped'\n)\nSELECT shipped_cnt FROM shipped_only;",
      "CTEs vanish right after the query finishes—use CREATE VIEW or CREATE TABLE for reusable objects.",
    ),
    ex(
      "m08-l1-ex2",
      "fix",
      "Remove stray comma after final CTE",
      "This query fails with a syntax error because a comma sits right between the final CTE closing parenthesis and SELECT. Fix it cleanly.",
      "WITH shipped AS (\n  SELECT order_id, order_total FROM orders WHERE status = 'shipped'\n),\nSELECT COUNT(*) AS shipped_cnt, SUM(order_total) AS shipped_rev\nFROM shipped;",
      `shipped_cnt | shipped_rev
------------+------------
         11 |        4410`,
      ["Delete the trailing comma right after ) before SELECT."],
      "WITH shipped AS (\n  SELECT order_id, order_total FROM orders WHERE status = 'shipped'\n)\nSELECT COUNT(*) AS shipped_cnt, SUM(order_total) AS shipped_rev\nFROM shipped;",
      "Commas go BETWEEN multiple CTEs, never after the last CTE before the main SELECT.",
    ),
    ex(
      "m08-l1-ex3",
      "complete",
      "Define clean orders CTE",
      "Complete the WITH definition to expose lowercase/trimmed status values for aggregation.",
      "___ cleaned_orders AS (\n  SELECT order_id, LOWER(TRIM(status)) AS status_clean, order_total\n  FROM orders\n)\nSELECT status_clean, COUNT(*) AS cnt\nFROM cleaned_orders\nGROUP BY status_clean\nORDER BY status_clean;",
      `status_clean | cnt
-------------+----
cancelled    |   1
delivered    |   4
pending      |   1
refunded     |   1
shipped      |  11`,
      ["Begin a CTE pipeline with WITH."],
      "WITH cleaned_orders AS (\n  SELECT order_id, LOWER(TRIM(status)) AS status_clean, order_total\n  FROM orders\n)\nSELECT status_clean, COUNT(*) AS cnt\nFROM cleaned_orders\nGROUP BY status_clean\nORDER BY status_clean;",
      "Cleaning status once inside a CTE ensures every downstream group count agrees.",
    ),
    ex(
      "m08-l1-ex4",
      "build",
      "High-value buyers CTE",
      "Create a CTE hv naming customers with total spend > 800, then count how many high-value customers ShopNova has.",
      "WITH hv AS (___)\nSELECT COUNT(*) AS hv_customers\nFROM hv;",
      `hv_customers
------------
           4`,
      ["Group orders by customer_id with HAVING SUM(order_total) > 800."],
      "WITH hv AS (\n  SELECT customer_id, SUM(order_total) AS spend\n  FROM orders\n  GROUP BY customer_id\n  HAVING SUM(order_total) > 800\n)\nSELECT COUNT(*) AS hv_customers\nFROM hv;",
      "Customers 101 (2178), 118 (1047), 104 (973), and 105 (829) cross 800 -> 4 high-value buyers.",
    ),
    ex(
      "m08-l1-ex5",
      "build",
      "Chain two CTEs for state spend",
      "Write a two-CTE pipeline: first clean states in c_clean, second summarise per-customer orders in o_sum, then join them to list UPPER(TRIM(state)) totals descending LIMIT 5.",
      "WITH c_clean AS (___),\n     o_sum AS (___)\nSELECT c.state_clean, SUM(o.spend) AS state_spend\nFROM c_clean c\nINNER JOIN o_sum o ON o.customer_id = c.customer_id\nGROUP BY c.state_clean\nORDER BY state_spend DESC\nLIMIT 5;",
      `state_clean | state_spend
------------+------------
CA          |        2314
TX          |        2178
NY          |         829
WA          |         772
IL          |         249`,
      ["c_clean maps customer_id + UPPER(TRIM(state)) AS state_clean.", "o_sum groups orders by customer_id summing order_total AS spend."],
      "WITH c_clean AS (\n  SELECT customer_id, UPPER(TRIM(state)) AS state_clean\n  FROM customers\n),\no_sum AS (\n  SELECT customer_id, SUM(order_total) AS spend\n  FROM orders\n  GROUP BY customer_id\n)\nSELECT c.state_clean, SUM(o.spend) AS state_spend\nFROM c_clean c\nINNER JOIN o_sum o ON o.customer_id = c.customer_id\nGROUP BY c.state_clean\nORDER BY state_spend DESC\nLIMIT 5;",
      "Clean customer attributes first, aggregate orders at customer grain second, then join 1-to-1!",
    ),
    ex(
      "m08-l1-ex6",
      "challenge",
      "Compare customers against portfolio median/mean",
      "Chain cust_spend (spend per customer) and overall_stats (AVG(spend) across buyers) in one CTE pipeline to list buyers spending above customer average.",
      "WITH cust_spend AS (___),\n     overall AS (SELECT AVG(spend) AS avg_ltv FROM cust_spend)\nSELECT cs.customer_id, cs.spend\nFROM cust_spend cs\nCROSS JOIN overall o\nWHERE ___\nORDER BY cs.spend DESC;",
      `customer_id | spend
------------+------
        101 |  2178
        118 |  1047
        104 |   973
        105 |   829`,
      ["cust_spend computes SUM(order_total) AS spend per customer_id.", "Filter WHERE cs.spend > o.avg_ltv (798.75)."],
      "WITH cust_spend AS (\n  SELECT customer_id, SUM(order_total) AS spend\n  FROM orders\n  GROUP BY customer_id\n),\noverall AS (\n  SELECT AVG(spend) AS avg_ltv FROM cust_spend\n)\nSELECT cs.customer_id, cs.spend\nFROM cust_spend cs\nCROSS JOIN overall o\nWHERE cs.spend > o.avg_ltv\nORDER BY cs.spend DESC;",
      "Chaining a second CTE off an earlier CTE lets you benchmark against buyer LTV without recomputing cust_spend.",
    ),
  ],
  takeaways: [
    "Write WITH once at the top, separate multiple CTEs with commas, and never leave a trailing comma before SELECT.",
    "Name each CTE clearly by what one row represents.",
  ],
  references: [
    {
      title: "PostgreSQL WITH Queries (CTEs)",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/queries-with.html",
      note: "Inline vs MATERIALIZED CTE evaluation.",
    },
    {
      title: "MySQL 8.0 Common Table Expressions",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/with.html",
      note: "Syntax rules and single-statement lifetime.",
    },
  ],
  next: {
    id: "m08-multi-cte-reconciliation",
    connection: "Chain gross items, returns, and customer LTV cleanly without grain mismatches.",
  },
});
