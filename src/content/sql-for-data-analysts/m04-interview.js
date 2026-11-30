import { interview, qs, qa, a } from "./_kit.js";

export default interview({
  id: "m04-interview",
  module: 4,
  title: "Module 4 interview questions",
  subtitle: "Q&A on INNER vs LEFT JOIN, unmatched rows, and join fan-out.",
  minutes: 10,
  introduction: "Common SQL interview questions on joins and grain.",
  sections: [
    {
      id: "questions",
      short: "Questions",
      title: "Interview Q&A",
      blocks: [
        qs([
          qa("Beginner", "How do you find rows in table A that have no match in table B?", a("Use LEFT JOIN B ON ... WHERE B.pk IS NULL (or NOT EXISTS).", "SELECT c.customer_id FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id WHERE o.order_id IS NULL;")),
          qa("Intermediate", "What happens when you put a filter on the right table in WHERE vs ON in a LEFT JOIN?", a("Putting it in WHERE turns the LEFT JOIN into an INNER JOIN because NULL-padded rows fail the WHERE condition. Putting it in ON filters B before joining, preserving all rows of A.")),
          qa("Intermediate", "What is join fan-out and how do you prevent it?", a("Join fan-out happens when a 1-to-many join multiplies parent rows, inflating SUM() on parent columns. Prevent it by summing at the child grain or aggregating the child table before joining.")),
        ]),
      ],
    },
  ],
  takeaways: [
    "Always state the grain of your tables when explaining join results.",
  ],
  next: { id: "m04-overview", label: "Back to Module 4 overview", connection: "Module 5 (Beginner SQL Projects) is next." },
});
