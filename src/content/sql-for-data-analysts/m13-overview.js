import { overview, p, lead, ol, t, note } from "./_kit.js";

export default overview({
  id: "m13-overview",
  module: 11,
  title: "Module 11: RFM, Sessionisation, and Gaps & Islands",
  subtitle: "Customer segmentation (RFM), 30-minute clickstream sessionisation, consecutive streaks, and bank ledgers.",
  minutes: 5,
  introduction:
    "Senior analytics interviews consistently test four multi-CTE window patterns: RFM segmentation, clickstream session stitching, consecutive-day Gaps & Islands, and idempotent financial running balances. Module 11 implements all four on live datasets.",
  objectives: [
    "Score customers into 1–5 Recency, Frequency, Monetary quintiles and CRM segments",
    "Stitch raw AdPulse clickstream events into discrete sessions using a 30-minute inactivity rule",
    "Detect consecutive active streaks via LAG-diff islands or DATE - ROW_NUMBER() anchors",
    "Deduplicate webhook retries before calculating TrustBank running balances and overdrafts",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "Where this module fits",
      blocks: [
        lead(
          "Building on Module 10's funnels and cohorts, Module 11 tackles multi-layer state tracking across time windows using ShopNova, AdPulse web_events, and TrustBank transactions.",
        ),
        {
          type: "pages",
          ids: ["m12-review"],
          notes: ["Confirm Module 10 retention and CTE fluency before starting these behavioural patterns."],
        },
      ],
    },
    {
      id: "lessons",
      short: "The lessons",
      title: "What is in the module",
      minutes: 2,
      blocks: [
        p("Four intensive behavioural-SQL patterns frequently tested in senior analyst take-home exercises:"),
        {
          type: "pages",
          ids: [
            "m13-rfm-scoring",
            "m13-sessionisation",
            "m13-gaps-and-islands",
            "m13-dedupe-and-running-balance",
            "m13-review",
            "m13-interview",
          ],
          notes: [
            "Combine Recency, Frequency, and Spend with NTILE quintiles into CRM Champions vs At Risk.",
            "Compare PostgreSQL INTERVAL, MySQL TIMESTAMPDIFF, and Oracle * 1440 for 30-minute sessions.",
            "Group consecutive buying days cleanly using Gaps & Islands across all dialects.",
            "Strip duplicate transaction retries first and catch TrustBank account 10's overdraft date.",
            "Module recap, mini project, real-world fraud/streak case study, and 15-question quiz.",
            "Twelve behavioural-analytics SQL interview questions covering RFM, sessions, streaks, and ledgers.",
          ],
        },
      ],
    },
    {
      id: "how",
      short: "How to work",
      title: "How to work through it",
      minutes: 2,
      blocks: [
        ol([
          t("Separate steps cleanly in CTEs", "Never nest LAG inside SUM() OVER (...)—compute flags in CTE 1, accumulate state in CTE 2, aggregate in SELECT."),
          t("Deduplicate dates BEFORE Gaps & Islands", "Two events on the same day break ROW_NUMBER() subtraction unless DISTINCT dates are enforced first."),
          t("Always run dedupe BEFORE running balance", "Retry transactions like 7002 corrupt running overdraft dates if not cleared first."),
        ]),
        note(
          "Watch timestamp difference dialects",
          "PostgreSQL compares > INTERVAL '30 minutes', MySQL calls TIMESTAMPDIFF(MINUTE, a, b) > 30, and Oracle multiplies day differences by 1440.",
        ),
      ],
    },
  ],
  takeaways: [
    "SQL forbids nesting one window function inside another—use two sequential CTE stages.",
    "Always deduplicate timestamps/dates cleanly before computing consecutive streaks or bank balances.",
  ],
  next: {
    id: "m13-rfm-scoring",
    connection: "Segment ShopNova buyers into Champions, Loyal, and At-Risk tiers via RFM quintile scoring.",
  },
});
