import { lesson, part, p, sqlTabs, warn, ex } from "./_kit.js";

export default lesson({
  id: "m13-sessionisation",
  number: 58,
  module: 13,
  title: "30-minute web sessionisation",
  subtitle: "Grouping user events into sessions using LAG and a running SUM.",
  minutes: 15,
  introduction: "Web analytics events arrive as a stream of timestamps. A gap of more than 30 minutes since the user's previous event starts a new session.",
  objectives: ["Detect >30-minute gaps with LAG(event_time)", "Assign session_number with a running SUM(is_new_session)"],
  parts: [
    part("session", "Sessionisation", "1. 30-minute sessionisation across dialects", [
      p("Flag new sessions with 1, then take a running SUM() per user:"),
      sqlTabs(
        { type: "code", lang: "sql", code: "WITH flagged AS (\n  SELECT user_id, event_time,\n         CASE WHEN event_time - LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time) > INTERVAL '30 minutes'\n                OR LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time) IS NULL\n              THEN 1 ELSE 0 END AS is_new\n  FROM web_events\n)\nSELECT user_id, event_time,\n       SUM(is_new) OVER (PARTITION BY user_id ORDER BY event_time ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS session_number\nFROM flagged;" },
        { type: "code", lang: "sql", code: "WITH flagged AS (\n  SELECT user_id, event_time,\n         CASE WHEN TIMESTAMPDIFF(MINUTE, LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time), event_time) > 30\n                OR LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time) IS NULL\n              THEN 1 ELSE 0 END AS is_new\n  FROM web_events\n)\nSELECT user_id, event_time,\n       SUM(is_new) OVER (PARTITION BY user_id ORDER BY event_time ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS session_number\nFROM flagged;" },
        { type: "code", lang: "sql", code: "WITH flagged AS (\n  SELECT user_id, event_time,\n         CASE WHEN (event_time - LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time)) * 1440 > 30\n                OR LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time) IS NULL\n              THEN 1 ELSE 0 END AS is_new\n  FROM web_events\n)\nSELECT user_id, event_time,\n       SUM(is_new) OVER (PARTITION BY user_id ORDER BY event_time ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS session_number\nFROM flagged;" },
      ),
    ]),
  ],
  mistakes: [warn("Forgetting first event (LAG IS NULL)", "On a user's first event, LAG() is NULL. Include OR LAG(...) IS NULL so session_number starts at 1, not 0.")],
  exercises: [
    ex("m13-l2-ex1", "predict", "First event flag", "What should is_new be on a user's very first event?", "OR LAG(event_time) OVER (...) IS NULL THEN 1", "1 (so session_number starts at 1).", ["First event starts session 1."], "THEN 1", "Session 1."),
    ex("m13-l2-ex2", "fix", "Strict > 30 minutes", "Fix this so a gap of exactly 30 minutes stays in the same session.", ">= INTERVAL '30 minutes'", "> INTERVAL '30 minutes'", ["Over 30 minutes starts a new session."], "> INTERVAL '30 minutes'", "Strict > 30."),
    ex("m13-l2-ex3", "complete", "Running session ID", "Compute session_number from is_new.", "SUM(is_new) OVER (PARTITION BY user_id ORDER BY event_time ___)", "ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW", ["Use ROWS BETWEEN."], "SUM(is_new) OVER (PARTITION BY user_id ORDER BY event_time ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)", "Increments by 1 at each new session."),
    ex("m13-l2-ex4", "build", "Session duration", "Group by user_id, session_number to get MIN(event_time) and MAX(event_time).", "SELECT user_id, session_number, MIN(event_time) AS session_start, MAX(event_time) AS session_end FROM sessions GROUP BY user_id, session_number;", "Session bounds", ["Group by user_id, session_number."], "SELECT user_id, session_number, MIN(event_time) AS session_start, MAX(event_time) AS session_end FROM sessions GROUP BY user_id, session_number;", "Summarises each session."),
    ex("m13-l2-ex5", "build", "Events per session", "Count events per session.", "SELECT user_id, session_number, COUNT(*) AS events FROM sessions GROUP BY user_id, session_number;", "Events per session", ["COUNT(*) per session."], "SELECT user_id, session_number, COUNT(*) AS events FROM sessions GROUP BY user_id, session_number;", "Measures session depth."),
    ex("m13-l2-ex6", "challenge", "Oracle * 1440", "Why does Oracle multiply (date1 - date2) by 1440?", "(d1 - d2) * 1440", "Oracle DATE subtraction returns days; 24 * 60 = 1440 minutes per day.", ["Converts days to minutes."], "(event_time - prev_time) * 1440 > 30", "1440 minutes = 1 day."),
  ],
  takeaways: ["Sessionisation = LAG() gap flag + running SUM(is_new)."],
  next: { id: "m13-gaps-and-islands", label: "Lesson 3: Consecutive-day streaks (Gaps & Islands)", connection: "Find longest consecutive-day order streaks." },
});
