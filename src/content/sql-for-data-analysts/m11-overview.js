import { overview, ul } from "./_kit.js";

export default overview({
  id: "m11-overview",
  module: 11,
  title: "Module 11: Intermediate SQL Projects",
  subtitle: "Eight business-reporting and window-function projects across ShopNova, LeadForge, and PeopleOps.",
  minutes: 5,
  introduction: "Apply everything from Level 2—anti-fan-out CTEs, recursive hierarchies, ROW_NUMBER, DENSE_RANK, NTILE, LAG, and running totals.",
  objectives: ["Solve 8 realistic intermediate analytics requests", "Verify totals and tie-handling across dialects"],
  sections: [{ id: "projects", short: "Projects", title: "The 8 Intermediate Projects", blocks: [ul(["Project 1: Net revenue by category", "Project 2: Orphaned orders and items reconciliation", "Project 3: Org-chart depth with loop protection", "Project 4: Latest order per customer", "Project 5: Top 3 products per category with tie handling", "Project 6: Cumulative daily revenue and 7-day moving average", "Project 7: Month-over-month revenue growth report", "Project 8: Customer deciles and Pareto 80/20 analysis"])] }],
  takeaways: ["Complete all 8 projects to finish Level 2: Intermediate SQL."],
  next: { id: "m11-p01", label: "Project 1: Net revenue by category", connection: "Start with Project 1." },
});
