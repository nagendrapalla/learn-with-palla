import { overview, ul } from "./_kit.js";

export default overview({
  id: "m13-overview",
  module: 13,
  title: "Module 13: RFM, Sessionisation, and Gaps & Islands",
  subtitle: "RFM scoring with NTILE, 30-minute web sessionisation, consecutive-day streaks, and deduplication.",
  minutes: 5,
  introduction: "These four patterns—RFM segmentation, event sessionisation, gaps-and-islands streaks, and ledger running balances—appear constantly in senior analyst interviews and production pipelines.",
  objectives: [
    "Score customers 1–5 on Recency, Frequency, and Monetary value",
    "Group clickstream events into 30-minute sessions with LAG and running SUM",
    "Find consecutive-day order streaks using the date - ROW_NUMBER() trick",
    "Deduplicate retry transactions and detect account overdrafts",
  ],
  sections: [{ id: "roadmap", short: "Roadmap", title: "What you will learn", blocks: [ul(["Lesson 1: RFM customer scoring", "Lesson 2: 30-minute web sessionisation", "Lesson 3: Consecutive-day streaks (Gaps & Islands)", "Lesson 4: Transaction deduplication and running balance"])] }],
  takeaways: ["Gaps & Islands and sessionisation both combine window functions with a grouping key."],
  next: { id: "m13-rfm-scoring", label: "Lesson 1: RFM customer scoring", connection: "Start Module 13 with RFM segmentation." },
});
