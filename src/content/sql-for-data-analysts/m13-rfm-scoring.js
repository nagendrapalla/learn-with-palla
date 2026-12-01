import { lesson, part, p, sql, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m13-rfm-scoring",
  number: 41,
  module: 11,
  title: "RFM customer scoring",
  subtitle: "Scoring Recency, Frequency, and Monetary value cleanly using inverted NTILE directions and segment CASE logic.",
  minutes: 15,
  introduction:
    "CRM teams treat a customer who spent $1,000 yesterday very differently from one who spent $1,000 nine months ago. RFM scores every active buyer across Recency (days since last order), Frequency (order count), and Monetary value (total spend).",
  objectives: [
    "Fix NTILE sort direction carefully: recency_days DESC (smaller days = higher 4 score!) vs freq ASC and spend ASC",
    "Classify multi-dimensional RFM scores into actionable business tiers ('Champions', 'At Risk', 'Loyal')",
    "Assemble concatenated RFM strings cleanly and reconcile customer revenue per segment",
  ],
  parts: [
    part("rfm-scoring", "Recency, Frequency & Spend", "1. Scoring and segmenting customers with RFM", [
      p(
        "Compute base per-customer KPIs first relative to a fixed snapshot date (`2025-04-01`). This course uses `NTILE(4)` quartiles so score `4` always means BEST:",
      ),
      table(
        ["NTILE Window", "Why that direction gives TOP score = 4"],
        ["Recency (days since last order)", "NTILE(4) OVER (ORDER BY recency_days DESC)", "Lowest days elapsed (most recent) sits last -> gets 4"],
        ["Frequency (completed orders)", "NTILE(4) OVER (ORDER BY freq ASC)", "Highest order count sits last -> gets 4"],
        ["Monetary (lifetime spend)", "NTILE(4) OVER (ORDER BY monetary ASC)", "Highest spend sits last -> gets 4"],
      ),
      sql(
        `WITH metrics AS (
  SELECT customer_id,
         DATEDIFF('2025-04-01', MAX(order_date)) AS recency_days,
         COUNT(*) AS freq,
         SUM(order_total) AS monetary
  FROM orders
  WHERE status <> 'cancelled'
  GROUP BY customer_id
),
scored AS (
  SELECT customer_id, recency_days, freq, monetary,
         NTILE(4) OVER (ORDER BY recency_days DESC, customer_id DESC) AS r,
         NTILE(4) OVER (ORDER BY freq ASC, customer_id ASC) AS f,
         NTILE(4) OVER (ORDER BY monetary ASC, customer_id ASC) AS m
  FROM metrics
)
SELECT customer_id, recency_days, freq, monetary, r, f, m,
       CASE
         WHEN r >= 3 AND f >= 3 AND m >= 3 THEN 'Champions'
         WHEN r <= 2 AND m >= 3 THEN 'At Risk Big Spenders'
         ELSE 'Core / Developing'
       END AS segment
FROM scored
ORDER BY r DESC, m DESC, customer_id;`,
        {
          output: `customer_id | recency_days | freq | monetary | r | f | m | segment             
------------+--------------+------+----------+---+---+---+---------------------
        104 |           17 |    5 |      973 | 4 | 4 | 4 | Champions           
        118 |            3 |    2 |      898 | 4 | 3 | 3 | Champions           
        105 |           24 |    2 |      829 | 3 | 3 | 3 | Champions           
        112 |           30 |    1 |      249 | 3 | 1 | 1 | Core / Developing   
        101 |           46 |    3 |     2178 | 2 | 4 | 4 | At Risk Big Spenders
        115 |           50 |    1 |       48 | 2 | 2 | 1 | Core / Developing   
        102 |           62 |    2 |      772 | 1 | 2 | 2 | Core / Developing   
        108 |           57 |    1 |      294 | 1 | 1 | 2 | Core / Developing   `,
        },
      ),
      under("Notice Ava Chen (101) — #1 spend ($2,178), At Risk!", [
        p(
          "Ava Chen is ShopNova's highest lifetime spender (2,178), yet her last purchase was Feb 14 (`46` days before Apr 1)! RFM exposes her immediately as `'At Risk Big Spenders'`—a retention campaign priority invisible in plain revenue totals.",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Putting recency_days ASC inside NTILE",
      "Sorting ASC gives a buyer from 2 days ago `r = 1` (worst!) and a dormant buyer `r = 4` (best!). Recency MUST sort DESC so fewer elapsed days earn higher R scores!",
    ),
    warn(
      "Mixing NULLs into RFM quartiles by forgetting inactive buyers",
      "Customers with 0 orders have NULL `MAX(order_date)`. Compute RFM scores across active buyers (or bucket 0-order signups separately as 'Never Purchased').",
    ),
  ],
  exercises: [
    ex(
      "m13-l1-ex1",
      "predict",
      "Recency sort direction inside NTILE",
      "Between Omar Patel (ordered Mar 29 -> 3 days before Apr 1) and Liam Brooks (ordered Jan 29 -> 62 days), who gets the higher R score under `ORDER BY recency_days DESC`?",
      "WITH rec AS (\n  SELECT customer_id, DATEDIFF('2025-04-01', MAX(order_date)) AS recency_days\n  FROM orders\n  GROUP BY customer_id\n)\nSELECT customer_id, recency_days,\n       NTILE(4) OVER (ORDER BY recency_days DESC) AS r_score\nFROM rec\nORDER BY r_score DESC, customer_id;",
      `customer_id | recency_days | r_score
------------+--------------+--------
        104 |           17 |       4
        118 |            3 |       4
        105 |           24 |       3
        112 |           30 |       3
        101 |           46 |       2
        115 |           50 |       2
        102 |           62 |       1
        108 |           57 |       1`,
      ["Smaller recency_days sits at the bottom of a DESC sort -> receiving top NTILE score 4."],
      "WITH rec AS (\n  SELECT customer_id, DATEDIFF('2025-04-01', MAX(order_date)) AS recency_days\n  FROM orders\n  GROUP BY customer_id\n)\nSELECT customer_id, recency_days,\n       NTILE(4) OVER (ORDER BY recency_days DESC) AS r_score\nFROM rec\nORDER BY r_score DESC, customer_id;",
      "Omar Patel (3 days ago) scores r = 4 (most recent), while Liam Brooks (62 days ago) scores r = 1.",
    ),
    ex(
      "m13-l1-ex2",
      "fix",
      "Fix inverted F score direction",
      "This query gives Maya Lin (5 orders) f = 1 instead of 4! Fix the ORDER BY inside NTILE(4) so highest frequency earns score 4.",
      "WITH f AS (SELECT customer_id, COUNT(*) AS freq FROM orders GROUP BY customer_id)\nSELECT customer_id, freq,\n       NTILE(4) OVER (ORDER BY freq DESC, customer_id ASC) AS f_score\nFROM f\nORDER BY freq DESC;",
      `customer_id | freq | f_score
------------+------+--------
        104 |    5 |       4
        101 |    3 |       3
        118 |    3 |       4
        102 |    2 |       2
        105 |    2 |       3
        108 |    1 |       1
        112 |    1 |       1
        115 |    1 |       2`,
      ["Change freq DESC inside NTILE to freq ASC."],
      "WITH f AS (SELECT customer_id, COUNT(*) AS freq FROM orders GROUP BY customer_id)\nSELECT customer_id, freq,\n       NTILE(4) OVER (ORDER BY freq ASC, customer_id ASC) AS f_score\nFROM f\nORDER BY freq DESC;",
      "Ascending frequency puts top-frequency buyers last so NTILE assigns them top score 4.",
    ),
    ex(
      "m13-l1-ex3",
      "complete",
      "Classify Champions segment",
      "Complete the CASE expression labeling customers with r >= 3 AND f >= 3 AND m >= 3 (in 4-bucket scoring) as 'Champions' and others as 'Other'.",
      "WITH metrics AS (\n  SELECT customer_id, DATEDIFF('2025-04-01', MAX(order_date)) AS recency_days,\n         COUNT(*) AS freq, SUM(order_total) AS monetary\n  FROM orders WHERE status <> 'cancelled' GROUP BY customer_id\n),\nscored AS (\n  SELECT customer_id, monetary,\n         NTILE(4) OVER (ORDER BY recency_days DESC) AS r,\n         NTILE(4) OVER (ORDER BY freq ASC, customer_id ASC) AS f,\n         NTILE(4) OVER (ORDER BY monetary ASC, customer_id ASC) AS m\n  FROM metrics\n)\nSELECT customer_id, r, f, m,\n       ___ AS segment\nFROM scored\nORDER BY customer_id;",
      `customer_id | r | f | m | segment  
------------+---+---+---+----------
        101 | 2 | 4 | 4 | Other    
        102 | 1 | 2 | 2 | Other    
        104 | 4 | 4 | 4 | Champions
        105 | 3 | 3 | 3 | Champions
        108 | 1 | 1 | 2 | Other    
        112 | 3 | 1 | 1 | Other    
        115 | 2 | 2 | 1 | Other    
        118 | 4 | 3 | 3 | Champions`,
      ["Write CASE WHEN r >= 3 AND f >= 3 AND m >= 3 THEN 'Champions' ELSE 'Other' END."],
      "WITH metrics AS (\n  SELECT customer_id, DATEDIFF('2025-04-01', MAX(order_date)) AS recency_days,\n         COUNT(*) AS freq, SUM(order_total) AS monetary\n  FROM orders WHERE status <> 'cancelled' GROUP BY customer_id\n),\nscored AS (\n  SELECT customer_id, monetary,\n         NTILE(4) OVER (ORDER BY recency_days DESC) AS r,\n         NTILE(4) OVER (ORDER BY freq ASC, customer_id ASC) AS f,\n         NTILE(4) OVER (ORDER BY monetary ASC, customer_id ASC) AS m\n  FROM metrics\n)\nSELECT customer_id, r, f, m,\n       CASE WHEN r >= 3 AND f >= 3 AND m >= 3 THEN 'Champions' ELSE 'Other' END AS segment\nFROM scored\nORDER BY customer_id;",
      "Maya Lin (104), Noah Diaz (105), and Omar Patel (118) score >= 3 across all three axes cleanly.",
    ),
    ex(
      "m13-l1-ex4",
      "build",
      "Isolate At-Risk high spenders",
      "Extend scored RFM to label customers with `r <= 2 AND m >= 4` as `'At Risk'` (and `'Other'` otherwise), showing customer_id, r, m, monetary, and segment sorted by monetary DESC.",
      "WITH metrics AS (\n  SELECT customer_id, DATEDIFF('2025-04-01', MAX(order_date)) AS recency_days,\n         COUNT(*) AS freq, SUM(order_total) AS monetary\n  FROM orders WHERE status <> 'cancelled' GROUP BY customer_id\n),\nscored AS (\n  SELECT customer_id, monetary,\n         NTILE(4) OVER (ORDER BY recency_days DESC) AS r,\n         NTILE(4) OVER (ORDER BY monetary ASC, customer_id ASC) AS m\n  FROM metrics\n)\nSELECT customer_id, r, m, monetary,\n       ___ AS segment\nFROM scored\nORDER BY monetary DESC;",
      `customer_id | r | m | monetary | segment
------------+---+---+----------+--------
        101 | 2 | 4 |     2178 | At Risk
        104 | 4 | 4 |      973 | Other  
        118 | 4 | 3 |      898 | Other  
        105 | 3 | 3 |      829 | Other  
        102 | 1 | 2 |      772 | Other  
        108 | 1 | 2 |      294 | Other  
        112 | 3 | 1 |      249 | Other  
        115 | 2 | 1 |       48 | Other  `,
      ["Use CASE WHEN r <= 2 AND m >= 4 THEN 'At Risk' ELSE 'Other' END."],
      "WITH metrics AS (\n  SELECT customer_id, DATEDIFF('2025-04-01', MAX(order_date)) AS recency_days,\n         COUNT(*) AS freq, SUM(order_total) AS monetary\n  FROM orders WHERE status <> 'cancelled' GROUP BY customer_id\n),\nscored AS (\n  SELECT customer_id, monetary,\n         NTILE(4) OVER (ORDER BY recency_days DESC) AS r,\n         NTILE(4) OVER (ORDER BY monetary ASC, customer_id ASC) AS m\n  FROM metrics\n)\nSELECT customer_id, r, m, monetary,\n       CASE WHEN r <= 2 AND m >= 4 THEN 'At Risk' ELSE 'Other' END AS segment\nFROM scored\nORDER BY monetary DESC;",
      "High spend + cold recency flags Ava Chen (101) for proactive VIP outreach.",
    ),
    ex(
      "m13-l1-ex5",
      "build",
      "Build concatenated RFM code string",
      "Concatenate r, f, and m into a 3-character string `rfm_code` (like `'443'`) using `CAST(r AS CHAR(1)) || ...` (in MySQL use `CONCAT(r, f, m)`), sorted by rfm_code DESC.",
      "WITH metrics AS (\n  SELECT customer_id, DATEDIFF('2025-04-01', MAX(order_date)) AS recency_days,\n         COUNT(*) AS freq, SUM(order_total) AS monetary\n  FROM orders WHERE status <> 'cancelled' GROUP BY customer_id\n),\nscored AS (\n  SELECT customer_id,\n         NTILE(4) OVER (ORDER BY recency_days DESC) AS r,\n         NTILE(4) OVER (ORDER BY freq ASC, customer_id ASC) AS f,\n         NTILE(4) OVER (ORDER BY monetary ASC, customer_id ASC) AS m\n  FROM metrics\n)\nSELECT customer_id, ___ AS rfm_code\nFROM scored\nORDER BY rfm_code DESC, customer_id ASC;",
      `customer_id | rfm_code
------------+---------
        104 | 444     
        118 | 433     
        105 | 333     
        112 | 311     
        101 | 244     
        115 | 221     
        102 | 122     
        108 | 112     `,
      ["Cast r, f, m to VARCHAR(1) and join with || (or CONCAT(r, f, m) in MySQL)."],
      "WITH metrics AS (\n  SELECT customer_id, DATEDIFF('2025-04-01', MAX(order_date)) AS recency_days,\n         COUNT(*) AS freq, SUM(order_total) AS monetary\n  FROM orders WHERE status <> 'cancelled' GROUP BY customer_id\n),\nscored AS (\n  SELECT customer_id,\n         NTILE(4) OVER (ORDER BY recency_days DESC) AS r,\n         NTILE(4) OVER (ORDER BY freq ASC, customer_id ASC) AS f,\n         NTILE(4) OVER (ORDER BY monetary ASC, customer_id ASC) AS m\n  FROM metrics\n)\nSELECT customer_id,\n       CAST(r AS VARCHAR(1)) || CAST(f AS VARCHAR(1)) || CAST(m AS VARCHAR(1)) AS rfm_code\nFROM scored\nORDER BY rfm_code DESC, customer_id ASC;",
      "RFM composite strings let CRM tools filter exact codes such as 443 or 234 cleanly.",
    ),
    ex(
      "m13-l1-ex6",
      "challenge",
      "Roll up revenue and customer counts by RFM segment",
      "Aggregate the segmented RFM table by segment returning buyer count, total revenue, and revenue share %, ordered by revenue DESC.",
      "WITH metrics AS (\n  SELECT customer_id, DATEDIFF('2025-04-01', MAX(order_date)) AS recency_days,\n         COUNT(*) AS freq, SUM(order_total) AS monetary\n  FROM orders WHERE status <> 'cancelled' GROUP BY customer_id\n),\nscored AS (\n  SELECT customer_id, monetary,\n         NTILE(4) OVER (ORDER BY recency_days DESC) AS r,\n         NTILE(4) OVER (ORDER BY freq ASC, customer_id ASC) AS f,\n         NTILE(4) OVER (ORDER BY monetary ASC, customer_id ASC) AS m\n  FROM metrics\n),\nsegmented AS (\n  SELECT customer_id, monetary,\n         CASE\n           WHEN r >= 3 AND f >= 3 AND m >= 3 THEN 'Champions'\n           WHEN r <= 2 AND m >= 4 THEN 'At Risk'\n           ELSE 'Core'\n         END AS segment\n  FROM scored\n)\nSELECT segment,\n       ___ AS buyers,\n       ___ AS segment_rev\nFROM segmented\nGROUP BY segment\nORDER BY segment_rev DESC;",
      `segment   | buyers | segment_rev
----------+--------+------------
Champions |      3 |        2700
At Risk   |      1 |        2178
Core      |      4 |        1363`,
      ["Count COUNT(*) AS buyers and SUM(monetary) AS segment_rev."],
      "WITH metrics AS (\n  SELECT customer_id, DATEDIFF('2025-04-01', MAX(order_date)) AS recency_days,\n         COUNT(*) AS freq, SUM(order_total) AS monetary\n  FROM orders WHERE status <> 'cancelled' GROUP BY customer_id\n),\nscored AS (\n  SELECT customer_id, monetary,\n         NTILE(4) OVER (ORDER BY recency_days DESC) AS r,\n         NTILE(4) OVER (ORDER BY freq ASC, customer_id ASC) AS f,\n         NTILE(4) OVER (ORDER BY monetary ASC, customer_id ASC) AS m\n  FROM metrics\n),\nsegmented AS (\n  SELECT customer_id, monetary,\n         CASE\n           WHEN r >= 3 AND f >= 3 AND m >= 3 THEN 'Champions'\n           WHEN r <= 2 AND m >= 4 THEN 'At Risk'\n           ELSE 'Core'\n         END AS segment\n  FROM scored\n)\nSELECT segment,\n       COUNT(*) AS buyers,\n       SUM(monetary) AS segment_rev\nFROM segmented\nGROUP BY segment\nORDER BY segment_rev DESC;",
      "Rollups verify 3 + 1 + 4 = 8 buyers and 2,700 + 2,178 + 1,363 = 6,241 non-cancelled revenue!",
    ),
  ],
  takeaways: [
    "Invert NTILE ordering for Recency (`ORDER BY recency_days DESC`) so fewer days = higher score.",
    "Always roll segments back up to verify headcounts and total non-cancelled revenue reconcile.",
  ],
  references: [
    {
      title: "PostgreSQL Window Functions (NTILE)",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/functions-window.html",
      note: "Quantile segmentation mechanics.",
    },
    {
      title: "MySQL 8.0 DATEDIFF & NTILE Patterns",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/window-function-descriptions.html",
      note: "RFM scoring pipelines in SQL.",
    },
  ],
  next: {
    id: "m13-sessionisation",
    connection: "Assign incremental session IDs to raw clickstream events whenever inactivity exceeds 30 minutes.",
  },
});
