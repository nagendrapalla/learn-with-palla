import { interview, qs, qa, a } from "./_kit.js";

export default interview({
  id: "m02-interview",
  module: 2,
  title: "Module 2 interview questions",
  subtitle: "Q&A on data cleaning, NULLIF, dates, and safe division.",
  minutes: 10,
  introduction: "Common SQL interview questions on cleaning dirty data, handling division by zero, and writing portable date queries.",
  sections: [
    {
      id: "questions",
      short: "Questions",
      title: "Interview Q&A",
      blocks: [
        qs([
          qa(
            "Beginner",
            "How do you prevent division-by-zero errors in SQL?",
            a("Wrap the denominator in NULLIF(denom, 0). When denom is 0, NULLIF returns NULL, and dividing by NULL safely returns NULL (which you can wrap in COALESCE(..., 0) if needed).", "SELECT revenue / NULLIF(orders, 0) AS aov FROM monthly_kpis;"),
          ),
          qa(
            "Beginner",
            "How do you treat both NULL and 'NONE' as one category?",
            a("Use COALESCE(NULLIF(col, 'NONE'), 'No discount'). NULLIF turns 'NONE' into NULL, and COALESCE replaces all NULLs with 'No discount'."),
          ),
          qa(
            "Intermediate",
            "How do you truncate a date to the first day of the month in PostgreSQL, MySQL, and Oracle?",
            a("PostgreSQL uses DATE_TRUNC('month', d), MySQL uses DATE_FORMAT(d, '%Y-%m-01'), and Oracle uses TRUNC(d, 'MM')."),
          ),
        ]),
      ],
    },
  ],
  takeaways: [
    "NULLIF(denom, 0) is the cleanest, most portable way to guard division.",
  ],
  next: { id: "m02-overview", label: "Back to Module 2 overview", connection: "Module 3 (Aggregations and Grouping) is next." },
});
