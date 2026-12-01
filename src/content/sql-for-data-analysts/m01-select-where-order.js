import { lesson, part, p, sql, sqlTabs, table, under, warn, analogy, h3, ex } from "./_kit.js";

export default lesson({
  id: "m01-select-where-order",
  number: 1,
  module: 1,
  title: "SELECT, WHERE, and ORDER BY",
  subtitle: "Selecting explicit columns, combining WHERE conditions cleanly, and sorting results predictably.",
  minutes: 15,
  introduction:
    "Marketing wants a mailing list of ShopNova customers in California, sorted with the oldest signups first. Writing SELECT, WHERE, and ORDER BY cleanly is the foundation behind every dashboard, ad-hoc pull, and data pipeline you will ever ship.",
  introExtra: [
    analogy(
      "Think of a SQL query like filtering a warehouse inventory sheet: first pick the shelf rows that match your rules (WHERE), next copy down only the columns requested (SELECT), and finally stack the printed pages in sequence (ORDER BY).",
    ),
  ],
  objectives: [
    "Select explicit columns instead of SELECT * to protect reports and bandwidth",
    "Filter rows accurately using WHERE, AND, OR, and parentheses",
    "Sort outputs ascending or descending across one or multiple columns",
  ],
  parts: [
    part("select-where", "Columns, filter & sort", "1. Pick columns, filter rows, then sort", [
      p(
        "Always list the exact columns a stakeholder asked for. SQL filters candidate rows in WHERE first, evaluates column expressions and aliases in SELECT second, and sorts the final rows in ORDER BY last.",
      ),
      sql(
        `SELECT customer_id, name, city, signup_date
FROM customers
WHERE state = 'CA'
ORDER BY signup_date ASC;`,
        {
          output: `customer_id | name       | city        | signup_date
------------+------------+-------------+------------
        104 | Maya Lin   | San Jose    | 2024-01-12 
        118 | Omar Patel | Los Angeles | 2024-03-04 `,
        },
      ),
      p(
        "Notice customer 108 (Priya Nair in San Diego) did not appear! In raw operational tables, her state is stored as ' ca ' with whitespace and lowercase letters—something you will spot and clean in Module 2.",
      ),
      under("Logical execution order (why SELECT aliases fail in WHERE)", [
        p(
          "Although you type SELECT at the top of the query, every SQL engine executes clauses in a fixed logical pipeline:",
        ),
        table(
          ["Role"],
          ["1. FROM", "Locate and join the source table(s)"],
          ["2. WHERE", "Keep only rows where the predicate evaluates to TRUE"],
          ["3. SELECT", "Compute expressions and assign column aliases (AS ...)"],
          ["4. ORDER BY", "Sort surviving rows (can reference column aliases)"],
        ),
      ]),
    ]),
    part("dialects", "Date literals & rules", "2. Combining conditions and date literals", [
      p(
        "In WHERE, AND always binds tighter than OR—just like multiplication binds tighter than addition. Whenever you mix AND and OR, wrap the OR branches in parentheses so intent stays unambiguous.",
      ),
      sql(
        `SELECT customer_id, name, state, channel
FROM customers
WHERE state = 'CA'
  AND (channel = 'organic' OR channel = 'referral')
ORDER BY customer_id ASC;`,
        {
          output: `customer_id | name       | state | channel 
------------+------------+-------+---------
        104 | Maya Lin   | CA    | organic 
        118 | Omar Patel | CA    | referral`,
        },
      ),
      p("When filtering date columns, ANSI DATE 'YYYY-MM-DD' works cleanly in PostgreSQL and Oracle, while MySQL also accepts quoted ISO strings:"),
      sqlTabs(
        sql(
          `SELECT order_id, order_date, order_total
FROM orders
WHERE order_date >= DATE '2025-03-01'
ORDER BY order_date ASC;`,
          {
            output: `order_id | order_date | order_total
---------+------------+------------
    5015 | 2025-03-02 |         249
    5016 | 2025-03-08 |         181
    5017 | 2025-03-15 |         149
    5018 | 2025-03-29 |          99`,
          },
        ),
        sql(
          `SELECT order_id, order_date, order_total
FROM orders
WHERE order_date >= '2025-03-01'
ORDER BY order_date ASC;`,
        ),
        sql(
          `SELECT order_id, order_date, order_total
FROM orders
WHERE order_date >= DATE '2025-03-01'
ORDER BY order_date ASC;`,
        ),
      ),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "AND vs OR precedence",
      "Writing WHERE state = 'CA' AND channel = 'organic' OR channel = 'referral' actually means (state = 'CA' AND channel = 'organic') OR channel = 'referral'—leaking referral customers from other states!",
    ),
    warn(
      "Using a column alias inside WHERE",
      "Because SELECT runs after WHERE, writing SELECT order_total * 1.1 AS gross FROM orders WHERE gross > 500 throws an invalid identifier error in PostgreSQL, MySQL, and Oracle.",
    ),
    warn(
      "Trusting table scan order without ORDER BY",
      "SQL tables are unordered sets. Even if rows happen to come back sorted today, a parallel scan or vacuum tomorrow can scramble them unless you write ORDER BY.",
    ),
  ],
  exercises: [
    ex(
      "m01-l1-ex1",
      "predict",
      "Predict sort order",
      "When sorting ShopNova customers by ORDER BY signup_date DESC, customer_id ASC, which customer appears first?",
      "SELECT customer_id, name, signup_date\nFROM customers\nORDER BY signup_date DESC, customer_id ASC;",
      `customer_id | name        | signup_date
------------+-------------+------------
        121 | Lucas Meyer | 2024-04-15
        120 | Hana Sato   | 2024-04-02
        115 | Sofia Rossi | 2024-03-10
        118 | Omar Patel  | 2024-03-04
        112 | Ethan Cole  | 2024-03-01
        108 | Priya Nair  | 2024-02-20
        105 | Noah Diaz   | 2024-02-14
        104 | Maya Lin    | 2024-01-12
        102 | Liam Brooks | 2024-01-09
        101 | Ava Chen    | 2024-01-05`,
      ["DESC sorts dates from latest to earliest.", "Inspect customers signup_date values in 2024."],
      "SELECT customer_id, name, signup_date\nFROM customers\nORDER BY signup_date DESC, customer_id ASC;",
      "ORDER BY signup_date DESC places the newest signup (2024-04-15, Lucas Meyer) at row 1.",
    ),
    ex(
      "m01-l1-ex2",
      "fix",
      "Fix OR precedence",
      "Marketing wants CA customers from either the 'organic' or 'referral' channels, but this query leaks non-CA referral customers. Fix the precedence bug.",
      "SELECT customer_id, name, state, channel\nFROM customers\nWHERE state = 'CA' AND channel = 'organic' OR channel = 'referral';",
      `customer_id | name       | state | channel 
------------+------------+-------+---------
        104 | Maya Lin   | CA    | organic 
        118 | Omar Patel | CA    | referral`,
      ["AND binds tighter than OR.", "Wrap channel = 'organic' OR channel = 'referral' inside parentheses."],
      "SELECT customer_id, name, state, channel\nFROM customers\nWHERE state = 'CA' AND (channel = 'organic' OR channel = 'referral')\nORDER BY customer_id;",
      "Parentheses force SQL to match state = 'CA' with either channel instead of letting referral bypass the state filter.",
    ),
    ex(
      "m01-l1-ex3",
      "complete",
      "Filter premium electronics",
      "Complete the query to list Electronics products priced strictly above 200, sorted highest price first.",
      "SELECT product_id, product_name, list_price\nFROM products\nWHERE category = 'Electronics' ___ list_price > 200\nORDER BY list_price DESC;",
      `product_id | product_name            | list_price
-----------+-------------------------+-----------
         1 | Pro Laptop 14           |       1299
         3 | 4K USB-C Monitor        |        499
         2 | Noise-Cancel Headphones |        249`,
      ["Both category and list_price conditions must hold simultaneously.", "Replace ___ with AND."],
      "SELECT product_id, product_name, list_price\nFROM products\nWHERE category = 'Electronics' AND list_price > 200\nORDER BY list_price DESC;",
      "AND requires both category = 'Electronics' and list_price > 200 to be TRUE.",
    ),
    ex(
      "m01-l1-ex4",
      "build",
      "California mailing list",
      "Write a query returning customer_id, name, city, and signup_date for state 'CA', oldest signups first.",
      "SELECT ___\nFROM customers\nWHERE ___\nORDER BY ___;",
      `customer_id | name       | city        | signup_date
------------+------------+-------------+------------
        104 | Maya Lin   | San Jose    | 2024-01-12 
        118 | Omar Patel | Los Angeles | 2024-03-04 `,
      ["Select the four requested columns.", "Filter WHERE state = 'CA' and sort ORDER BY signup_date ASC."],
      "SELECT customer_id, name, city, signup_date\nFROM customers\nWHERE state = 'CA'\nORDER BY signup_date ASC;",
      "Filters cleanly to exact CA customers and puts earlier signup dates first.",
    ),
    ex(
      "m01-l1-ex5",
      "build",
      "High-value orders",
      "List order_id and order_total for all orders with order_total >= 500, highest total first.",
      "SELECT ___\nFROM orders\nWHERE ___\nORDER BY ___;",
      `order_id | order_total
---------+------------
    5001 |        1299
    5014 |         799
    5008 |         648
    5010 |         523`,
      ["Use >= 500 in WHERE.", "Sort descending with ORDER BY order_total DESC."],
      "SELECT order_id, order_total\nFROM orders\nWHERE order_total >= 500\nORDER BY order_total DESC;",
      "Only four ShopNova orders reach 500 or above; DESC puts 1299 at the top.",
    ),
    ex(
      "m01-l1-ex6",
      "challenge",
      "Multi-column sort",
      "Return order_id, status, and order_total for orders in 2025 (>= DATE '2025-01-01'), sorted alphabetically by status and highest-to-lowest order_total within each status.",
      "SELECT order_id, status, order_total\nFROM orders\nWHERE ___\nORDER BY ___;",
      `order_id | status     | order_total
---------+------------+------------
    5008 |  delivered |         648
    5009 | cancelled  |         149
    5013 | delivered  |         380
    5006 | delivered  |          75
    5018 | pending    |          99
    5015 | refunded   |         249
    5014 | shipped    |         799
    5010 | shipped    |         523
    5004 | shipped    |         499
    5011 | shipped    |         294
    5007 | shipped    |         220
    5016 | shipped    |         181
... (3 more rows)`,
      ["Filter order_date >= DATE '2025-01-01' (or '2025-01-01' in MySQL).", "Notice ' delivered' sorts before 'cancelled' because ASCII space sorts before letters!"],
      "SELECT order_id, status, order_total\nFROM orders\nWHERE order_date >= DATE '2025-01-01'\nORDER BY status ASC, order_total DESC, order_id ASC;",
      "ORDER BY accepts independent ASC/DESC per column—and sorting status revealed order 5008 has a leading space!",
    ),
  ],
  takeaways: [
    "Specify exact column names in SELECT instead of SELECT *.",
    "Remember logical order: FROM -> WHERE -> SELECT -> ORDER BY.",
    "Always wrap OR expressions in parentheses when combined with AND.",
  ],
  references: [
    {
      title: "PostgreSQL SELECT and WHERE Reference",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/sql-select.html",
      note: "Full clause execution order and sorting behaviour.",
    },
    {
      title: "MySQL 8.0 SELECT Statement",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/select.html",
      note: "Column filtering, aliasing, and ORDER BY rules.",
    },
  ],
  next: {
    id: "m01-distinct-in-like",
    connection: "Learn how to deduplicate lists with DISTINCT, match sets with IN, and filter date ranges safely.",
  },
});
