import { lesson, part, p, sql, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m01-null-basics",
  number: 4,
  module: 1,
  title: "Working with NULLs safely",
  subtitle: "Three-valued logic, IS NULL, and avoiding the silent NOT IN trap.",
  minutes: 15,
  introduction:
    "In SQL, NULL does not mean zero or an empty string—it means missing or unknown. Because almost every comparison against NULL returns UNKNOWN rather than TRUE or FALSE, careless WHERE clauses quietly drop rows you meant to keep.",
  objectives: [
    "Test missing values properly with IS NULL and IS NOT NULL",
    "Understand SQL's three-valued logic (TRUE, FALSE, UNKNOWN)",
    "Keep NULLs safely during inequality checks and avoid NOT IN traps",
  ],
  parts: [
    part("three-valued", "IS NULL & three-valued logic", "1. Comparing against NULL always yields UNKNOWN", [
      p(
        "In SQL's three-valued logic, a WHERE clause keeps rows ONLY when the expression evaluates to TRUE. Both FALSE and UNKNOWN drop the row! Comparing anything to NULL with = or <> returns UNKNOWN.",
      ),
      table(
        ["Result", "Kept by WHERE?"],
        ["TRUE", "500 > 100", "Yes"],
        ["FALSE", "50 > 100", "No"],
        ["UNKNOWN", "NULL = NULL or NULL <> 'WELCOME10'", "No (dropped silently)"],
      ),
      sql(
        `SELECT order_id, discount_code
FROM orders
WHERE discount_code <> 'WELCOME10'
   OR discount_code IS NULL
ORDER BY order_id
LIMIT 6;`,
        {
          output: `order_id | discount_code
---------+--------------
    5001 | NULL         
    5003 | NONE         
    5004 | NULL         
    5005 | SPRING15     
    5006 | NULL         
    5007 | NULL         `,
        },
      ),
      under("NULL ordering in ORDER BY across dialects", [
        p(
          "By default, PostgreSQL and Oracle sort NULL values LAST under ASC and FIRST under DESC, whereas MySQL sorts NULL FIRST under ASC! Always test or specify NULLS LAST (PostgreSQL/Oracle) or COALESCE/CASE sort keys in MySQL when nulls appear in sorted KPIs.",
        ),
      ]),
    ]),
    part("not-in-trap", "The NOT IN trap", "2. Why NOT IN (..., NULL) returns zero rows", [
      p(
        "Suppose you write x NOT IN ('organic', NULL). SQL expands that to x <> 'organic' AND x <> NULL. Since x <> NULL is UNKNOWN, the entire AND expression can never be TRUE—so the query returns zero rows!",
      ),
      warn(
        "Never use NOT IN against a nullable subquery or list",
        "If even one NULL enters the right-hand list, NOT IN produces zero rows. Always exclude NULLs or rewrite with NOT EXISTS (Module 5).",
      ),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Writing = NULL instead of IS NULL",
      "In SQL, WHERE channel = NULL always evaluates to UNKNOWN and returns zero rows without throwing an error.",
    ),
    warn(
      "Assuming <> includes NULL rows",
      "In ShopNova orders, 12 orders have NULL discount_code. Filtering WHERE discount_code <> 'WELCOME10' returns only 4 rows ('NONE' and 'SPRING15') instead of 16!",
    ),
    warn(
      "PostgreSQL IS DISTINCT FROM portability",
      "IS NOT DISTINCT FROM works cleanly in PostgreSQL and MySQL 8.0.19+ (via NULL-safe <=>), but Oracle 19c lacks it—write col = val OR col IS NULL for 100% portability.",
    ),
  ],
  exercises: [
    ex(
      "m01-l4-ex1",
      "predict",
      "NULL inequality filter",
      "ShopNova has 18 orders (12 have NULL discount_code, 2 have WELCOME10, 4 have SPRING15 or NONE). How many rows does WHERE discount_code <> 'WELCOME10' return if you forget OR discount_code IS NULL?",
      "SELECT order_id, discount_code\nFROM orders\nWHERE discount_code <> 'WELCOME10'\nORDER BY order_id;",
      `order_id | discount_code
---------+--------------
    5003 | NONE         
    5005 | SPRING15     
    5008 | NONE         
    5013 | SPRING15     
    5016 | NONE         `,
      ["Wait—check how many non-NULL rows are 'NONE' or 'SPRING15' vs NULL!", "NULL <> 'WELCOME10' is UNKNOWN, so all 11–12 NULL rows disappear."],
      "SELECT order_id, discount_code\nFROM orders\nWHERE discount_code <> 'WELCOME10'\nORDER BY order_id;",
      "Only the 5 non-NULL rows ('NONE' and 'SPRING15') return; every NULL discount_code is silently dropped because <> 'WELCOME10' evaluates to UNKNOWN.",
    ),
    ex(
      "m01-l4-ex2",
      "fix",
      "Fix NULL equality check",
      "Fix this broken query to return customers Ethan Cole and Lucas Meyer who have no acquisition channel.",
      "SELECT customer_id, name\nFROM customers\nWHERE channel = NULL;",
      `customer_id | name       
------------+------------
        112 | Ethan Cole 
        121 | Lucas Meyer`,
      ["Replace = NULL with IS NULL."],
      "SELECT customer_id, name\nFROM customers\nWHERE channel IS NULL\nORDER BY customer_id;",
      "= NULL returns UNKNOWN for every row; IS NULL explicitly tests missingness.",
    ),
    ex(
      "m01-l4-ex3",
      "complete",
      "Orders with a ship date",
      "Complete the query to list orders that HAVE already been assigned a ship_date.",
      "SELECT order_id, ship_date\nFROM orders\nWHERE ship_date ___\nORDER BY order_id\nLIMIT 5;",
      `order_id | ship_date 
---------+-----------
    5001 | 2024-12-05
    5002 | 2024-12-13
    5003 | 2024-12-20
    5004 | 2025-01-06
    5005 | 2025-01-12`,
      ["Use IS NOT NULL."],
      "SELECT order_id, ship_date\nFROM orders\nWHERE ship_date IS NOT NULL\nORDER BY order_id\nLIMIT 5;",
      "IS NOT NULL excludes pending, cancelled, and refunded orders lacking a ship_date.",
    ),
    ex(
      "m01-l4-ex4",
      "build",
      "Missing or NONE discount code",
      "Return order_id and discount_code for orders where discount_code is NULL or 'NONE', sorted by order_id LIMIT 5.",
      "SELECT order_id, discount_code\nFROM orders\nWHERE ___\nORDER BY order_id\nLIMIT 5;",
      `order_id | discount_code
---------+--------------
    5001 | NULL         
    5003 | NONE         
    5004 | NULL         
    5006 | NULL         
    5007 | NULL         `,
      ["Combine IS NULL with = 'NONE' using OR."],
      "SELECT order_id, discount_code\nFROM orders\nWHERE discount_code IS NULL OR discount_code = 'NONE'\nORDER BY order_id\nLIMIT 5;",
      "Handles both true database NULLs and legacy 'NONE' sentinel text.",
    ),
    ex(
      "m01-l4-ex5",
      "build",
      "Safe inequality with NULLs",
      "Return all order_id and discount_code rows where discount_code is not 'WELCOME10', MAKING SURE NULL rows are included.",
      "SELECT order_id, discount_code\nFROM orders\nWHERE ___\nORDER BY order_id\nLIMIT 6;",
      `order_id | discount_code
---------+--------------
    5001 | NULL         
    5003 | NONE         
    5004 | NULL         
    5005 | SPRING15     
    5006 | NULL         
    5007 | NULL         `,
      ["Include OR discount_code IS NULL explicitly."],
      "SELECT order_id, discount_code\nFROM orders\nWHERE discount_code <> 'WELCOME10'\n   OR discount_code IS NULL\nORDER BY order_id\nLIMIT 6;",
      "OR discount_code IS NULL restores every row that <> 'WELCOME10' would silently drop.",
    ),
    ex(
      "m01-l4-ex6",
      "challenge",
      "Fix the NOT IN NULL trap",
      "This query tries to return customers whose channel is not 'organic', including NULL channels, but returns ZERO rows because NULL is in the list. Rewrite it safely.",
      "SELECT customer_id, channel\nFROM customers\nWHERE channel NOT IN ('organic', NULL);",
      `customer_id | channel    
------------+------------
        102 | paid_search
        105 | referral   
        112 | NULL       
        115 | paid_search
        118 | referral   
        121 | NULL       `,
      ["Remove NULL from NOT IN (...) and add OR channel IS NULL."],
      "SELECT customer_id, channel\nFROM customers\nWHERE channel <> 'organic'\n   OR channel IS NULL\nORDER BY customer_id;",
      "Removing NULL from NOT IN avoids UNKNOWN contamination while OR channel IS NULL keeps unknown-channel customers.",
    ),
  ],
  takeaways: [
    "WHERE keeps rows only when a condition evaluates to TRUE (UNKNOWN drops rows).",
    "Never write = NULL or <> NULL; use IS NULL, IS NOT NULL, or OR col IS NULL.",
    "Never pass nullable lists or nullable subqueries into NOT IN.",
  ],
  references: [
    {
      title: "PostgreSQL Comparison Operators and NULL",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/functions-comparison.html",
      note: "Three-valued logic, IS NULL, and IS DISTINCT FROM.",
    },
    {
      title: "MySQL Working with NULL Values",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/working-with-null.html",
      note: "NULL semantics and the MySQL <=> null-safe operator.",
    },
  ],
  next: {
    id: "m01-review",
    connection: "Consolidate Module 1 with a filtering mini project, real-world debugging story, and 15-question quiz.",
  },
});
