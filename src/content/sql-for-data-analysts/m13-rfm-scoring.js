import { lesson, part, p, sqlTabs, warn, ex } from "./_kit.js";

export default lesson({
  id: "m13-rfm-scoring",
  number: 57,
  module: 13,
  title: "RFM customer scoring",
  subtitle: "Scoring Recency, Frequency, and Monetary value from 1 to 5 with NTILE(5).",
  minutes: 15,
  introduction: "CRM wants every customer scored 1–5 on Recency (days since last order—lower is better!), Frequency (order count), and Monetary (total spend).",
  objectives: ["Compute R, F, M raw metrics per customer", "Score 1–5 with NTILE(5) and label segments"],
  parts: [
    part("rfm", "RFM", "1. RFM scoring across dialects", [
      p("Note the direction of Recency: fewer days since last order = higher R score (5):"),
      sqlTabs(
        { type: "code", lang: "sql", code: "WITH base AS (\n  SELECT customer_id,\n         (DATE '2025-04-01' - MAX(order_date)) AS recency_days,\n         COUNT(*) AS freq,\n         SUM(order_total) AS monetary\n  FROM orders GROUP BY customer_id\n)\nSELECT customer_id,\n       NTILE(5) OVER (ORDER BY recency_days DESC) AS r,\n       NTILE(5) OVER (ORDER BY freq ASC) AS f,\n       NTILE(5) OVER (ORDER BY monetary ASC) AS m\nFROM base;" },
        { type: "code", lang: "sql", code: "WITH base AS (\n  SELECT customer_id,\n         DATEDIFF('2025-04-01', MAX(order_date)) AS recency_days,\n         COUNT(*) AS freq,\n         SUM(order_total) AS monetary\n  FROM orders GROUP BY customer_id\n)\nSELECT customer_id,\n       NTILE(5) OVER (ORDER BY recency_days DESC) AS r,\n       NTILE(5) OVER (ORDER BY freq ASC) AS f,\n       NTILE(5) OVER (ORDER BY monetary ASC) AS m\nFROM base;" },
        { type: "code", lang: "sql", code: "WITH base AS (\n  SELECT customer_id,\n         (DATE '2025-04-01' - MAX(order_date)) AS recency_days,\n         COUNT(*) AS freq,\n         SUM(order_total) AS monetary\n  FROM orders GROUP BY customer_id\n)\nSELECT customer_id,\n       NTILE(5) OVER (ORDER BY recency_days DESC) AS r,\n       NTILE(5) OVER (ORDER BY freq ASC) AS f,\n       NTILE(5) OVER (ORDER BY monetary ASC) AS m\nFROM base;" },
      ),
    ]),
  ],
  mistakes: [warn("Sorting Recency ASC", "If you sort recency_days ASC in NTILE(5), your most recent buyers get score 1 instead of 5!")],
  exercises: [
    ex("m13-l1-ex1", "predict", "Recency direction", "Why does R use ORDER BY recency_days DESC?", "NTILE(5) OVER (ORDER BY recency_days DESC)", "So the most recent buyers (smallest recency_days) land in bucket 5.", ["NTILE puts larger values in higher buckets."], "NTILE(5) OVER (ORDER BY recency_days DESC)", "5 = most recent."),
    ex("m13-l1-ex2", "fix", "Fix F score direction", "Fix this so the highest-frequency buyers get 5.", "NTILE(5) OVER (ORDER BY freq DESC) AS f", "ORDER BY freq ASC", ["ASC puts highest frequency in bucket 5."], "NTILE(5) OVER (ORDER BY freq ASC) AS f", "5 = most frequent."),
    ex("m13-l1-ex3", "complete", "Champion segment", "Label customers with r >= 4 AND f >= 4 AND m >= 4 as 'Champions'.", "CASE WHEN r >= 4 AND f >= 4 AND m >= 4 THEN ___ ELSE 'Other' END", "'Champions'", ["Return 'Champions'."], "CASE WHEN r >= 4 AND f >= 4 AND m >= 4 THEN 'Champions' ELSE 'Other' END", "Identifies top customers."),
    ex("m13-l1-ex4", "build", "At-risk segment", "Label customers with r <= 2 AND m >= 4 as 'At Risk'.", "CASE WHEN ___ THEN 'At Risk' END", "r <= 2 AND m >= 4", ["High spenders who haven't ordered recently."], "CASE WHEN r <= 2 AND m >= 4 THEN 'At Risk' ELSE 'Other' END", "Targets high-value churn risks."),
    ex("m13-l1-ex5", "build", "Combined RFM string", "Concatenate r, f, m into a 3-digit string like '555'.", "CONCAT(r, f, m)", "RFM code", ["Use CONCAT(r, f, m) or r || f || m."], "CAST(r AS VARCHAR(1)) || CAST(f AS VARCHAR(1)) || CAST(m AS VARCHAR(1)) AS rfm_code", "Readable 3-digit RFM score."),
    ex("m13-l1-ex6", "challenge", "Count per segment", "Group by segment to count customers and sum monetary.", "SELECT segment, COUNT(*), SUM(monetary) FROM segmented GROUP BY segment;", "Segment summary", ["Aggregate by segment."], "SELECT segment, COUNT(*) AS customers, SUM(monetary) AS revenue FROM segmented GROUP BY segment ORDER BY revenue DESC;", "Actionable CRM summary."),
  ],
  takeaways: ["In NTILE(5), sort Recency DESC and Frequency/Monetary ASC so 5 is always best."],
  next: { id: "m13-sessionisation", label: "Lesson 2: 30-minute web sessionisation", connection: "Group clickstream events into sessions." },
});
