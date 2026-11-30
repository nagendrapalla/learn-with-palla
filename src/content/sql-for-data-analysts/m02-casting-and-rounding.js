import { lesson, part, p, sql, sqlTabs, warn, ex } from "./_kit.js";

export default lesson({
  id: "m02-casting-and-rounding",
  number: 4,
  module: 2,
  title: "Casting, rounding, and safe division",
  subtitle: "Preventing integer division truncation and division-by-zero crashes.",
  minutes: 15,
  introduction: "In PostgreSQL, dividing two integers (5 / 2) returns 2, not 2.5! Analysts must cast to a decimal/numeric type and guard denominators with NULLIF(denom, 0).",
  objectives: [
    "Cast values explicitly with CAST(x AS ...) across dialects",
    "Avoid integer division truncation in PostgreSQL",
    "Round percentages and guard against division by zero with NULLIF",
  ],
  parts: [
    part("casting", "Casting", "1. Safe division across dialects", [
      p("Use CAST(... AS NUMERIC/DECIMAL) and NULLIF(denom, 0) so your KPIs never truncate or crash:"),
      sqlTabs(
        sql("SELECT ROUND(100.0 * shipped_orders / NULLIF(total_orders, 0), 2) AS ship_rate_pct\nFROM daily_summary;"),
        sql("SELECT ROUND(100.0 * shipped_orders / NULLIF(total_orders, 0), 2) AS ship_rate_pct\nFROM daily_summary;"),
        sql("SELECT ROUND(100 * shipped_orders / NULLIF(total_orders, 0), 2) AS ship_rate_pct\nFROM daily_summary;"),
      ),
    ]),
  ],
  mistakes: [
    warn("Integer division in PostgreSQL", "In PostgreSQL, COUNT(*) / COUNT(*) is integer division and truncates to 0 or 1. Multiply by 1.0 or CAST to NUMERIC first."),
  ],
  exercises: [
    ex("m02-l4-ex1", "predict", "PostgreSQL integer division", "What does SELECT 3 / 4; return in PostgreSQL?", "SELECT 3 / 4;", "0", ["Integer / Integer truncates toward zero in PostgreSQL."], "SELECT 3.0 / 4;", "Multiplying or writing 3.0 forces numeric division (0.75)."),
    ex("m02-l4-ex2", "fix", "Fix zero-division crash", "Prevent this query from crashing when orders = 0.", "SELECT revenue / orders AS aov FROM monthly_kpis;", "NULLIF(orders, 0)", ["Wrap orders in NULLIF(orders, 0)."], "SELECT revenue / NULLIF(orders, 0) AS aov FROM monthly_kpis;", "NULLIF(orders, 0) returns NULL instead of 0."),
    ex("m02-l4-ex3", "complete", "Round to 2 decimals", "Round the average order value to 2 decimal places.", "SELECT ___(revenue / NULLIF(orders, 0), 2) AS aov FROM monthly_kpis;", "ROUND", ["Use ROUND(expr, 2)."], "SELECT ROUND(revenue / NULLIF(orders, 0), 2) AS aov FROM monthly_kpis;", "ROUND(..., 2) formats to 2 decimal places."),
    ex("m02-l4-ex4", "build", "Cast to NUMERIC", "Cast total_count to NUMERIC(10,2) using standard CAST.", "SELECT ___ AS total_dec FROM summary;", "CAST(total_count AS NUMERIC(10,2))", ["Use CAST(expr AS type)."], "SELECT CAST(total_count AS NUMERIC(10,2)) AS total_dec FROM summary;", "CAST is standard SQL across dialects."),
    ex("m02-l4-ex5", "build", "Safe conversion rate", "Compute 100.0 * conversions / sessions rounded to 1 decimal, safe against 0 sessions.", "SELECT ___ AS conv_pct FROM funnel;", "ROUND(100.0 * conversions / NULLIF(sessions, 0), 1)", ["Combine 100.0, NULLIF(sessions, 0), and ROUND(..., 1)."], "SELECT ROUND(100.0 * conversions / NULLIF(sessions, 0), 1) AS conv_pct FROM funnel;", "Safe against both integer division and zero denominators."),
    ex("m02-l4-ex6", "challenge", "Default 0 on NULL", "Wrap the safe AOV calculation in COALESCE so 0-order months display 0 instead of NULL.", "SELECT ___(ROUND(revenue / NULLIF(orders, 0), 2), 0) AS aov FROM monthly_kpis;", "COALESCE", ["Wrap the whole expression in COALESCE(..., 0)."], "SELECT COALESCE(ROUND(revenue / NULLIF(orders, 0), 2), 0) AS aov FROM monthly_kpis;", "COALESCE turns the NULL from NULLIF into 0."),
  ],
  takeaways: [
    "Multiply by 1.0 or CAST to NUMERIC/DECIMAL to avoid integer division.",
    "Always wrap denominators in NULLIF(denom, 0).",
  ],
  next: { id: "m02-review", label: "Module 2 review", connection: "Recap Module 2, build a cleaning query, and take the 15-question quiz." },
});
