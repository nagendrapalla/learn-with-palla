import { overview, ul, note } from "./_kit.js";

export default overview({
  id: "m07-overview",
  module: 7,
  title: "Module 7: Subqueries and Set Operations",
  subtitle: "Scalar subqueries, IN vs EXISTS, correlated subqueries, and UNION / INTERSECT / EXCEPT (MINUS).",
  minutes: 5,
  introduction: "Subqueries let you compare rows against an aggregate, filter by membership, or aggregate an already-aggregated result. Set operations combine or diff two query results.",
  objectives: [
    "Write scalar and IN subqueries",
    "Use correlated EXISTS subqueries",
    "Aggregate derived tables in FROM",
    "Combine and diff results with UNION, INTERSECT, and EXCEPT / MINUS",
  ],
  sections: [{ id: "roadmap", short: "Roadmap", title: "What you will learn", blocks: [ul(["Lesson 1: Scalar and IN subqueries", "Lesson 2: Correlated subqueries and EXISTS", "Lesson 3: Derived tables in FROM", "Lesson 4: UNION, INTERSECT, and EXCEPT (MINUS)"]), note("Oracle note", "Oracle uses MINUS instead of EXCEPT (Oracle 21c+ also supports EXCEPT).")] }],
  takeaways: ["Use UNION ALL when you don't need deduplication."],
  next: { id: "m07-scalar-and-in-subqueries", label: "Lesson 1: Scalar and IN subqueries", connection: "Compare rows against an overall average." },
});
