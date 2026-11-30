import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m06-anti-joins-not-exists",
  number: 27,
  module: 6,
  title: "Anti-joins with NOT EXISTS",
  subtitle: "Finding unmatched rows safely without the NOT IN (NULL) trap.",
  minutes: 15,
  introduction: "NOT EXISTS is the safest, clearest way to write an anti-join ('products never ordered', 'customers with no returns'). Unlike NOT IN, it never breaks when NULLs exist.",
  objectives: ["Write correlated NOT EXISTS anti-joins", "Compare NOT EXISTS, LEFT JOIN ... IS NULL, and NOT IN"],
  parts: [
    part("not-exists", "NOT EXISTS", "1. Products never ordered", [
      p("NOT EXISTS stops scanning as soon as it finds one match and is immune to NULLs:"),
      sql(
`SELECT p.product_id, p.product_name
FROM products p
WHERE NOT EXISTS (
  SELECT 1
  FROM order_items oi
  WHERE oi.product_id = p.product_id
);`,
      ),
    ]),
  ],
  mistakes: [
    warn("Forgetting correlation in NOT EXISTS", "If you omit WHERE oi.product_id = p.product_id inside NOT EXISTS, it checks the whole order_items table and returns 0 rows."),
  ],
  exercises: [
    ex("m06-l3-ex1", "predict", "NOT EXISTS with NULLs", "Does NOT EXISTS break if oi.product_id contains NULLs?", "WHERE NOT EXISTS (SELECT 1 FROM order_items oi WHERE oi.product_id = p.product_id)", "No, NULLs simply fail the = check and do not poison the result.", ["NOT EXISTS only checks whether any row matched."], "WHERE NOT EXISTS (SELECT 1 FROM order_items oi WHERE oi.product_id = p.product_id)", "NOT EXISTS is NULL-safe."),
    ex("m06-l3-ex2", "fix", "Add correlation", "Fix this un-correlated NOT EXISTS.", "SELECT c.customer_id FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o);", "WHERE o.customer_id = c.customer_id", ["Correlate o.customer_id = c.customer_id."], "SELECT c.customer_id FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id);", "Correlates each customer to their orders."),
    ex("m06-l3-ex3", "complete", "Anti-join syntax", "Complete the anti-join for customers with no orders.", "SELECT c.customer_id FROM customers c WHERE ___ (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id);", "NOT EXISTS", ["Use NOT EXISTS."], "SELECT c.customer_id FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id);", "Returns customers with zero orders."),
    ex("m06-l3-ex4", "build", "Customers with no returns", "Find customer_id for customers who have never had a return.", "SELECT c.customer_id FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o JOIN returns r ON r.order_id = o.order_id WHERE ___);", "o.customer_id = c.customer_id", ["Correlate o.customer_id = c.customer_id."], "SELECT c.customer_id FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o JOIN returns r ON r.order_id = o.order_id WHERE o.customer_id = c.customer_id);", "Finds customers with zero returns."),
    ex("m06-l3-ex5", "build", "Orders without items", "Find order_id in orders with no rows in order_items.", "SELECT o.order_id FROM orders o WHERE NOT EXISTS (___);", "SELECT 1 FROM order_items oi WHERE oi.order_id = o.order_id", ["Check order_items for oi.order_id = o.order_id."], "SELECT o.order_id FROM orders o WHERE NOT EXISTS (SELECT 1 FROM order_items oi WHERE oi.order_id = o.order_id);", "Finds header-only orders."),
    ex("m06-l3-ex6", "challenge", "SELECT 1 inside EXISTS", "Does SELECT * vs SELECT 1 inside EXISTS change the result?", "WHERE NOT EXISTS (SELECT 1 FROM ...)", "No, EXISTS only checks whether at least one row is returned.", ["SELECT 1 is a convention."], "WHERE NOT EXISTS (SELECT 1 FROM ...)", "The database ignores the select list inside EXISTS."),
  ],
  takeaways: ["Prefer NOT EXISTS over NOT IN for anti-joins."],
  next: { id: "m06-calendar-series-fanout", label: "Lesson 4: Calendar series and fixing join fan-out", connection: "Fill zero-order days and aggregate before joining." },
});
