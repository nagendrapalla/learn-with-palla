import { overview, ul } from "./_kit.js";

export default overview({
  id: "m15-overview",
  module: 15,
  title: "Module 15: Advanced SQL Projects",
  subtitle: "Five deep-dive analytics projects across ShopNova, LeadForge, and AdPulse.",
  minutes: 5,
  introduction: "Apply everything from Level 3—funnels, cohort retention, repeat rates, and RFM segmentation.",
  objectives: ["Solve 5 senior-level SQL analytics projects"],
  sections: [{ id: "projects", short: "Projects", title: "The 5 Advanced Projects", blocks: [ul(["Project 11: Multi-stage lead conversion funnel", "Project 12: Channel attribution funnel", "Project 13: ShopNova cohort retention matrix", "Project 14: Repeat-purchase rate by acquisition channel", "Project 15: RFM customer segmentation table"])] }],
  takeaways: ["Complete all 5 projects to finish SQL for Data Analysts!"],
  next: { id: "m15-p01", label: "Project 1: Multi-stage lead conversion funnel", connection: "Start with Project 1." },
});
