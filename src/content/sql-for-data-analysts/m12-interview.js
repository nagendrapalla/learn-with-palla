import { interview, qs, qa, a } from "./_kit.js";

export default interview({
  id: "m12-interview",
  module: 12,
  title: "Module 12 interview questions",
  subtitle: "Q&A on cohort retention, funnels, and stickiness.",
  minutes: 10,
  introduction: "Common senior analyst SQL interview questions on cohorts and retention.",
  sections: [{ id: "questions", short: "Questions", title: "Interview Q&A", blocks: [qs([qa("Advanced", "Walk through how you build a cohort retention table in SQL.", a("1) Compute each customer's cohort_month = MIN(order_date) truncated to month. 2) Join back to orders and compute month_n = months between order_month and cohort_month. 3) Group by cohort_month, month_n with COUNT(DISTINCT customer_id). 4) Divide by FIRST_VALUE(customers) OVER (PARTITION BY cohort_month ORDER BY month_n)."))])] }],
  takeaways: ["Month 0 must always equal 100%."],
  next: { id: "m13-overview", label: "Module 13: RFM, Sessionisation, and Gaps & Islands", connection: "Continue to Module 13." },
});
