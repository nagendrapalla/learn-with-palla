import { overview, p, lead, ol, t, note } from "./_kit.js";

export default overview({
  id: "m05-overview",
  module: 13,
  title: "Module 13: Beginner SQL Projects",
  subtitle: "Five standalone reporting and data-cleaning projects built on the ShopNova dataset.",
  minutes: 5,
  introduction:
    "Combine everything from Beginner SQL (Modules 1–4) into standalone analytical deliverables: regional CRM mailing lists, Top-N catalogues, Q1 audits, normalised status summaries, and monthly revenue KPIs.",
  objectives: [
    "Write complete, self-contained SQL reporting scripts without step-by-step scaffolding",
    "Normalise messy state, channel, status, and NULL records proactively",
    "Reconcile totals against raw ShopNova table counts and revenue baselines",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "Where this module fits",
      blocks: [
        lead(
          "This opens the Practice section of the course. Every project gives a realistic stakeholder request, acceptance criteria, starter scaffold, stretch tasks, and collapsible multi-dialect solutions.",
        ),
        {
          type: "pages",
          ids: ["m04-review"],
          notes: ["Revisit Module 4 joins and grain checks before attempting Projects 1–5."],
        },
      ],
    },
    {
      id: "lessons",
      short: "The projects",
      title: "The 5 Beginner SQL projects",
      minutes: 2,
      blocks: [
        p("Work through Projects 1–5 in order, writing each query against your own ShopNova database before inspecting the sample SQL:"),
        {
          type: "pages",
          ids: ["m05-p01", "m05-p02", "m05-p03", "m05-p04", "m05-p05"],
          notes: [
            "Filter California signups safely across whitespace/case quirks and dialect date sorting.",
            "Pull Top-10 catalogue pricing deterministically with LIMIT vs Oracle FETCH FIRST.",
            "Audit Q1 2025 shipped volume using safe half-open calendar bounds.",
            "Clean stray whitespace (' delivered') and reconcile gross order totals.",
            "Summarise monthly order counts, unique buyers, revenue, and safe AOV.",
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
          t("Read requirements carefully", "Deliver exact requested columns and sort directions before comparing outputs."),
          t("Test edge cases first", "Ask what happens to ' ca ', ' delivered', NULL channels, or 0 denominators."),
          t("Attempt stretch goals", "Each project adds real follow-up asks stakeholders send next."),
        ]),
        note(
          "Zero hints—open solutions only after testing",
          "Each project's sample solution stays collapsed inside Show a sample solution until you have written and executed your own draft.",
        ),
      ],
    },
  ],
  takeaways: [
    "Clean dirty dimensions in SELECT/WHERE/GROUP BY consistently.",
    "Always match your dialect's row limiting and date truncation syntax cleanly.",
  ],
  next: {
    id: "m05-p01",
    connection: "Start Project 1 to clean and export ShopNova's California marketing list.",
  },
});
