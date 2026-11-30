import { review, p, ul, sql, q } from "./_kit.js";

export default review({
  id: "m04-review",
  module: 4,
  title: "Module 4 review",
  subtitle: "Recap, mini project, and 15-question quiz.",
  minutes: 15,
  introduction: "You can now join tables with INNER JOIN and LEFT JOIN, find unmatched rows, chain multiple tables, and spot join fan-out before it inflates your numbers.",
  objectives: [
    "Review INNER JOIN, LEFT JOIN, multi-table joins, and join grain",
    "Complete the Customer & Category Revenue mini project",
    "Pass the 15-question Module 4 quiz",
  ],
  sections: [
    {
      id: "recap",
      short: "Recap",
      title: "1. What you covered",
      blocks: [
        ul([
          "INNER JOIN ... ON for matching rows; omit AS on table aliases for Oracle compatibility",
          "LEFT JOIN ... WHERE right.pk IS NULL to find unmatched rows",
          "Put right-table filters in ON, not WHERE, to preserve unmatched left rows",
          "Reconcile SUM() against the base table to catch 1-to-many fan-out",
        ]),
      ],
    },
    {
      id: "mini-project",
      short: "Mini project",
      title: "2. Mini project: Customer state & category revenue",
      blocks: [
        p("Join customers, orders, order_items, and products for shipped orders:"),
        sql(
`SELECT c.state,
       p.category,
       COUNT(DISTINCT o.order_id) AS orders,
       SUM(oi.line_total) AS revenue
FROM customers c
INNER JOIN orders o ON o.customer_id = c.customer_id
INNER JOIN order_items oi ON oi.order_id = o.order_id
INNER JOIN products p ON p.product_id = oi.product_id
WHERE o.status = 'shipped'
GROUP BY c.state, p.category
ORDER BY c.state, revenue DESC;`,
        ),
      ],
    },
  ],
  quiz: [
    q("Which join keeps only rows that match in both tables?", ["LEFT JOIN", "INNER JOIN", "FULL JOIN", "CROSS JOIN"], 1, "INNER JOIN returns only matching rows."),
    q("Which join keeps all rows from the left table?", ["INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "CROSS JOIN"], 1, "LEFT JOIN preserves all left-table rows."),
    q("How do you find customers with zero orders using LEFT JOIN?", ["WHERE o.order_id = 0", "WHERE o.order_id IS NULL", "WHERE o.order_id IS NOT NULL", "HAVING COUNT(*) = 0"], 1, "Unmatched rows have NULL in right-table columns."),
    q("Where should you put a filter on the right table of a LEFT JOIN?", ["In WHERE", "In ON", "In GROUP BY", "In HAVING"], 1, "Filtering in ON preserves unmatched left rows."),
    q("Why does FROM orders AS o fail in Oracle?", ["Oracle doesn't support aliases", "Oracle doesn't allow AS before table aliases", "o is a reserved word", "Missing semicolon"], 1, "Use FROM orders o without AS."),
    q("What happens if you LEFT JOIN B then INNER JOIN C on B.id = C.b_id?", ["Keeps all A rows", "Drops A rows where B was NULL", "Throws an error", "Creates a CROSS JOIN"], 1, "The INNER JOIN filters out NULLs from B."),
    q("What is join fan-out?", ["A fast index scan", "Row multiplication from a 1-to-many join", "A type of subquery", "A syntax error"], 1, "Joining 1-to-many repeats parent rows."),
    q("Why use COUNT(o.order_id) instead of COUNT(*) after a LEFT JOIN?", ["Faster", "COUNT(*) counts NULL-padded rows as 1", "COUNT(o.order_id) is required", "No difference"], 1, "COUNT(o.order_id) returns 0 for unmatched rows."),
    q("How do you count unique orders per category in order_items?", ["COUNT(*)", "COUNT(DISTINCT oi.order_id)", "SUM(1)", "MAX(oi.order_id)"], 1, "COUNT(DISTINCT ...) avoids counting multi-item orders twice."),
    q("What should you do when both joined tables have a column named id?", ["Select id", "Qualify with table alias (e.g. o.id)", "Rename the table", "Use DISTINCT"], 1, "Qualifying resolves ambiguity."),
    q("What does a missing ON clause (or CROSS JOIN) produce?", ["0 rows", "Cartesian product", "INNER JOIN", "LEFT JOIN"], 1, "Every row of A pairs with every row of B."),
    q("How do you verify a multi-table join didn't inflate revenue?", ["Check EXPLAIN", "Reconcile SUM() against the base fact table", "Add DISTINCT", "Use ORDER BY"], 1, "Reconciling against a simple baseline catches fan-out."),
    q("In orders -> order_items, which column is safe to SUM?", ["o.order_total", "oi.line_total", "c.customer_id", "o.order_id"], 1, "oi.line_total matches the order_items grain."),
    q("Which ANSI join syntax works in PostgreSQL, MySQL, and Oracle?", ["(+)", "*=", "INNER JOIN ... ON", "JOIN USING ONLY"], 2, "ANSI INNER JOIN / LEFT JOIN ... ON works in all three."),
    q("If 10 orders each have 2 items, how many rows does orders JOIN order_items return?", ["10", "20", "12", "2"], 1, "10 * 2 = 20 rows."),
  ],
  takeaways: [
    "You have completed all 4 core Beginner SQL modules! Next is Module 5 (Beginner SQL Projects).",
  ],
  next: { id: "m04-interview", label: "Module 4 interview questions", connection: "Review common SQL join interview questions." },
});
