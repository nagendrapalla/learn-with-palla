import { lesson, part, p, sql, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m03-group-by-having",
  number: 10,
  module: 3,
  title: "GROUP BY and HAVING",
  subtitle: "Splitting aggregates across groups, execution order between WHERE and HAVING, and strict GROUP BY rules.",
  minutes: 15,
  introduction:
    "Headline revenue is only half the story; analysts immediately slice metrics by category, channel, or customer. Understanding exactly when WHERE filters rows vs when HAVING filters collapsed groups keeps every summary bug-free.",
  objectives: [
    "Group metrics cleanly across one or more non-aggregated columns",
    "Place raw row filters in WHERE before grouping and post-aggregate filters in HAVING",
    "Ensure SELECT lists match GROUP BY expressions in strict ANSI mode (PostgreSQL, MySQL 8+, Oracle)",
  ],
  parts: [
    part("group-having", "GROUP BY vs HAVING", "1. Filtering rows (WHERE) vs filtering groups (HAVING)", [
      p(
        "SQL runs WHERE BEFORE building groups and runs HAVING AFTER aggregates are computed. Putting COUNT(*) inside WHERE raises a syntax error, while putting row conditions like status = 'shipped' in HAVING wastes work:",
      ),
      table(
        ["When it runs", "Can use COUNT / SUM?"],
        ["WHERE", "Before GROUP BY (on individual rows)", "No"],
        ["GROUP BY", "Assigns rows to distinct group keys", "No (except expressions of keys)"],
        ["HAVING", "After GROUP BY (on summary buckets)", "Yes"],
        ["SELECT", "Computes final labels & column aliases", "Yes"],
      ),
      sql(
        `SELECT customer_id,
       COUNT(*) AS shipped_orders,
       SUM(order_total) AS shipped_revenue
FROM orders
WHERE status = 'shipped'
GROUP BY customer_id
HAVING COUNT(*) >= 2
ORDER BY shipped_revenue DESC, customer_id ASC;`,
        {
          output: `customer_id | shipped_orders | shipped_revenue
------------+----------------+----------------
        101 |              2 |            1798
        102 |              2 |             772
        104 |              3 |             518`,
        },
      ),
      under("ANSI ONLY_FULL_GROUP_BY (why ungrouped columns fail)", [
        p(
          "In PostgreSQL, Oracle, and MySQL 8.0's default ONLY_FULL_GROUP_BY mode, every non-aggregated column in SELECT must appear identically inside GROUP BY. Otherwise the engine would have to guess which customer's arbitrary city or signup_date to display!",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Filtering aggregates in WHERE",
      "WHERE COUNT(*) >= 2 always fails because rows have not been grouped yet during WHERE evaluation.",
    ),
    warn(
      "Putting SELECT aliases in HAVING",
      "Because SELECT runs after HAVING in logical SQL order, HAVING shipped_orders >= 2 fails in PostgreSQL and Oracle (and even MySQL rejects expressions that aren't simple aliases in older modes). Repeat COUNT(*) >= 2 cleanly.",
    ),
    warn(
      "Putting raw row predicates in HAVING",
      "Writing GROUP BY status HAVING status = 'shipped' aggregates cancelled/pending/refunded rows needlessly only to discard them later—put status = 'shipped' in WHERE so indexes can skip them.",
    ),
  ],
  exercises: [
    ex(
      "m03-l2-ex1",
      "predict",
      "WHERE vs HAVING order",
      "In a grouped query with both WHERE and HAVING, which clause executes first—and does customer 104 stay in the output below?",
      "SELECT customer_id, COUNT(*) AS shipped_cnt\nFROM orders\nWHERE status = 'shipped'\nGROUP BY customer_id\nHAVING COUNT(*) >= 2\nORDER BY customer_id;",
      `customer_id | shipped_cnt
------------+------------
        101 |           2
        102 |           2
        104 |           3`,
      ["WHERE runs before GROUP BY.", "Customer 104 has 3 shipped orders (5005, 5007, 5017) plus 1 delivered (5003, 5006 ignored by WHERE)."],
      "SELECT customer_id, COUNT(*) AS shipped_cnt\nFROM orders\nWHERE status = 'shipped'\nGROUP BY customer_id\nHAVING COUNT(*) >= 2\nORDER BY customer_id;",
      "WHERE filters status = 'shipped' first, THEN GROUP BY builds groups, and finally HAVING keeps buyers with >= 2 shipped orders (101, 102, 104).",
    ),
    ex(
      "m03-l2-ex2",
      "fix",
      "Move aggregate to HAVING",
      "Fix this broken query that puts COUNT(*) >= 2 inside WHERE instead of HAVING.",
      "SELECT customer_id, COUNT(*) AS total_orders\nFROM orders\nWHERE COUNT(*) >= 2\nGROUP BY customer_id\nORDER BY customer_id;",
      `customer_id | total_orders
------------+-------------
        101 |            3
        102 |            2
        104 |            5
        105 |            2
        118 |            3`,
      ["Aggregates belong in HAVING, never WHERE."],
      "SELECT customer_id, COUNT(*) AS total_orders\nFROM orders\nGROUP BY customer_id\nHAVING COUNT(*) >= 2\nORDER BY customer_id;",
      "Moving COUNT(*) >= 2 into HAVING lets SQL count per customer first, then filter out 1-order customers.",
    ),
    ex(
      "m03-l2-ex3",
      "complete",
      "Group by clean state and channel",
      "Complete GROUP BY so every unaggregated expression in SELECT (state_clean and channel) matches GROUP BY cleanly.",
      "SELECT UPPER(TRIM(state)) AS state_clean,\n       COALESCE(channel, 'direct') AS channel_clean,\n       COUNT(*) AS customer_cnt\nFROM customers\nGROUP BY ___\nORDER BY state_clean, channel_clean;",
      `state_clean | channel_clean | customer_cnt
------------+---------------+-------------
CA          | organic       |            2
CA          | referral      |            1
CO          | organic       |            1
FL          | direct        |            1
IL          | direct        |            1
MA          | paid_search   |            1
NY          | referral      |            1
TX          | organic       |            1
WA          | paid_search   |            1`,
      ["List both cleaned expressions: UPPER(TRIM(state)), COALESCE(channel, 'direct')."],
      "SELECT UPPER(TRIM(state)) AS state_clean,\n       COALESCE(channel, 'direct') AS channel_clean,\n       COUNT(*) AS customer_cnt\nFROM customers\nGROUP BY UPPER(TRIM(state)), COALESCE(channel, 'direct')\nORDER BY state_clean, channel_clean;",
      "Repeating the exact cleaned expressions in GROUP BY keeps CA unified (3 customers split 2 organic + 1 referral).",
    ),
    ex(
      "m03-l2-ex4",
      "build",
      "Premium categories",
      "List each category in products whose average list_price is strictly above 100, sorted by avg_price DESC.",
      "SELECT category, ROUND(AVG(list_price), 2) AS avg_price\nFROM products\nGROUP BY category\n___\nORDER BY avg_price DESC;",
      `category    | avg_price
------------+----------
Electronics |       469
Home        |     187.5`,
      ["Filter post-group average using HAVING AVG(list_price) > 100."],
      "SELECT category, ROUND(AVG(list_price), 2) AS avg_price\nFROM products\nGROUP BY category\nHAVING AVG(list_price) > 100\nORDER BY avg_price DESC;",
      "Electronics (469) and Home (187.5) pass; Office averages 24.67 and is filtered out by HAVING.",
    ),
    ex(
      "m03-l2-ex5",
      "build",
      "Frequent shipped buyers",
      "Return customer_id and shipped order count for customers with at least 2 shipped orders, sorted by shipped_orders DESC, customer_id ASC.",
      "SELECT customer_id, COUNT(*) AS shipped_orders\nFROM orders\nWHERE ___\nGROUP BY customer_id\nHAVING ___\nORDER BY shipped_orders DESC, customer_id ASC;",
      `customer_id | shipped_orders
------------+---------------
        104 |              3
        101 |              2
        102 |              2`,
      ["Filter status = 'shipped' in WHERE.", "Keep groups with HAVING COUNT(*) >= 2."],
      "SELECT customer_id, COUNT(*) AS shipped_orders\nFROM orders\nWHERE status = 'shipped'\nGROUP BY customer_id\nHAVING COUNT(*) >= 2\nORDER BY shipped_orders DESC, customer_id ASC;",
      "Combining WHERE (row filter) and HAVING (group filter) isolates repeat shipped buyers cleanly.",
    ),
    ex(
      "m03-l2-ex6",
      "challenge",
      "Fix HAVING alias error",
      "This query works in loose SQLite/old MySQL modes but fails in PostgreSQL and Oracle because it references the alias total_orders inside HAVING. Rewrite it portably.",
      "SELECT customer_id, COUNT(*) AS total_orders\nFROM orders\nGROUP BY customer_id\nHAVING total_orders >= 3\nORDER BY customer_id;",
      `customer_id | total_orders
------------+-------------
        101 |            3
        104 |            5
        118 |            3`,
      ["Replace total_orders in HAVING with the aggregate expression COUNT(*)."],
      "SELECT customer_id, COUNT(*) AS total_orders\nFROM orders\nGROUP BY customer_id\nHAVING COUNT(*) >= 3\nORDER BY customer_id;",
      "Repeat COUNT(*) inside HAVING instead of referencing a SELECT alias—PostgreSQL and Oracle forbid SELECT aliases in HAVING.",
    ),
  ],
  takeaways: [
    "Filter individual rows in WHERE; filter grouped summaries in HAVING.",
    "Always repeat the aggregate expression in HAVING—never rely on SELECT aliases.",
  ],
  references: [
    {
      title: "PostgreSQL GROUP BY and HAVING Clauses",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/queries-table-expressions.html#QUERIES-GROUP",
      note: "Functional dependency and strict grouping requirements.",
    },
    {
      title: "MySQL 8.0 Handling of GROUP BY",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/group-by-handling.html",
      note: "ONLY_FULL_GROUP_BY behaviour and ANSI SQL compliance.",
    },
  ],
  next: {
    id: "m03-conditional-aggregation",
    connection: "Compute side-by-side status and channel columns in a single scan with CASE and PostgreSQL FILTER.",
  },
});
