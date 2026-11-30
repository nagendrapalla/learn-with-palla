import { interview, qs, qa, a } from "./_kit.js";

export default interview({
  id: "m13-interview",
  module: 13,
  title: "Module 13 interview questions",
  subtitle: "Q&A on Gaps & Islands, sessionisation, and RFM.",
  minutes: 10,
  introduction: "Common senior SQL interview questions on analytical patterns.",
  sections: [{ id: "questions", short: "Questions", title: "Interview Q&A", blocks: [qs([qa("Advanced", "How do you find consecutive-day streaks in SQL?", a("Deduplicate to distinct (customer_id, order_date), compute grp = order_date - ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date), then group by (customer_id, grp) and count.")), qa("Advanced", "How do you sessionise clickstream events with a 30-minute timeout?", a("Use LAG(event_time) to flag gaps > 30 minutes (or NULL for the first event) as 1, then take a running SUM(is_new) per user."))])] }],
  takeaways: ["Gaps & Islands and sessionisation are must-know patterns."],
  next: { id: "m14-overview", label: "Module 14: Execution Plans, Indexes, and Tuning", connection: "Continue to Module 14." },
});
