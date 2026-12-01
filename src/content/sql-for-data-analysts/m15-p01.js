import { project, p, sql } from "./_kit.js";

export default project({
  id: "m15-p01",
  number: 59,
  module: 15,
  projectNo: 11,
  title: "Project 11: Multi-stage lead conversion funnel",
  subtitle: "Convert LeadForge current-stage snapshots into strictly monotone channel conversion rates and won value.",
  minutes: 25,
  introduction:
    "RevOps wants to benchmark conversion efficiency across B2B lead channels (`organic`, `paid_search`, `referral`, `outbound`) inside LeadForge `lead_stages`. Because rows record ONLY a deal's latest stage, cumulative stage logic keeps opportunities >= won strictly true.",
  objectives: [
    "Roll hierarchical stages cumulatively (`leads >= opps >= won`) per channel",
    "Compute safe step-to-step conversion percentages (`lead_to_opp_pct`, `opp_to_win_pct`) with NULLIF",
    "Aggregate won deal value alongside pipeline volume cleanly",
  ],
  plan: [
    p("Revisit cumulative funnel construction and safe percentages from Level 3:"),
    {
      type: "pages",
      ids: ["m12-conversion-funnels", "m03-conditional-aggregation"],
      notes: [
        "Treat `'won'` rows as having cleared both `'lead'` and `'opportunity'`.",
        "Guard step denominators against zero using NULLIF(..., 0).",
      ],
    },
  ],
  project: {
    title: "Build a LeadForge sales-channel conversion funnel",
    goal: "Calculate `leads`, cumulative `opps`, `won`, `won_value`, `lead_to_opp_pct`, and `opp_to_win_pct` per channel sorted descending by won_value.",
    requirements: [
      "CTE `funnel`: count total `leads`, `SUM(CASE WHEN stage IN ('opportunity', 'won') THEN 1 ELSE 0 END) AS opps`, `SUM(CASE WHEN stage = 'won' THEN 1 ELSE 0 END) AS won`, and `won_value` grouped by `channel`",
      "Outer SELECT: compute `ROUND(100.0 * opps / NULLIF(leads, 0), 1)` and `ROUND(100.0 * won / NULLIF(opps, 0), 1)`",
      "Verify `leads >= opps >= won` monotonically on EVERY channel row",
      "Sort descending by `won_value DESC, leads DESC`",
    ],
    steps: [
      "Group `lead_stages` by `channel` inside CTE `funnel`.",
      "Compute inclusive stage counts using `IN ('opportunity', 'won')` for opportunities.",
      "Calculate step rates outside with `NULLIF` and inspect zero-win `'outbound'` safely.",
    ],
    starter: {
      filename: "p11_leadforge_funnel.sql",
      code: `WITH funnel AS (
  SELECT channel,
         COUNT(*) AS leads,
         ___ AS opps,
         ___ AS won,
         SUM(CASE WHEN stage = 'won' THEN deal_value ELSE 0 END) AS won_value
  FROM lead_stages
  GROUP BY channel
)
SELECT channel, leads, opps, won, won_value,
       ROUND(100.0 * opps / NULLIF(leads, 0), 1) AS lead_to_opp_pct,
       ROUND(100.0 * won / NULLIF(opps, 0), 1) AS opp_to_win_pct
FROM funnel
ORDER BY won_value DESC, leads DESC;`,
    },
    stretch: [
      "Compute overall end-to-end `lead_to_win_pct` (`100.0 * won / NULLIF(leads, 0)`) and average won deal size (`1.0 * won_value / NULLIF(won, 0)`).",
      "Add a company-wide `ALL CHANNELS` summary line below the table using UNION ALL.",
    ],
    solution: {
      filename: "p11_leadforge_funnel.sql",
      code: `WITH funnel AS (
  SELECT channel,
         COUNT(*) AS leads,
         SUM(CASE WHEN stage IN ('opportunity', 'won') THEN 1 ELSE 0 END) AS opps,
         SUM(CASE WHEN stage = 'won' THEN 1 ELSE 0 END) AS won,
         SUM(CASE WHEN stage = 'won' THEN deal_value ELSE 0 END) AS won_value
  FROM lead_stages
  GROUP BY channel
)
SELECT channel, leads, opps, won, won_value,
       ROUND(100.0 * opps / NULLIF(leads, 0), 1) AS lead_to_opp_pct,
       ROUND(100.0 * won / NULLIF(opps, 0), 1) AS opp_to_win_pct
FROM funnel
ORDER BY won_value DESC, leads DESC;`,
      output: `channel     | leads | opps | won | won_value | lead_to_opp_pct | opp_to_win_pct
------------+-------+------+-----+-----------+-----------------+---------------
referral    |     2 |    2 |   1 |     18000 |             100 |             50
paid_search |     3 |    1 |   1 |     15000 |            33.3 |            100
organic     |     3 |    2 |   1 |     12000 |            66.7 |             50
outbound    |     2 |    1 |   0 |         0 |              50 |              0`,
    },
    solutionNote:
      "Works identically across PostgreSQL, MySQL, and Oracle! Every channel obeys `leads >= opps >= won`, and referral closes the highest won contract value ($18k).",
  },
  extend: [
    "Move onto AdPulse clickstream attribution in Project 12 to contrast user-level vs session-level funnel metrics.",
  ],
  takeaways: [
    "Always build current-state funnel steps cumulatively downward.",
    "Check every conversion numerator/denominator pair against zero cleanly via NULLIF.",
  ],
  references: [
    {
      title: "PostgreSQL Conditional Expressions Reference",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/functions-conditional.html",
      note: "CASE expressions inside analytical aggregates.",
    },
  ],
  next: {
    id: "m15-p02",
    connection: "Move on to Project 12 to build an AdPulse multi-channel web attribution funnel.",
  },
});
