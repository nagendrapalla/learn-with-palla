import { interview, qs, qa, a } from "./_kit.js";

export default interview({
  id: "m10-interview",
  module: 10,
  title: "Module 10 interview questions",
  subtitle: "Q&A on LAG/LEAD, ROWS vs RANGE, and LAST_VALUE.",
  minutes: 10,
  introduction: "Common SQL interview questions on ordered window frames.",
  sections: [{ id: "questions", short: "Questions", title: "Interview Q&A", blocks: [qs([qa("Intermediate", "What is the difference between ROWS and RANGE in a window frame?", a("ROWS counts physical rows relative to the current row; RANGE groups rows with equal ORDER BY values together.")), qa("Intermediate", "Why does LAST_VALUE() often return the wrong value and how do you fix it?", a("The default frame ends at CURRENT ROW. Add ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING."))])] }],
  takeaways: ["Always specify ROWS BETWEEN explicitly."],
  next: { id: "m11-overview", label: "Module 11: Intermediate SQL Projects", connection: "Complete Level 2 with 8 projects." },
});
