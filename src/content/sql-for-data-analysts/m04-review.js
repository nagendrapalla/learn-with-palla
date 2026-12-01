import { review, q, qScenario } from "./_kit.js";

export default review({
  id: "m04-review",
  module: 4,
  title: "Module 4 review: Joining Tables",
  subtitle: "Recap, mini project, real-world case study, and 15-question quiz.",
  minutes: 20,
  introduction:
    "You have closed Beginner SQL! Retrieve INNER JOIN, LEFT JOIN filtering, multi-table chains, and 1-to-many grain multiplication checks from memory, build a clean state-by-category report, and test your mastery.",
  objectives: [
    "Connect ShopNova normalised tables accurately while keeping Oracle-safe aliases",
    "Retain non-matching customers cleanly and inspect dropped orphans",
    "Catch 1-to-many join fan-out immediately before shipping revenue dashboards",
  ],
  ids: [
    "m04-inner-join",
    "m04-left-join-unmatched",
    "m04-multi-table-joins",
    "m04-join-fanout-intro",
  ],
  notes: [
    "Use ANSI INNER JOIN ... ON and qualify shared column names; omit AS on table aliases (FROM orders o) for Oracle.",
    "Put right-table filters inside LEFT JOIN ... ON (not WHERE) when zero-match left rows must stay, and use COUNT(right.id).",
    "Keep subsequent joins LEFT JOIN if an earlier join was LEFT JOIN; watch for dropped orphan rows like item 9025.",
    "Spot grain shifts before summing parent metrics (o.order_total) after joining 1-to-many children (order_items).",
  ],
  project: {
    short: "Clean state & product-category revenue matrix",
    block: {
      title: "Report state-by-category item revenue while keeping CA clean",
      goal: "Join ShopNova customers, orders, order_items, and products to return clean uppercase states, product categories, distinct order counts, and item revenue for non-cancelled/non-refunded orders.",
      requirements: [
        "Join customers -> orders -> order_items -> products using short Oracle-safe aliases (no AS on table names)",
        "Normalise customer state with UPPER(TRIM(c.state)) and status with LOWER(TRIM(o.status))",
        "Exclude 'cancelled' and 'refunded' orders cleanly in WHERE",
        "Avoid fan-out by summing oi.line_total (item grain) and counting COUNT(DISTINCT o.order_id)",
      ],
      steps: [
        "Chain customers c -> orders o -> order_items oi -> products p.",
        "Filter WHERE LOWER(TRIM(o.status)) NOT IN ('cancelled', 'refunded').",
        "Group by UPPER(TRIM(c.state)) and p.category, sorting highest revenue first.",
      ],
      starter: {
        filename: "m04_state_category_rev.sql",
        code: `SELECT UPPER(TRIM(c.state)) AS clean_state,
       p.category,
       ___ AS unique_orders,
       ___ AS item_revenue
FROM customers c
___
WHERE LOWER(TRIM(o.status)) NOT IN ('cancelled', 'refunded')
GROUP BY UPPER(TRIM(c.state)), p.category
ORDER BY item_revenue DESC;`,
      },
      stretch: [
        "Run a standalone baseline SUM(line_total) check on valid non-cancelled orders and verify your state-by-category revenue sums identically to 5,893.",
        "Sort results strictly inside TOP 5 CA rows first.",
      ],
      solution: {
        filename: "m04_state_category_rev.sql",
        code: `SELECT UPPER(TRIM(c.state)) AS clean_state,
       p.category,
       COUNT(DISTINCT o.order_id) AS unique_orders,
       SUM(oi.line_total) AS item_revenue
FROM customers c
INNER JOIN orders o ON o.customer_id = c.customer_id
INNER JOIN order_items oi ON oi.order_id = o.order_id
INNER JOIN products p ON p.product_id = oi.product_id
WHERE LOWER(TRIM(o.status)) NOT IN ('cancelled', 'refunded')
GROUP BY UPPER(TRIM(c.state)), p.category
ORDER BY item_revenue DESC
LIMIT 6;`,
        output: `clean_state | category    | unique_orders | item_revenue
------------+-------------+---------------+-------------
TX          | Electronics |             2 |         1798
CA          | Electronics |             4 |         1295
NY          | Electronics |             2 |          797
WA          | Electronics |             2 |          748
CA          | Home        |             4 |          720
TX          | Home        |             1 |          380`,
      },
      solutionNote:
        "Notice how COUNT(DISTINCT o.order_id) prevents multi-item Electronics baskets (5008, 5014) from inflating unique order counts, and excluding cancelled/refunded drops order 5009 (149) and 5015 (249) cleanly.",
    },
  },
  real: {
    lead: "Almost every 'the dashboard says we made twice our actual revenue!' incident traces back to a 1-to-many join before aggregation.",
    helpsTitle: "How Module 4 saves revenue reports",
    helps: [
      { title: "Grain discipline", text: "Checking order grain vs line-item grain prevents parent metrics from being summed per item." },
      { title: "Preserved zeros", text: "Moving optional filters into ON stops LEFT JOIN dashboards from hiding zero-sale accounts." },
      { title: "Orphan alerts", text: "Comparing INNER JOIN sums against raw tables catches broken foreign keys like item 9025." },
    ],
    title: "The $14M phantom revenue spike",
    text: [
      "A SaaS startup joined `subscriptions` (parent invoice total) to `subscription_addons` (2–4 add-on lines per customer) and summed `s.invoice_total` to compute ARR.",
      "Quarterly ARR doubled overnight for Enterprise accounts with 4 add-ons—causing hiring plans built on phantom money until finance reconciled the join sum back against raw `SUM(invoice_total) FROM subscriptions`.",
    ],
    takeaway: "Whenever joining a 1-to-many table, verify baseline SUM(parent_metric) BEFORE and AFTER joining.",
    tryIt: [
      "Run SUM(o.order_total) before vs after joining order_items on ShopNova order 5014.",
      "Compare customers LEFT JOIN orders WHERE o.order_id IS NULL vs NOT EXISTS.",
    ],
  },
  quiz: [
    q("concept", "Which join keeps ONLY rows whose join key exists in both left and right tables?", ["LEFT JOIN", "RIGHT JOIN", "INNER JOIN", "CROSS JOIN"], 2, "INNER JOIN discards unmatched rows on either side."),
    q("concept", "Why do we omit AS on table aliases (FROM orders o instead of FROM orders AS o)?", ["PostgreSQL requires omitting AS", "Oracle rejects AS on table aliases (throwing ORA-00933), while FROM orders o works in PG, MySQL, and Oracle", "MySQL ignores aliases with AS", "Shorter query plans"], 1, "Keep AS for column aliases (`AS revenue`), omit AS for table aliases (`FROM orders o`)."),
    q("concept", "Where should a right-table filter like status = 'shipped' sit if unmatched left customers MUST still stay with 0?", ["Inside WHERE", "Inside the LEFT JOIN ... ON clause", "Inside HAVING", "Inside ORDER BY"], 1, "WHERE evaluates after outer join padding and drops NULL right rows unless moved into ON."),
    q("concept", "After `customers c LEFT JOIN orders o`, which expression reports 0 rather than 1 for zero-order Hana Sato?", ["COUNT(*)", "COUNT(c.customer_id)", "COUNT(o.order_id)", "COUNT(1)"], 2, "Padded NULL rows keep COUNT(*) = 1; counting non-nullable o.order_id skips NULL placeholders to return 0."),
    q("concept", "If you start with customers LEFT JOIN orders, what join type must connect order_items afterward to avoid losing Hana Sato?", ["INNER JOIN", "LEFT JOIN", "CROSS JOIN", "NATURAL JOIN"], 1, "An INNER JOIN checking o.order_id immediately filters out NULL o rows, wiping out Hana Sato."),
    q("concept", "If order #5014 (order_total = 799) has 3 item rows in order_items, what does SUM(o.order_total) return after INNER JOIN order_items?", ["799", "266", "2397 (3 x 799)", "NULL"], 2, "Joining 1-to-3 multiplies parent row values by 3, inflating SUM(o.order_total) to 2,397."),
    q("concept", "How do you count distinct orders per product category from joined `products -> order_items` rows?", ["COUNT(*)", "COUNT(oi.order_item_id)", "COUNT(DISTINCT oi.order_id)", "SUM(oi.quantity)"], 2, "COUNT(DISTINCT oi.order_id) avoids counting an order twice when it holds multiple items in the same category."),
    qScenario("You run `products p LEFT JOIN order_items oi ON oi.product_id = p.product_id` expecting all 12 products, then append `WHERE oi.quantity > 1`.", "What goes wrong?", ["Never-ordered product 12 vanishes AND single-quantity products vanish because WHERE tests oi rows post-join", "Product 12 repeats twice", "LEFT JOIN duplicates quantities", "Syntax error on > 1"], 0, "Testing right-table oi.quantity in WHERE collapses LEFT JOIN into an INNER JOIN cleanly."),
    qScenario("SUM(line_total) FROM order_items is 6,366, yet joining `order_items INNER JOIN orders` drops it to 6,291.", "What is the most likely cause in ShopNova?", ["An orphan order_item row (9025, line_total 75) points to a missing order_id 9999 in orders", "Duplicate customers multiplied rows", "Rounding difference", "Status = 'pending' dropped"], 0, "INNER JOIN silently omits unmatched foreign keys cleanly—always reconcile joined totals back to raw tables!"),
    qScenario("You want strictly never-bought products in products p.", "Which query pattern isolates product 12 cleanly?", ["INNER JOIN order_items", "LEFT JOIN order_items ... WHERE oi.product_id IS NULL", "RIGHT JOIN order_items WHERE p.product_id IS NULL", "CROSS JOIN order_items"], 1, "LEFT JOIN ... WHERE right_key IS NULL finds rows present in products that match zero items."),
    qScenario("A query reads `SELECT customer_id, o.order_id FROM orders o INNER JOIN customers c ON c.customer_id = o.customer_id`.", "What error fires across PostgreSQL, MySQL, and Oracle?", ["Missing GROUP BY", "Ambiguous column reference for customer_id", "Invalid alias", "Type mismatch"], 1, "Both tables contain customer_id, so SELECT must qualify o.customer_id or c.customer_id."),
    qScenario("Every customer in customers has 2 shipments and 3 payments recorded in two separate child tables. Someone joins customers -> shipments -> payments raw.", "How many rows appear per customer?", ["5 rows (2 + 3)", "6 rows (2 x 3 Cartesian fan-out per customer!)", "3 rows", "1 row"], 1, "Joining two 1-to-many child tables directly multiplies every shipment against every payment! Pre-aggregate children separately."),
    q("advanced", "Why can NATURAL JOIN create subtle bugs in production schemas?", ["It never supports indexes", "Adding a shared column like `updated_at` to both tables silently changes the join key overnight!", "Oracle does not support it", "It drops NULL rows twice"], 1, "Always write explicit `ON right.fk = left.pk` predicates so schema additions never hijack joins."),
    q("advanced", "Wait: in PostgreSQL/Oracle, when does `FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id AND o.status = 'shipped'` differ from placing `AND c.state = 'CA'` inside ON?", ["Putting c.state = 'CA' in ON does NOT filter out TX/NY customers—every LEFT row stays in a LEFT JOIN even if ON fails!", "They return identical rows", "PostgreSQL rejects c.state in ON", "AND c.state = 'CA' drops unmatched rows"], 0, "Predicates on the PRESERVED LEFT table inside ON only stop right matches from attaching—they NEVER remove left rows! Always filter left-table columns in WHERE."),
    q("advanced", "Which aggregate safely attaches order_items revenue alongside order_total WITHOUT multiplying order_total?", ["JOIN order_items directly and divide order_total by COUNT(*)", "Aggregate order_items to 1 row per order_id inside a CTE/subquery first, then join 1-to-1 to orders", "Use SUM(DISTINCT o.order_total)", "Use CROSS JOIN"], 1, "SUM(DISTINCT order_total) breaks whenever two distinct orders happen to share identical totals ($149 + $149)! Always match grain BEFORE joining."),
  ],
  takeaways: [
    "Congratulations on completing Beginner SQL (Modules 1–4)! You now write clean single- and multi-table SQL.",
    "Always match table grain before joining and omit AS on table aliases.",
  ],
  next: {
    id: "m06-full-join-orphans",
    connection: "Begin Level 2 (Intermediate SQL): catch two-sided orphans with FULL OUTER JOIN.",
  },
});
