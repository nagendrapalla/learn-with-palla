import { project, p, sql } from "./_kit.js";

export default project({
  id: "m15-p05",
  number: 63,
  module: 15,
  projectNo: 15,
  title: "Project 15: RFM customer segmentation table",
  subtitle: "Combine Recency, Frequency, and Spend NTILE scoring into CRM Champions, Loyal, and At-Risk tiers.",
  minutes: 30,
  introduction:
    "CRM launches quarterly win-back and VIP rewards campaigns based on RFM scores computed strictly from completed purchases. Build ShopNova's complete RFM segmentation table anchored at reference date `'2025-04-01'` and verify tier counts and revenue.",
  objectives: [
    "Compute `recency_days`, `frequency`, and net/valid `monetary` per active buyer relative to `'2025-04-01'`",
    "Apply opposing `NTILE(4)` window directions accurately (`recency_days DESC` vs `freq ASC` and `monetary ASC`)",
    "Assign readable CRM segments (`'Champions'`, `'At Risk Big Spender'`, `'Core'`) with CASE logic",
  ],
  plan: [
    p("Tie together NTILE scoring, date arithmetic, and multi-CTE structure:"),
    {
      type: "pages",
      ids: ["m13-rfm-scoring", "m09-ntile-deciles", "m08-cte-pipelines"],
      notes: [
        "Invert sort order for recency (`ORDER BY recency_days DESC`) cleanly.",
        "Inspect why Ava Chen (`2,178`, `r = 2`) qualifies for At-Risk VIP outreach.",
        "Build modular CTE layers cleanly (`metrics -> scored -> final`).",
      ],
    },
  ],
  project: {
    title: "Build the complete ShopNova RFM buyer segmentation table",
    goal: "Join `customers` with ShopNova non-cancelled `orders`, score R/F/M in quartiles `1..4` (`4 = best`), concatenate `rfm_code`, and classify each active customer into CRM tiers.",
    requirements: [
      "Anchor recency relative to `'2025-04-01'` across non-cancelled orders (`status <> 'cancelled'`)",
      "Score `r = NTILE(4) OVER (ORDER BY recency_days DESC, customer_id DESC)`, `f = NTILE(4) OVER (ORDER BY freq ASC, customer_id ASC)`, `m = NTILE(4) OVER (ORDER BY monetary ASC, customer_id ASC)`",
      "Assign `segment`: `'Champions'` (`r >= 3 AND f >= 3 AND m >= 3`), `'At Risk VIP'` (`r <= 2 AND m >= 3`), else `'Developing / Core'`",
      "Sort descending by `monetary DESC, customer_id ASC`",
    ],
    steps: [
      "Create CTE `metrics` computing `recency_days`, `freq`, and `monetary` per buyer.",
      "Create CTE `scored` adding `r, f, m` quartile columns cleanly.",
      "Format `segment`, attach `c.name` via `customers`, and inspect VIP vs At-Risk revenue.",
    ],
    starter: {
      filename: "p15_rfm_segmentation.sql",
      code: `WITH metrics AS (
  SELECT customer_id,
         DATEDIFF('2025-04-01', MAX(order_date)) AS recency_days,
         COUNT(*) AS freq,
         SUM(order_total) AS monetary
  FROM orders
  WHERE LOWER(TRIM(status)) <> 'cancelled'
  GROUP BY customer_id
),
scored AS (
  SELECT customer_id, recency_days, freq, monetary,
         NTILE(4) OVER (ORDER BY ___ DESC, customer_id DESC) AS r,
         NTILE(4) OVER (ORDER BY ___ ASC, customer_id ASC) AS f,
         NTILE(4) OVER (ORDER BY ___ ASC, customer_id ASC) AS m
  FROM metrics
)
SELECT s.customer_id, c.name, s.recency_days, s.freq, s.monetary,
       s.r, s.f, s.m,
       CASE
         WHEN ___ THEN 'Champions'
         WHEN ___ THEN 'At Risk VIP'
         ELSE 'Developing / Core'
       END AS segment
FROM scored s
INNER JOIN customers c ON c.customer_id = s.customer_id
ORDER BY s.monetary DESC, s.customer_id ASC;`,
    },
    stretch: [
      "Subtract `returns.refund_amount` BEFORE scoring `monetary` so customers with heavy returns don't inflate top Monetary tiers!",
      "Roll up the final table by `segment` to inspect `COUNT(*)` buyers and total segment revenue (`2,700 + 2,178 + 1,363 = 6,241`).",
    ],
    solution: {
      filename: "p15_rfm_segmentation.sql",
      code: `WITH metrics AS (
  SELECT customer_id,
         DATEDIFF('2025-04-01', MAX(order_date)) AS recency_days,
         COUNT(*) AS freq,
         SUM(order_total) AS monetary
  FROM orders
  WHERE LOWER(TRIM(status)) <> 'cancelled'
  GROUP BY customer_id
),
scored AS (
  SELECT customer_id, recency_days, freq, monetary,
         NTILE(4) OVER (ORDER BY recency_days DESC, customer_id DESC) AS r,
         NTILE(4) OVER (ORDER BY freq ASC, customer_id ASC) AS f,
         NTILE(4) OVER (ORDER BY monetary ASC, customer_id ASC) AS m
  FROM metrics
)
SELECT s.customer_id, c.name, s.recency_days, s.freq, s.monetary,
       s.r, s.f, s.m,
       CASE
         WHEN s.r >= 3 AND s.f >= 3 AND s.m >= 3 THEN 'Champions'
         WHEN s.r <= 2 AND s.m >= 3 THEN 'At Risk VIP'
         ELSE 'Developing / Core'
       END AS segment
FROM scored s
INNER JOIN customers c ON c.customer_id = s.customer_id
ORDER BY s.monetary DESC, s.customer_id ASC;`,
      output: `customer_id | name        | recency_days | freq | monetary | r | f | m | segment          
------------+-------------+--------------+------+----------+---+---+---+------------------
        101 | Ava Chen    |           46 |    3 |     2178 | 2 | 4 | 4 | At Risk VIP      
        104 | Maya Lin    |           17 |    5 |      973 | 4 | 4 | 4 | Champions        
        118 | Omar Patel  |            3 |    2 |      898 | 4 | 3 | 3 | Champions        
        105 | Noah Diaz   |           24 |    2 |      829 | 3 | 3 | 3 | Champions        
        102 | Liam Brooks |           62 |    2 |      772 | 1 | 2 | 2 | Developing / Core
        108 | Priya Nair  |           57 |    1 |      294 | 1 | 1 | 2 | Developing / Core
        112 | Ethan Cole  |           30 |    1 |      249 | 3 | 1 | 1 | Developing / Core
        115 | Sofia Rossi |           50 |    1 |       48 | 2 | 2 | 1 | Developing / Core`,
    },
    solutionNote:
      "Note on dialects: substitute `DATE '2025-04-01' - MAX(order_date)` for PostgreSQL/Oracle instead of MySQL `DATEDIFF`. Ava Chen stands out immediately as ShopNova's #1 VIP needing an urgent re-engagement campaign.",
  },
  extend: [
    "Congratulations on completing all 15 portfolio SQL projects! Next, review common SQL interview questions module by module starting with Module 1.",
  ],
  takeaways: [
    "Congratulations on completing all 15 projects of SQL for Data Analysts!",
    "Keep modular CTE pipelines, deterministic tie-breakers, and zero-guard denominators automatic in every real deliverable.",
  ],
  references: [
    {
      title: "PostgreSQL Window Functions Reference (NTILE)",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/functions-window.html",
      note: "Percentile and RFM quartile bucketing.",
    },
  ],
  next: {
    id: "m01-interview",
    connection: "Move into Interview Questions: practise defending your Module 1–12 SQL reasoning out loud.",
  },
});
