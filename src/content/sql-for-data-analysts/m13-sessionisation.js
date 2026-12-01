import { lesson, part, p, sql, sqlTabs, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m13-sessionisation",
  number: 42,
  module: 11,
  title: "30-minute web sessionisation",
  subtitle: "Flagging session boundaries with LAG() and accumulating running session IDs across AdPulse clickstreams.",
  minutes: 15,
  introduction:
    "Mobile SDKs and web logs emit raw timestamped events without session IDs. Industry analytics define a new session whenever a user's first event arrives OR the gap since their previous event exceeds 30 minutes—requiring a clean two-step LAG + cumulative SUM pipeline.",
  objectives: [
    "Fetch each user's previous event_time cleanly using LAG() OVER (PARTITION BY user_id ...)",
    "Express strictly > 30 minutes across PostgreSQL, MySQL, and Oracle timestamps",
    "Sum boundary flags sequentially (SUM(is_new_session) OVER (...)) in a second CTE to number sessions 1, 2, 3...",
  ],
  parts: [
    part("session-pipeline", "LAG + running SUM", "1. Three-step clickstream sessionisation", [
      p(
        "Inspect AdPulse web_events: user 1 browsed 09:00 and 09:12 (12-min gap -> same session 1), then returned at 10:05 (53-min gap > 30 -> session 2!) and checked out at 10:15. Notice why SQL requires separate CTEs: you cannot write SUM(LAG(...)) inside one OVER!",
      ),
      table(
        ["30-minute timeout check"],
        ["PostgreSQL", "prev_time IS NULL OR event_time - prev_time > INTERVAL '30 minutes'"],
        ["MySQL 8.0+", "prev_time IS NULL OR TIMESTAMPDIFF(MINUTE, prev_time, event_time) > 30"],
        ["Oracle 19c/23ai", "prev_time IS NULL OR (event_time - prev_time) * 1440 > 30"],
      ),
      sqlTabs(
        sql(
          `WITH lagged AS (
  SELECT event_id, user_id, event_time, event_name,
         LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time, event_id) AS prev_time
  FROM web_events
),
flagged AS (
  SELECT event_id, user_id, event_time, event_name,
         CASE
           WHEN prev_time IS NULL OR (event_time - prev_time) > INTERVAL '30 minutes' THEN 1
           ELSE 0
         END AS is_new
  FROM lagged
)
SELECT event_id, user_id, event_time, event_name,
       SUM(is_new) OVER (PARTITION BY user_id ORDER BY event_time, event_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS session_num
FROM flagged
ORDER BY user_id, event_time;`,
        ),
        sql(
          `WITH lagged AS (
  SELECT event_id, user_id, event_time, event_name,
         LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time, event_id) AS prev_time
  FROM web_events
),
flagged AS (
  SELECT event_id, user_id, event_time, event_name,
         CASE
           WHEN prev_time IS NULL OR TIMESTAMPDIFF(MINUTE, prev_time, event_time) > 30 THEN 1
           ELSE 0
         END AS is_new
  FROM lagged
)
SELECT event_id, user_id, event_time, event_name,
       SUM(is_new) OVER (PARTITION BY user_id ORDER BY event_time, event_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS session_num
FROM flagged
ORDER BY user_id, event_time;`,
          {
            output: `event_id | user_id | event_time          | event_name   | session_num
---------+---------+---------------------+--------------+------------
     401 |       1 | 2025-02-01 09:00:00 | page_view    |           1
     402 |       1 | 2025-02-01 09:12:00 | product_view |           1
     403 |       1 | 2025-02-01 10:05:00 | add_to_cart  |           2
     404 |       1 | 2025-02-01 10:15:00 | checkout     |           2
     405 |       2 | 2025-02-01 14:00:00 | page_view    |           1
     406 |       2 | 2025-02-01 14:45:00 | signup       |           2`,
          },
        ),
        sql(
          `WITH lagged AS (
  SELECT event_id, user_id, event_time, event_name,
         LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time, event_id) AS prev_time
  FROM web_events
),
flagged AS (
  SELECT event_id, user_id, event_time, event_name,
         CASE
           WHEN prev_time IS NULL OR (event_time - prev_time) * 1440 > 30 THEN 1
           ELSE 0
         END AS is_new
  FROM lagged
)
SELECT event_id, user_id, event_time, event_name,
       SUM(is_new) OVER (PARTITION BY user_id ORDER BY event_time, event_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS session_num
FROM flagged
ORDER BY user_id, event_time;`,
        ),
      ),
      under("Why Oracle multiplies DATE differences by 1440 (and why seconds > 1800 beats integer minutes)", [
        p(
          "Subtracting two Oracle DATE columns produces decimal DAYS—and multiplying by `24 * 60 = 1440` converts directly to minutes! Meanwhile in MySQL, `TIMESTAMPDIFF(MINUTE, a, b)` truncates fractional seconds: a 30-minute-20-second gap returns 30 cleanly unless you use `TIMESTAMPDIFF(SECOND, a, b) > 1800` for second-exact boundaries.",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Setting is_new = 0 when prev_time IS NULL",
      "If row 1 gets is_new = 0, session numbering starts at 0 instead of 1 (AND session_num = 0 merges oddly with bugs)! Always start row 1 cleanly with THEN 1.",
    ),
    warn(
      "Using >= 30 instead of > 30 on timeout boundaries",
      "Standard session definitions treat <= 30m00s as active in the current session, only splitting when inactivity exceeds 30 minutes (`>`).",
    ),
  ],
  exercises: [
    ex(
      "m13-l2-ex1",
      "predict",
      "Initial event session flag",
      "What must is_new evaluate to when prev_time IS NULL on each user's very first event (events 401 and 405 in web_events)?",
      "WITH lagged AS (\n  SELECT event_id, user_id, event_time,\n         LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time, event_id) AS prev_time\n  FROM web_events\n)\nSELECT event_id, user_id, prev_time,\n       CASE WHEN prev_time IS NULL OR TIMESTAMPDIFF(MINUTE, prev_time, event_time) > 30 THEN 1 ELSE 0 END AS is_new\nFROM lagged\nORDER BY user_id, event_time;",
      `event_id | user_id | prev_time           | is_new
---------+---------+---------------------+-------
     401 |       1 | NULL                |      1
     402 |       1 | 2025-02-01 09:00:00 |      0
     403 |       1 | 2025-02-01 09:12:00 |      1
     404 |       1 | 2025-02-01 10:05:00 |      0
     405 |       2 | NULL                |      1
     406 |       2 | 2025-02-01 14:00:00 |      1`,
      ["Events 401 and 405 have NULL prev_time -> is_new = 1; event 404 (10:15) is only 10 min after 403 (10:05) -> is_new = 0."],
      "WITH lagged AS (\n  SELECT event_id, user_id, event_time,\n         LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time, event_id) AS prev_time\n  FROM web_events\n)\nSELECT event_id, user_id, prev_time,\n       CASE WHEN prev_time IS NULL OR TIMESTAMPDIFF(MINUTE, prev_time, event_time) > 30 THEN 1 ELSE 0 END AS is_new\nFROM lagged\nORDER BY user_id, event_time;",
      "Every user's very first row gets prev_time = NULL -> is_new = 1, launching Session #1 cleanly!",
    ),
    ex(
      "m13-l2-ex2",
      "fix",
      "Fix >= 30 boundary to strictly > 30",
      "Change >= 30 to strictly > 30 minutes cleanly inside the timeout check so a gap of exactly 30 minutes stays inside the existing session.",
      "WITH lagged AS (\n  SELECT event_id, user_id, event_time,\n         LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time, event_id) AS prev_time\n  FROM web_events\n)\nSELECT event_id, user_id, event_time,\n       CASE WHEN prev_time IS NULL OR TIMESTAMPDIFF(MINUTE, prev_time, event_time) >= 30 THEN 1 ELSE 0 END AS is_new\nFROM lagged\nORDER BY user_id, event_time;",
      `event_id | user_id | event_time          | is_new
---------+---------+---------------------+-------
     401 |       1 | 2025-02-01 09:00:00 |      1
     402 |       1 | 2025-02-01 09:12:00 |      0
     403 |       1 | 2025-02-01 10:05:00 |      1
     404 |       1 | 2025-02-01 10:15:00 |      0
     405 |       2 | 2025-02-01 14:00:00 |      1
     406 |       2 | 2025-02-01 14:45:00 |      1`,
      ["Replace >= 30 with > 30."],
      "WITH lagged AS (\n  SELECT event_id, user_id, event_time,\n         LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time, event_id) AS prev_time\n  FROM web_events\n)\nSELECT event_id, user_id, event_time,\n       CASE WHEN prev_time IS NULL OR TIMESTAMPDIFF(MINUTE, prev_time, event_time) > 30 THEN 1 ELSE 0 END AS is_new\nFROM lagged\nORDER BY user_id, event_time;",
      "Strict > 30 preserves sessions on exact 30-minute boundary hits.",
    ),
    ex(
      "m13-l2-ex3",
      "complete",
      "Accumulate session numbers via running SUM",
      "Complete the cumulative SUM window over is_new to assign incrementing session_number per user.",
      "WITH lagged AS (\n  SELECT event_id, user_id, event_time,\n         LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time, event_id) AS prev_time\n  FROM web_events\n),\nflagged AS (\n  SELECT event_id, user_id, event_time,\n         CASE WHEN prev_time IS NULL OR TIMESTAMPDIFF(MINUTE, prev_time, event_time) > 30 THEN 1 ELSE 0 END AS is_new\n  FROM lagged\n)\nSELECT user_id, event_id, event_time,\n       SUM(is_new) OVER (___) AS session_number\nFROM flagged\nORDER BY user_id, event_time;",
      `user_id | event_id | event_time          | session_number
--------+----------+---------------------+---------------
      1 |      401 | 2025-02-01 09:00:00 |              1
      1 |      402 | 2025-02-01 09:12:00 |              1
      1 |      403 | 2025-02-01 10:05:00 |              2
      1 |      404 | 2025-02-01 10:15:00 |              2
      2 |      405 | 2025-02-01 14:00:00 |              1
      2 |      406 | 2025-02-01 14:45:00 |              2`,
      ["Partition by user_id, sort by event_time, event_id, and append ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW."],
      "WITH lagged AS (\n  SELECT event_id, user_id, event_time,\n         LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time, event_id) AS prev_time\n  FROM web_events\n),\nflagged AS (\n  SELECT event_id, user_id, event_time,\n         CASE WHEN prev_time IS NULL OR TIMESTAMPDIFF(MINUTE, prev_time, event_time) > 30 THEN 1 ELSE 0 END AS is_new\n  FROM lagged\n)\nSELECT user_id, event_id, event_time,\n       SUM(is_new) OVER (PARTITION BY user_id ORDER BY event_time, event_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS session_number\nFROM flagged\nORDER BY user_id, event_time;",
      "Every is_new = 1 bumps session_number up by 1 cleanly per user!",
    ),
    ex(
      "m13-l2-ex4",
      "build",
      "Session start and end timestamps",
      "Group the sessionised AdPulse events by (user_id, session_number) returning MIN(event_time) AS session_start and MAX(event_time) AS session_end.",
      "WITH lagged AS (\n  SELECT event_id, user_id, event_time,\n         LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time, event_id) AS prev_time\n  FROM web_events\n),\nflagged AS (\n  SELECT event_id, user_id, event_time,\n         CASE WHEN prev_time IS NULL OR TIMESTAMPDIFF(MINUTE, prev_time, event_time) > 30 THEN 1 ELSE 0 END AS is_new\n  FROM lagged\n),\nsessions AS (\n  SELECT user_id, event_time,\n         SUM(is_new) OVER (PARTITION BY user_id ORDER BY event_time, event_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS session_number\n  FROM flagged\n)\nSELECT user_id, session_number,\n       ___ AS session_start,\n       ___ AS session_end\nFROM sessions\nGROUP BY user_id, session_number\nORDER BY user_id, session_number;",
      `user_id | session_number | session_start       | session_end        
--------+----------------+---------------------+--------------------
      1 |              1 | 2025-02-01 09:00:00 | 2025-02-01 09:12:00
      1 |              2 | 2025-02-01 10:05:00 | 2025-02-01 10:15:00
      2 |              1 | 2025-02-01 14:00:00 | 2025-02-01 14:00:00
      2 |              2 | 2025-02-01 14:45:00 | 2025-02-01 14:45:00`,
      ["Use MIN(event_time) and MAX(event_time)."],
      "WITH lagged AS (\n  SELECT event_id, user_id, event_time,\n         LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time, event_id) AS prev_time\n  FROM web_events\n),\nflagged AS (\n  SELECT event_id, user_id, event_time,\n         CASE WHEN prev_time IS NULL OR TIMESTAMPDIFF(MINUTE, prev_time, event_time) > 30 THEN 1 ELSE 0 END AS is_new\n  FROM lagged\n),\nsessions AS (\n  SELECT user_id, event_time,\n         SUM(is_new) OVER (PARTITION BY user_id ORDER BY event_time, event_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS session_number\n  FROM flagged\n)\nSELECT user_id, session_number,\n       MIN(event_time) AS session_start,\n       MAX(event_time) AS session_end\nFROM sessions\nGROUP BY user_id, session_number\nORDER BY user_id, session_number;",
      "Notice user 2's single-event visits show identical start and end timestamps (duration 0 min).",
    ),
    ex(
      "m13-l2-ex5",
      "build",
      "Events per session & duration minutes",
      "Build on sessions CTE to return user_id, session_number, event count (`COUNT(*)`), and `TIMESTAMPDIFF(MINUTE, MIN(event_time), MAX(event_time)) AS duration_mins`.",
      "WITH lagged AS (\n  SELECT event_id, user_id, event_time,\n         LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time, event_id) AS prev_time\n  FROM web_events\n),\nflagged AS (\n  SELECT event_id, user_id, event_time,\n         CASE WHEN prev_time IS NULL OR TIMESTAMPDIFF(MINUTE, prev_time, event_time) > 30 THEN 1 ELSE 0 END AS is_new\n  FROM lagged\n),\nsessions AS (\n  SELECT user_id, event_time,\n         SUM(is_new) OVER (PARTITION BY user_id ORDER BY event_time, event_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS session_number\n  FROM flagged\n)\nSELECT user_id, session_number,\n       ___ AS events,\n       ___ AS duration_mins\nFROM sessions\nGROUP BY user_id, session_number\nORDER BY user_id, session_number;",
      `user_id | session_number | events | duration_mins
--------+----------------+--------+--------------
      1 |              1 |      2 |            12
      1 |              2 |      2 |            10
      2 |              1 |      1 |             0
      2 |              2 |      1 |             0`,
      ["Return COUNT(*) AS events and TIMESTAMPDIFF(MINUTE, MIN(event_time), MAX(event_time)) AS duration_mins."],
      "WITH lagged AS (\n  SELECT event_id, user_id, event_time,\n         LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time, event_id) AS prev_time\n  FROM web_events\n),\nflagged AS (\n  SELECT event_id, user_id, event_time,\n         CASE WHEN prev_time IS NULL OR TIMESTAMPDIFF(MINUTE, prev_time, event_time) > 30 THEN 1 ELSE 0 END AS is_new\n  FROM lagged\n),\nsessions AS (\n  SELECT user_id, event_time,\n         SUM(is_new) OVER (PARTITION BY user_id ORDER BY event_time, event_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS session_number\n  FROM flagged\n)\nSELECT user_id, session_number,\n       COUNT(*) AS events,\n       TIMESTAMPDIFF(MINUTE, MIN(event_time), MAX(event_time)) AS duration_mins\nFROM sessions\nGROUP BY user_id, session_number\nORDER BY user_id, session_number;",
      "User 1 spent 12 minutes in Session 1 and 10 minutes completing checkout in Session 2.",
    ),
    ex(
      "m13-l2-ex6",
      "challenge",
      "Session conversion rate (checkout reached)",
      "Extend the sessionisation pipeline on web_events to report total sessions across AdPulse (`COUNT(*)`) and how many distinct sessions reached `'checkout'`!",
      "WITH lagged AS (\n  SELECT event_id, user_id, event_time, event_name,\n         LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time, event_id) AS prev_time\n  FROM web_events\n),\nflagged AS (\n  SELECT event_id, user_id, event_time, event_name,\n         CASE WHEN prev_time IS NULL OR TIMESTAMPDIFF(MINUTE, prev_time, event_time) > 30 THEN 1 ELSE 0 END AS is_new\n  FROM lagged\n),\nsessions AS (\n  SELECT user_id, event_name,\n         SUM(is_new) OVER (PARTITION BY user_id ORDER BY event_time, event_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS session_number\n  FROM flagged\n),\nsession_summary AS (\n  SELECT user_id, session_number,\n         MAX(CASE WHEN event_name = 'checkout' THEN 1 ELSE 0 END) AS did_checkout\n  FROM sessions\n  GROUP BY user_id, session_number\n)\nSELECT COUNT(*) AS total_sessions,\n       ___ AS checkout_sessions\nFROM session_summary;",
      `total_sessions | checkout_sessions
---------------+------------------
             4 |                 1`,
      ["Sum did_checkout inside session_summary."],
      "WITH lagged AS (\n  SELECT event_id, user_id, event_time, event_name,\n         LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time, event_id) AS prev_time\n  FROM web_events\n),\nflagged AS (\n  SELECT event_id, user_id, event_time, event_name,\n         CASE WHEN prev_time IS NULL OR TIMESTAMPDIFF(MINUTE, prev_time, event_time) > 30 THEN 1 ELSE 0 END AS is_new\n  FROM lagged\n),\nsessions AS (\n  SELECT user_id, event_name,\n         SUM(is_new) OVER (PARTITION BY user_id ORDER BY event_time, event_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS session_number\n  FROM flagged\n),\nsession_summary AS (\n  SELECT user_id, session_number,\n         MAX(CASE WHEN event_name = 'checkout' THEN 1 ELSE 0 END) AS did_checkout\n  FROM sessions\n  GROUP BY user_id, session_number\n)\nSELECT COUNT(*) AS total_sessions,\n       SUM(did_checkout) AS checkout_sessions\nFROM session_summary;",
      "Turns raw event rows cleanly into session-level outcome attribution: 1 out of 4 sessions reached checkout.",
    ),
  ],
  takeaways: [
    "Always split LAG(event_time) and SUM(is_new) OVER (...) across separate CTEs—never nest window calls.",
    "Remember timeout direction across dialects: PG `INTERVAL '30 minutes'`, MySQL `TIMESTAMPDIFF(MINUTE, prev, cur) > 30`, Oracle `(cur - prev) * 1440 > 30`.",
  ],
  references: [
    {
      title: "PostgreSQL Window Functions (LAG & Running SUM)",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/functions-window.html",
      note: "Combining LAG boundaries with running sums.",
    },
    {
      title: "Oracle Date Arithmetic Multipliers (* 1440)",
      author: "Oracle Corporation",
      url: "https://docs.oracle.com/en/database/oracle/oracle-database/23/sqlrf/Datetime-Data-Types-and-Time-Zone-Support.html",
      note: "Converting fractional DATE differences into minutes.",
    },
  ],
  next: {
    id: "m13-gaps-and-islands",
    connection: "Detect multi-day consecutive order streaks cleanly using Gaps & Islands across dialects.",
  },
});
