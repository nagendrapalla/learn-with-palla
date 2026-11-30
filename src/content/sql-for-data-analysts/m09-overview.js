import { overview, ul, note } from "./_kit.js";

export default overview({
  id: "m09-overview",
  module: 9,
  title: "Module 9: Window Functions: Ranking and Partitions",
  subtitle: "OVER (PARTITION BY ...), ROW_NUMBER, RANK, DENSE_RANK, NTILE, and deduplication.",
  minutes: 5,
  introduction: "Unlike GROUP BY, window functions compute aggregates or ranks across a partition without collapsing rows. They work identically in PostgreSQL, MySQL 8.0+, and Oracle.",
  objectives: [
    "Compute share-of-total with SUM() OVER (PARTITION BY ...)",
    "Deduplicate rows and find the latest record per group with ROW_NUMBER()",
    "Compare ROW_NUMBER, RANK, and DENSE_RANK for Top-N per group",
    "Bucket customers into deciles or quartiles with NTILE()",
  ],
  sections: [{ id: "roadmap", short: "Roadmap", title: "What you will learn", blocks: [ul(["Lesson 1: OVER (PARTITION BY ...) and share of total", "Lesson 2: ROW_NUMBER() and deduplication", "Lesson 3: RANK vs DENSE_RANK (Top-N per group)", "Lesson 4: NTILE and customer deciles"]), note("Dialect note", "Window functions are standard SQL and work identically in PostgreSQL, MySQL 8.0+, and Oracle.")] }],
  takeaways: ["Window functions cannot be used directly in WHERE—wrap them in a CTE first."],
  next: { id: "m09-over-partition-by", label: "Lesson 1: OVER (PARTITION BY ...) and share of total", connection: "Start Module 9 with partitioned sums." },
});
