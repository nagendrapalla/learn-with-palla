import { review, q, qScenario } from "./_kit.js";

export default review({
  id: "m12-review",
  module: 10,
  title: "Module 10 review: Funnels, Cohorts, and Retention",
  subtitle: "Recap, mini project, real-world case study, and 15-question quiz.",
  minutes: 20,
  introduction:
    "Product analytics teams build funnels, acquisition cohorts, Month-0..N retention tables, and WAU/MAU curves cleanly inside SQL. Put all four together on ShopNova and LeadForge.",
  objectives: [
    "Compute strict monotone conversion funnels across LeadForge and AdPulse",
    "Pin buyers cleanly to first-purchase acquisition cohorts (`MIN(order_date)` truncated to month)",
    "Keep Month-0 retention = 100% cleanly via `COUNT(DISTINCT customer_id)` and accurate month-offset math",
  ],
  ids: [
    "m12-conversion-funnels",
    "m12-cohort-assignment",
    "m12-cohort-retention",
    "m12-stickiness-wau-mau",
  ],
  notes: [
    "Use cumulative stage rules (`stage IN ('opportunity', 'won')`) when building funnels from current-status snapshots.",
    "Assign cohort_month once per buyer with GROUP BY customer_id and consistent status filters.",
    "Truncate both dates to day 1 before computing month_n across PG/MySQL/Oracle, and count `COUNT(DISTINCT customer_id)`.",
    "Track repeat purchase share (`>= 2` orders) and monthly WAU/MAU stickiness inside [0, 1].",
  ],
  project: {
    short: "Full ShopNova Cohort Retention & LeadForge Channel Funnel",
    block: {
      title: "Build a multi-cohort retention curve across Dec 2024 – Mar 2025 buyers",
      goal: "Compute each customer's cohort_month (`MIN(order_date)` floored to month start), join back to ShopNova orders to compute integer `month_n`, count unique retained buyers, and compute `retention_pct` anchored at Month 0.",
      requirements: [
        "Ensure one unique cohort row per active customer (`COUNT(*) = COUNT(DISTINCT customer_id)`)",
        "Calculate `month_n` accurately across calendar month boundaries (`TIMESTAMPDIFF` / `MONTHS_BETWEEN` / `EXTRACT`)",
        "Count `COUNT(DISTINCT o.customer_id)` so multi-order months (Jan Maya Lin = 3 orders) never push retention > 100%",
        "Divide `100.0 * active_buyers / FIRST_VALUE(active_buyers) OVER (PARTITION BY cohort_month ORDER BY month_n)` rounded to 1 decimal",
      ],
      steps: [
        "Build `cohorts` grouping orders by customer_id with truncated MIN(order_date).",
        "Join `cohorts` back to `orders` and group by `(cohort_month, month_n)` counting distinct buyers.",
        "Attach cohort denominator with `FIRST_VALUE` ordered ascending by `month_n` and compute percentage.",
      ],
      starter: {
        filename: "m10_cohort_retention.sql",
        code: `WITH cohorts AS (
  SELECT customer_id, DATE_TRUNC('month', MIN(order_date))::date AS cohort_month
  FROM orders
  GROUP BY customer_id
),
activity AS (
  SELECT c.cohort_month,
         ___ AS month_n,
         ___ AS active_buyers
  FROM cohorts c
  INNER JOIN orders o ON o.customer_id = c.customer_id
  GROUP BY 1, 2
)
SELECT cohort_month, month_n, active_buyers,
       ROUND(100.0 * active_buyers / ___, 1) AS retention_pct
FROM activity
ORDER BY cohort_month, month_n;`,
      },
      stretch: [
        "Exclude `status = 'cancelled'` identically inside BOTH `cohorts` AND `activity` CTEs and see customer 118 shift!",
        "Add a companion LeadForge `lead_stages` query ranking acquisition channels by opp-to-win rate.",
      ],
      solution: {
        filename: "m10_cohort_retention.sql",
        code: `WITH cohorts AS (
  SELECT customer_id, DATE_TRUNC('month', MIN(order_date))::date AS cohort_month
  FROM orders
  GROUP BY customer_id
),
activity AS (
  SELECT c.cohort_month,
         TIMESTAMPDIFF(MONTH, c.cohort_month, DATE_TRUNC('month', o.order_date)::date) AS month_n,
         COUNT(DISTINCT o.customer_id) AS active_buyers
  FROM cohorts c
  INNER JOIN orders o ON o.customer_id = c.customer_id
  GROUP BY 1, 2
)
SELECT cohort_month, month_n, active_buyers,
       ROUND(100.0 * active_buyers / FIRST_VALUE(active_buyers) OVER (PARTITION BY cohort_month ORDER BY month_n), 1) AS retention_pct
FROM activity
ORDER BY cohort_month, month_n;`,
        output: `cohort_month | month_n | active_buyers | retention_pct
-------------+---------+---------------+--------------
2024-12-01   |       0 |             3 |           100
2024-12-01   |       1 |             3 |           100
2024-12-01   |       2 |             1 |          33.3
2024-12-01   |       3 |             1 |          33.3
2025-01-01   |       0 |             2 |           100
2025-01-01   |       1 |             1 |            50
2025-01-01   |       2 |             2 |           100
2025-02-01   |       0 |             2 |           100
2025-03-01   |       0 |             1 |           100`,
      },
      solutionNote:
        "Month 0 is 100.0% across all four cohorts, and Dec 2024 holds 100% into Month 1 before tapering to 33.3% cleanly (swap TIMESTAMPDIFF for EXTRACT math in PostgreSQL or MONTHS_BETWEEN in Oracle).",
    },
  },
  real: {
    lead: "Inconsistent cohort denominators and non-cumulative funnel filters silently distort LTV/CAC decisions at growth-stage companies.",
    helpsTitle: "How Module 10 empowers product & growth teams",
    helps: [
      { title: "Cohort isolation", text: "Comparing Dec 2024 vs Jan 2025 cohorts side by side prevents noisy recent signups from hiding long-term churn." },
      { title: "Exact Month-0 anchors", text: "FIRST_VALUE over distinct buyers keeps retention bounded cleanly inside 0%–100%." },
      { title: "Healthy funnels", text: "Cumulative stage checks expose immediately where telemetry drops before ops blames ad spend." },
    ],
    title: "The 166% Month-1 retention spike",
    text: [
      "A mobile marketplace celebrated seeing January cohort retention soar to 142% in Month 1 on its investor update deck.",
      "Reviewing the query uncovered `COUNT(*)` instead of `COUNT(DISTINCT user_id)` inside the activity CTE: holiday power users buying 3–4 items in Month 1 inflated 'retained buyers' far above initial cohort size.",
    ],
    takeaway: "Every retention cell counts distinct retained users divided by Month-0 distinct users—zero exceptions.",
    tryIt: [
      "Replace COUNT(DISTINCT customer_id) with COUNT(*) briefly on ShopNova Jan 2025 and observe the jump on Month 1.",
      "Verify `0 <= AVG(wau)/mau <= 1` cleanly across Q1 2025.",
    ],
  },
  quiz: [
    q("concept", "In a current-state stage table (`'lead' -> 'opportunity' -> 'won'`), how must you count total deals that reached `'opportunity'`?", ["WHERE stage = 'opportunity'", "SUM(CASE WHEN stage IN ('opportunity', 'won') THEN 1 ELSE 0 END)", "GROUP BY stage", "COUNT(stage) - 1"], 1, "Won deals already passed through opportunity—cumulative counting preserves funnel monotonicity."),
    q("concept", "What MUST retention_pct equal at `month_n = 0` for every cohort?", ["0%", "Depends on AOV", "100.0%", "NULL"], 2, "Every customer acquired in Month 0 was by definition active in Month 0."),
    q("concept", "Why divide `(EXTRACT(YEAR...)*12 + MONTH)` or use `TIMESTAMPDIFF(MONTH, cm, om)` on month-truncated dates instead of `(order_date - cohort_date) / 30`?", ["Faster disk I/O", "Dividing calendar days by 30 drifts around 28-day February and 31-day months, misplacing orders across month_n!", "Oracle lacks division", "Only SQLite uses 30"], 1, "Flooring both dates to the 1st of the month aligns exact calendar months cleanly."),
    q("concept", "How must active_buyers inside each retention cell be counted?", ["COUNT(*)", "COUNT(o.order_id)", "COUNT(DISTINCT o.customer_id)", "SUM(order_total)"], 2, "Multiple orders in one month by one buyer must count strictly as 1 retained customer."),
    q("concept", "In a WAU / MAU stickiness metric measured strictly within a single calendar month, what bounds hold mathematically?", ["Always > 1", "0 <= avg_wau / mau <= 1", "Strictly equals repeat_rate", "-1 to +1"], 1, "Weekly users inside a month cannot exceed the distinct monthly total."),
    q("concept", "To measure customer Repeat Rate among buyers (`>= 2` valid orders), what bug happens if someone checks `orders >= 1`?", ["Drops single buyers", "Returns 100% because every active buyer placed at least 1 order!", "Counts 0-order customers", "Overcounts refunds"], 1, "One order makes an active buyer; a second (`>= 2`) defines a repeat customer."),
    q("concept", "Why use `NULLIF(COUNT(*), 0)` or `NULLIF(opps, 0)` on every funnel conversion ratio?", ["Faster sorting", "Prevents whole channel dashboard failures whenever a new channel has zero opportunities or signups", "Casts INT to DATE", "Adds distinct counts"], 1, "Small or experimental channels frequently hit zero counts at lower funnel stages."),
    qScenario("You exclude `status = 'cancelled'` when computing `cohorts` (`cohort_month` moves from Jan to Feb for Omar Patel), yet forget `WHERE status <> 'cancelled'` in the `activity` join CTE.", "What bizarre row shows up in the retention output?", ["Month 0 stays 100%", "Omar Patel's cancelled Jan order appears at `month_n = -1`!", "Cohort size doubles", "Jan cohort loses buyers"], 1, "Apply identical eligibility rules to both acquisition assignment and activity tracking."),
    qScenario("In `AdPulse web_sessions`, user 5 opens 4 sessions in one day, signing up cleanly once in session #4.", "If product wants User Onboarding Conversion Rate (`signed_up users / total visitors`), how must you count?", ["COUNT(session_id)", "COUNT(DISTINCT CASE WHEN signed_up = 1 THEN user_id END) / NULLIF(COUNT(DISTINCT user_id), 0)", "SUM(signed_up) / COUNT(*)", "MAX(session_id)"], 1, "User conversion requires distinct user_id grain on both numerator and denominator."),
    qScenario("In MySQL 8.0, someone writes `TIMESTAMPDIFF(MONTH, DATE_FORMAT(o.order_date, '%Y-%m-01'), c.cohort_month)` (putting `cohort_month` SECOND).", "What error occurs?", ["Returns positive 1, 2, 3", "Returns NEGATIVE month offsets (0, -1, -2, -3) because MySQL TIMESTAMPDIFF calculates end minus start!", "Throws type error", "Rounds to years"], 1, "MySQL TIMESTAMPDIFF takes `(MONTH, start_date, end_date)`, unlike DATEDIFF(end, start)!"),
    qScenario("An executive asks why Dec 2024 cohort shows only `3` buyers instead of all 10 customers on ShopNova.", "How do you diagnose the 2 zero-order signups (Hana Sato, Lucas Meyer)?", ["Customers with zero orders have no purchase cohort_month—track signup cohort vs first-order cohort deliberately", "They were cancelled", "INNER JOIN customers fixed it", "MIN(order_date) is 0"], 0, "Purchase cohorts naturally cover active buyers; signup cohorts anchor on `customers.signup_date`!"),
    qScenario("Marketing notices a lead funnel (`leads -> opps -> won`) shows `10 -> 2 -> 5` (more won deals than opportunities!).", "What does broken monotonicity signal immediately?", ["Great sales velocity", "Broken funnel definition or dirty stage tracking where won deals were counted without qualifying in opps!", "Small sample rounding", "NULLIF failure"], 1, "Every downstream stage count MUST stay <= its parent stage count; fix with cumulative `IN ('opportunity', 'won')`."),
    q("advanced", "When grouping monthly `cohort_retention`, a buyer acquired in Dec 2024 has ZERO orders in Jan 2025 (month_n = 1) and orders again in Feb (month_n = 2). If NO cohort row exists for Jan across the whole cohort, what is omitted?", ["Just that zero cell—use a cross-joined calendar month spine (`months 0..N`) if visual heatmaps require explicit 0% cells", "Drops Month 2 too", "Changes Month 0", "Breaks FIRST_VALUE"], 0, "Sparse activity GROUP BY skips empty `(cohort, month_n)` cells—generate `cohort x month_offset` scaffolds when empty 0% heatmap squares are needed."),
    q("advanced", "Wait: in PostgreSQL/MySQL, when averaging WAU over MAU (`AVG(wau) / mau`), why can weekly dates spanning two months (e.g. Jan 27 – Feb 2) nudge WAU slightly above January MAU if you group the entire `orders` table by week FIRST before filtering month?", ["Because Monday Jan 27 pulls Feb 1–2 orders into Jan's week!", "AVG rounds up", "DISTINCT drops users", "Orders repeat"], 0, "Filter or partition `(DATE_TRUNC('month', order_date), DATE_TRUNC('week', order_date))` strictly within month boundaries so `0 <= wau / mau <= 1` holds unconditionally."),
    q("advanced", "In `Oracle`, how must `MONTHS_BETWEEN` handle `ROUND(MONTHS_BETWEEN(TRUNC(o.order_date, 'MM'), c.cohort_month))` cleanly in GROUP BY?", ["Oracle 19c requires repeating the full expression (or wrapping in a subquery/CTE) rather than referencing the SELECT alias `month_n` inside GROUP BY", "Alias always works in Oracle", "MONTHS_BETWEEN is aggregate", "Oracle forbids ROUND in GROUP BY"], 0, "Computing `order_month` inside a CTE first keeps GROUP BY clean across Oracle, PostgreSQL, and MySQL."),
  ],
  takeaways: [
    "Keep cohort definitions, eligibility filters, and `COUNT(DISTINCT customer_id)` consistent end-to-end.",
    "Track cumulative conversion funnels and WAU/MAU stickiness inside clean multi-CTE pipelines.",
  ],
  next: {
    id: "m13-rfm-scoring",
    connection: "Move into Module 11 to implement RFM segmentation, clickstream sessionisation, Gaps & Islands, and bank ledgers.",
  },
});
