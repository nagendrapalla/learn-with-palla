import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m02-case-coalesce-nullif",
  number: 5,
  module: 2,
  title: "CASE, COALESCE, and NULLIF",
  subtitle: "Segmenting rows and normalising missing or sentinel values.",
  minutes: 15,
  introduction: "Finance wants orders bucketed into Small, Medium, and Large, and Marketing wants NULL and 'NONE' discount codes treated as one group. CASE, COALESCE, and NULLIF work identically across PostgreSQL, MySQL, and Oracle.",
  objectives: [
    "Bucket numeric values into categories with searched CASE",
    "Replace NULLs with a fallback using COALESCE",
    "Convert sentinel strings like 'NONE' or '' to NULL using NULLIF",
  ],
  parts: [
    part("case", "CASE", "1. Segmenting orders with CASE", [
      p("CASE evaluates WHEN branches top-to-bottom and returns the first match. Always include an ELSE branch so unexpected values don't silently become NULL."),
      sql(
`SELECT order_id,
       order_total,
       CASE
         WHEN order_total < 50 THEN 'Small'
         WHEN order_total < 200 THEN 'Medium'
         ELSE 'Large'
       END AS order_size
FROM orders;`,
      ),
    ]),
    part("coalesce-nullif", "COALESCE & NULLIF", "2. Normalising NULL and 'NONE'", [
      p("Combine COALESCE and NULLIF to collapse both SQL NULL and sentinel strings like 'NONE' into a single clean label:"),
      sql(
`SELECT COALESCE(NULLIF(discount_code, 'NONE'), 'No discount') AS discount_clean,
       COUNT(*) AS orders
FROM orders
GROUP BY COALESCE(NULLIF(discount_code, 'NONE'), 'No discount');`,
      ),
    ]),
  ],
  mistakes: [
    warn("Overlapping CASE ranges", "Because CASE stops at the first TRUE branch, order your thresholds cleanly (e.g. < 50, then < 200) and always include ELSE."),
  ],
  exercises: [
    ex("m02-l1-ex1", "predict", "NULLIF result", "What does NULLIF('NONE', 'NONE') return?", "SELECT NULLIF('NONE', 'NONE');", "NULL", ["NULLIF(a, b) returns NULL when a = b."], "SELECT NULLIF('NONE', 'NONE');", "When both arguments match, NULLIF returns NULL."),
    ex("m02-l1-ex2", "fix", "Missing ELSE", "Add an ELSE 'Unknown' branch to this CASE expression.", "SELECT CASE WHEN status = 'shipped' THEN 'Done' END FROM orders;", "ELSE 'Unknown'", ["Add ELSE 'Unknown' before END."], "SELECT CASE WHEN status = 'shipped' THEN 'Done' ELSE 'Unknown' END FROM orders;", "ELSE prevents unmapped rows from becoming NULL."),
    ex("m02-l1-ex3", "complete", "Fallback channel", "Replace NULL channel values with 'direct'.", "SELECT customer_id, ___(channel, 'direct') AS channel_clean FROM customers;", "COALESCE", ["Use COALESCE."], "SELECT customer_id, COALESCE(channel, 'direct') AS channel_clean FROM customers;", "COALESCE returns the first non-NULL argument."),
    ex("m02-l1-ex4", "build", "Order size buckets", "Label orders < 50 as 'Small', 50–199.99 as 'Medium', and >= 200 as 'Large'.", "SELECT order_id, CASE ___ END AS size_label FROM orders;", "3-tier CASE", ["Use WHEN order_total < 50 THEN 'Small' ..."], "SELECT order_id,\n       CASE\n         WHEN order_total < 50 THEN 'Small'\n         WHEN order_total < 200 THEN 'Medium'\n         ELSE 'Large'\n       END AS size_label\nFROM orders;", "Buckets every order into Small, Medium, or Large."),
    ex("m02-l1-ex5", "build", "Clean discount code", "Turn both NULL and 'NONE' discount_code into 'No code'.", "SELECT order_id, ___ AS discount_clean FROM orders;", "COALESCE(NULLIF(...))", ["Wrap NULLIF(discount_code, 'NONE') in COALESCE."], "SELECT order_id, COALESCE(NULLIF(discount_code, 'NONE'), 'No code') AS discount_clean FROM orders;", "Collapses NULL and 'NONE' into 'No code'."),
    ex("m02-l1-ex6", "challenge", "Prevent division by zero", "Use NULLIF so order_total / item_count returns NULL instead of crashing when item_count is 0.", "SELECT order_total / ___(item_count, 0) FROM orders;", "NULLIF", ["NULLIF(item_count, 0) turns 0 into NULL."], "SELECT order_total / NULLIF(item_count, 0) AS avg_item_price FROM orders;", "Dividing by NULL safely yields NULL instead of an error."),
  ],
  takeaways: [
    "CASE evaluates top-to-bottom; always include ELSE.",
    "COALESCE(NULLIF(col, 'NONE'), 'Fallback') normalises both NULL and sentinel strings.",
  ],
  next: { id: "m02-text-cleaning", label: "Lesson 2: Cleaning text and extracting domains", connection: "Normalise messy strings and split email domains." },
});
