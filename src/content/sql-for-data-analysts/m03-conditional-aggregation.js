import { lesson, part, p, sql, sqlTabs, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m03-conditional-aggregation",
  number: 11,
  module: 3,
  title: "Conditional aggregation and pivoting",
  subtitle: "Computing multiple KPIs in one scan with CASE inside SUM/COUNT vs PostgreSQL FILTER (WHERE ...).",
  minutes: 15,
  introduction:
    "Instead of running three separate queries for shipped revenue, delivered revenue, and cancelled orders, analysts pivot metrics into columns using a single table scan—saving compute and aligning every ratio on the exact same row set.",
  objectives: [
    "Count and sum subsets cleanly using SUM(CASE WHEN ... THEN 1 ELSE 0 END)",
    "Compare ANSI portable CASE expressions against PostgreSQL FILTER (WHERE ...)",
    "Calculate conversion shares like delivered_rev / NULLIF(total_rev, 0) in one pass",
  ],
  parts: [
    part("cond-agg", "One-pass pivots", "1. Pivoting with CASE vs PostgreSQL FILTER", [
      p(
        "Putting CASE inside SUM or COUNT turns a single scan into multiple metric columns. Notice how cleaning status with LOWER(TRIM(status)) also pulls order 5008 (' delivered') cleanly into delivered revenue:",
      ),
      table(
        ["Conditional count", "Portable?"],
        ["PostgreSQL FILTER", "COUNT(*) FILTER (WHERE cond)", "PostgreSQL & SQLite 3.30+ only"],
        ["CASE inside SUM", "SUM(CASE WHEN cond THEN 1 ELSE 0 END)", "100% portable (PG, MySQL, Oracle)"],
        ["CASE inside COUNT", "COUNT(CASE WHEN cond THEN 1 END)", "100% portable (requires NO ELSE 0!)"],
      ),
      sqlTabs(
        sql(
          `SELECT COUNT(*) FILTER (WHERE status = 'shipped') AS shipped_orders,
       COUNT(*) FILTER (WHERE TRIM(status) = 'delivered') AS delivered_orders,
       SUM(order_total) FILTER (WHERE status = 'shipped') AS shipped_rev,
       SUM(order_total) FILTER (WHERE TRIM(status) = 'delivered') AS delivered_rev
FROM orders;`,
          {
            output: `shipped_orders | delivered_orders | shipped_rev | delivered_rev
---------------+------------------+-------------+--------------
            11 |                4 |        4410 |          1483`,
          },
        ),
        sql(
          `SELECT SUM(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END) AS shipped_orders,
       SUM(CASE WHEN TRIM(status) = 'delivered' THEN 1 ELSE 0 END) AS delivered_orders,
       SUM(CASE WHEN status = 'shipped' THEN order_total ELSE 0 END) AS shipped_rev,
       SUM(CASE WHEN TRIM(status) = 'delivered' THEN order_total ELSE 0 END) AS delivered_rev
FROM orders;`,
        ),
        sql(
          `SELECT SUM(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END) AS shipped_orders,
       SUM(CASE WHEN TRIM(status) = 'delivered' THEN 1 ELSE 0 END) AS delivered_orders,
       SUM(CASE WHEN status = 'shipped' THEN order_total ELSE 0 END) AS shipped_rev,
       SUM(CASE WHEN TRIM(status) = 'delivered' THEN order_total ELSE 0 END) AS delivered_rev
FROM orders;`,
        ),
      ),
      under("Why COUNT(CASE WHEN ... THEN 1 ELSE 0 END) is a classic trap", [
        p(
          "COUNT counts EVERY non-NULL expression—including 0! If you put ELSE 0 inside COUNT(CASE ... END), every non-matching row contributes 0 (not NULL) and gets counted just like 1! Use SUM(... ELSE 0) OR omit ELSE when wrapping with COUNT.",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "COUNT(CASE WHEN cond THEN 1 ELSE 0 END)",
      "That expression ALWAYS equals COUNT(*) because 0 is not NULL! Either change COUNT to SUM or delete ELSE 0 so non-matches evaluate to NULL.",
    ),
    warn(
      "Putting FILTER inside MySQL or Oracle queries",
      "MySQL 8.0 and Oracle throw syntax errors on FILTER (WHERE ...). Reach for CASE WHEN ... inside SUM whenever cross-database portability matters.",
    ),
    warn(
      "Splitting metrics with WHERE when both denominator and numerator are needed",
      "Filtering WHERE status = 'shipped' drops total orders—conditional aggregation lets you calculate shipped_orders / COUNT(*) in one pass.",
    ),
  ],
  exercises: [
    ex(
      "m03-l3-ex1",
      "predict",
      "COUNT with ELSE 0 bug",
      "ShopNova has 18 orders, of which 11 are 'shipped'. What does COUNT(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END) mistakenly return instead of 11?",
      "SELECT COUNT(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END) AS buggy_count,\n       SUM(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END) AS correct_count\nFROM orders;",
      `buggy_count | correct_count
------------+--------------
         18 |            11`,
      ["COUNT counts zero just like one because 0 IS NOT NULL."],
      "SELECT COUNT(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END) AS buggy_count,\n       SUM(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END) AS correct_count\nFROM orders;",
      "Because ELSE 0 is non-NULL, COUNT counts all 18 rows; changing COUNT to SUM adds 1s and 0s to get the true count of 11.",
    ),
    ex(
      "m03-l3-ex2",
      "fix",
      "Portable conditional revenue",
      "Rewrite this PostgreSQL FILTER query using portable CASE so it runs cleanly in MySQL and Oracle too (remember to TRIM(status) to catch ' delivered').",
      "SELECT SUM(order_total) FILTER (WHERE TRIM(status) = 'delivered') AS delivered_revenue\nFROM orders;",
      `delivered_revenue
-----------------
             1483`,
      ["Replace FILTER with SUM(CASE WHEN TRIM(status) = 'delivered' THEN order_total ELSE 0 END)."],
      "SELECT SUM(CASE WHEN TRIM(status) = 'delivered' THEN order_total ELSE 0 END) AS delivered_revenue\nFROM orders;",
      "Summing CASE ... THEN order_total ELSE 0 END works identically across PostgreSQL, MySQL, and Oracle.",
    ),
    ex(
      "m03-l3-ex3",
      "complete",
      "PostgreSQL FILTER syntax",
      "Complete this PostgreSQL FILTER query to count how many ShopNova orders have status = 'shipped'.",
      "SELECT COUNT(*) ___ (WHERE status = 'shipped') AS shipped_orders\nFROM orders;",
      `shipped_orders
--------------
            11`,
      ["Write FILTER right before (WHERE ...)."],
      "SELECT COUNT(*) FILTER (WHERE status = 'shipped') AS shipped_orders\nFROM orders;",
      "In PostgreSQL (and SQLite 3.30+), FILTER cleanly expresses conditional counts and sums.",
    ),
    ex(
      "m03-l3-ex4",
      "build",
      "Pivot discount code usage",
      "In one query over orders, return welcome10_orders, spring15_orders, and no_discount_orders (where discount_code IS NULL or 'NONE').",
      "SELECT ___ AS welcome10_orders,\n       ___ AS spring15_orders,\n       ___ AS no_discount_orders\nFROM orders;",
      `welcome10_orders | spring15_orders | no_discount_orders
-----------------+-----------------+-------------------
               2 |               2 |                 14`,
      ["Use SUM(CASE WHEN ... THEN 1 ELSE 0 END) for each bucket.", "Check COALESCE(NULLIF(discount_code, 'NONE'), 'NONE') = 'NONE' or discount_code IS NULL OR discount_code = 'NONE'."],
      "SELECT SUM(CASE WHEN discount_code = 'WELCOME10' THEN 1 ELSE 0 END) AS welcome10_orders,\n       SUM(CASE WHEN discount_code = 'SPRING15' THEN 1 ELSE 0 END) AS spring15_orders,\n       SUM(CASE WHEN discount_code IS NULL OR discount_code = 'NONE' THEN 1 ELSE 0 END) AS no_discount_orders\nFROM orders;",
      "2 + 2 + 14 = 18—every ShopNova order lands cleanly into one mutually exclusive column.",
    ),
    ex(
      "m03-l3-ex5",
      "build",
      "Channel pivot by clean state",
      "Group customers by clean uppercase state (UPPER(TRIM(state))) and count organic vs paid_search customers per state (showing only states with > 0 of either, sorted by clean_state).",
      "SELECT UPPER(TRIM(state)) AS clean_state,\n       ___ AS organic,\n       ___ AS paid_search\nFROM customers\nGROUP BY UPPER(TRIM(state))\nHAVING SUM(CASE WHEN channel IN ('organic', 'paid_search') THEN 1 ELSE 0 END) > 0\nORDER BY clean_state;",
      `clean_state | organic | paid_search
------------+---------+------------
CA          |       2 |           0
CO          |       1 |           0
MA          |       0 |           1
TX          |       1 |           0
WA          |       0 |           1`,
      ["Use SUM(CASE WHEN channel = 'organic' THEN 1 ELSE 0 END) and same for 'paid_search'."],
      "SELECT UPPER(TRIM(state)) AS clean_state,\n       SUM(CASE WHEN channel = 'organic' THEN 1 ELSE 0 END) AS organic,\n       SUM(CASE WHEN channel = 'paid_search' THEN 1 ELSE 0 END) AS paid_search\nFROM customers\nGROUP BY UPPER(TRIM(state))\nHAVING SUM(CASE WHEN channel IN ('organic', 'paid_search') THEN 1 ELSE 0 END) > 0\nORDER BY clean_state;",
      "Pivoting acquisition channels alongside UPPER(TRIM(state)) gives a clean state-by-channel breakdown.",
    ),
    ex(
      "m03-l3-ex6",
      "challenge",
      "Delivered share of revenue",
      "In one query over orders, compute delivered revenue (matching TRIM(status) = 'delivered') as a percentage of total order_total, rounded to 2 decimal places.",
      "SELECT ___ AS delivered_pct\nFROM orders;",
      `delivered_pct
-------------
        23.21`,
      ["Multiply delivered revenue by 100.0 before dividing by NULLIF(SUM(order_total), 0).", "Wrap in ROUND(..., 2)."],
      "SELECT ROUND(\n         100.0 * SUM(CASE WHEN TRIM(status) = 'delivered' THEN order_total ELSE 0 END)\n         / NULLIF(SUM(order_total), 0),\n         2\n       ) AS delivered_pct\nFROM orders;",
      "1483 / 6390 * 100 = 23.21% calculated in a single table pass without self-joins or subqueries.",
    ),
  ],
  takeaways: [
    "Never put ELSE 0 inside COUNT(CASE ...)—either use SUM(CASE ... ELSE 0 END) or drop ELSE.",
    "Use CASE inside SUM/COUNT for cross-dialect portability; use FILTER (WHERE ...) cleanly in PostgreSQL.",
  ],
  references: [
    {
      title: "PostgreSQL Aggregate Expressions and FILTER",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/sql-expressions.html#SYNTAX-AGGREGATES",
      note: "Filtering aggregate inputs per expression.",
    },
    {
      title: "Oracle CASE Expressions Inside Aggregates",
      author: "Oracle Corporation",
      url: "https://docs.oracle.com/en/database/oracle/oracle-database/23/sqlrf/CASE-Expressions.html",
      note: "Conditional pivoting syntax in Oracle SQL.",
    },
  ],
  next: {
    id: "m03-grouping-sets-rollup",
    connection: "Add automatic subtotal and grand-total rows with ROLLUP across PostgreSQL, MySQL, and Oracle.",
  },
});
