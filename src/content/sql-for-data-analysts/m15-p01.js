import { makeSqlPage, part, ul, sql } from "./_kit.js";

export default makeSqlPage({
  id: "m15-p01",
  number: 59,
  module: 15,
  kind: "project",
  eyebrow: "Module 15 · Project 11",
  title: "Project 11: Multi-stage lead conversion funnel",
  subtitle: "Track LeadForge leads through opportunity and won stages.",
  minutes: 15,
  introduction: "Sales ops wants counts and stage-to-stage conversion rates from lead -> opportunity -> won.",
  objectives: ["Compute monotonic stage counts and safe conversion rates"],
  sections: [
    part("brief", "Brief", "1. Requirements", [ul(["Columns: leads, opportunities, won, opp_rate_pct, win_rate_pct"])]),
    part("solution", "Solution", "2. Worked solution", [
      sql("WITH counts AS (\n  SELECT COUNT(*) AS leads,\n         SUM(CASE WHEN stage IN ('opportunity','won') THEN 1 ELSE 0 END) AS opportunities,\n         SUM(CASE WHEN stage = 'won' THEN 1 ELSE 0 END) AS won\n  FROM lead_stages\n)\nSELECT leads, opportunities, won,\n       ROUND(100.0 * opportunities / NULLIF(leads, 0), 2) AS opp_rate_pct,\n       ROUND(100.0 * won / NULLIF(opportunities, 0), 2) AS win_rate_pct\nFROM counts;"),
    ]),
  ],
  takeaways: ["Always guard funnel denominators with NULLIF(..., 0)."],
  next: { id: "m15-p02", label: "Project 2: Channel attribution funnel", connection: "Move on to Project 2." },
});
