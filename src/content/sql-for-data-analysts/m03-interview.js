import { interview, qs, qa, a } from "./_kit.js";

export default interview({
  id: "m03-interview",
  module: 3,
  title: "Module 3 interview questions",
  subtitle: "Q&A on COUNT, WHERE vs HAVING, conditional aggregation, and ROLLUP.",
  minutes: 10,
  introduction: "Common SQL interview questions on aggregations, grouping, and pivoting.",
  sections: [
    {
      id: "questions",
      short: "Questions",
      title: "Interview Q&A",
      blocks: [
        qs([
          qa("Beginner", "What is the difference between WHERE and HAVING?", a("WHERE filters individual rows before GROUP BY; HAVING filters aggregated groups after GROUP BY.")),
          qa("Beginner", "What is the difference between COUNT(*) and COUNT(column)?", a("COUNT(*) counts all rows including NULLs; COUNT(column) counts only non-NULL values in that column.")),
          qa("Intermediate", "How do you pivot rows into columns in SQL without a PIVOT keyword?", a("Use conditional aggregation: SUM(CASE WHEN category = 'A' THEN amount ELSE 0 END) AS a_amount, which works in PostgreSQL, MySQL, and Oracle.")),
        ]),
      ],
    },
  ],
  takeaways: [
    "WHERE = row filter; HAVING = group filter.",
  ],
  next: { id: "m03-overview", label: "Back to Module 3 overview", connection: "Module 4 (Joining Tables) is next." },
});
