import { makeSqlPage, part, ul, sql } from "./_kit.js";

export default makeSqlPage({
  id: "m15-p02",
  number: 66,
  module: 15,
  kind: "project",
  eyebrow: "Module 15 · Project 18",
  title: "Project 18: Channel attribution funnel",
  subtitle: "Sessions, signups, and subscribers by acquisition channel.",
  minutes: 15,
  introduction: "Marketing wants to compare AdPulse conversion efficiency across channels.",
  objectives: ["Count distinct sessions, signups, and subscribers per channel"],
  sections: [
    part("brief", "Brief", "1. Requirements", [ul(["Columns: channel, sessions, signups, subscribers, signup_to_sub_pct"])]),
    part("solution", "Solution", "2. Worked solution", [
      sql("SELECT channel,\n       COUNT(DISTINCT session_id) AS sessions,\n       COUNT(DISTINCT CASE WHEN signed_up = 1 THEN user_id END) AS signups,\n       COUNT(DISTINCT CASE WHEN subscribed = 1 THEN user_id END) AS subscribers,\n       ROUND(100.0 * COUNT(DISTINCT CASE WHEN subscribed = 1 THEN user_id END) / NULLIF(COUNT(DISTINCT CASE WHEN signed_up = 1 THEN user_id END), 0), 2) AS signup_to_sub_pct\nFROM web_sessions\nGROUP BY channel\nORDER BY subscribers DESC;"),
    ]),
  ],
  takeaways: ["Use COUNT(DISTINCT ...) to avoid multi-session inflation."],
  next: { id: "m15-p03", label: "Project 3: ShopNova cohort retention matrix", connection: "Move on to Project 3." },
});
