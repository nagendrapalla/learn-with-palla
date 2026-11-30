import { lesson, part, p, sql, sqlTabs, warn, ex } from "./_kit.js";

export default lesson({
  id: "m01-distinct-in-like",
  number: 2,
  module: 1,
  title: "DISTINCT, IN, BETWEEN, and pattern matching",
  subtitle: "Filtering lists, date ranges, and case-insensitive text.",
  minutes: 15,
  introduction: "Analysts constantly check which categories or channels exist, filter a list of statuses, or search email domains. Each dialect handles case-insensitive pattern matching slightly differently.",
  objectives: [
    "List unique values with SELECT DISTINCT",
    "Filter lists with IN and inclusive ranges with BETWEEN",
    "Match text patterns case-insensitively across PostgreSQL, MySQL, and Oracle",
  ],
  parts: [
    part("distinct-in", "DISTINCT & IN", "1. Unique values and list filters", [
      p("Use DISTINCT to inspect unique values (including messy or misspelt variants) and IN for clean multi-value filters."),
      sql("SELECT DISTINCT channel FROM customers ORDER BY channel;"),
      sql("SELECT order_id, status FROM orders WHERE status IN ('shipped', 'delivered');"),
    ]),
    part("like-dialects", "Pattern matching", "2. Case-insensitive LIKE across dialects", [
      p("PostgreSQL has ILIKE, MySQL LIKE is case-insensitive by default on standard collations, and Oracle uses LOWER() with LIKE:"),
      sqlTabs(
        sql("SELECT customer_id, email FROM customers WHERE email ILIKE '%@gmail.com';"),
        sql("SELECT customer_id, email FROM customers WHERE LOWER(email) LIKE '%@gmail.com';"),
        sql("SELECT customer_id, email FROM customers WHERE LOWER(email) LIKE '%@gmail.com';"),
      ),
    ]),
  ],
  mistakes: [
    warn("BETWEEN with timestamps", "BETWEEN is inclusive on both ends. If order_date is a timestamp, BETWEEN '2025-01-01' AND '2025-01-31' misses rows on Jan 31 after midnight. Prefer >= '2025-01-01' AND < '2025-02-01'."),
  ],
  exercises: [
    ex("m01-l2-ex1", "predict", "BETWEEN inclusivity", "Does WHERE list_price BETWEEN 50 AND 100 include a product priced at 100.00?", "SELECT product_name FROM products WHERE list_price BETWEEN 50 AND 100;", "Yes, BETWEEN is inclusive on both bounds.", ["BETWEEN a AND b means >= a AND <= b."], "SELECT product_name FROM products WHERE list_price BETWEEN 50 AND 100;", "Both 50 and 100 are included."),
    ex("m01-l2-ex2", "fix", "Portable case-insensitive match", "Rewrite this PostgreSQL-only ILIKE query so it works in PostgreSQL, MySQL, and Oracle.", "SELECT customer_id FROM customers WHERE email ILIKE '%@yahoo.com';", "LOWER(email) LIKE '%@yahoo.com'", ["Use LOWER(email) with LIKE."], "SELECT customer_id FROM customers WHERE LOWER(email) LIKE '%@yahoo.com';", "LOWER() + LIKE works identically in all three dialects."),
    ex("m01-l2-ex3", "complete", "Distinct states", "List each state in customers once, sorted alphabetically.", "SELECT ___ state FROM customers ORDER BY state;", "DISTINCT", ["Use DISTINCT after SELECT."], "SELECT DISTINCT state FROM customers ORDER BY state;", "DISTINCT removes duplicate state values."),
    ex("m01-l2-ex4", "build", "Quarter 1 orders", "Find order_id and order_date for orders placed between 2025-01-01 and 2025-03-31 inclusive.", "SELECT order_id, order_date FROM orders WHERE ___;", "Q1 2025 orders", ["Use BETWEEN or >= and <=."], "SELECT order_id, order_date FROM orders WHERE order_date BETWEEN DATE '2025-01-01' AND DATE '2025-03-31';", "Returns all Q1 2025 orders."),
    ex("m01-l2-ex5", "build", "Exclude cancelled", "List order_id and status for orders not in ('cancelled', 'refunded').", "SELECT order_id, status FROM orders WHERE ___;", "Non-cancelled orders", ["Use NOT IN."], "SELECT order_id, status FROM orders WHERE status NOT IN ('cancelled', 'refunded');", "Excludes both cancelled and refunded orders."),
    ex("m01-l2-ex6", "challenge", "Half-open date range", "Write a half-open range filter for all of January 2025 that works even if order_date has a time component.", "SELECT order_id FROM orders WHERE ___;", ">= '2025-01-01' AND < '2025-02-01'", ["Use >= start AND < next_month_start."], "SELECT order_id FROM orders WHERE order_date >= DATE '2025-01-01' AND order_date < DATE '2025-02-01';", "Half-open ranges never miss late-day timestamps."),
  ],
  takeaways: [
    "Use LOWER(col) LIKE ... for portable case-insensitive matching.",
    "Prefer half-open ranges (>= start AND < end) for dates with timestamps.",
  ],
  next: { id: "m01-limit-fetch-ties", label: "Lesson 3: Limiting rows and breaking ties", connection: "Learn LIMIT vs FETCH FIRST across PostgreSQL, MySQL, and Oracle." },
});
