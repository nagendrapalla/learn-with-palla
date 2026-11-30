import { lesson, part, p, sqlTabs, warn, ex } from "./_kit.js";

export default lesson({
  id: "m03-grouping-sets-rollup",
  number: 12,
  module: 3,
  title: "Subtotals with ROLLUP",
  subtitle: "Adding category subtotals and grand totals across PostgreSQL, MySQL, and Oracle.",
  minutes: 15,
  introduction: "Instead of running a second query for the grand total, ROLLUP generates subtotals and a grand total in one pass. PostgreSQL and Oracle use ROLLUP(a, b), while MySQL uses GROUP BY a, b WITH ROLLUP.",
  objectives: [
    "Generate subtotals and grand totals with ROLLUP",
    "Distinguish subtotal NULLs from real NULLs",
  ],
  parts: [
    part("rollup", "ROLLUP", "1. ROLLUP syntax by dialect", [
      p("Compare PostgreSQL/Oracle ROLLUP(...) with MySQL WITH ROLLUP:"),
      sqlTabs(
        { type: "code", lang: "sql", code: "SELECT status, payment_method, SUM(order_total) AS revenue\nFROM orders\nGROUP BY ROLLUP(status, payment_method)\nORDER BY status, payment_method;" },
        { type: "code", lang: "sql", code: "SELECT status, payment_method, SUM(order_total) AS revenue\nFROM orders\nGROUP BY status, payment_method WITH ROLLUP;" },
        { type: "code", lang: "sql", code: "SELECT status, payment_method, SUM(order_total) AS revenue\nFROM orders\nGROUP BY ROLLUP(status, payment_method)\nORDER BY status, payment_method;" },
      ),
    ]),
  ],
  mistakes: [
    warn("MySQL WITH ROLLUP + ORDER BY", "Older MySQL versions disallowed ORDER BY with WITH ROLLUP; in MySQL 8.0+, if you need custom sorting on subtotal rows, wrap the ROLLUP query in a CTE or subquery."),
  ],
  exercises: [
    ex("m03-l4-ex1", "predict", "ROLLUP grand total", "What do the grouping columns contain in the grand-total row of ROLLUP(status, payment_method)?", "GROUP BY ROLLUP(status, payment_method)", "NULL for both status and payment_method.", ["ROLLUP uses NULL as the placeholder for rolled-up dimensions."], "SELECT COALESCE(status, 'ALL') AS status, SUM(order_total) FROM orders GROUP BY ROLLUP(status);", "Both columns are NULL in the grand-total row."),
    ex("m03-l4-ex2", "fix", "MySQL ROLLUP syntax", "Fix this PostgreSQL ROLLUP query for MySQL 8.0.", "SELECT status, SUM(order_total) FROM orders GROUP BY ROLLUP(status);", "GROUP BY status WITH ROLLUP", ["MySQL uses WITH ROLLUP after the columns."], "SELECT status, SUM(order_total) FROM orders GROUP BY status WITH ROLLUP;", "MySQL syntax is GROUP BY col WITH ROLLUP."),
    ex("m03-l4-ex3", "complete", "PostgreSQL/Oracle ROLLUP", "Complete the query for subtotals by state and grand total.", "SELECT state, COUNT(*) FROM customers GROUP BY ___(state);", "ROLLUP", ["Use ROLLUP(state)."], "SELECT state, COUNT(*) FROM customers GROUP BY ROLLUP(state);", "Produces one row per state plus a grand-total row."),
    ex("m03-l4-ex4", "build", "Label grand total", "Replace NULL in the grand-total row of ROLLUP(state) with 'ALL STATES'.", "SELECT ___(state, 'ALL STATES') AS state, COUNT(*) FROM customers GROUP BY ROLLUP(state);", "COALESCE", ["Wrap state in COALESCE(state, 'ALL STATES')."], "SELECT COALESCE(state, 'ALL STATES') AS state, COUNT(*) FROM customers GROUP BY ROLLUP(state);", "Labels the grand-total row clearly."),
    ex("m03-l4-ex5", "build", "Category subtotals", "Sum list_price by category with a grand total in PostgreSQL/Oracle.", "SELECT category, SUM(list_price) FROM products GROUP BY ___;", "ROLLUP(category)", ["Use ROLLUP(category)."], "SELECT category, SUM(list_price) AS total_price FROM products GROUP BY ROLLUP(category);", "Adds a grand-total row at the end."),
    ex("m03-l4-ex6", "challenge", "Two-level ROLLUP", "How many grouping levels does GROUP BY ROLLUP(a, b) produce?", "GROUP BY ROLLUP(a, b)", "3 levels: (a, b), (a), and () grand total.", ["ROLLUP drops columns from right to left."], "GROUP BY ROLLUP(a, b)", "ROLLUP(a, b) produces (a, b), (a, NULL), and (NULL, NULL)."),
  ],
  takeaways: [
    "PostgreSQL and Oracle use GROUP BY ROLLUP(a, b); MySQL uses GROUP BY a, b WITH ROLLUP.",
    "ROLLUP(a, b) produces (a, b), (a) subtotals, and () grand total.",
  ],
  next: { id: "m03-review", label: "Module 3 review", connection: "Recap Module 3, build a weekly KPI query, and take the 15-question quiz." },
});
