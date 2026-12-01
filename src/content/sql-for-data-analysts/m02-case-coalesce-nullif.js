import { lesson, part, p, sql, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m02-case-coalesce-nullif",
  number: 5,
  module: 2,
  title: "CASE, COALESCE, and NULLIF",
  subtitle: "Bucketing rows with CASE, replacing missing values with COALESCE, and turning sentinels into NULL.",
  minutes: 15,
  introduction:
    "Raw operational exports mix genuine NULLs with placeholder text like 'NONE' or zero denominators that crash dashboards. Combining CASE, COALESCE, and NULLIF cleans all three portably across PostgreSQL, MySQL, and Oracle.",
  objectives: [
    "Create ordered tier buckets with CASE ... WHEN ... ELSE ... END",
    "Substitute default labels for NULL using COALESCE",
    "Neutralise sentinel values and zero denominators safely with NULLIF",
  ],
  parts: [
    part("case-when", "CASE buckets", "1. Grouping values into tiers with CASE", [
      p(
        "CASE evaluates WHEN branches top-to-bottom and stops at the first matching condition. Put narrower or smaller thresholds before broader ones so rows never fall into the wrong tier.",
      ),
      sql(
        `SELECT order_id,
       order_total,
       CASE
         WHEN order_total < 100 THEN 'Small'
         WHEN order_total < 500 THEN 'Medium'
         ELSE 'Large'
       END AS order_tier
FROM orders
WHERE order_id <= 5008
ORDER BY order_id;`,
        {
          output: `order_id | order_total | order_tier
---------+-------------+-----------
    5001 |        1299 | Large     
    5002 |         249 | Medium    
    5003 |         380 | Medium    
    5004 |         499 | Medium    
    5005 |         149 | Medium    
    5006 |          75 | Small     
    5007 |         220 | Medium    
    5008 |         648 | Large     `,
        },
      ),
      under("Why CASE short-circuits top-to-bottom", [
        p(
          "SQL stops evaluating remaining WHEN branches the instant a condition evaluates to TRUE. Notice also that if you omit ELSE and no condition matches (including NULL inputs), CASE returns NULL automatically.",
        ),
      ]),
    ]),
    part("coalesce-nullif", "COALESCE & NULLIF", "2. Stripping sentinels with NULLIF + COALESCE", [
      p(
        "ShopNova's orders table mixes missing discount_code values (NULL) with literal 'NONE' strings (orders 5003, 5008, 5016). NULLIF(a, b) returns NULL when a = b, allowing COALESCE to replace both in one clean expression:",
      ),
      table(
        ["Behaviour"],
        ["COALESCE(a, b, ...)", "Returns first non-NULL expression; ANSI standard across PG, MySQL, Oracle"],
        ["NULLIF(a, b)", "Returns NULL if a = b; otherwise returns a (guard against 'NONE' or 0)"],
      ),
      sql(
        `SELECT order_id,
       discount_code AS raw_code,
       COALESCE(NULLIF(discount_code, 'NONE'), 'No code') AS clean_code
FROM orders
WHERE order_id BETWEEN 5001 AND 5008
ORDER BY order_id;`,
        {
          output: `order_id | raw_code  | clean_code
---------+-----------+-----------
    5001 | NULL      | No code   
    5002 | WELCOME10 | WELCOME10 
    5003 | NONE      | No code   
    5004 | NULL      | No code   
    5005 | SPRING15  | SPRING15  
    5006 | NULL      | No code   
    5007 | NULL      | No code   
    5008 | NONE      | No code   `,
        },
      ),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Putting broad conditions first in CASE",
      "Writing WHEN order_total >= 100 THEN 'Medium' BEFORE WHEN order_total >= 500 THEN 'Large' captures 1299 under 'Medium' because CASE stops at the first TRUE match.",
    ),
    warn(
      "Using Oracle NVL instead of COALESCE",
      "NVL(a, b) only works in Oracle (taking two arguments and eagerly evaluating b). COALESCE is ANSI standard, works in all three dialects, and short-circuits.",
    ),
    warn(
      "Mixing types inside COALESCE",
      "COALESCE(order_total, 'Unknown') fails in PostgreSQL and Oracle because numeric and text types cannot share one output column—cast order_total to text first or keep numbers numeric.",
    ),
  ],
  exercises: [
    ex(
      "m02-l1-ex1",
      "predict",
      "NULLIF result",
      "What does SELECT NULLIF('NONE', 'NONE') AS result return?",
      "SELECT NULLIF('NONE', 'NONE') AS result;",
      `result
------
NULL  `,
      ["NULLIF(a, b) returns NULL whenever a equals b."],
      "SELECT NULLIF('NONE', 'NONE') AS result;",
      "When both arguments match, NULLIF turns the sentinel string 'NONE' into a true SQL NULL.",
    ),
    ex(
      "m02-l1-ex2",
      "fix",
      "Add missing ELSE",
      "This CASE only labels 'shipped' orders as 'Done', leaving every other row as NULL. Add an ELSE 'Open/Other' branch and sort by order_id LIMIT 6.",
      "SELECT order_id,\n       CASE WHEN status = 'shipped' THEN 'Done' END AS state_flag\nFROM orders\nORDER BY order_id\nLIMIT 6;",
      `order_id | state_flag
---------+-----------
    5001 | Done      
    5002 | Done      
    5003 | Open/Other
    5004 | Done      
    5005 | Done      
    5006 | Open/Other`,
      ["Add ELSE 'Open/Other' right before END."],
      "SELECT order_id,\n       CASE WHEN status = 'shipped' THEN 'Done' ELSE 'Open/Other' END AS state_flag\nFROM orders\nORDER BY order_id\nLIMIT 6;",
      "Adding ELSE prevents unhandled branches from returning NULL.",
    ),
    ex(
      "m02-l1-ex3",
      "complete",
      "Fallback channel",
      "Complete the query so customers 112 and 121 (NULL channel) display 'direct' instead of NULL.",
      "SELECT customer_id,\n       ___(channel, 'direct') AS channel_clean\nFROM customers\nORDER BY customer_id\nLIMIT 6;",
      `customer_id | channel_clean
------------+--------------
        101 | organic      
        102 | paid_search  
        104 | organic      
        105 | referral     
        108 | organic      
        112 | direct       `,
      ["Use COALESCE(channel, 'direct')."],
      "SELECT customer_id,\n       COALESCE(channel, 'direct') AS channel_clean\nFROM customers\nORDER BY customer_id\nLIMIT 6;",
      "COALESCE substitutes the fallback only when channel IS NULL.",
    ),
    ex(
      "m02-l1-ex4",
      "build",
      "Order size buckets",
      "Label ShopNova orders < 100 as 'Small', 100–499 as 'Medium', and >= 500 as 'Large' for orders 5001–5006.",
      "SELECT order_id,\n       CASE ___ END AS size_label\nFROM orders\nWHERE order_id <= 5006\nORDER BY order_id;",
      `order_id | size_label
---------+-----------
    5001 | Large     
    5002 | Medium    
    5003 | Medium    
    5004 | Medium    
    5005 | Medium    
    5006 | Small     `,
      ["Order WHEN branches from < 100 to < 500, ending with ELSE 'Large'."],
      "SELECT order_id,\n       CASE\n         WHEN order_total < 100 THEN 'Small'\n         WHEN order_total < 500 THEN 'Medium'\n         ELSE 'Large'\n       END AS size_label\nFROM orders\nWHERE order_id <= 5006\nORDER BY order_id;",
      "Because WHEN clauses short-circuit in order, < 500 cleanly captures 100 through 499.",
    ),
    ex(
      "m02-l1-ex5",
      "build",
      "Clean discount code",
      "Turn both NULL and 'NONE' values of discount_code into 'No code' for orders 5001–5006.",
      "SELECT order_id, ___ AS discount_clean\nFROM orders\nWHERE order_id <= 5006\nORDER BY order_id;",
      `order_id | discount_clean
---------+---------------
    5001 | No code       
    5002 | WELCOME10     
    5003 | No code       
    5004 | No code       
    5005 | SPRING15      
    5006 | No code       `,
      ["Combine COALESCE and NULLIF: COALESCE(NULLIF(discount_code, 'NONE'), 'No code')."],
      "SELECT order_id,\n       COALESCE(NULLIF(discount_code, 'NONE'), 'No code') AS discount_clean\nFROM orders\nWHERE order_id <= 5006\nORDER BY order_id;",
      "NULLIF turns 'NONE' into NULL, and COALESCE replaces every NULL with 'No code'.",
    ),
    ex(
      "m02-l1-ex6",
      "challenge",
      "Prevent division by zero",
      "On daily_summary, compute the shipped rate (100.0 * shipped_orders / total_orders) rounded to 1 decimal, returning NULL rather than crashing on 2025-01-12 where total_orders is 0.",
      "SELECT summary_date,\n       ROUND(100.0 * shipped_orders / ___, 1) AS ship_rate\nFROM daily_summary\nORDER BY summary_date;",
      `summary_date | ship_rate
-------------+----------
2025-01-10   |        90
2025-01-11   |        80
2025-01-12   | NULL     
2025-01-13   |        90`,
      ["Wrap total_orders in NULLIF(total_orders, 0) inside the denominator."],
      "SELECT summary_date,\n       ROUND(100.0 * shipped_orders / NULLIF(total_orders, 0), 1) AS ship_rate\nFROM daily_summary\nORDER BY summary_date;",
      "NULLIF(0, 0) produces NULL, and dividing by NULL safely returns NULL instead of throwing Division by Zero.",
    ),
  ],
  takeaways: [
    "CASE stops at the first TRUE condition—order thresholds carefully and include ELSE.",
    "Pair COALESCE(NULLIF(col, 'NONE'), 'Fallback') to eliminate legacy sentinel strings and NULLs together.",
    "Wrap denominators in NULLIF(denom, 0) everywhere you divide.",
  ],
  references: [
    {
      title: "PostgreSQL Conditional Expressions (CASE, COALESCE, NULLIF)",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/functions-conditional.html",
      note: "Short-circuit guarantees and type resolution rules.",
    },
    {
      title: "MySQL 8.0 Flow Control Functions",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/flow-control-functions.html",
      note: "Portable CASE, COALESCE, and NULLIF behaviour.",
    },
  ],
  next: {
    id: "m02-text-cleaning",
    connection: "Trim hidden spaces, standardise casing, and extract email domains across PostgreSQL, MySQL, and Oracle.",
  },
});
