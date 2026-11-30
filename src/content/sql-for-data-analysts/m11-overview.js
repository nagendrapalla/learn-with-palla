import { overview, ul } from "./_kit.js";

export default overview({
  id: "m11-overview",
  module: 11,
  title: "Module 11: Intermediate SQL Projects",
  subtitle: "Five business-reporting and window-function projects across ShopNova, LeadForge, and PeopleOps.",
  minutes: 5,
  introduction: "Apply everything from Level 2—anti-fan-out CTEs, recursive hierarchies, ROW_NUMBER, and DENSE_RANK.",
  objectives: ["Solve 5 realistic intermediate analytics requests", "Verify totals and tie-handling across dialects"],
  sections: [{ id: "projects", short: "Projects", title: "The 5 Intermediate Projects", blocks: [ul(["Project 6: Net revenue by category", "Project 7: Orphaned orders and items reconciliation", "Project 8: Org-chart depth with loop protection", "Project 9: Latest order per customer", "Project 10: Top 3 products per category with tie handling"])] }],
  takeaways: ["Complete all 5 projects to finish Level 2: Intermediate SQL."],
  next: { id: "m11-p01", label: "Project 1: Net revenue by category", connection: "Start with Project 1." },
});
