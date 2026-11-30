import { makeSqlPage, part, ul, sqlTabs } from "./_kit.js";

export default makeSqlPage({
  id: "m15-p06",
  number: 22,
  module: 15,
  kind: "project",
  eyebrow: "Module 15 · Project 22",
  title: "Project 22: AdPulse clickstream sessionisation",
  subtitle: "Group AdPulse web events into 30-minute sessions.",
  minutes: 15,
  introduction: "Product analytics needs session IDs assigned to raw web_events whenever a gap exceeds 30 minutes.",
  objectives: ["Use LAG(event_time) + running SUM(is_new)"],
  sections: [
    part("brief", "Brief", "1. Requirements", [ul(["Columns: user_id, event_time, session_number"])]),
    part("solution", "Solution", "2. Worked solution", [
      sqlTabs(
        { type: "code", lang: "sql", code: "WITH f AS (SELECT user_id, event_time, CASE WHEN event_time - LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time) > INTERVAL '30 minutes' OR LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time) IS NULL THEN 1 ELSE 0 END AS is_new FROM web_events)\nSELECT user_id, event_time, SUM(is_new) OVER (PARTITION BY user_id ORDER BY event_time ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS session_number FROM f;" },
        { type: "code", lang: "sql", code: "WITH f AS (SELECT user_id, event_time, CASE WHEN TIMESTAMPDIFF(MINUTE, LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time), event_time) > 30 OR LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time) IS NULL THEN 1 ELSE 0 END AS is_new FROM web_events)\nSELECT user_id, event_time, SUM(is_new) OVER (PARTITION BY user_id ORDER BY event_time ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS session_number FROM f;" },
        { type: "code", lang: "sql", code: "WITH f AS (SELECT user_id, event_time, CASE WHEN (event_time - LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time)) * 1440 > 30 OR LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time) IS NULL THEN 1 ELSE 0 END AS is_new FROM web_events)\nSELECT user_id, event_time, SUM(is_new) OVER (PARTITION BY user_id ORDER BY event_time ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS session_number FROM f;" },
      ),
    ]),
  ],
  takeaways: ["Sessionisation = LAG() gap flag + running SUM()."],
  next: { id: "m15-p07", label: "Project 7: Consecutive-day order streaks (gaps & islands)", connection: "Move on to Project 7." },
});
