import { lesson, part, p, sql, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m12-conversion-funnels",
  number: 37,
  module: 10,
  title: "Lead and channel conversion funnels",
  subtitle: "Cumulative stage qualification, session vs user grain, and monotone step-to-step conversion rates.",
  minutes: 15,
  introduction:
    "In LeadForge lead_stages, deals only store their CURRENT stage ('lead', 'opportunity', or 'won'). A plain GROUP BY stage undercounts leads—because every 'won' deal ALSO entered as a lead and qualified as an opportunity first! Conditional cumulative aggregation builds an honest funnel.",
  objectives: [
    "Roll hierarchical lifecycle stages cumulatively upward (leads >= opps >= won)",
    "Calculate step-to-step and end-to-end conversion percentages safely using NULLIF",
    "Distinguish session-level funnels from distinct user-level funnels in AdPulse",
  ],
  parts: [
    part("funnels", "Cumulative funnels", "1. Building monotone conversion funnels", [
      p(
        "Notice LeadForge stores current state per lead_id: won deals ALREADY cleared lead and opportunity! Using IN ('opportunity', 'won') ensures step counts stay monotonically non-increasing across stages:",
      ),
      sql(
        `WITH funnel AS (
  SELECT COUNT(*) AS leads,
         SUM(CASE WHEN stage IN ('opportunity', 'won') THEN 1 ELSE 0 END) AS opps,
         SUM(CASE WHEN stage = 'won' THEN 1 ELSE 0 END) AS won,
         SUM(CASE WHEN stage = 'won' THEN deal_value ELSE 0 END) AS won_value
  FROM lead_stages
)
SELECT leads,
       opps,
       won,
       ROUND(100.0 * opps / NULLIF(leads, 0), 1) AS lead_to_opp_pct,
       ROUND(100.0 * won / NULLIF(opps, 0), 1) AS opp_to_won_pct,
       ROUND(100.0 * won / NULLIF(leads, 0), 1) AS overall_win_pct
FROM funnel;`,
        {
          output: `leads | opps | won | lead_to_opp_pct | opp_to_won_pct | overall_win_pct
------+------+-----+-----------------+----------------+----------------
   10 |    6 |   3 |              60 |             50 |              30`,
        },
      ),
      under("Auditing funnel health in AdPulse web_sessions", [
        p(
          "In AdPulse, 11 sessions represent 11 distinct user_ids (`COUNT(DISTINCT user_id)`). Whenever traffic logs contain repeat sessions from the same user, choose consciously: conversion-per-visit counts `session_id`, whereas onboarding funnel conversion MUST count `COUNT(DISTINCT CASE WHEN signed_up = 1 THEN user_id END)` so 5 page refreshes don't double-count one signup.",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Using GROUP BY stage for funnel stage counts",
      "GROUP BY stage treats stages as mutually exclusive bins (telling stakeholders 4 leads -> 3 opps -> 3 won = 75% lead-to-opp!). Cumulative flags (CASE WHEN stage IN ('opportunity', 'won')) restore true funnel monotonicity (10 -> 6 -> 3).",
    ),
    warn(
      "Forgetting NULLIF in small channel slices",
      "Look at AdPulse 'social': 0 subscribers out of 2 sessions, and an emerging channel might have 0 signups -> 0 subscribers! Guard every step denominator with NULLIF(step_cnt, 0).",
    ),
  ],
  exercises: [
    ex(
      "m12-l1-ex1",
      "predict",
      "Funnel monotonicity check",
      "In a strict ordered funnel over AdPulse web_sessions (`sessions -> signups -> subscribers`), check each step count across all 11 sessions—does monotonicity hold cleanly (`sessions >= signups >= subscribers`)?",
      "SELECT COUNT(*) AS sessions,\n       SUM(signed_up) AS signups,\n       SUM(subscribed) AS subscribers\nFROM web_sessions;",
      `sessions | signups | subscribers
---------+---------+------------
      11 |       8 |           4`,
      ["Every subscriber first signed up (11 >= 8 >= 4)."],
      "SELECT COUNT(*) AS sessions,\n       SUM(signed_up) AS signups,\n       SUM(subscribed) AS subscribers\nFROM web_sessions;",
      "11 sessions -> 8 signups -> 4 subscribers obeys strict monotonic decay cleanly; if subscribers ever exceeded signups, it would reveal broken tracking!",
    ),
    ex(
      "m12-l1-ex2",
      "fix",
      "Fix zero-division on empty signups",
      "Suppose an emerging channel has 0 signups (`NULLIF` missing below). Fix the signup-to-subscription ratio on web_sessions grouped by channel so zero-signup slices return NULL cleanly.",
      "SELECT channel,\n       SUM(signed_up) AS signups,\n       SUM(subscribed) AS subs,\n       ROUND(100.0 * SUM(subscribed) / SUM(signed_up), 1) AS signup_to_sub_pct\nFROM web_sessions\nGROUP BY channel\nORDER BY channel;",
      `channel     | signups | subs | signup_to_sub_pct
------------+---------+------+------------------
organic     |       2 |    1 |                50
paid_search |       3 |    1 |              33.3
referral    |       2 |    2 |               100
social      |       1 |    0 |                 0`,
      ["Wrap SUM(signed_up) in NULLIF(SUM(signed_up), 0)."],
      "SELECT channel,\n       SUM(signed_up) AS signups,\n       SUM(subscribed) AS subs,\n       ROUND(100.0 * SUM(subscribed) / NULLIF(SUM(signed_up), 0), 1) AS signup_to_sub_pct\nFROM web_sessions\nGROUP BY channel\nORDER BY channel;",
      "Guarding denominators with NULLIF prevents sudden channel breakdowns on new channels with 0 signups.",
    ),
    ex(
      "m12-l1-ex3",
      "complete",
      "Count distinct subscribed users",
      "Complete the expression using COUNT(DISTINCT CASE WHEN ...) so multiple sessions from one subscribed user count strictly as 1 customer.",
      "SELECT COUNT(DISTINCT user_id) AS users,\n       COUNT(DISTINCT CASE WHEN signed_up = 1 THEN user_id END) AS signup_users,\n       ___ AS subscribed_users\nFROM web_sessions;",
      `users | signup_users | subscribed_users
------+--------------+-----------------
   11 |            8 |                4`,
      ["Wrap CASE WHEN subscribed = 1 THEN user_id END inside COUNT(DISTINCT ...)."],
      "SELECT COUNT(DISTINCT user_id) AS users,\n       COUNT(DISTINCT CASE WHEN signed_up = 1 THEN user_id END) AS signup_users,\n       COUNT(DISTINCT CASE WHEN subscribed = 1 THEN user_id END) AS subscribed_users\nFROM web_sessions;",
      "Omitting ELSE 0 lets COUNT skip unmatched users cleanly and deduplicate per user_id.",
    ),
    ex(
      "m12-l1-ex4",
      "build",
      "Cumulative lead conversion funnel by channel",
      "On lead_stages, count cumulative leads (`COUNT(*)`), opps (`stage IN ('opportunity', 'won')`), and won (`stage = 'won'`) grouped by channel, sorted descending by won then leads.",
      "SELECT channel,\n       COUNT(*) AS leads,\n       ___ AS opps,\n       ___ AS won\nFROM lead_stages\nGROUP BY channel\nORDER BY won DESC, leads DESC, channel ASC;",
      `channel     | leads | opps | won
------------+-------+------+----
organic     |     3 |    2 |   1
paid_search |     3 |    1 |   1
referral    |     2 |    2 |   1
outbound    |     2 |    1 |   0`,
      ["Use SUM(CASE WHEN stage IN ('opportunity', 'won') THEN 1 ELSE 0 END) for cumulative opps."],
      "SELECT channel,\n       COUNT(*) AS leads,\n       SUM(CASE WHEN stage IN ('opportunity', 'won') THEN 1 ELSE 0 END) AS opps,\n       SUM(CASE WHEN stage = 'won' THEN 1 ELSE 0 END) AS won\nFROM lead_stages\nGROUP BY channel\nORDER BY won DESC, leads DESC, channel ASC;",
      "Each channel now reflects inclusive funnel progression (referral closes 100% lead->opp, 50% opp->win).",
    ),
    ex(
      "m12-l1-ex5",
      "build",
      "Win rate percentage from funnel CTE",
      "Wrap the LeadForge cumulative stage counts in a funnel CTE and calculate opp-to-won percentage (`win_rate_pct`) per channel rounded to 1 decimal.",
      "WITH funnel AS (\n  SELECT channel,\n         SUM(CASE WHEN stage IN ('opportunity', 'won') THEN 1 ELSE 0 END) AS opps,\n         SUM(CASE WHEN stage = 'won' THEN 1 ELSE 0 END) AS won\n  FROM lead_stages\n  GROUP BY channel\n)\nSELECT channel, opps, won,\n       ___ AS win_rate_pct\nFROM funnel\nORDER BY win_rate_pct DESC, channel ASC;",
      `channel     | opps | won | win_rate_pct
------------+------+-----+-------------
paid_search |    1 |   1 |          100
organic     |    2 |   1 |           50
referral    |    2 |   1 |           50
outbound    |    1 |   0 |            0`,
      ["Compute ROUND(100.0 * won / NULLIF(opps, 0), 1)."],
      "WITH funnel AS (\n  SELECT channel,\n         SUM(CASE WHEN stage IN ('opportunity', 'won') THEN 1 ELSE 0 END) AS opps,\n         SUM(CASE WHEN stage = 'won' THEN 1 ELSE 0 END) AS won\n  FROM lead_stages\n  GROUP BY channel\n)\nSELECT channel, opps, won,\n       ROUND(100.0 * won / NULLIF(opps, 0), 1) AS win_rate_pct\nFROM funnel\nORDER BY win_rate_pct DESC, channel ASC;",
      "Chaining funnel CTE -> rate calculation keeps division math crisp and readable.",
    ),
    ex(
      "m12-l1-ex6",
      "challenge",
      "Reconcile channel sessions back to table total",
      "Build a per-channel web_sessions funnel and confirm with a SUM(...) OVER () reconciliation column (`total_sessions_check`) that every slice sums back cleanly to all 11 sessions.",
      "WITH chan_funnel AS (\n  SELECT channel,\n         COUNT(DISTINCT session_id) AS sessions,\n         SUM(subscribed) AS subscribers\n  FROM web_sessions\n  GROUP BY channel\n)\nSELECT channel, sessions, subscribers,\n       ___ AS total_sessions_check\nFROM chan_funnel\nORDER BY sessions DESC, channel ASC;",
      `channel     | sessions | subscribers | total_sessions_check
------------+----------+-------------+---------------------
paid_search |        4 |           1 |                   11
organic     |        3 |           1 |                   11
referral    |        2 |           2 |                   11
social      |        2 |           0 |                   11`,
      ["Add SUM(sessions) OVER () AS total_sessions_check."],
      "WITH chan_funnel AS (\n  SELECT channel,\n         COUNT(DISTINCT session_id) AS sessions,\n         SUM(subscribed) AS subscribers\n  FROM web_sessions\n  GROUP BY channel\n)\nSELECT channel, sessions, subscribers,\n       SUM(sessions) OVER () AS total_sessions_check\nFROM chan_funnel\nORDER BY sessions DESC, channel ASC;",
      "Window totals alongside group slices confirm 4 + 3 + 2 + 2 = 11 with zero dropped attribution rows.",
    ),
  ],
  takeaways: [
    "Count cumulative progression in current-status tables using IN ('mid', 'final') rather than exclusive GROUP BY.",
    "Always pick between session grain and COUNT(DISTINCT user_id) grain deliberately.",
  ],
  references: [
    {
      title: "PostgreSQL Conditional Aggregate Pattern",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/functions-conditional.html",
      note: "CASE expressions inside SUM and COUNT(DISTINCT).",
    },
    {
      title: "Mode Analytics Funnel Analysis SQL Guide",
      author: "Mode Documentation",
      url: "https://mode.com/sql-tutorial/sql-funnels/",
      note: "Session-based vs user-based conversion funnels.",
    },
  ],
  next: {
    id: "m12-cohort-assignment",
    connection: "Assign each customer cleanly to a single first-purchase cohort month across PostgreSQL, MySQL, and Oracle.",
  },
});
