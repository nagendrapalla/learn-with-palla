// Analytics Foundations, Module 1 overview.
import { makeAnalyticsPage, part, p, lead, ul, t, note, pages, pack } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m01-overview",
  number: 0,
  module: 1,
  kind: "overview",
  eyebrow: "Module 1 · Overview",
  packSlug: "m01",
  packTitle: "Module 1 — Think like an analyst",
  title: "Module 1: Think like an analyst",
  subtitle: "Business questions, KPIs, metric definitions and data quality",
  introduction:
    "Module 1 teaches the thinking that comes before formulas: turn a business question into metrics, define them tightly, and check the data. By the end you will have metric cards, a KPI tree and a validation habit you can reuse in Excel later.",
  minutes: 5,
  objectives: [
    "Map a business question through the analytics lifecycle",
    "Separate KPIs, metrics, dimensions, measures and grain",
    "Build a small KPI tree and write a metric definition card",
    "Spot basic data-quality issues and log a validation check",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "Where this module fits",
      [
        lead(
          "This is the first module of Analytics Foundations. It assumes no SQL or Python — only curiosity and a spreadsheet ready from the setup page.",
        ),
        pages(["setup"], ["Install nothing fancy: Excel or Sheets, a practice folder, and the AI habit."]),
        pack(
          "m01",
          "Module 1 practice pack",
          "Metric-card template, validation-log template and a KPI tree sketch file for the exercises and review mini project.",
        ),
      ],
    ),
    part(
      "lessons",
      "The lessons",
      "What is in the module",
      [
        p("Work through the pages in this order. Each lesson is about fifteen minutes: short reading, then written or workbook practice."),
        pages(
          [
            "m01-analytics-lifecycle",
            "m01-business-problems-and-analytical-thinkin",
            "m01-kpis-metrics-dimensions-measures-grain",
            "m01-building-a-kpi-tree",
            "m01-metric-definitions-numerator-denominator",
            "m01-data-types-quality-and-a-validation-log",
            "m01-case-studies-retail-ops-finance-product",
            "m01-review",
          ],
          [
            "From question to action without skipping the awkward middle.",
            "Frame problems stakeholders actually care about.",
            "Name the building blocks of measurement.",
            "Connect a North Star to drivers you can influence.",
            "Write numerator, denominator, window and filters.",
            "Types, quality issues and a simple validation log.",
            "Retail, ops/finance and product cases that reuse the tools.",
            "Recap and a quiz on Module 1 ideas.",
          ],
        ),
      ],
      2,
    ),
    part(
      "how",
      "How to work",
      "How to work through it",
      [
        ul([
          t("Write before you open a chat", "Specify the question or definition yourself. AI is optional after that."),
          t("Keep metric cards in one place", "Use your practice workbook tabs so Module 2 can reuse them."),
          t("Judge your own answers", "Sample solutions are patterns, not the only wording that works."),
          t("Finish with the review", "The quiz checks concepts and scenarios. Interview practice comes in a later module."),
        ]),
        note(
          "What you will not find here yet",
          "PivotTables, XLOOKUP and chart polish are Module 2. Lean stats and experiment reading are Module 3. This module is the thinking layer those skills hang on.",
        ),
      ],
      2,
    ),
  ],
  takeaways: [
    "Module 1 has seven lessons and a review with a quiz.",
    "You need a spreadsheet and a practice folder — see the setup page.",
    "AI habit stays the same: specify → draft → check → own.",
  ],
  next: {
    id: "m01-analytics-lifecycle",
    connection: "Start with the path from a business question to a decision — and the steps people love to skip.",
  },
});
