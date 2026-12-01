import { project, p, sql } from "./_kit.js";

export default project({
  id: "m15-p02",
  number: 60,
  module: 15,
  projectNo: 12,
  title: "Project 12: Channel attribution funnel",
  subtitle: "Measure distinct AdPulse sessions, signed-up users, subscribers, and signup-to-paid conversion by channel.",
  minutes: 25,
  introduction:
    "Growth marketing needs to compare AdPulse channel efficiency across `organic`, `paid_search`, `referral`, and `social`. Counting `DISTINCT user_id` on downstream milestones ensures repeat visits never inflate user signup or paid subscription conversions.",
  objectives: [
    "Aggregate distinct session volume cleanly alongside distinct converted user counts",
    "Avoid 100%-div-0 crashes on channels with 0 signups using NULLIF",
    "Rank marketing channels by paid subscriber yield and end-to-end efficiency",
  ],
  plan: [
    p("Review web conversion grain and conditional DISTINCT expressions:"),
    {
      type: "pages",
      ids: ["m12-conversion-funnels", "m02-casting-and-rounding"],
      notes: [
        "Distinguish session grain from user conversion grain via COUNT(DISTINCT CASE ...).",
        "Compute rounded percentage rates safely across zero counts.",
      ],
    },
  ],
  project: {
    title: "Compare AdPulse channel conversion from visit -> signup -> subscriber",
    goal: "Report per-channel sessions, distinct signups, distinct subscribers, visit-to-signup %, and signup-to-subscriber % across `web_sessions`.",
    requirements: [
      "Count `COUNT(DISTINCT session_id) AS sessions`",
      "Count `COUNT(DISTINCT CASE WHEN signed_up = 1 THEN user_id END) AS signups`",
      "Count `COUNT(DISTINCT CASE WHEN subscribed = 1 THEN user_id END) AS subscribers`",
      "Compute `signup_to_sub_pct` rounded to 1 decimal, guarding divisor with NULLIF",
    ],
    steps: [
      "Group `web_sessions` by `channel` cleanly inside CTE `chan`.",
      "Compute `visit_to_signup_pct` and `signup_to_sub_pct` in outer SELECT promoted by `100.0 *`.",
      "Sort descending by `subscribers DESC, sessions DESC`.",
    ],
    starter: {
      filename: "p12_channel_attribution_funnel.sql",
      code: `WITH chan AS (
  SELECT channel,
         COUNT(DISTINCT session_id) AS sessions,
         ___ AS signups,
         ___ AS subscribers
  FROM web_sessions
  GROUP BY channel
)
SELECT channel, sessions, signups, subscribers,
       ROUND(100.0 * signups / NULLIF(sessions, 0), 1) AS visit_to_signup_pct,
       ROUND(100.0 * subscribers / NULLIF(signups, 0), 1) AS signup_to_sub_pct
FROM chan
ORDER BY subscribers DESC, sessions DESC;`,
    },
    stretch: [
      "Join `web_sessions` findings conceptually against ShopNova `customers.channel` LTV to see if `referral` wins on both paid conversion AND long-term LTV.",
      "Check overall AdPulse conversion across all channels combined (`11 -> 8 -> 4`).",
    ],
    solution: {
      filename: "p12_channel_attribution_funnel.sql",
      code: `WITH chan AS (
  SELECT channel,
         COUNT(DISTINCT session_id) AS sessions,
         COUNT(DISTINCT CASE WHEN signed_up = 1 THEN user_id END) AS signups,
         COUNT(DISTINCT CASE WHEN subscribed = 1 THEN user_id END) AS subscribers
  FROM web_sessions
  GROUP BY channel
)
SELECT channel, sessions, signups, subscribers,
       ROUND(100.0 * signups / NULLIF(sessions, 0), 1) AS visit_to_signup_pct,
       ROUND(100.0 * subscribers / NULLIF(signups, 0), 1) AS signup_to_sub_pct
FROM chan
ORDER BY subscribers DESC, sessions DESC;`,
      output: `channel     | sessions | signups | subscribers | visit_to_signup_pct | signup_to_sub_pct
------------+----------+---------+-------------+---------------------+------------------
referral    |        2 |       2 |           2 |                 100 |               100
paid_search |        4 |       3 |           1 |                  75 |              33.3
organic     |        3 |       2 |           1 |                66.7 |                50
social      |        2 |       1 |           0 |                  50 |                 0`,
    },
    solutionNote:
      "Works identically across PostgreSQL, MySQL, and Oracle! Notice `referral` converts 100% end-to-end while `paid_search` drives the largest top-of-funnel session volume (4 visits) at lower paid efficiency (33.3%).",
  },
  extend: [
    "Measure user time-to-checkout cleanly on AdPulse clickstreams using `web_events` LAG window sessionisation.",
  ],
  takeaways: [
    "Never sum raw indicator flags across repeated user sessions without confirming distinct user grain.",
    "Track both step-efficiency AND raw volume so small niche channels don't skew budget decisions.",
  ],
  references: [
    {
      title: "MySQL 8.0 COUNT(DISTINCT) with CASE",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/aggregate-functions.html",
      note: "Counting distinct conditional users cleanly.",
    },
  ],
  next: {
    id: "m15-p03",
    connection: "Move on to Project 13 to generate a full ShopNova monthly cohort retention table.",
  },
});
