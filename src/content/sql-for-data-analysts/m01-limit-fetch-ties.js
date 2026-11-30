import { lesson, part, p, sqlTabs, warn, ex } from "./_kit.js";

export default lesson({
  id: "m01-limit-fetch-ties",
  number: 3,
  module: 1,
  title: "Limiting rows and breaking ties",
  subtitle: "LIMIT vs FETCH FIRST, OFFSET, and deterministic sorting.",
  minutes: 15,
  introduction: "Top-10 reports are one of the most common asks in analytics. This is also one of the biggest syntax differences between PostgreSQL, MySQL, and Oracle.",
  objectives: [
    "Limit query results in PostgreSQL, MySQL, and Oracle",
    "Break sort ties deterministically using a unique column",
    "Use OFFSET for pagination",
  ],
  parts: [
    part("limit-fetch", "LIMIT vs FETCH", "1. Top-N syntax in each dialect", [
      p("PostgreSQL and MySQL use LIMIT, while Oracle (12c+) and ANSI SQL use FETCH FIRST N ROWS ONLY:"),
      sqlTabs(
        [
          p("PostgreSQL supports both LIMIT and standard FETCH FIRST:"),
          ... [ { type: "code", lang: "sql", code: "SELECT product_name, list_price\nFROM products\nORDER BY list_price DESC, product_id ASC\nLIMIT 10;" } ],
        ],
        [
          p("MySQL uses LIMIT (with optional OFFSET):"),
          ... [ { type: "code", lang: "sql", code: "SELECT product_name, list_price\nFROM products\nORDER BY list_price DESC, product_id ASC\nLIMIT 10;" } ],
        ],
        [
          p("Oracle uses FETCH FIRST N ROWS ONLY (after ORDER BY):"),
          ... [ { type: "code", lang: "sql", code: "SELECT product_name, list_price\nFROM products\nORDER BY list_price DESC, product_id ASC\nFETCH FIRST 10 ROWS ONLY;" } ],
        ],
      ),
    ]),
  ],
  mistakes: [
    warn("Non-deterministic Top-N", "If two products have the exact same list_price, ORDER BY list_price DESC alone can return different rows on different runs. Always add a unique tie-breaker like product_id ASC."),
  ],
  exercises: [
    ex("m01-l3-ex1", "predict", "Tie-breaker column", "Why do we add product_id ASC after list_price DESC?", "ORDER BY list_price DESC, product_id ASC", "To make the sort deterministic when prices tie.", ["product_id is unique."], "ORDER BY list_price DESC, product_id ASC", "A unique tie-breaker guarantees reproducible Top-N results."),
    ex("m01-l3-ex2", "fix", "Oracle row limit", "Fix this query so it runs on Oracle 19c/23ai.", "SELECT product_name, list_price FROM products ORDER BY list_price DESC LIMIT 5;", "FETCH FIRST 5 ROWS ONLY", ["Oracle does not support LIMIT."], "SELECT product_name, list_price FROM products ORDER BY list_price DESC FETCH FIRST 5 ROWS ONLY;", "Oracle uses FETCH FIRST 5 ROWS ONLY."),
    ex("m01-l3-ex3", "complete", "Top 20 Electronics", "Complete the PostgreSQL/MySQL query to return at most 20 rows.", "SELECT product_id, product_name, list_price\nFROM products\nWHERE category = 'Electronics'\nORDER BY list_price DESC, product_id ASC\n___ 20;", "LIMIT", ["Use LIMIT 20."], "SELECT product_id, product_name, list_price\nFROM products\nWHERE category = 'Electronics'\nORDER BY list_price DESC, product_id ASC\nLIMIT 20;", "LIMIT 20 caps the output at 20 rows."),
    ex("m01-l3-ex4", "build", "5 most recent orders", "Write a query for your dialect returning the 5 most recent orders (tie-broken by order_id DESC).", "SELECT order_id, order_date FROM orders ORDER BY ___;", "5 most recent orders", ["Sort by order_date DESC, order_id DESC."], "SELECT order_id, order_date FROM orders ORDER BY order_date DESC, order_id DESC LIMIT 5;", "Returns the 5 latest orders deterministically."),
    ex("m01-l3-ex5", "build", "Pagination with OFFSET", "Return rows 11–20 of products sorted by product_id ASC.", "SELECT product_id, product_name FROM products ORDER BY product_id ASC ___;", "Rows 11-20", ["Use LIMIT 10 OFFSET 10 (or OFFSET 10 ROWS FETCH NEXT 10 ROWS ONLY)."], "SELECT product_id, product_name FROM products ORDER BY product_id ASC LIMIT 10 OFFSET 10;", "Skips the first 10 rows and returns the next 10."),
    ex("m01-l3-ex6", "challenge", "ANSI portable Top-N", "Write the Top-5 products query using ANSI FETCH FIRST syntax (works in both PostgreSQL and Oracle).", "SELECT product_name, list_price FROM products ORDER BY list_price DESC, product_id ASC ___;", "FETCH FIRST 5 ROWS ONLY", ["ANSI SQL uses FETCH FIRST 5 ROWS ONLY."], "SELECT product_name, list_price FROM products ORDER BY list_price DESC, product_id ASC FETCH FIRST 5 ROWS ONLY;", "FETCH FIRST is standard ANSI SQL."),
  ],
  takeaways: [
    "PostgreSQL and MySQL use LIMIT; Oracle uses FETCH FIRST N ROWS ONLY.",
    "Always include a unique tie-breaker in ORDER BY when limiting rows.",
  ],
  next: { id: "m01-null-basics", label: "Lesson 4: Working with NULLs safely", connection: "Avoid silent bugs from NULL comparisons and NOT IN." },
});
