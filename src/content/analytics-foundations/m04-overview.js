// Analytics Foundations, Module 4 overview — projects.
import { makeAnalyticsPage, part, p, lead, ul, t, note, pages, pack } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m04-overview",
  number: 0,
  module: 4,
  kind: "overview",
  eyebrow: "Module 4 · Overview",
  packSlug: "m04",
  packTitle: "Module 4 — Projects",
  title: "Module 4: Analytics Projects",
  subtitle: "Projects that use metrics, Excel and clear insights from the earlier modules",
  introduction:
    "These three projects pull Modules 1–3 into work you can show: a measurement plan, a sales workbook with an insight memo, and a “is this change real?” memo. Treat each as a portfolio piece — definitions, checks and owned recommendations included.",
  minutes: 5,
  objectives: [
    "Deliver a KPI tree, measurement plan and metric dictionary",
    "Build a sales workbook with pivots and a clear insight memo",
    "Judge whether a change is real and write the memo accordingly",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "Where projects fit",
      [
        lead(
          "Lessons teach pieces. Projects force you to choose, document and defend. Use your practice folder; invent a small domain if you lack a company dataset — honesty about assumptions beats fake precision.",
        ),
        pages(["m01-overview", "m02-overview", "m03-overview"], [
          "Questions, KPIs, metric cards, validation.",
          "Tables, formulas, pivots, reconciliation.",
          "Descriptives, bias, traps, experiment reading.",
        ]),
        pack(
          "m04",
          "Projects practice pack",
          "Bundled templates and CSVs for all three projects: metric cards, dirty orders, regions, finance totals and A/B sheet.",
        ),
      ],
    ),
    part(
      "projects",
      "Projects",
      "The three projects",
      [
        pages(
          [
            "m04-kpi-tree-measurement-plan-dict",
            "m04-sales-workbook-pivots-insight",
            "m04-is-this-change-real-insight-memo",
          ],
          [
            "KPI tree, measurement plan and metric dictionary (~45 min).",
            "Sales workbook with pivots and an insight memo (~60 min).",
            "Is this change real? insight memo (~50 min).",
          ],
        ),
        ul([
          t("Do them in order", "Project 1’s dictionary feeds cleaner thinking in Projects 2 and 3."),
          t("Show your checks", "Validation-log rows and reconcile notes are part of the deliverable."),
          t("AI habit", "Specify the brief yourself. Draft structure with AI if useful. Check every number. Own the recommendation."),
        ]),
        note(
          "Interview module next",
          "After the projects, practise saying the same ideas out loud on the interview pages.",
        ),
      ],
      3,
    ),
  ],
  takeaways: [
    "Three portfolio projects: measurement plan, sales insight workbook, change-realism memo.",
    "Definitions and reconciliation travel with every deliverable.",
  ],
  next: {
    id: "m04-kpi-tree-measurement-plan-dict",
    connection: "Start with the measurement foundation: tree, plan and dictionary.",
  },
});
