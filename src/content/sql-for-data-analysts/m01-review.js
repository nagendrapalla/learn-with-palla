import { review, p, ul, sqlTabs, q } from "./_kit.js";

export default review({
  id: "m01-review",
  module: 1,
  title: "Module 1 review",
  subtitle: "Recap, mini project, and 15-question quiz.",
  minutes: 15,
  introduction: "You have learned how to select columns, filter rows, sort deterministically, limit results across PostgreSQL, MySQL, and Oracle, and handle NULLs safely.",
  objectives: [
    "Review all Module 1 filtering, sorting, and NULL-handling concepts",
    "Complete the Top-10 California Shipped Orders mini project",
    "Pass the 15-question Module 1 quiz",
  ],
  sections: [
    {
      id: "recap",
      short: "Recap",
      title: "1. What you covered",
      blocks: [
        ul([
          "Explicit column lists in SELECT, filtering in WHERE, sorting in ORDER BY",
          "DISTINCT, IN, BETWEEN, and portable case-insensitive LOWER(col) LIKE",
          "LIMIT (PostgreSQL/MySQL) vs FETCH FIRST N ROWS ONLY (Oracle/ANSI) with tie-breakers",
          "IS NULL / IS NOT NULL and avoiding the NOT IN (NULL) trap",
        ]),
      ],
    },
    {
      id: "mini-project",
      short: "Mini project",
      title: "2. Mini project: Top-5 shipped orders in Q1 2025",
      blocks: [
        p("Write a query that returns the 5 largest shipped orders placed in Q1 2025, breaking ties by order_id ASC:"),
        sqlTabs(
          { type: "code", lang: "sql", code: "SELECT order_id, order_date, order_total\nFROM orders\nWHERE status = 'shipped'\n  AND order_date >= DATE '2025-01-01'\n  AND order_date < DATE '2025-04-01'\nORDER BY order_total DESC, order_id ASC\nLIMIT 5;" },
          { type: "code", lang: "sql", code: "SELECT order_id, order_date, order_total\nFROM orders\nWHERE status = 'shipped'\n  AND order_date >= '2025-01-01'\n  AND order_date < '2025-04-01'\nORDER BY order_total DESC, order_id ASC\nLIMIT 5;" },
          { type: "code", lang: "sql", code: "SELECT order_id, order_date, order_total\nFROM orders\nWHERE status = 'shipped'\n  AND order_date >= DATE '2025-01-01'\n  AND order_date < DATE '2025-04-01'\nORDER BY order_total DESC, order_id ASC\nFETCH FIRST 5 ROWS ONLY;" },
        ),
      ],
    },
  ],
  quiz: [
    q("Which clause filters rows before sorting?", ["ORDER BY", "WHERE", "LIMIT", "SELECT"], 1, "WHERE filters rows before ORDER BY sorts them."),
    q("Which operator has higher precedence?", ["OR", "AND", "They are equal", "Depends on dialect"], 1, "AND binds tighter than OR, so use parentheses around OR."),
    q("How do you test for a NULL value in SQL?", ["= NULL", "== NULL", "IS NULL", "EQUALS NULL"], 2, "Always use IS NULL or IS NOT NULL."),
    q("What does WHERE 1 NOT IN (2, NULL) evaluate to?", ["TRUE", "FALSE", "UNKNOWN", "0"], 2, "1 <> NULL is UNKNOWN, making the whole ANDed expression UNKNOWN."),
    q("Which syntax limits rows in Oracle 19c/23ai?", ["LIMIT 10", "TOP 10", "FETCH FIRST 10 ROWS ONLY", "TAKE 10"], 2, "Oracle uses ANSI FETCH FIRST N ROWS ONLY."),
    q("Which syntax limits rows in MySQL 8.0?", ["LIMIT 10", "TOP 10", "ROWNUM <= 10", "TAKE 10"], 0, "MySQL uses LIMIT."),
    q("Why add a unique column to ORDER BY when using LIMIT?", ["Faster execution", "Deterministic tie-breaking", "Required by SQL", "Avoids NULLs"], 1, "A unique tie-breaker ensures reproducible Top-N results."),
    q("Which keyword removes duplicate values in SELECT?", ["UNIQUE", "DISTINCT", "ONLY", "DEDUPE"], 1, "SELECT DISTINCT removes duplicate rows."),
    q("Is BETWEEN 10 AND 20 inclusive of 10 and 20?", ["Yes, both", "Only 10", "Only 20", "Neither"], 0, "BETWEEN is inclusive on both endpoints."),
    q("Which pattern-matching operator is PostgreSQL-specific for case-insensitive matching?", ["LIKE", "ILIKE", "SIMILAR", "MATCH"], 1, "ILIKE is PostgreSQL-specific; use LOWER(col) LIKE for portability."),
    q("Which date range pattern is safest for timestamp columns?", ["BETWEEN '2025-01-01' AND '2025-01-31'", ">= '2025-01-01' AND < '2025-02-01'", "LIKE '2025-01%'", "= '2025-01'"], 1, "Half-open ranges (>= start AND < next_month) never miss late-day timestamps."),
    q("In PostgreSQL, which data type is standard for currency/exact decimals?", ["FLOAT", "NUMERIC(10,2)", "DOUBLE", "INT"], 1, "NUMERIC(10,2) stores exact decimal values."),
    q("In Oracle, which data type is standard for variable-length text?", ["TEXT", "VARCHAR2", "STRING", "CHAR"], 1, "Oracle uses VARCHAR2."),
    q("What does ORDER BY col DESC, id ASC do?", ["Sorts col ascending", "Sorts col descending, breaking ties by id ascending", "Sorts id first", "Throws an error"], 1, "Each column in ORDER BY has its own sort direction."),
    q("Why avoid SELECT * in production analytics queries?", ["It is invalid SQL", "It breaks ORDER BY", "It pulls unnecessary columns and can break downstream schemas", "It disables WHERE"], 2, "Explicit column lists are clearer, faster, and safer."),
  ],
  takeaways: [
    "You are ready to move on to Module 1 interview questions or Module 2.",
  ],
  next: { id: "m01-interview", label: "Module 1 interview questions", connection: "Review common SQL interview questions for Module 1." },
});
