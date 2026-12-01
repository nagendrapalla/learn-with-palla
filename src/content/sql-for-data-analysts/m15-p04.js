import { project, p, sql } from "./_kit.js";

export default project({
  id: "m15-p04",
  number: 62,
  module: 15,
  projectNo: 14,
  title: "Project 14: Repeat-purchase rate by acquisition channel",
  subtitle: "Compare one-time vs repeat buyers across organic, referral, paid_search, and direct signups.",
  minutes: 25,
  introduction:
    "Acquiring high-volume clicks means little if buyers never return for a second order. Join ShopNova customers to non-cancelled order counts cleanly per user first—preserving zero-order customers like Hana Sato and Lucas Meyer accurately.",
  objectives: [
    "Aggregate valid order counts per customer (`LEFT JOIN` preserving zero-order customers)",
    "Normalise missing channels cleanly into `'direct'` via COALESCE",
    "Separate one-time (`orders_cnt = 1`), zero-order, and repeat buyers (`orders_cnt >= 2`) cleanly",
  ],
  plan: [
    p("Combine outer joins, NULL-channel cleaning, and repeat-rate ratios:"),
    {
      type: "pages",
      ids: ["m04-left-join-unmatched", "m12-stickiness-wau-mau", "m02-case-coalesce-nullif"],
      notes: [
        "Filter non-cancelled status INSIDE LEFT JOIN ... ON so zero-order signups stay intact.",
        "Threshold repeat buyers at strictly `>= 2` valid orders.",
        "Substitute `'direct'` cleanly on NULL acquisition channels.",
      ],
    },
  ],
  project: {
    title: "Measure ShopNova repeat-purchase rate by customer acquisition channel",
    goal: "Roll up all 10 ShopNova customers cleanly per acquisition channel returning total customers, active buyers (`>= 1`), repeat buyers (`>= 2`), and repeat conversion % of signups.",
    requirements: [
      "CTE `cust_orders`: LEFT JOIN `customers c` onto `orders o` with `LOWER(TRIM(o.status)) <> 'cancelled'` INSIDE the ON clause!",
      "Clean channel via `COALESCE(c.channel, 'direct')` and count `COUNT(o.order_id) AS valid_orders`",
      "Outer SELECT: count `total_customers`, `active_buyers` (`valid_orders >= 1`), `repeat_buyers` (`valid_orders >= 2`), and `repeat_pct` (`100.0 * repeat_buyers / NULLIF(COUNT(*), 0)`)",
      "Order descending by `repeat_pct DESC, total_customers DESC`",
    ],
    steps: [
      "Build CTE `cust_orders` at strictly 1 row per `customer_id` (10 rows total).",
      "Group by `channel` outside counting conditional buyer thresholds.",
      "Confirm totals reconcile strictly to 10 registered customers (`4 organic, 2 paid_search, 2 referral, 2 direct`).",
    ],
    starter: {
      filename: "p14_repeat_rate_by_channel.sql",
      code: `WITH cust_orders AS (
  SELECT c.customer_id,
         COALESCE(c.channel, 'direct') AS channel,
         COUNT(o.order_id) AS valid_orders
  FROM customers c
  LEFT JOIN orders o
    ON o.customer_id = c.customer_id
   AND LOWER(TRIM(o.status)) <> 'cancelled'
  GROUP BY c.customer_id, COALESCE(c.channel, 'direct')
)
SELECT channel,
       COUNT(*) AS total_customers,
       ___ AS active_buyers,
       ___ AS repeat_buyers,
       ROUND(100.0 * ___ / NULLIF(COUNT(*), 0), 1) AS repeat_pct
FROM cust_orders
GROUP BY channel
ORDER BY repeat_pct DESC, total_customers DESC;`,
    },
    stretch: [
      "Compare `repeat_of_signups_pct` alongside `repeat_of_active_buyers_pct` (using `NULLIF(active_buyers, 0)` denominator) so marketers see both views!",
      "Include net customer revenue per channel in the same scoreboard.",
    ],
    solution: {
      filename: "p14_repeat_rate_by_channel.sql",
      code: `WITH cust_orders AS (
  SELECT c.customer_id,
         COALESCE(c.channel, 'direct') AS channel,
         COUNT(o.order_id) AS valid_orders
  FROM customers c
  LEFT JOIN orders o
    ON o.customer_id = c.customer_id
   AND LOWER(TRIM(o.status)) <> 'cancelled'
  GROUP BY c.customer_id, COALESCE(c.channel, 'direct')
)
SELECT channel,
       COUNT(*) AS total_customers,
       SUM(CASE WHEN valid_orders >= 1 THEN 1 ELSE 0 END) AS active_buyers,
       SUM(CASE WHEN valid_orders >= 2 THEN 1 ELSE 0 END) AS repeat_buyers,
       ROUND(100.0 * SUM(CASE WHEN valid_orders >= 2 THEN 1 ELSE 0 END) / NULLIF(COUNT(*), 0), 1) AS repeat_pct
FROM cust_orders
GROUP BY channel
ORDER BY repeat_pct DESC, total_customers DESC;`,
      output: `channel     | total_customers | active_buyers | repeat_buyers | repeat_pct
------------+-----------------+---------------+---------------+-----------
referral    |               2 |             2 |             2 |        100
organic     |               4 |             3 |             2 |         50
paid_search |               2 |             2 |             1 |         50
direct      |               2 |             1 |             0 |          0`,
    },
    solutionNote:
      "Works identically across PostgreSQL, MySQL, and Oracle! Every referral buyer returned for 2+ completed orders (100% repeat rate!), whereas neither direct signup became a repeat customer yet.",
  },
  extend: [
    "Finish with Project 15 next to score all ShopNova buyers dynamically across Recency, Frequency, and Monetary quintiles!",
  ],
  takeaways: [
    "Preserve zero-order users when measuring true channel quality—otherwise non-converting clicks vanish from the denominator.",
    "Always group to per-customer grain first before applying buyer threshold buckets.",
  ],
  references: [
    {
      title: "PostgreSQL OUTER JOINS & Condition Placement",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/queries-table-expressions.html#QUERIES-JOIN",
      note: "Preserving unmatched entities accurately.",
    },
  ],
  next: {
    id: "m15-p05",
    connection: "Tackle Project 15—the ShopNova RFM customer segmentation query!",
  },
});
