import { overview, p, ul, note } from "./_kit.js";

export default overview({
  id: "m06-overview",
  module: 6,
  title: "Module 6: Advanced Joins and Grain",
  subtitle: "FULL JOIN, self-joins, anti-joins with NOT EXISTS, calendar series, and fixing join fan-out.",
  minutes: 5,
  introduction: "Level 2 starts with the join patterns analysts use to audit data quality, model hierarchies, fill missing calendar days, and prevent silent revenue inflation.",
  objectives: [
    "Find orphans in both directions with FULL JOIN (and MySQL's UNION ALL workaround)",
    "Query self-referencing tables with self-joins",
    "Write safe anti-joins with NOT EXISTS",
    "Generate calendar series and pre-aggregate before joining to eliminate fan-out",
  ],
  sections: [
    {
      id: "roadmap",
      short: "Roadmap",
      title: "What you will learn",
      blocks: [
        ul([
          "Lesson 1: FULL JOIN and two-sided orphans",
          "Lesson 2: Self-joins for hierarchies",
          "Lesson 3: Anti-joins with NOT EXISTS",
          "Lesson 4: Calendar series and fixing join fan-out",
        ]),
        note("Dialect differences", "MySQL does not support FULL OUTER JOIN natively, and each dialect generates date series differently."),
      ],
    },
  ],
  takeaways: ["Pre-aggregate child tables before joining to preserve parent grain."],
  next: { id: "m06-full-join-orphans", label: "Lesson 1: FULL JOIN and two-sided orphans", connection: "Start Module 6 by auditing unmatched rows on both sides." },
});
