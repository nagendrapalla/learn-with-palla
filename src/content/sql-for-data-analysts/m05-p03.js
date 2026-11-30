import { makeSqlPage, part, ul, sqlTabs } from "./_kit.js";

export default makeSqlPage({
  id: "m05-p03",
  number: 51,
  module: 5,
  kind: "project",
  eyebrow: "Module 5 · Project 3",
  title: "Project 3: Quarterly shipped-orders audit",
  subtitle: "Audit all shipped orders in Q1 2025 using a half-open date range.",
  minutes: 15,
  introduction: "Finance needs every shipped order placed in Q1 2025 (Jan 1 through Mar 31) without missing late-day timestamps.",
  objectives: ["Use a half-open date range (>= start AND < next_quarter_start)", "Normalise status before filtering"],
  sections: [
    part("brief", "Brief", "1. Requirements", [
      ul(["Columns: order_id, order_date, order_total", "Status is 'shipped' (case-insensitive)", "Placed in Q1 2025"]),
    ]),
    part("solution", "Solution", "2. Worked solution", [
      sqlTabs(
        { type: "code", lang: "sql", code: "SELECT order_id, order_date, order_total\nFROM orders\nWHERE LOWER(TRIM(status)) = 'shipped'\n  AND order_date >= DATE '2025-01-01'\n  AND order_date < DATE '2025-04-01'\nORDER BY order_date ASC, order_id ASC;" },
        { type: "code", lang: "sql", code: "SELECT order_id, order_date, order_total\nFROM orders\nWHERE LOWER(TRIM(status)) = 'shipped'\n  AND order_date >= '2025-01-01'\n  AND order_date < '2025-04-01'\nORDER BY order_date ASC, order_id ASC;" },
        { type: "code", lang: "sql", code: "SELECT order_id, order_date, order_total\nFROM orders\nWHERE LOWER(TRIM(status)) = 'shipped'\n  AND order_date >= DATE '2025-01-01'\n  AND order_date < DATE '2025-04-01'\nORDER BY order_date ASC, order_id ASC;" },
      ),
    ]),
  ],
  takeaways: ["Half-open date ranges (>= '2025-01-01' AND < '2025-04-01') are safe for both DATE and TIMESTAMP columns."],
  next: { id: "m05-p04", label: "Project 4: Clean order-status summary", connection: "Move on to Project 4." },
});
