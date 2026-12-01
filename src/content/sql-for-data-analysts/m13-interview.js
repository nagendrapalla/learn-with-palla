import { interview, qa } from "./_kit.js";

export default interview({
  id: "m13-interview",
  module: 16,
  topicModule: 11,
  title: "Interview questions: RFM, Sessionisation & Streaks",
  about: "Gaps & Islands grouping, 30-minute clickstream sessionisation, RFM quintiles, and tie handling in NTILE",
  introduction:
    "Questions from Module 11 cover classic senior analytics whiteboard challenges: Gaps & Islands consecutive streaks, 30-minute web sessionisation, and customer RFM segmentation.",
  basic: [
    qa(
      "basic",
      "What are the three components of RFM segmentation and how are they scored?",
      [
        "**Recency** (days since latest valid order—lower is better), **Frequency** (total valid order count—higher is better), and **Monetary** (total net spend—higher is better), commonly scored `1`–`5` so top Champions earn `[5, 5, 5]`.",
      ],
      "WITH valid_orders AS (\n  SELECT customer_id, order_date, order_total\n  FROM orders\n  WHERE status IN ('shipped', 'delivered')\n)\nSELECT customer_id,\n       COUNT(*) AS frequency,\n       SUM(order_total) AS monetary,\n       MAX(order_date) AS last_order_date\nFROM valid_orders\nGROUP BY customer_id\nORDER BY monetary DESC;",
    ),
    qa(
      "basic",
      "In 30-minute clickstream sessionisation, what two window functions work together?",
      [
        "Step 1 uses `LAG(event_time)` per `user_id` to detect `is_new_session = 1` when `LAG` is `NULL` or the elapsed gap exceeds 30 minutes. Step 2 applies `SUM(is_new_session) OVER (PARTITION BY user_id ORDER BY event_time, event_id)` to assign incrementing session IDs.",
      ],
    ),
    qa(
      "basic",
      "What is the core trick behind the `date - ROW_NUMBER()` Gaps & Islands pattern?",
      [
        "For consecutive dates `[Jan 10, Jan 11, Jan 12]`, both the date and `ROW_NUMBER()` advance by `+1` each row, so `date - rn` stays constant—forming one `grp` key per unbroken streak, while any gap shifts the anchor date forward.",
      ],
    ),
    qa(
      "basic",
      "Why must you deduplicate `(customer_id, order_date)` BEFORE computing consecutive-day purchase streaks?",
      [
        "Two orders placed on the same calendar day have identical `order_date` but increment `ROW_NUMBER()` by `+1`, breaking `date - rn` into separate islands! `SELECT DISTINCT customer_id, order_date` prevents same-day breaks.",
      ],
    ),
    qa(
      "basic",
      "What happens if you pass `NTILE(5)` across a dataset with only 4 customers?",
      [
        "`NTILE(5)` assigns buckets `1, 2, 3, 4` and leaves score `5` unused—never crashing, though bucket 5 won't exist when `N < 5`.",
      ],
    ),
  ],
  intermediate: [
    qa(
      "intermediate",
      "Walk through finding Ava Chen and Maya Lin's longest purchase streaks in ShopNova `orders`.",
      [
        "Select `DISTINCT customer_id, order_date` for valid orders, compute `julianday(order_date) - ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date)` (in PostgreSQL: `order_date - ROW_NUMBER() OVER (...)::int`), then `GROUP BY customer_id, grp` with `COUNT(*)`.",
      ],
      "WITH distinct_days AS (\n  SELECT DISTINCT customer_id, order_date\n  FROM orders\n  WHERE status IN ('shipped', 'delivered')\n),\ngrouped AS (\n  SELECT customer_id, order_date,\n         CAST(julianday(order_date) AS INT) - ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date) AS grp\n  FROM distinct_days\n)\nSELECT customer_id, MIN(order_date) AS streak_start, MAX(order_date) AS streak_end, COUNT(*) AS streak_days\nFROM grouped\nGROUP BY customer_id, grp\nORDER BY streak_days DESC, customer_id;",
    ),
    qa(
      "intermediate",
      "In sessionisation, why should the running `SUM(is_new_session)` include `event_id` in `ORDER BY event_time, event_id`?",
      [
        "If two events fire in the exact same millisecond, including the unique primary key `event_id` guarantees deterministic ordering AND prevents default `RANGE` tie issues if `ROWS` wasn't spelled out.",
      ],
    ),
    qa(
      "intermediate",
      "Why is `NTILE(5)` risky when many customers tie at `frequency = 1`?",
      [
        "`NTILE(5)` splits tied customers arbitrarily into buckets 1, 2, and 3 just to force equal bucket sizes—assigning identical 1-order customers different F-scores! Production RFM replaces `NTILE` on discrete metrics like Frequency with domain `CASE` thresholds (`>= 4`, `3`, `2`, `1`) or `PERCENT_RANK()`.",
      ],
    ),
    qa(
      "intermediate",
      "How do you handle a status-change island (e.g., merging consecutive identical server states into `[start_time, end_time]`) when timestamps aren't equally spaced?",
      [
        "Subtracting `ROW_NUMBER()` works only on constant step intervals; instead compare with `LAG(state)` (`is_change = CASE WHEN state = LAG(...) THEN 0 ELSE 1 END`) and take running `SUM(is_change)`—or compare `ROW_NUMBER() OVER (ORDER BY ts) - ROW_NUMBER() OVER (PARTITION BY state ORDER BY ts)`!",
      ],
    ),
  ],
  advanced: [
    qa(
      "advanced",
      "Can `MATCH_RECOGNIZE` simplify complex sessionisation or streak patterns in SQL?",
      [
        "Yes! Oracle 12c+ and Snowflake support ANSI `MATCH_RECOGNIZE`, letting you express greedy pattern matching (`PATTERN (start step*)`) and gap thresholds concisely without chained CTEs—though `LAG` + running `SUM` remains portable across PostgreSQL, MySQL, and SQLite.",
      ],
    ),
    qa(
      "advanced",
      "How would you keep customers who never purchased out of or inside an RFM scoring model cleanly?",
      [
        "Document the choice up front: if scoring active buyers only, exclude non-buyers before scoring; if scoring all registered leads, `LEFT JOIN` `customers` to valid orders so non-buyers receive `Recency = 9999`, `Frequency = 0`, `Monetary = 0` into segment `'Dormant / Unactivated'`.",
      ],
    ),
    qa(
      "advanced",
      "What date-arithmetic difference trips analysts moving Gaps & Islands SQL between PostgreSQL, MySQL, and Oracle?",
      [
        "PostgreSQL and Oracle support `order_date - INT` natively (`ORDER BY order_date`, subtract row number integer), whereas MySQL rejects `DATE - INT` unless wrapped in `DATE_SUB(order_date, INTERVAL rn DAY)` and SQLite uses `julianday(order_date) - rn`.",
      ],
    ),
  ],
  takeaways: [
    "Always `SELECT DISTINCT (entity_id, date_col)` before running `date - ROW_NUMBER()` streaks.",
    "Prefer `LAG() + running SUM()` for general clickstream/state islands, and replace `NTILE` with `CASE` thresholds on skewed frequency counts.",
  ],
  references: [
    { title: "Itzik Ben-Gan: Solving Gaps & Islands", author: "SQL Performance", url: "https://www.simple-talk.com/", note: "Foundational integer-offset island technique." },
  ],
  next: {
    id: "m14-interview",
    connection: "Finish the interview prep track with Module 12 questions covering execution plans, B-tree indexes, sargability, and anti-patterns.",
  },
});
