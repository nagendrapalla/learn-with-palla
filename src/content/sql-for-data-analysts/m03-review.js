import { review, q, qScenario } from "./_kit.js";

export default review({
  id: "m03-review",
  module: 3,
  title: "Module 3 review: Aggregations and Grouping",
  subtitle: "Recap, mini project, real-world case study, and 15-question quiz.",
  minutes: 20,
  introduction:
    "You have learned how aggregates handle NULLs, how GROUP BY and HAVING collaborate, how to pivot columns cleanly in one pass with CASE or FILTER, and how to append subtotals with ROLLUP. Consolidate all four now.",
  objectives: [
    "Reconcile COUNT(*), COUNT(col), COUNT(DISTINCT col), SUM, and AVG against baseline checks",
    "Build a one-pass conditional channel/status matrix across PostgreSQL, MySQL, and Oracle",
    "Avoid HAVING alias traps, COUNT(CASE ... ELSE 0) inflation, and empty-set NULL bugs",
  ],
  ids: [
    "m03-count-sum-avg",
    "m03-group-by-having",
    "m03-conditional-aggregation",
    "m03-grouping-sets-rollup",
  ],
  notes: [
    "Every aggregate except COUNT(*) ignores NULL inputs—verify whether missing rows belong in AVG denominators.",
    "WHERE filters raw rows before grouping; HAVING filters buckets after GROUP BY using exact aggregate expressions.",
    "Pivot statuses in one scan with SUM(CASE WHEN ... THEN 1 ELSE 0 END) (portable) or COUNT(*) FILTER (WHERE ...) (PostgreSQL).",
    "Generate subtotals and grand totals cleanly via ROLLUP(col) (PG/Oracle) or WITH ROLLUP (MySQL), distinguishing real NULLs via GROUPING().",
  ],
  project: {
    short: "Executive monthly order & delivery scoreboard",
    block: {
      title: "Produce a one-pass monthly summary scoreboard for ShopNova",
      goal: "Aggregate ShopNova orders per month showing total orders, unique buyers, shipped orders, delivered orders (catching ' delivered'), and total monthly revenue.",
      requirements: [
        "Truncate order_date cleanly to monthly buckets ('YYYY-MM-01')",
        "Include total_orders, unique_buyers (COUNT(DISTINCT customer_id)), shipped_orders, delivered_orders, and revenue",
        "Normalise status inside conditional aggregation (`LOWER(TRIM(status))`) so order 5008 counts as delivered",
        "Verify the sum of revenue across all 4 months matches 6,390",
      ],
      steps: [
        "Group by month-truncated order_date.",
        "Count unique buyers with COUNT(DISTINCT customer_id).",
        "Use portable SUM(CASE WHEN LOWER(TRIM(status)) = ... THEN 1 ELSE 0 END) so the scoreboard works everywhere.",
      ],
      starter: {
        filename: "m03_monthly_scoreboard.sql",
        code: `SELECT DATE_TRUNC('month', order_date) AS month,
       COUNT(*) AS total_orders,
       ___ AS unique_buyers,
       ___ AS shipped_orders,
       ___ AS delivered_orders,
       SUM(order_total) AS revenue
FROM orders
GROUP BY 1
ORDER BY 1;`,
      },
      stretch: [
        "Add shipped_pct = 100.0 * shipped_orders / NULLIF(total_orders, 0) rounded to 1 decimal.",
        "Add a grand-total row at the bottom using ROLLUP (or UNION ALL in SQLite).",
      ],
      solution: {
        filename: "m03_monthly_scoreboard.sql",
        code: `SELECT DATE_TRUNC('month', order_date) AS month,
       COUNT(*) AS total_orders,
       COUNT(DISTINCT customer_id) AS unique_buyers,
       SUM(CASE WHEN LOWER(TRIM(status)) = 'shipped' THEN 1 ELSE 0 END) AS shipped_orders,
       SUM(CASE WHEN LOWER(TRIM(status)) = 'delivered' THEN 1 ELSE 0 END) AS delivered_orders,
       SUM(order_total) AS revenue
FROM orders
GROUP BY 1
ORDER BY 1;`,
        output: `month      | total_orders | unique_buyers | shipped_orders | delivered_orders | revenue
-----------+--------------+---------------+----------------+------------------+--------
2024-12-01 |            3 |             3 |              2 |                1 |    1928
2025-01-01 |            7 |             5 |              4 |                2 |    2263
2025-02-01 |            4 |             4 |              3 |                1 |    1521
2025-03-01 |            4 |             4 |              2 |                0 |     678`,
      },
      solutionNote:
        "Check your totals: 3 + 7 + 4 + 4 = 18 total orders; 1928 + 2263 + 1521 + 678 = 6,390 gross revenue; 1 + 2 + 1 + 0 = 4 delivered orders!",
    },
  },
  real: {
    lead: "Single-pass conditional aggregations power financial close checklists because every numerator and denominator shares one snapshot.",
    helpsTitle: "How Module 3 prevents KPI drift",
    helps: [
      { title: "One scan, exact reconciliation", text: "Pivoting shipped, delivered, cancelled, and total revenue in one SELECT guarantees percentages add strictly to 100%." },
      { title: "Uninflated repeat counts", text: "COUNT(DISTINCT customer_id) prevents busy repeat buyers (like Maya Lin placing 3 January orders) from posing as 3 distinct customers." },
      { title: "Distinguishable totals", text: "GROUPING(col) = 1 separates genuine NULL categories from rolled-up subtotal rows cleanly." },
    ],
    title: "The 100% approval-rate bug",
    text: [
      "A risk analyst checked approval rate across loan applications using `COUNT(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) / COUNT(*)`. For three weeks dashboards printed 100.0% approved.",
      "Because `COUNT()` increments on EVERY non-NULL result including `0`, `ELSE 0` made rejected loans contribute 1 toward the approved numerator! Changing `COUNT` to `SUM` fixed the dashboard overnight.",
    ],
    takeaway: "Use SUM(CASE WHEN ... THEN 1 ELSE 0 END) or drop ELSE 0 completely inside COUNT(CASE ... END).",
    tryIt: [
      "Verify COUNT(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END) = 18 vs SUM(...) = 11 on ShopNova orders.",
      "Run SELECT COALESCE(state, 'ALL') with GROUP BY ROLLUP on your local engine.",
    ],
  },
  quiz: [
    q("concept", "Which aggregate counts EVERY matching row even when columns contain NULL?", ["COUNT(col)", "COUNT(DISTINCT col)", "COUNT(*)", "SUM(col)"], 2, "COUNT(*) counts rows; every other aggregate skips NULL inputs cleanly."),
    q("concept", "Which clause filters aggregated buckets AFTER GROUP BY completes?", ["WHERE", "HAVING", "ORDER BY", "DISTINCT"], 1, "WHERE runs before GROUP BY on raw rows; HAVING runs after GROUP BY on collapsed buckets."),
    q("concept", "Which PostgreSQL syntax computes conditional sums without writing CASE WHEN?", ["SUM(x) WHERE (...)", "SUM(x) FILTER (WHERE ...)", "SUM(x) OVER (...)", "SUM_IF(cond, x)"], 1, "PostgreSQL supports clean FILTER (WHERE predicate) directly on any aggregate."),
    q("concept", "How do you write ROLLUP on column state cleanly in MySQL 8.0?", ["GROUP BY ROLLUP(state)", "GROUP BY state WITH ROLLUP", "ROLLUP BY state", "GROUPING SETS ((state), ())"], 1, "MySQL requires trailing GROUP BY col WITH ROLLUP rather than parenthesised ROLLUP(col)."),
    q("concept", "What does GROUPING(channel) return inside a ROLLUP query?", ["Count of NULLs in channel", "1 on rolled-up subtotal/grand-total rows, 0 on regular grouped rows (even real NULL rows)", "Average group size", "True/False boolean"], 1, "GROUPING(col) = 1 cleanly separates generated subtotal NULLs from real NULL values present in source rows."),
    q("concept", "When a WHERE filter matches zero rows, what do COUNT(*) vs SUM(order_total) return?", ["0 and 0", "NULL and NULL", "0 and NULL", "Empty set without rows"], 2, "COUNT(*) returns 0 on an empty ungrouped query, while SUM/AVG/MIN/MAX return NULL."),
    q("concept", "How many grouping combinations does GROUP BY ROLLUP(a, b) produce?", ["4: (a,b), (a), (b), ()", "3: (a, b), (a), and () (grand total)", "2: (a) and (b)", "Only 1 grand total"], 1, "ROLLUP drops columns hierarchically from right to left—unlike CUBE(a, b), it never builds a separate (b) subtotal."),
    qScenario("An analyst writes SELECT category, list_price, COUNT(*) FROM products GROUP BY category.", "Why do PostgreSQL, Oracle, and MySQL 8+ reject it?", ["list_price is unaggregated in SELECT and missing from GROUP BY", "COUNT(*) cannot accompany category", "GROUP BY needs ORDER BY", "list_price cannot mix with text"], 0, "Each category contains multiple distinct prices, so SQL refuses to guess which arbitrary list_price to emit."),
    qScenario("You want to count shipped orders cleanly across PostgreSQL, MySQL, and Oracle using a single expression.", "Which expression returns exact shipped count = 11?", ["COUNT(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END)", "SUM(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END)", "COUNT(*) FILTER (WHERE status = 'shipped')", "SUM(status = 'shipped')"], 1, "SUM(CASE WHEN ... THEN 1 ELSE 0 END) runs accurately across all three engines without COUNT+ELSE 0 bugs."),
    qScenario("A query groups 10,000,000 orders by status and filters HAVING status = 'shipped'.", "Why is rewriting that into WHERE status = 'shipped' much faster?", ["HAVING sorts before filtering", "WHERE prunes 90% of rows BEFORE grouping/aggregating and can use an index on status", "HAVING uses three-valued logic", "WHERE disables NULL checks"], 1, "Never delay row-level predicates until HAVING unless they test an aggregate like COUNT(*) or SUM(...)."),
    qScenario("Customers 112 and 121 have NULL channel. A query runs SELECT COALESCE(channel, 'ALL'), COUNT(*) FROM customers GROUP BY ROLLUP(channel).", "What confusing bug appears in the report?", ["Both the genuine NULL customers (2) AND the grand total (10) get labelled 'ALL'", "Grand total vanishes", "Oracle fails on COALESCE", "Customers 112 and 121 merge together"], 0, "COALESCE cannot distinguish real NULLs from rolled-up NULLs—use CASE WHEN GROUPING(channel) = 1 THEN 'ALL' ELSE COALESCE(channel, 'Direct') END."),
    qScenario("You run SELECT customer_id, COUNT(*) AS orders FROM orders GROUP BY customer_id HAVING orders >= 3.", "Where does it fail with an undefined column error?", ["PostgreSQL and Oracle (SELECT aliases cannot be used in HAVING)", "Only SQLite", "Nowhere, aliases always work in HAVING", "MySQL only"], 0, "HAVING runs logically before SELECT—repeat COUNT(*) >= 3 in HAVING."),
    q("advanced", "If 4 out of 10 order rows have shipping_fee = NULL and the other 6 equal 10.00, how do AVG(shipping_fee) vs SUM(shipping_fee) / COUNT(*) differ?", ["Both return 10.00", "AVG returns 10.00 (ignores NULLs); SUM / COUNT(*) returns 6.00 (treats NULL as 0 in denominator)", "AVG returns 6.00; SUM / COUNT(*) returns 10.00", "Both return NULL"], 1, "AVG divides strictly by non-NULL count COUNT(col) = 6, whereas COUNT(*) includes NULL rows (10)."),
    q("advanced", "Why does CUBE(a, b) differ from ROLLUP(a, b)?", ["CUBE also computes all cross combinations—adding (b) subtotals alongside (a,b), (a), and ()", "CUBE drops grand totals", "CUBE only runs in SQLite", "CUBE requires numeric keys"], 0, "ROLLUP produces N+1 hierarchy levels; CUBE produces all 2^N power-set subsets."),
    q("advanced", "In conditional averages like AVG(CASE WHEN status = 'delivered' THEN order_total END) vs AVG(CASE WHEN status = 'delivered' THEN order_total ELSE 0 END), what changes?", ["Without ELSE 0, NULLs are ignored giving true delivered AOV; WITH ELSE 0, non-delivered orders pull down the average toward 0", "Identical results", "ELSE 0 returns NULL", "Without ELSE 0 throws divide-by-zero"], 0, "Omitting ELSE keeps conditional AVG focused strictly on matching rows!"),
  ],
  takeaways: [
    "Reconcile SUM, COUNT(DISTINCT ...), and conditional totals back to simple table baselines.",
    "Use WHERE for row filters, HAVING for group filters, CASE for portable pivots, and GROUPING() for ROLLUP totals.",
  ],
  next: {
    id: "m04-inner-join",
    connection: "Step into Module 4 to connect customers, orders, order_items, and products safely without join fan-out.",
  },
});
