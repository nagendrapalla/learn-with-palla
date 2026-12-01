import { lesson, part, p, sql, sqlTabs, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m01-distinct-in-like",
  number: 2,
  module: 1,
  title: "DISTINCT, IN, BETWEEN, and pattern matching",
  subtitle: "Finding unique categories, filtering lists cleanly, half-open date ranges, and portable LIKE.",
  minutes: 15,
  introduction:
    "Analysts constantly audit which statuses or channels exist, filter multiple values cleanly with IN, and match email domains. A small mistake with BETWEEN on timestamps or dialect-only ILIKE can drop an entire day of revenue.",
  objectives: [
    "Inspect unique values cleanly with SELECT DISTINCT",
    "Replace repetitive OR chains with IN and NOT IN",
    "Prefer half-open >= / < intervals over BETWEEN on timestamps",
    "Write case-insensitive LIKE patterns across PostgreSQL, MySQL, and Oracle",
  ],
  parts: [
    part("distinct-in", "DISTINCT, IN & BETWEEN", "1. Unique values, IN lists, and date ranges", [
      p(
        "DISTINCT removes duplicate rows across every column in SELECT. Before aggregating metrics, run SELECT DISTINCT status FROM orders to catch typos and whitespace early.",
      ),
      sql(
        `SELECT DISTINCT category
FROM products
ORDER BY category ASC;`,
        {
          output: `category   
-----------
Electronics
Home       
Office     `,
        },
      ),
      p("When filtering against several exact values, IN is shorter and clearer than chained ORs. For date windows, remember BETWEEN is inclusive on both endpoints:"),
      sql(
        `SELECT order_id, order_date, status
FROM orders
WHERE status IN ('cancelled', 'refunded')
  AND order_date >= DATE '2025-01-01'
  AND order_date < DATE '2025-04-01'
ORDER BY order_id ASC;`,
        {
          output: `order_id | order_date | status   
---------+------------+----------
    5009 | 2025-01-22 | cancelled
    5015 | 2025-03-02 | refunded `,
        },
      ),
      under("Why half-open [start, next_day) beats BETWEEN for timestamps", [
        p(
          "If order_date is a TIMESTAMP/DATETIME column instead of a pure DATE, BETWEEN '2025-01-01' AND '2025-01-31' silently expands to '2025-01-31 00:00:00'. Every order placed at 09:15 AM on January 31 vanishes! Writing >= DATE '2025-01-01' AND < DATE '2025-02-01' catches the entire month down to the microsecond.",
        ),
      ]),
    ]),
    part("like-dialects", "Pattern matching across dialects", "2. Case-insensitive LIKE across dialects", [
      p("In LIKE patterns, % matches zero or more characters and _ matches exactly one character. Case sensitivity, however, depends on the database engine:"),
      table(
        ["Case sensitivity rule", "Portable pattern"],
        ["PostgreSQL", "LIKE is case-sensitive; ILIKE is PostgreSQL-only", "LOWER(col) LIKE '%@gmail.com'"],
        ["MySQL", "Often case-insensitive under utf8mb4_0900_ai_ci, not always", "LOWER(col) LIKE '%@gmail.com'"],
        ["Oracle", "LIKE is case-sensitive (no ILIKE keyword)", "LOWER(col) LIKE '%@gmail.com'"],
      ),
      sqlTabs(
        sql(
          `SELECT customer_id, name, email
FROM customers
WHERE email ILIKE '%@yahoo.com'
ORDER BY customer_id;`,
          {
            output: `customer_id | name        | email                
------------+-------------+----------------------
        102 | Liam Brooks | LIAM.BROOKS@YAHOO.COM
        112 | Ethan Cole  | ethan.cole@yahoo.com `,
          },
        ),
        sql(
          `SELECT customer_id, name, email
FROM customers
WHERE LOWER(email) LIKE '%@yahoo.com'
ORDER BY customer_id;`,
        ),
        sql(
          `SELECT customer_id, name, email
FROM customers
WHERE LOWER(email) LIKE '%@yahoo.com'
ORDER BY customer_id;`,
        ),
      ),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Treating DISTINCT as a function around one column",
      "SELECT DISTINCT state, city applies uniqueness to the (state, city) pair—parentheses in SELECT DISTINCT(state), city do not change that!",
    ),
    warn(
      "Relying on BETWEEN on timestamp columns",
      "Always use half-open ranges (>= start AND < end_exclusive) whenever time-of-day exists, or when writing reusable monthly warehouse templates.",
    ),
    warn(
      "Shipping PostgreSQL ILIKE into Oracle or MySQL",
      "LOWER(column) LIKE '%pattern%' runs everywhere without syntax errors.",
    ),
  ],
  exercises: [
    ex(
      "m01-l2-ex1",
      "predict",
      "BETWEEN inclusivity",
      "Does WHERE list_price BETWEEN 50 AND 100 include the ShopNova products priced at 75.00, and would it include 100.00? Run to verify which products qualify.",
      "SELECT product_name, list_price\nFROM products\nWHERE list_price BETWEEN 50 AND 100\nORDER BY product_id;",
      `product_name         | list_price
---------------------+-----------
LED Task Lamp        |         75
Bamboo Monitor Stand |         75`,
      ["BETWEEN a AND b is shorthand for col >= a AND col <= b.", "Both boundaries (50 and 100 inclusive) qualify."],
      "SELECT product_name, list_price\nFROM products\nWHERE list_price BETWEEN 50 AND 100\nORDER BY product_id;",
      "Yes—BETWEEN is inclusive at both bounds (>= 50 AND <= 100), returning LED Task Lamp and Bamboo Monitor Stand.",
    ),
    ex(
      "m01-l2-ex2",
      "fix",
      "Portable case-insensitive match",
      "Rewrite this PostgreSQL-only ILIKE query so it catches Liam Brooks's uppercase YAHOO address in PostgreSQL, MySQL, and Oracle.",
      "SELECT customer_id, email\nFROM customers\nWHERE email ILIKE '%@yahoo.com';",
      `customer_id | email                
------------+----------------------
        102 | LIAM.BROOKS@YAHOO.COM
        112 | ethan.cole@yahoo.com `,
      ["Oracle and MySQL do not support ILIKE.", "Normalise email with LOWER(email) before LIKE."],
      "SELECT customer_id, email\nFROM customers\nWHERE LOWER(email) LIKE '%@yahoo.com'\nORDER BY customer_id;",
      "LOWER(email) LIKE '%@yahoo.com' works identically across PostgreSQL, MySQL, and Oracle.",
    ),
    ex(
      "m01-l2-ex3",
      "complete",
      "Distinct channels",
      "Complete the query to list every distinct non-NULL channel in customers, sorted alphabetically.",
      "SELECT ___ channel\nFROM customers\nWHERE channel IS NOT NULL\nORDER BY channel;",
      `channel    
-----------
organic    
paid_search
referral   `,
      ["Use SQL's deduplication keyword directly after SELECT."],
      "SELECT DISTINCT channel\nFROM customers\nWHERE channel IS NOT NULL\nORDER BY channel;",
      "DISTINCT removes repeated rows so each acquisition channel appears once.",
    ),
    ex(
      "m01-l2-ex4",
      "build",
      "Quarter 1 orders",
      "Return order_id and order_date for orders placed in Q1 2025 (2025-01-01 through 2025-03-31 inclusive), sorted by order_id.",
      "SELECT order_id, order_date\nFROM orders\nWHERE ___\nORDER BY order_id;",
      `order_id | order_date
---------+-----------
    5004 | 2025-01-04
    5005 | 2025-01-10
    5006 | 2025-01-11
    5007 | 2025-01-12
    5008 | 2025-01-15
    5009 | 2025-01-22
    5010 | 2025-01-29
    5011 | 2025-02-03
    5012 | 2025-02-10
    5013 | 2025-02-14
    5014 | 2025-02-20
    5015 | 2025-03-02
... (3 more rows)`,
      ["For pure DATE columns, BETWEEN DATE '2025-01-01' AND DATE '2025-03-31' or >= / < both match the 15 Q1 orders."],
      "SELECT order_id, order_date\nFROM orders\nWHERE order_date BETWEEN DATE '2025-01-01' AND DATE '2025-03-31'\nORDER BY order_id;",
      "15 orders fall in Q1 2025 (excluding the three December 2024 orders 5001–5003).",
    ),
    ex(
      "m01-l2-ex5",
      "build",
      "Exclude cancelled and refunded",
      "List order_id and status for ShopNova orders whose status is NOT IN ('cancelled', 'refunded'), sorted by order_id.",
      "SELECT order_id, status\nFROM orders\nWHERE ___\nORDER BY order_id;",
      `order_id | status    
---------+-----------
    5001 | shipped   
    5002 | shipped   
    5003 | delivered 
    5004 | shipped   
    5005 | shipped   
    5006 | delivered 
    5007 | shipped   
    5008 |  delivered
    5010 | shipped   
    5011 | shipped   
    5012 | shipped   
    5013 | delivered 
... (4 more rows)`,
      ["Use status NOT IN ('cancelled', 'refunded').", "Be careful later: if a column in NOT IN can contain NULL, see Lesson 4."],
      "SELECT order_id, status\nFROM orders\nWHERE status NOT IN ('cancelled', 'refunded')\nORDER BY order_id;",
      "Returns the 16 non-cancelled/non-refunded orders cleanly.",
    ),
    ex(
      "m01-l2-ex6",
      "challenge",
      "Half-open date range",
      "Write a half-open range filter (>= start AND < next_month) returning order_id and order_date for all of January 2025.",
      "SELECT order_id, order_date\nFROM orders\nWHERE ___\nORDER BY order_id;",
      `order_id | order_date
---------+-----------
    5004 | 2025-01-04
    5005 | 2025-01-10
    5006 | 2025-01-11
    5007 | 2025-01-12
    5008 | 2025-01-15
    5009 | 2025-01-22
    5010 | 2025-01-29`,
      ["Start at DATE '2025-01-01' inclusive.", "End strictly before (<) DATE '2025-02-01'."],
      "SELECT order_id, order_date\nFROM orders\nWHERE order_date >= DATE '2025-01-01'\n  AND order_date < DATE '2025-02-01'\nORDER BY order_id;",
      "Half-open intervals [2025-01-01, 2025-02-01) include 23:59:59 timestamps on Jan 31 without double-counting Feb 1 midnight.",
    ),
  ],
  takeaways: [
    "Use SELECT DISTINCT to audit dirty categorical values before grouping.",
    "Always write >= start AND < end_exclusive when filtering timestamp ranges.",
    "Use LOWER(col) LIKE '...' for portable case-insensitive matching.",
  ],
  references: [
    {
      title: "PostgreSQL Pattern Matching (LIKE & ILIKE)",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/functions-matching.html",
      note: "Behaviour of %, _, and dialect-specific ILIKE.",
    },
    {
      title: "Oracle SQL BETWEEN and LIKE Conditions",
      author: "Oracle Corporation",
      url: "https://docs.oracle.com/en/database/oracle/oracle-database/23/sqlrf/Pattern-matching-Conditions.html",
      note: "Inclusive range bounds and case sensitivity.",
    },
  ],
  next: {
    id: "m01-limit-fetch-ties",
    connection: "Learn how PostgreSQL, MySQL, and Oracle limit top rows and break sorting ties cleanly.",
  },
});
