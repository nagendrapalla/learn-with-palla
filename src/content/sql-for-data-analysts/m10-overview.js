import { overview, ul } from "./_kit.js";

export default overview({
  id: "m10-overview",
  module: 10,
  title: "Module 10: Window Functions: Running Totals and Frames",
  subtitle: "Running sums, moving averages, LAG/LEAD, ROWS vs RANGE frames, and the LAST_VALUE trap.",
  minutes: 5,
  introduction: "Time-series analytics relies on ordered windows: running totals, 7-day moving averages, and period-over-period growth. All syntax here works identically in PostgreSQL, MySQL 8.0+, and Oracle.",
  objectives: [
    "Compute cumulative sums and running balances",
    "Calculate month-over-month growth and repeat-purchase gaps with LAG and LEAD",
    "Build 7-day moving averages with ROWS BETWEEN",
    "Avoid the RANGE tie-double-counting and LAST_VALUE default frame traps",
  ],
  sections: [{ id: "roadmap", short: "Roadmap", title: "What you will learn", blocks: [ul(["Lesson 1: Running totals and cumulative revenue", "Lesson 2: LAG, LEAD, and period-over-period growth", "Lesson 3: Moving averages and ROWS vs RANGE", "Lesson 4: FIRST_VALUE and the LAST_VALUE trap"])] }],
  takeaways: ["Always specify ROWS BETWEEN explicitly when computing running totals or moving averages."],
  next: { id: "m10-running-totals", label: "Lesson 1: Running totals and cumulative revenue", connection: "Start Module 10 with cumulative sums." },
});
