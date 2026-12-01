import { overview, p, lead, ol, t, note } from "./_kit.js";

export default overview({
  id: "m12-overview",
  module: 10,
  title: "Module 10: Funnels, Cohorts, and Retention",
  subtitle: "Multi-stage conversion funnels, first-purchase cohorts, Month-0..N retention tables, and WAU/MAU stickiness.",
  minutes: 5,
  introduction:
    "Level 3 moves from SQL building blocks to full analytics patterns. Module 10 turns LeadForge, AdPulse, and ShopNova logs into executive growth diagnostics: where leads drop off, how fast each monthly signup cohort retains, and how sticky weekly engagement stays relative to monthly reach.",
  objectives: [
    "Build multi-stage B2B lead and web-session conversion funnels guaranteeing monotone step drop-off",
    "Assign every buyer cleanly to a single first-purchase cohort_month across PostgreSQL, MySQL, and Oracle",
    "Compute Month-0 = 100% cohort retention curves without overcounting repeat same-month buyers",
    "Measure repeat-buyer rates and WAU/MAU stickiness ratios between 0 and 1",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "Where this module fits",
      blocks: [
        lead(
          "This module opens Advanced SQL & Tuning (Level 3). Every query combines CTE pipelines (Module 7) and window functions (Modules 8–9) to answer core product-growth questions.",
        ),
        {
          type: "pages",
          ids: ["m10-review"],
          notes: ["Confirm Module 9 window frames and FIRST_VALUE feel comfortable before proceeding."],
        },
      ],
    },
    {
      id: "lessons",
      short: "The lessons",
      title: "What is in the module",
      minutes: 2,
      blocks: [
        p("Work through these four product-analytics patterns in sequence:"),
        {
          type: "pages",
          ids: [
            "m12-conversion-funnels",
            "m12-cohort-assignment",
            "m12-cohort-retention",
            "m12-stickiness-wau-mau",
            "m12-review",
            "m12-interview",
          ],
          notes: [
            "Turn LeadForge deal stages and AdPulse sessions into clean monotone conversion rates.",
            "Pin every buyer to their first non-cancelled purchase month across dialects.",
            "Measure Month-0..Month-N customer retention with distinct user counts.",
            "Compute repeat-purchase rates and weekly-to-monthly WAU/MAU stickiness.",
            "Module recap, mini project, real-world retention case study, and 15-question quiz.",
            "Twelve product-analytics SQL interview questions on funnels, cohorts, and stickiness.",
          ],
        },
      ],
    },
    {
      id: "how",
      short: "How to work",
      title: "How to work through it",
      minutes: 2,
      blocks: [
        ol([
          t("Check grain at every stage", "Web funnels aggregate at user_id OR session_id—make your denominator explicit upfront."),
          t("Enforce Month 0 = 100%", "Always verify month_n = 0 equals 100.0% in retention tables; values above 100% signal missing DISTINCT."),
          t("Use cumulative step rules", "A customer at stage 'won' implicitly passed 'lead' and 'opportunity'—count cumulative qualification rather than exclusive GROUP BY status."),
        ]),
        note(
          "Datasets highlighted here",
          "Module 10 uses LeadForge lead_stages, AdPulse web_sessions, and ShopNova orders across 2024–2025.",
        ),
      ],
    },
  ],
  takeaways: [
    "Always count COUNT(DISTINCT user_id) inside cohort retention cells.",
    "Cumulative funnel stages must shrink monotonically: top >= middle >= bottom.",
  ],
  next: {
    id: "m12-conversion-funnels",
    connection: "Build strict cumulative conversion funnels over LeadForge deal stages and AdPulse traffic.",
  },
});
