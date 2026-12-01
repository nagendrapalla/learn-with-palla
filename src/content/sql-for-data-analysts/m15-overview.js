import { overview, p, lead, ol, t, note } from "./_kit.js";

export default overview({
  id: "m15-overview",
  module: 15,
  title: "Module 15: Advanced SQL Projects",
  subtitle: "Five senior analytics deliverables across LeadForge funnels, AdPulse attribution, cohorts, repeat rate, and RFM.",
  minutes: 5,
  introduction:
    "Apply Advanced SQL (Modules 10–12) to five portfolio-grade analytical deliverables: cumulative sales funnels, multi-channel attribution, cohort retention matrices, channel repeat rates, and full RFM customer segmentation.",
  objectives: [
    "Design cumulative B2B sales funnels and web session attribution pipelines",
    "Build Month-0 = 100% cohort retention matrices safely across dialects",
    "Implement repeat buyer audits and multi-axis RFM scoring cleanly in production SQL",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "Where this module fits",
      blocks: [
        lead(
          "Projects 11–15 represent realistic analytics engineering take-home assignments spanning LeadForge, AdPulse, and ShopNova.",
        ),
        {
          type: "pages",
          ids: ["m14-review"],
          notes: ["Revisit Module 12 (execution plans) only if you want a quick refresher before Projects 11–15."],
        },
      ],
    },
    {
      id: "lessons",
      short: "The projects",
      title: "The 5 Advanced SQL projects",
      minutes: 2,
      blocks: [
        p("Complete all five projects locally, verifying monotonic funnels, Month-0 = 100% retention, and RFM segment totals:"),
        {
          type: "pages",
          ids: ["m15-p01", "m15-p02", "m15-p03", "m15-p04", "m15-p05"],
          notes: [
            "Compute cumulative lead -> opportunity -> won rates per sales channel.",
            "Measure session, signup, and subscription conversion on AdPulse traffic.",
            "Build a full ShopNova acquisition cohort retention curve across dialects.",
            "Compare first-time vs repeat purchase share per acquisition channel.",
            "Segment ShopNova buyers into actionable CRM tiers via 3-axis RFM scoring.",
          ],
        },
      ],
    },
    {
      id: "how",
      short: "How to work",
      title: "How to work through them",
      minutes: 2,
      blocks: [
        ol([
          t("Enforce monotone sanity checks", "Topfunnel >= midfunnel >= converted, and Month 0 retention == 100%."),
          t("Test NULL and 0 guards", "Wrap every conversion ratio denominator inside NULLIF(..., 0)."),
          t("Finish with Interview Q&A", "Once Project 15 passes, review the 12 Interview Questions modules next in Practice."),
        ]),
        note("Portfolio quality", "Every script you produce in Projects 11–15 makes an ideal documented repository sample for analytics roles."),
      ],
    },
  ],
  takeaways: [
    "Validate monotonicity, distinct user counts, and non-zero denominators across every growth model.",
    "Pair analytical accuracy with index-aware sargable filtering.",
  ],
  next: {
    id: "m15-p01",
    connection: "Start Project 11 to build LeadForge's multi-stage B2B conversion funnel.",
  },
});
