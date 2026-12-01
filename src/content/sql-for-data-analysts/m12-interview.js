import { interview, qa } from "./_kit.js";

export default interview({
  id: "m12-interview",
  module: 16,
  topicModule: 10,
  title: "Interview questions: Funnels, Cohorts, and Retention",
  about: "step funnels, month-0 cohort anchoring, sparse calendar gaps, and DAU/MAU stickiness ratios",
  introduction:
    "Questions from Module 10 assess senior product-analytics SQL skills: building strict step funnels, anchoring Month 0 cohort denominators accurately, and spotting survival bias or missing zero months.",
  basic: [
    qa(
      "basic",
      "How do you compute both overall and step-to-step funnel conversion rates from session flags?",
      [
        "Aggregate flags with `SUM(signed_up)` and `SUM(subscribed)` in a base CTE, then divide step counts by `COUNT(*)` (overall rate) and prior-step count wrapped in `NULLIF(..., 0)` (step-to-step rate).",
      ],
      "WITH counts AS (\n  SELECT channel, COUNT(*) AS sessions,\n         SUM(signed_up) AS signups,\n         SUM(subscribed) AS paid\n  FROM web_sessions\n  GROUP BY channel\n)\nSELECT channel, sessions, signups, paid,\n       ROUND(paid * 100.0 / NULLIF(signups, 0), 1) AS signup_to_paid_pct\nFROM counts\nORDER BY paid DESC, channel;",
    ),
    qa(
      "basic",
      "What are the 4 mandatory CTE stages in a monthly purchase cohort retention query?",
      [
        "1) Assign each user's `cohort_month = MIN(order_month)`; 2) distinct `(user_id, order_month)` activity pairs; 3) calculate `month_n` difference from `cohort_month`; 4) `GROUP BY cohort_month, month_n` with `COUNT(DISTINCT customer_id)` divided by Month 0 size.",
      ],
      "WITH base AS (\n  SELECT customer_id,\n         strftime('%Y-%m', order_date) AS order_ym\n  FROM orders\n  WHERE status IN ('shipped', 'delivered')\n),\ncohorts AS (\n  SELECT customer_id, MIN(order_ym) AS cohort_ym\n  FROM base\n  GROUP BY customer_id\n)\nSELECT c.cohort_ym, b.order_ym, COUNT(DISTINCT b.customer_id) AS buyers\nFROM base b\nJOIN cohorts c ON b.customer_id = c.customer_id\nGROUP BY c.cohort_ym, b.order_ym\nORDER BY c.cohort_ym, b.order_ym;",
    ),
    qa(
      "basic",
      "In any retention matrix, what value MUST `month_n = 0` equal when cohorts are acquisition-anchored on first purchase?",
      [
        "Exactly `100.0%` for every valid cohort. If Month 0 prints `< 100%`, a filter excluded some first orders AFTER computing `cohort_month`, or Month 0 size was taken from `signup` while revenue orders missed non-buyers.",
      ],
    ),
    qa(
      "basic",
      "How do you capture the Month 0 cohort denominator cleanly in one scan without a self-join?",
      [
        "Use `MAX(CASE WHEN month_n = 0 THEN retained END) OVER (PARTITION BY cohort_month)` (or `FIRST_VALUE(...) OVER (PARTITION BY cohort_month ORDER BY month_n)`) so every row divides by its own cohort's starting count.",
      ],
    ),
    qa(
      "basic",
      "What does the DAU / MAU ratio measure in product analytics?",
      [
        "Daily Active Users divided by trailing 30-day Monthly Active Users measures engagement stickiness: `0.20` (20%) means an average monthly user returns about 6 days out of every 30.",
      ],
    ),
  ],
  intermediate: [
    qa(
      "intermediate",
      "What bug occurs if you track funnel progression strictly by summing independent stage columns without verifying step timestamps?",
      [
        "Independent event counts let a user jump directly to checkout without firing earlier view events, inflating later conversion percentages above `100%` or hiding drop-off bugs. Ordered funnels check `t_step2 >= t_step1` using `MIN(CASE WHEN event = 'view' THEN event_time END)`.",
      ],
    ),
    qa(
      "intermediate",
      "Why can `FIRST_VALUE(active_users) OVER (PARTITION BY cohort ORDER BY month_n)` crash or output wrong denominators if a cohort has zero orders in Month 0?",
      [
        "If Month 0 wasn't the cohort origin (e.g., `signup_month` cohorts where buyers waited until Month 1), `FIRST_VALUE` grabs Month 1's smaller count as the denominator! Anchor denominators on the separate `cohorts` CTE count (`cohort_size`) instead.",
      ],
    ),
    qa(
      "intermediate",
      "How do you make sure months with zero returning buyers still print `0.0%` instead of disappearing from your retention query?",
      [
        "Build a cohort x `month_n` grid (`CROSS JOIN` of cohorts against `0..N` month offsets) and `LEFT JOIN` aggregated retained buyers onto it, wrapping `COALESCE(retained, 0)` cleanly.",
      ],
    ),
    qa(
      "intermediate",
      "How should you exclude `cancelled` or `refunded` orders consistently when computing revenue retention?",
      [
        "Apply `WHERE status IN ('shipped', 'delivered')` inside the earliest base CTE BEFORE calculating `MIN(order_date)` for `cohort_month`—filtering inside the final `SELECT` leaves cancelled orders setting fake cohorts!",
      ],
    ),
  ],
  advanced: [
    qa(
      "advanced",
      "How do you classify every active user in Month `M` into New, Retained, or Resurrected in SQL?",
      [
        "Look at each user's previous active month via `LAG(active_month) OVER (PARTITION BY user_id ORDER BY active_month)`: `NULL` => **New**; exactly `1` month prior => **Retained**; `> 1` month gap => **Resurrected**. Join prior-month-active users missing in Month `M` via `LEFT JOIN` to count **Churned**.",
      ],
    ),
    qa(
      "advanced",
      "Why must trailing 28-day / 30-day MAU NEVER be calculated by summing `DAU` across the past 30 rows?",
      [
        "Summing daily `COUNT(DISTINCT user_id)` double-counts returning users across every day they visit! True MAU requires joining a calendar spine to events within `[day - 29 days, day]` and taking `COUNT(DISTINCT e.user_id)` per calendar day.",
      ],
    ),
    qa(
      "advanced",
      "Why should recent cohorts always be excluded or flagged in long-horizon metrics like 90-day LTV or Month-6 retention?",
      [
        "Right-censoring bias: users who signed up 20 days ago cannot possibly hit Month-6 yet. Always filter cohorts `WHERE cohort_month <= current_month - horizon` so incomplete cohorts don't drag down averages.",
      ],
    ),
  ],
  takeaways: [
    "Filter invalid/cancelled statuses BEFORE computing `cohort_month = MIN(order_month)`, never afterward.",
    "Anchor `signup`-based cohorts on a separate cohort denominator table, fill sparse months via a grid `LEFT JOIN`, and guard against right-censoring.",
  ],
  references: [
    { title: "Amplitude Product Analytics: Retention & Cohorts", author: "Amplitude", url: "https://amplitude.com/blog/retention-analysis", note: "Conceptual framing for acquisition vs behavioural retention." },
  ],
  next: {
    id: "m13-interview",
    connection: "Move on to Module 11 interview questions covering RFM scoring, NTILE caveats, sessionisation, and Gaps & Islands.",
  },
});
