import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m12-conversion-funnels",
  number: 53,
  module: 12,
  title: "Lead and channel conversion funnels",
  subtitle: "Measuring stage-to-stage drop-off and channel conversion rates.",
  minutes: 15,
  introduction: "Growth teams track users from session -> signup -> subscriber (or lead -> opportunity -> won). Use conditional counts and NULLIF(..., 0) to compute stage-to-stage conversion.",
  objectives: ["Count distinct users per funnel stage", "Compute step-over-step conversion rates"],
  parts: [
    part("funnel", "Funnels", "1. Channel conversion funnel", [
      p("Standard SQL across PostgreSQL, MySQL 8.0+, and Oracle:"),
      sql("SELECT channel,\n       COUNT(DISTINCT session_id) AS sessions,\n       COUNT(DISTINCT CASE WHEN signed_up = 1 THEN user_id END) AS signups,\n       ROUND(100.0 * COUNT(DISTINCT CASE WHEN signed_up = 1 THEN user_id END) / NULLIF(COUNT(DISTINCT session_id), 0), 2) AS signup_rate_pct\nFROM web_sessions\nGROUP BY channel\nORDER BY sessions DESC;"),
    ]),
  ],
  mistakes: [warn("Monotonicity check", "In a strict sequential funnel, each stage count must be <= the previous stage. If a later stage is larger, check for users skipping stages or dirty tracking.")],
  exercises: [
    ex("m12-l1-ex1", "predict", "Funnel monotonicity", "In a strict funnel (sessions -> signups -> subscribers), what should be true of the counts?", "sessions >= signups >= subscribers", "sessions >= signups >= subscribers", ["Counts decrease down the funnel."], "sessions >= signups >= subscribers", "Each stage is a subset of the previous."),
    ex("m12-l1-ex2", "fix", "Safe funnel rate", "Fix division by zero when sessions = 0.", "100.0 * signups / sessions", "NULLIF(sessions, 0)", ["Wrap sessions in NULLIF(sessions, 0)."], "ROUND(100.0 * signups / NULLIF(sessions, 0), 2)", "Prevents zero-division."),
    ex("m12-l1-ex3", "complete", "Distinct users", "Count distinct users who subscribed.", "COUNT(___ CASE WHEN subscribed = 1 THEN user_id END)", "DISTINCT", ["Use COUNT(DISTINCT ...)."], "COUNT(DISTINCT CASE WHEN subscribed = 1 THEN user_id END)", "Avoids double-counting repeat sessions."),
    ex("m12-l1-ex4", "build", "Lead funnel", "Count leads, opportunities, and won deals from lead_stages.", "SELECT COUNT(*) AS leads, SUM(CASE WHEN stage IN ('opportunity','won') THEN 1 ELSE 0 END) AS opps, SUM(CASE WHEN stage = 'won' THEN 1 ELSE 0 END) AS won FROM lead_stages;", "3-stage funnel", ["Use conditional SUM."], "SELECT COUNT(*) AS leads, SUM(CASE WHEN stage IN ('opportunity','won') THEN 1 ELSE 0 END) AS opps, SUM(CASE WHEN stage = 'won' THEN 1 ELSE 0 END) AS won FROM lead_stages;", "Counts each funnel stage."),
    ex("m12-l1-ex5", "build", "Win rate", "Compute won / NULLIF(opps, 0) as a percentage.", "ROUND(100.0 * won / NULLIF(opps, 0), 2)", "win_rate_pct", ["Divide won by opps."], "SELECT ROUND(100.0 * won / NULLIF(opps, 0), 2) AS win_rate_pct FROM funnel;", "Measures opportunity-to-won conversion."),
    ex("m12-l1-ex6", "challenge", "Reconcile funnel totals", "How do you verify channel funnel totals?", "SUM(sessions) across channels = COUNT(DISTINCT session_id) overall", "Channel totals should reconcile to the overall table total.", ["Check for NULL channels."], "SELECT COUNT(DISTINCT session_id) FROM web_sessions;", "Always reconcile."),
  ],
  takeaways: ["Use COUNT(DISTINCT CASE WHEN ... END) and NULLIF(..., 0) for funnels."],
  next: { id: "m12-cohort-assignment", label: "Lesson 2: Cohort assignment", connection: "Assign each customer to their first-order month." },
});
