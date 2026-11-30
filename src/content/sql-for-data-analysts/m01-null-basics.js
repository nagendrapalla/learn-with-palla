import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m01-null-basics",
  number: 4,
  module: 1,
  title: "Working with NULLs safely",
  subtitle: "IS NULL, three-valued logic, and the NOT IN trap.",
  minutes: 15,
  introduction: "NULL means unknown, not zero and not an empty string. Comparing anything to NULL with = or <> returns UNKNOWN, which silently drops rows in WHERE.",
  objectives: [
    "Test for missing values with IS NULL and IS NOT NULL",
    "Understand three-valued logic (TRUE, FALSE, UNKNOWN)",
    "Avoid the NOT IN (NULL) trap",
  ],
  parts: [
    part("is-null", "IS NULL", "1. Testing for missing values", [
      p("Never write discount_code = NULL. Always use IS NULL or IS NOT NULL. If a dataset also uses 'NONE' as text, check both:"),
      sql(
`SELECT order_id, discount_code
FROM orders
WHERE discount_code IS NULL
   OR discount_code = 'NONE';`,
      ),
    ]),
  ],
  mistakes: [
    warn("The NOT IN trap", "If a list or subquery in NOT IN contains even one NULL, NOT IN returns UNKNOWN for every row and your query returns 0 rows. Use NOT EXISTS or filter out NULLs first."),
  ],
  exercises: [
    ex("m01-l4-ex1", "predict", "NULL comparison", "How many rows does WHERE discount_code <> 'SAVE10' return for rows where discount_code IS NULL?", "SELECT order_id FROM orders WHERE discount_code <> 'SAVE10';", "0 of the NULL rows — NULL <> 'SAVE10' is UNKNOWN.", ["WHERE only keeps TRUE, not UNKNOWN."], "SELECT order_id FROM orders WHERE discount_code <> 'SAVE10' OR discount_code IS NULL;", "You must explicitly include OR discount_code IS NULL."),
    ex("m01-l4-ex2", "fix", "Fix NULL check", "Fix this query to find customers with no acquisition channel.", "SELECT customer_id FROM customers WHERE channel = NULL;", "WHERE channel IS NULL", ["Use IS NULL instead of = NULL."], "SELECT customer_id FROM customers WHERE channel IS NULL;", "IS NULL is the only valid way to test for NULL."),
    ex("m01-l4-ex3", "complete", "Has discount code", "Complete the query to find orders that DO have a discount code.", "SELECT order_id, discount_code FROM orders WHERE discount_code ___;", "IS NOT NULL", ["Use IS NOT NULL."], "SELECT order_id, discount_code FROM orders WHERE discount_code IS NOT NULL;", "IS NOT NULL keeps rows with a known value."),
    ex("m01-l4-ex4", "build", "Missing or NONE", "Return order_id and discount_code where discount_code is NULL or 'NONE'.", "SELECT order_id, discount_code FROM orders WHERE ___;", "NULL or 'NONE'", ["Combine IS NULL with = 'NONE'."], "SELECT order_id, discount_code FROM orders WHERE discount_code IS NULL OR discount_code = 'NONE';", "Catches both SQL NULLs and string 'NONE'."),
    ex("m01-l4-ex5", "build", "Safe exclusion", "Return orders where discount_code is not 'SAVE10', including orders with NULL discount_code.", "SELECT order_id FROM orders WHERE ___;", "Includes NULLs", ["Add OR discount_code IS NULL."], "SELECT order_id FROM orders WHERE discount_code <> 'SAVE10' OR discount_code IS NULL;", "Explicitly includes NULL rows."),
    ex("m01-l4-ex6", "challenge", "Explain NOT IN", "Why does SELECT 1 WHERE 1 NOT IN (2, NULL) return 0 rows?", "SELECT 1 WHERE 1 NOT IN (2, NULL);", "1 <> 2 AND 1 <> NULL evaluates to TRUE AND UNKNOWN = UNKNOWN.", ["NOT IN expands to ANDed <> comparisons."], "SELECT 1 WHERE 1 NOT IN (2);", "Removing NULL from NOT IN fixes the three-valued logic trap."),
  ],
  takeaways: [
    "Always use IS NULL / IS NOT NULL, never = NULL or <> NULL.",
    "NOT IN fails silently when any value in the list is NULL.",
  ],
  next: { id: "m01-review", label: "Module 1 review", connection: "Recap Module 1, build a mini project, and take the 15-question quiz." },
});
