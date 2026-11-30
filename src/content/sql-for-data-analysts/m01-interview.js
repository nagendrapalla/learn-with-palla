import { interview, qs, qa, a } from "./_kit.js";

export default interview({
  id: "m01-interview",
  module: 1,
  title: "Module 1 interview questions",
  subtitle: "Q&A on filtering, NULLs, and dialect differences.",
  minutes: 10,
  introduction: "Common beginner SQL interview questions covering three-valued logic, operator precedence, and PostgreSQL/MySQL/Oracle differences.",
  sections: [
    {
      id: "questions",
      short: "Questions",
      title: "Interview Q&A",
      blocks: [
        qs([
          qa(
            "Beginner",
            "Why does WHERE col <> 'A' not return rows where col is NULL?",
            a("Because SQL uses three-valued logic (TRUE, FALSE, UNKNOWN). Comparing anything to NULL with <> returns UNKNOWN, and WHERE only keeps rows that evaluate to TRUE.", "SELECT * FROM orders WHERE discount_code <> 'A' OR discount_code IS NULL;"),
          ),
          qa(
            "Beginner",
            "What is the NOT IN (NULL) trap and how do you avoid it?",
            a("NOT IN expands to col <> val1 AND col <> val2 ... If any value is NULL, col <> NULL is UNKNOWN, so the entire AND expression becomes UNKNOWN and returns 0 rows. Filter out NULLs or use NOT EXISTS."),
          ),
          qa(
            "Beginner",
            "How do you limit rows to the top 10 in PostgreSQL, MySQL, and Oracle?",
            a("PostgreSQL and MySQL use LIMIT 10. Oracle 12c+ (and ANSI SQL / PostgreSQL) uses FETCH FIRST 10 ROWS ONLY after ORDER BY."),
          ),
          qa(
            "Beginner",
            "Why is BETWEEN dangerous on timestamp columns?",
            a("BETWEEN '2025-01-01' AND '2025-01-31' treats '2025-01-31' as '2025-01-31 00:00:00', missing any rows later on Jan 31. Use >= '2025-01-01' AND < '2025-02-01' instead."),
          ),
        ]),
      ],
    },
  ],
  takeaways: [
    "Always explain three-valued logic clearly when asked about NULLs.",
  ],
  next: { id: "m01-overview", label: "Back to Module 1 overview", connection: "Module 2 (Cleaning Text, Dates, and Numbers) is next." },
});
