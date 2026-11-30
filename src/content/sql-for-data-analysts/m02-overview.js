import { overview, p, ul, note } from "./_kit.js";

export default overview({
  id: "m02-overview",
  module: 2,
  title: "Module 2: Cleaning Text, Dates, and Numbers",
  subtitle: "CASE expressions, COALESCE, NULLIF, string normalisation, and date arithmetic across dialects.",
  minutes: 5,
  introduction: "Real business tables have messy status strings, inconsistent email casing, 'NONE' instead of NULL, and impossible ship dates. Module 2 teaches you how to clean them in SQL before aggregating.",
  objectives: [
    "Segment rows with CASE and handle missing values with COALESCE and NULLIF",
    "Normalise text and extract email domains across PostgreSQL, MySQL, and Oracle",
    "Truncate, extract, and subtract dates in all three dialects",
    "Cast types and prevent division-by-zero errors",
  ],
  sections: [
    {
      id: "roadmap",
      short: "Roadmap",
      title: "What you will learn",
      blocks: [
        p("Module 2 has four lessons, a review with a mini project and 15-question quiz, and an interview Q&A page:"),
        ul([
          "Lesson 1: CASE, COALESCE, and NULLIF",
          "Lesson 2: Cleaning text and extracting domains",
          "Lesson 3: Dates, truncation, and date arithmetic",
          "Lesson 4: Casting, rounding, and safe division",
        ]),
        note("Dialect differences", "String splitting and date truncation differ noticeably between PostgreSQL, MySQL, and Oracle—use the dialect tabs to compare."),
      ],
    },
  ],
  takeaways: [
    "Clean messy values in SQL so downstream charts and aggregations stay accurate.",
  ],
  next: { id: "m02-case-coalesce-nullif", label: "Lesson 1: CASE, COALESCE, and NULLIF", connection: "Start Module 2 by segmenting orders and normalising NULLs." },
});
