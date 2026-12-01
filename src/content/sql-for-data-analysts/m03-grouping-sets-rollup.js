import { lesson, part, p, sql, sqlTabs, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m03-grouping-sets-rollup",
  number: 12,
  module: 3,
  title: "Subtotals with ROLLUP",
  subtitle: "Generating hierarchical subtotals and grand totals cleanly in PostgreSQL, MySQL, and Oracle.",
  minutes: 15,
  introduction:
    "Finance exports often require one table showing revenue per category plus a Grand Total row at the bottom. Instead of stitching together multiple queries with UNION ALL, SQL's ROLLUP builds hierarchical subtotals in a single pass.",
  objectives: [
    "Produce group rows plus a grand-total row with ROLLUP",
    "Distinguish ROLLUP(col) in PostgreSQL/Oracle from WITH ROLLUP in MySQL 8.0",
    "Label grand-total NULL rows cleanly using COALESCE and GROUPING()",
  ],
  parts: [
    part("rollup-syntax", "ROLLUP across dialects", "1. Subtotals and grand totals with ROLLUP", [
      p(
        "GROUP BY ROLLUP(a, b) computes three summary levels automatically: (a, b), (a), and () (the grand total). For single-column ROLLUP(category), you get per-category totals plus one grand-total row where category is NULL:",
      ),
      table(
        ["ROLLUP syntax", "Ordering gotcha"],
        ["PostgreSQL", "GROUP BY ROLLUP(category)", "Use COALESCE or GROUPING(category)"],
        ["MySQL 8.0+", "GROUP BY category WITH ROLLUP", "NULL subtotal rows appear at end"],
        ["Oracle 19c/23ai", "GROUP BY ROLLUP(category)", "Use GROUPING(col) = 1 to spot totals"],
      ),
      sqlTabs(
        sql(
          `SELECT COALESCE(category, 'ALL CATEGORIES') AS category,
       COUNT(*) AS product_cnt,
       SUM(list_price) AS list_price_sum
FROM products
GROUP BY ROLLUP(category)
ORDER BY GROUPING(category), category;`,
          {
            output: `category       | product_cnt | list_price_sum
---------------+-------------+---------------
Electronics    |           5 |           2345
Home           |           4 |            750
Office         |           3 |             74
ALL CATEGORIES |          12 |           3169`,
          },
        ),
        sql(
          `SELECT COALESCE(category, 'ALL CATEGORIES') AS category,
       COUNT(*) AS product_cnt,
       SUM(list_price) AS list_price_sum
FROM products
GROUP BY category WITH ROLLUP;`,
        ),
        sql(
          `SELECT COALESCE(category, 'ALL CATEGORIES') AS category,
       COUNT(*) AS product_cnt,
       SUM(list_price) AS list_price_sum
FROM products
GROUP BY ROLLUP(category)
ORDER BY GROUPING(category), category;`,
        ),
      ),
      under("Distinguishing real NULL data from ROLLUP NULLs with GROUPING()", [
        p(
          "Suppose customers.channel already has real NULLs (like Ethan Cole and Lucas Meyer). In ROLLUP(channel), how do you tell the real NULL-channel row apart from the grand-total row? Calling GROUPING(channel) returns 0 for real rows (including real NULLs) and 1 exclusively for rolled-up subtotal/grand-total rows!",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Assuming ROLLUP creates every combination",
      "ROLLUP(a, b) is strictly right-to-left hierarchical: (a, b), (a), and (). It does NOT generate a subtotal for (b) alone—use CUBE(a, b) or GROUPING SETS in PostgreSQL/Oracle for that.",
    ),
    warn(
      "Using GROUP BY ROLLUP(col) inside MySQL",
      "MySQL rejects parentheses around ROLLUP(col) and expects trailing GROUP BY col WITH ROLLUP instead.",
    ),
    warn(
      "Replacing subtotal NULLs blindly with COALESCE when real NULLs exist",
      "If the grouped column itself contains NULLs, COALESCE labels BOTH rows as 'ALL'. Wrap CASE WHEN GROUPING(col) = 1 THEN 'ALL' ELSE COALESCE(col, 'Unknown') END instead.",
    ),
  ],
  exercises: [
    ex(
      "m03-l4-ex1",
      "predict",
      "ROLLUP grand total",
      "If you run GROUP BY ROLLUP(status, discount_code) over orders, what values appear in (status, discount_code) for the final grand-total row?",
      "SELECT status, discount_code, COUNT(*) AS orders\nFROM orders\nGROUP BY ROLLUP(status, discount_code);",
      "status = NULL and discount_code = NULL (plus GROUPING(status) = 1 and GROUPING(discount_code) = 1).",
      ["ROLLUP fills any rolled-up column with NULL on higher summary levels."],
      "SELECT CASE WHEN GROUPING(status) = 1 THEN 'ALL STATUSES' ELSE status END AS status,\n       COUNT(*) AS orders\nFROM orders\nGROUP BY ROLLUP(status);",
      "On the grand-total row, every grouped column is rolled up to NULL while GROUPING(col) returns 1.",
    ),
    ex(
      "m03-l4-ex2",
      "fix",
      "MySQL ROLLUP syntax",
      "Fix this PostgreSQL/Oracle ROLLUP query so it compiles in MySQL 8.0.",
      "SELECT LOWER(TRIM(status)) AS status_clean, SUM(order_total) AS rev\nFROM orders\nGROUP BY ROLLUP(LOWER(TRIM(status)));",
      `status_clean | rev 
-------------+-----
cancelled    |  149
delivered    | 1483
pending      |   99
refunded     |  249
shipped      | 4410
ALL          | 6390`,
      ["Move ROLLUP to the end as WITH ROLLUP without parentheses."],
      "SELECT LOWER(TRIM(status)) AS status_clean, SUM(order_total) AS rev\nFROM orders\nGROUP BY LOWER(TRIM(status)) WITH ROLLUP;",
      "MySQL uses GROUP BY expr WITH ROLLUP instead of parenthesised ROLLUP(expr), rolling up 149 + 1483 + 99 + 249 + 4410 = 6390 cleanly.",
    ),
    ex(
      "m03-l4-ex3",
      "complete",
      "PostgreSQL/Oracle ROLLUP",
      "Complete the query to count ShopNova customers per clean uppercase state plus a grand total in PostgreSQL/Oracle.",
      "SELECT UPPER(TRIM(state)) AS state_clean, COUNT(*) AS customers\nFROM customers\nGROUP BY ___(UPPER(TRIM(state)))\nORDER BY GROUPING(UPPER(TRIM(state))), state_clean;",
      "9 state rows (including CA = 3) plus 1 grand-total row (NULL, 10).",
      ["Use ROLLUP(UPPER(TRIM(state)))."],
      "SELECT UPPER(TRIM(state)) AS state_clean, COUNT(*) AS customers\nFROM customers\nGROUP BY ROLLUP(UPPER(TRIM(state)))\nORDER BY GROUPING(UPPER(TRIM(state))), state_clean;",
      "ROLLUP(expr) emits every grouped state plus the overall count of 10.",
    ),
    ex(
      "m03-l4-ex4",
      "build",
      "Label rolled-up channel safely",
      "Write a PostgreSQL/Oracle query over customers counting rows by ROLLUP(channel), labelling the grand total as 'ALL CHANNELS' while keeping Ethan/Lucas's missing channel as 'Direct / Unknown'.",
      "SELECT CASE\n         WHEN ___ = 1 THEN 'ALL CHANNELS'\n         ELSE COALESCE(channel, 'Direct / Unknown')\n       END AS channel_label,\n       COUNT(*) AS customers\nFROM customers\nGROUP BY ROLLUP(channel);",
      "organic (4), paid_search (2), referral (2), Direct / Unknown (2), and ALL CHANNELS (10).",
      ["Check GROUPING(channel) = 1 inside CASE."],
      "SELECT CASE\n         WHEN GROUPING(channel) = 1 THEN 'ALL CHANNELS'\n         ELSE COALESCE(channel, 'Direct / Unknown')\n       END AS channel_label,\n       COUNT(*) AS customers\nFROM customers\nGROUP BY ROLLUP(channel)\nORDER BY GROUPING(channel), channel;",
      "GROUPING(channel) distinguishes the rolled-up grand total (1) from genuine NULL rows in customers (0).",
    ),
    ex(
      "m03-l4-ex5",
      "build",
      "Category price subtotals",
      "Write a PostgreSQL/Oracle query summing list_price by product category with a labelled 'ALL CATEGORIES' grand total.",
      "SELECT COALESCE(category, 'ALL CATEGORIES') AS category,\n       SUM(list_price) AS total_price\nFROM products\nGROUP BY ___;",
      `category       | total_price
---------------+------------
Electronics    |        2345
Home           |         750
Office         |          74
ALL CATEGORIES |        3169`,
      ["Group with GROUP BY ROLLUP(category)."],
      "SELECT COALESCE(category, 'ALL CATEGORIES') AS category,\n       SUM(list_price) AS total_price\nFROM products\nGROUP BY ROLLUP(category)\nORDER BY GROUPING(category), category;",
      "ROLLUP(category) sums Electronics (2345), Home (750), Office (74), and the 3169 grand total in one scan.",
    ),
    ex(
      "m03-l4-ex6",
      "challenge",
      "Emulate ROLLUP portably with UNION ALL",
      "In lightweight engines like SQLite—or when building custom summary layouts—rewrite the single-column category revenue ROLLUP cleanly using two queries joined by UNION ALL.",
      "SELECT category, SUM(list_price) AS total_price\nFROM products\nGROUP BY category\n___\nSELECT 'ALL CATEGORIES' AS category, SUM(list_price) AS total_price\nFROM products;",
      `category       | total_price
---------------+------------
Electronics    |        2345
Home           |         750
Office         |          74
ALL CATEGORIES |        3169`,
      ["Combine the grouped query and the ungrouped total query using UNION ALL."],
      "SELECT category, SUM(list_price) AS total_price\nFROM products\nGROUP BY category\nUNION ALL\nSELECT 'ALL CATEGORIES' AS category, SUM(list_price) AS total_price\nFROM products;",
      "UNION ALL preserves every subtotal row alongside the grand total and runs on every SQL engine including SQLite.",
    ),
  ],
  takeaways: [
    "ROLLUP(a, b) builds hierarchical levels (a, b) -> (a) -> () from right to left.",
    "Use GROUPING(col) = 1 rather than col IS NULL whenever real data may contain NULLs.",
  ],
  references: [
    {
      title: "PostgreSQL GROUPING SETS, CUBE, and ROLLUP",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/queries-table-expressions.html#QUERIES-GROUPING-SETS",
      note: "Exact semantics of ROLLUP and GROUPING().",
    },
    {
      title: "MySQL 8.0 GROUP BY Modifiers (WITH ROLLUP)",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/group-by-modifiers.html",
      note: "WITH ROLLUP and GROUPING() support in MySQL 8.",
    },
  ],
  next: {
    id: "m03-review",
    connection: "Review Module 3 with a revenue aggregation mini project, real-world case study, and 15-question quiz.",
  },
});
