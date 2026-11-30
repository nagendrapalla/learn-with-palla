import { overview, ul } from "./_kit.js";

export default overview({
  id: "m15-overview",
  module: 15,
  title: "Module 15: Advanced SQL Projects",
  subtitle: "Ten deep-dive analytics and query-tuning projects across ShopNova, TrustBank, and AdPulse.",
  minutes: 5,
  introduction: "Apply everything from Level 3—funnels, cohort retention, RFM, sessionisation, gaps & islands, deduplication, and execution-plan tuning.",
  objectives: ["Solve 10 senior-level SQL analytics & tuning projects"],
  sections: [{ id: "projects", short: "Projects", title: "The 10 Advanced Projects", blocks: [ul(["Project 1: Multi-stage lead conversion funnel", "Project 2: Channel attribution funnel", "Project 3: ShopNova cohort retention matrix", "Project 4: Repeat-purchase rate by acquisition channel", "Project 5: RFM customer segmentation table", "Project 6: 30-minute web sessionisation pipeline", "Project 7: Consecutive-day order streaks (gaps & islands)", "Project 8: TrustBank duplicate transaction cleanup", "Project 9: Account running balance and overdraft detector", "Project 10: Execution-plan audit and index tuning"])] }],
  takeaways: ["Complete all 10 projects to finish SQL for Data Analysts!"],
  next: { id: "m15-p01", label: "Project 1: Multi-stage lead conversion funnel", connection: "Start with Project 1." },
});
