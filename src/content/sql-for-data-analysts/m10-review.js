import { review, q, qScenario } from "./_kit.js";

export default review({
  id: "m10-review",
  module: 9,
  title: "Module 9 review: Running Totals and Frames",
  subtitle: "Recap, mini project, real-world case study, and 15-question quiz.",
  minutes: 20,
  introduction:
    "You finished Level 2 (Intermediate SQL)! Retrieve running-balance framing, LAG/LEAD growth math, (N-1) PRECEDING moving averages, ROWS vs RANGE, and the LAST_VALUE trap cleanly before stepping into Level 3.",
  objectives: [
    "Specify explicit ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW frames on cumulative ledgers",
    "Compute growth rates and day gaps cleanly across partitions with LAG and LEAD",
    "Size rolling moving-average frames accurately and handle LAST_VALUE without boundary truncation",
  ],
  ids: [
    "m10-running-totals",
    "m10-lag-lead-growth",
    "m10-moving-averages-frames",
    "m10-last-value-trap",
  ],
  notes: [
    "When OVER contains ORDER BY without an explicit frame, SQL defaults to RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW—merging ties! Prefer ROWS + tie-breaker.",
    "Use LAG/LEAD with PARTITION BY entity and NULLIF denominators for period-over-period % changes.",
    "N-day moving averages need `ROWS BETWEEN (N - 1) PRECEDING AND CURRENT ROW`; suppress incomplete warm-ups with COUNT(*) OVER (...) = N.",
    "Fix LAST_VALUE() silently returning CURRENT ROW via `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING` (or inverted `FIRST_VALUE`).",
  ],
  project: {
    short: "Daily orders trendboard: DoD growth, 3-day MA & cumulative revenue",
    block: {
      title: "Build a daily telemetry scorecard over ShopNova daily_orders",
      goal: "For Jan 1–8 in daily_orders, compute cumulative revenue, day-over-day growth % with LAG + NULLIF, and a full-window-only 3-day moving average of daily_orders.",
      requirements: [
        "Include `day`, `daily_orders`, and `revenue` sorted ascending by `day`",
        "Add `cum_rev` (`SUM(revenue) OVER (ORDER BY day ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)`)",
        "Add `dod_pct` (`100.0 * (revenue - LAG(revenue)...) / NULLIF(LAG(revenue)..., 0)`) rounded to 1 decimal",
        "Add `ma3_full` returning 3-day average daily_orders ONLY when `COUNT(*) OVER (3-day frame) = 3`",
      ],
      steps: [
        "Write explicit `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` for `cum_rev`.",
        "Subtract previous day's `LAG(revenue) OVER (ORDER BY day)` inside safe percentage formula.",
        "Guard `AVG(daily_orders) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)` with a matching `CASE WHEN COUNT(*) ... = 3`.",
      ],
      starter: {
        filename: "m09_daily_telemetry.sql",
        code: `SELECT day,
       daily_orders,
       revenue,
       ___ AS cum_rev,
       ___ AS dod_pct,
       CASE
         WHEN COUNT(*) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) = 3
         THEN ROUND(AVG(daily_orders) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2)
       END AS ma3_full
FROM daily_orders
ORDER BY day;`,
      },
      stretch: [
        "Also compute `peak_rev_so_far` vs overall period max using `LAST_VALUE(revenue) OVER (ORDER BY revenue ASC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING)`.",
        "Attach Maya Lin's days_between_orders cleanly on ShopNova `orders` with `LEAD`.",
      ],
      solution: {
        filename: "m09_daily_telemetry.sql",
        code: `SELECT day,
       daily_orders,
       revenue,
       SUM(revenue) OVER (ORDER BY day ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS cum_rev,
       ROUND(100.0 * (revenue - LAG(revenue) OVER (ORDER BY day)) / NULLIF(LAG(revenue) OVER (ORDER BY day), 0), 1) AS dod_pct,
       CASE
         WHEN COUNT(*) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) = 3
         THEN ROUND(AVG(daily_orders) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2)
       END AS ma3_full
FROM daily_orders
ORDER BY day;`,
        output: `day        | daily_orders | revenue | cum_rev | dod_pct | ma3_full
-----------+--------------+---------+---------+---------+---------
2025-01-01 |           10 |    1200 |    1200 | NULL    | NULL    
2025-01-02 |           14 |    1680 |    2880 |      40 | NULL    
2025-01-03 |           12 |    1440 |    4320 |   -14.3 |       12
2025-01-04 |           18 |    2160 |    6480 |      50 |    14.67
2025-01-05 |           16 |    1920 |    8400 |   -11.1 |    15.33
2025-01-06 |           20 |    2400 |   10800 |      25 |       18
2025-01-07 |           22 |    2640 |   13440 |      10 |    19.33
2025-01-08 |           17 |    2040 |   15480 |   -22.7 |    19.67`,
      },
      solutionNote:
        "All three time-series window metrics—running revenue, day-over-day growth, and 3-day warm-up-guarded smoothing—execute cleanly in a single scan of daily_orders!",
    },
  },
  real: {
    lead: "Misunderstood window frames cause three silent time-series bugs: tied-date double counting, off-by-one 8-day rolling averages, and broken LAST_VALUE lookups.",
    helpsTitle: "How Module 9 protects time-series KPIs",
    helps: [
      { title: "Deterministic bank balances", text: "Explicit ROWS + primary-key sort stops same-day postings from displaying combined peer totals." },
      { title: "Exact period deltas", text: "PARTITION BY buyer + LAG/LEAD computes repurchase latency without quadratic self-joins." },
      { title: "Honest moving averages", text: "6 PRECEDING AND CURRENT ROW enforces an exact 7-day sample instead of secretly pulling 8 days." },
    ],
    title: "The LAST_VALUE 'latest status' incident",
    text: [
      "A support SLA dashboard added `LAST_VALUE(ticket_status) OVER (PARTITION BY account_id ORDER BY created_at)` onto every ticket row expecting to display the account's current status.",
      "Every single row just echoed its own ticket's historical status! Nobody noticed until customers with RESOLVED accounts showed as OPEN on older rows—fixed permanently by adding `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`.",
    ],
    takeaway: "Either write full UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING with LAST_VALUE or flip ORDER BY inside FIRST_VALUE.",
    tryIt: [
      "Test `COUNT(*) OVER (ORDER BY order_total)` vs explicit `ROWS` across the three tied $149 ShopNova orders.",
      "Compare `LAST_VALUE` with and without `UNBOUNDED FOLLOWING` on customer 118.",
    ],
  },
  quiz: [
    q("concept", "When OVER includes ORDER BY with NO explicit frame clause, what default frame does SQL apply?", ["UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING", "RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW", "ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING", "CURRENT ROW ONLY"], 1, "Default framing ends at CURRENT ROW AND uses logical RANGE (merging peers)!"),
    q("concept", "How many physical rows does `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` include at most?", ["6 rows", "7 rows (6 preceding + current row)", "8 rows", "Unbounded"], 1, "Always subtract 1 (`N - 1 PRECEDING`) because CURRENT ROW already contributes 1 row."),
    q("concept", "Which value window function accesses the PREVIOUS row inside a partition?", ["LEAD()", "FIRST_VALUE()", "LAG()", "NTILE()"], 2, "LAG peaks backward; LEAD peaks forward."),
    q("concept", "What does `LAG(revenue)` return on row #1 of a partition when you pass only 1 argument?", ["0", "NULL", "Current revenue", "Syntax error"], 1, "Default fallback is NULL unless explicitly supplied as 3rd argument: `LAG(revenue, 1, 0)`."),
    q("concept", "Why does `LAST_VALUE(status) OVER (PARTITION BY customer_id ORDER BY order_date)` mistakenly echo each row's OWN status?", ["LAST_VALUE sorts backwards", "Default frame stops at CURRENT ROW, hiding every later row from LAST_VALUE!", "PARTITION BY resets ORDER BY", "Only Oracle supports LAST_VALUE"], 1, "Extend the frame end explicitly to `UNBOUNDED FOLLOWING`—or use reversed `FIRST_VALUE`."),
    q("concept", "How can you compute each buyer's latest order_total using `FIRST_VALUE` cleanly with NO frame clause needed?", ["ORDER BY order_date ASC", "Invert ordering: `FIRST_VALUE(order_total) OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC)`", "Wrap in MIN()", "Use NTILE(1)"], 1, "The very first row of a reversed DESC partition is ALWAYS inside UNBOUNDED PRECEDING."),
    q("concept", "What frame computes a centered 3-row average around each row?", ["ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING", "ROWS BETWEEN 2 PRECEDING AND CURRENT ROW", "ROWS BETWEEN CURRENT ROW AND 2 FOLLOWING", "ROWS BETWEEN 3 PRECEDING AND 3 FOLLOWING"], 0, "1 preceding + current + 1 following = 3 rows centered cleanly on current row."),
    qScenario("Three ShopNova orders (5005, 5009, 5017) tie at `order_total = 149`. A running count writes `COUNT(*) OVER (ORDER BY order_total)` without ROWS or tie-breaker.", "What count appears on row 5005 (the 4th row overall)?", ["4", "3", "6 (all three tied $149 rows jump simultaneously to 6 under default RANGE!)", "1"], 2, "Under omitted default RANGE, every peer with equal sort key gets combined into the running window immediately!"),
    qScenario("You run a running balance ledger across TrustBank Accounts 10 and 20, forgetting `PARTITION BY account_id` inside `OVER (ORDER BY txn_date, txn_id ...)`.", "What error spoils Account 20's opening balance?", ["Account 10's ending $150 balance carries straight into Account 20, reporting $1,150 instead of $1,000!", "Negatives vanish", "Overdraft drops rows", "Account 20 gets NULL"], 0, "Always partition balances cleanly by account_id."),
    qScenario("Finance requests '7-day moving average ONLY once a full 7 days of history exists; show NULL on days 1–6'.", "Which expression cleanly enforces a full 7-day sample?", ["`CASE WHEN day >= DATE '2025-01-07' ...` hard-coded", "`CASE WHEN COUNT(*) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) = 7 THEN AVG(...) OVER (same frame) END`", "`COALESCE(AVG(...), 7)`", "`HAVING COUNT(*) >= 7`"], 1, "Counting exact window frame size = 7 resets automatically per partition without hard-coded dates."),
    qScenario("You run `LAG(revenue, 1) OVER (ORDER BY day)` on an e-commerce table that skips days with zero sales (missing Sunday entirely).", "What does Monday's `prev_day` column hold?", ["NULL", "0", "Saturday's revenue—because `LAG` steps 1 PHYSICAL ROW back, NOT 1 calendar day!", "Throws date error"], 2, "Fill calendar gaps with a date spine first (Module 5) if missing days represent $0 days."),
    qScenario("To compute days until next order in PostgreSQL vs MySQL, someone pastes MySQL's `DATEDIFF(LEAD(order_date) OVER (...), order_date)` into PostgreSQL.", "What happens?", ["Works identically", "Fails in PostgreSQL (DATEDIFF doesn't exist; use `(LEAD(order_date) OVER (...) - order_date)`!)", "Returns months instead of days", "Subtracts in reverse"], 1, "PostgreSQL & Oracle subtract dates directly with `-` whereas MySQL uses `DATEDIFF(end, start)`."),
    q("advanced", "How does `RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW` in PostgreSQL handle a skipped Sunday differently from `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW`?", ["Both average 7 rows", "`RANGE` inspects calendar date distance <= 6 days even if Sunday is missing (averaging the 6 present days within 7 calendar days!), whereas `ROWS` reaches back an extra day earlier!", "RANGE crashes on gaps", "ROWS ignores ORDER BY"], 1, "`RANGE` bounds by sort-key interval distance; `ROWS` counts physical tuples."),
    q("advanced", "Notice `daily_orders` averages `20` orders on Jan 6 while cumulative sum is `10,800`. If a query puts `LAG(rev, 1, 0)` directly as the denominator of `% growth` without `NULLIF`, what crashes on Jan 1?", ["Negative growth %", "Divide-by-zero crash because `(1200 - 0) / 0` puts literal `0` into the divisor!", "Returns 100%", "NULL result"], 1, "Keep default `NULL` on LAG denominators or wrap `NULLIF(LAG(...), 0)` cleanly."),
    q("advanced", "Why does `NTH_VALUE(col, 2) OVER (ORDER BY ts)` suffer the exact same bug as `LAST_VALUE` on row 1 of every partition?", ["Row 1's default frame `[UNBOUNDED PRECEDING .. CURRENT ROW]` holds strictly 1 row—making `NTH_VALUE(..., 2)` return NULL on row 1 without `UNBOUNDED FOLLOWING`!", "NTH_VALUE isn't ANSI SQL", "Only works DESC", "Skips duplicates"], 0, "Any window lookup beyond the current row requires extending the frame end to UNBOUNDED FOLLOWING."),
  ],
  takeaways: [
    "Congratulations on completing Level 2 (Modules 5–9)! You now master advanced joins, CTEs, recursion, and every window function class.",
    "Always pair cumulative/moving windows with explicit ROWS bounds, partition keys, and tie-breakers.",
  ],
  next: {
    id: "m12-conversion-funnels",
    connection: "Enter Level 3 (Advanced SQL): build multi-stage conversion funnels, cohorts, and stickiness metrics.",
  },
});
