import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m14-indexes-and-sargability",
  number: 62,
  module: 14,
  title: "Sargability and index-friendly filters",
  subtitle: "Writing WHERE clauses that use existing indexes instead of forcing full table scans.",
  minutes: 15,
  introduction: "SARGable means 'Search ARGument-able'. Even when a table already has an index on order_date, wrapping that column in a function (like EXTRACT(YEAR FROM order_date) = 2025) forces a full table scan. Rewrite it as a range filter!",
  objectives: ["Spot non-sargable predicates in WHERE", "Rewrite function-wrapped filters into sargable range filters"],
  parts: [
    part("sargable", "Sargability", "1. Never wrap indexed columns in functions", [
      p("Keep the filtered column bare on one side of the comparison so the database can use its index:"),
      sql(
`-- NON-SARGABLE (forces full table scan):
SELECT order_id FROM orders WHERE EXTRACT(YEAR FROM order_date) = 2025;

-- SARGABLE (uses index on order_date):
SELECT order_id FROM orders
WHERE order_date >= DATE '2025-01-01'
  AND order_date < DATE '2026-01-01';`,
      ),
    ]),
  ],
  mistakes: [warn("Leading wildcard in LIKE", "LIKE '%@gmail.com' cannot use a standard B-tree index because of the leading '%'.")],
  exercises: [
    ex("m14-l2-ex1", "predict", "Function on indexed column", "Can WHERE LOWER(email) = 'a@b.com' use a plain index on (email)?", "CREATE INDEX idx_email ON customers(email);", "No, unless you create a functional/expression index on LOWER(email).", ["Plain index stores raw email, not LOWER(email)."], "CREATE INDEX idx_email_lower ON customers (LOWER(email));", "Expression index or sargable rewrite."),
    ex("m14-l2-ex2", "fix", "Make date filter sargable", "Rewrite this non-sargable filter so it uses idx_orders_date.", "WHERE YEAR(order_date) = 2025", "order_date >= DATE '2025-01-01' AND order_date < DATE '2026-01-01'", ["Use a half-open date range."], "WHERE order_date >= DATE '2025-01-01' AND order_date < DATE '2026-01-01'", "Sargable range filter."),
    ex("m14-l2-ex3", "complete", "Create index", "Create an index on orders(customer_id).", "___ INDEX idx_orders_cust ON orders (customer_id);", "CREATE", ["Use CREATE INDEX."], "CREATE INDEX idx_orders_cust ON orders (customer_id);", "Speeds up customer_id lookups and joins."),
    ex("m14-l2-ex4", "build", "Sargable math", "Rewrite WHERE order_total * 1.1 > 110 so order_total is bare.", "WHERE order_total > ___", "100", ["Divide 110 by 1.1."], "WHERE order_total > 100", "Keep the column bare."),
    ex("m14-l2-ex5", "build", "Prefix LIKE", "Which LIKE pattern can use a B-tree index: 'ali%' or '%ali'?", "'ali%'", "Prefix 'ali%' can use a B-tree index.", ["Leading '%' prevents index range scan."], "WHERE name LIKE 'ali%'", "Prefix search is sargable."),
    ex("m14-l2-ex6", "challenge", "Composite index order", "For WHERE customer_id = 5 AND order_date >= '2025-01-01', which column goes first in the composite index?", "(customer_id, order_date)", "Equality column (customer_id) first, range column (order_date) second.", ["Equality before range."], "CREATE INDEX idx_cust_date ON orders (customer_id, order_date);", "Optimal B-tree order."),
  ],
  takeaways: ["Keep indexed columns bare in WHERE; put equality columns before range columns in composite indexes."],
  next: { id: "m14-reducing-rows-early", label: "Lesson 3: Reducing rows early", connection: "Filter before joining large tables." },
});
