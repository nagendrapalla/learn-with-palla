import { interview, qs, qa, a } from "./_kit.js";

export default interview({
  id: "m09-interview",
  module: 9,
  title: "Module 9 interview questions",
  subtitle: "Q&A on ROW_NUMBER, RANK, DENSE_RANK, and deduplication.",
  minutes: 10,
  introduction: "Common SQL interview questions on ranking window functions.",
  sections: [{ id: "questions", short: "Questions", title: "Interview Q&A", blocks: [qs([qa("Intermediate", "What is the difference between ROW_NUMBER, RANK, and DENSE_RANK?", a("ROW_NUMBER assigns unique 1,2,3... even on ties; RANK assigns the same rank to ties and skips numbers; DENSE_RANK assigns the same rank to ties with no gaps.")), qa("Intermediate", "How do you deduplicate a table in SQL?", a("Use ROW_NUMBER() OVER (PARTITION BY key ORDER BY updated_at DESC) in a CTE and filter WHERE rn = 1."))])] }],
  takeaways: ["Know ROW_NUMBER vs RANK vs DENSE_RANK cold."],
  next: { id: "m10-overview", label: "Module 10: Window Functions: Running Totals and Frames", connection: "Continue to Module 10." },
});
