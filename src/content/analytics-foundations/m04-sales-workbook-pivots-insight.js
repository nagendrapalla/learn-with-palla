// Module 4 · Project 2
import { makeAnalyticsPage, part, p, lead, ul, t, note, pages, code } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m04-sales-workbook-pivots-insight",
  number: 22,
  module: 4,
  kind: "project",
  eyebrow: "Project 2 · Module 4",
  title: "Project 2: sales workbook with pivots and an insight memo",
  subtitle: "Sales workbook with pivots and an insight memo",
  introduction:
    "Build (or invent) a clean sales Table, summarise it with PivotTables, reconcile a total, and write a one-page insight memo a manager could act on. Quantity of charts matters less than a clear recommendation.",
  minutes: 60,
  objectives: [
    "Create a clean Excel Table of sales-like rows",
    "Build at least two decision-led pivots",
    "Reconcile Grand Total to a trusted or stated total",
    "Write a one-page insight memo with owner and next check",
  ],
  sections: [
    part(
      "introduction",
      "Brief",
      "What you will build",
      [
        lead(
          "Deliverable: one workbook with a raw/clean sales Table, pivots (or Sheets pivots), a reconciliation bridge, and a memo sheet. If you lack real data, invent 40–80 rows with channel, date, region, units, net_revenue — then treat invented finance totals as the “trusted” number you set yourself and bridge to.",
        ),
        p("Refresh from Module 2 as needed:"),
        pages(
          [
            "m02-tables-types-and-formatting",
            "m02-pivottables-and-pivot-charts",
            "m02-clear-charts-and-a-one-page-weekly-repor",
            "m02-reconciliation-against-a-trusted-total",
          ],
          ["Tables and types.", "Pivot discipline.", "One-page layout.", "Bridge to trusted total."],
        ),
      ],
    ),
    part(
      "plan",
      "Plan",
      "Plan it first",
      [
        ul([
          t("Decision", "Example: cut or keep paid spend; restock a region; change discounting."),
          t("Fields", "date, channel, region, units, net_revenue (+ optional product)."),
          t("Pivots", "One driver view, one segment view — not twelve."),
          t("Memo", "Headline, evidence, action, footer with checks."),
        ]),
        note(
          "AI habit",
          "Specify the decision and metric cards first. Draft memo wording after the pivots exist. Check every figure against the pivot. Own the action line.",
        ),
      ],
      5,
    ),
    part(
      "build",
      "Build",
      "Build it",
      [
        {
          type: "project",
          title: "Sales insight workbook",
          goal: "A manager-ready workbook: clean Table → pivots → reconcile → one-page memo.",
          requirements: [
            "Excel Table (or frozen-header Sheets) with clear types and ≥40 rows",
            "At least two pivots answering the decision (not a field dump)",
            "Reconciliation bridge with status pass/warn/fail",
            "One-page memo: headline with comparison, driver, segment, owned action, footer (definitions + as-of)",
            "Chart optional but if used: bar/line, sentence title, no dual-axis tricks",
          ],
          steps: [
            "Build or import the Table; trim keys; set date/number types.",
            "Define the decision and primary metric on a Plan sheet.",
            "Pivot for the driver; pivot for the segment concentration.",
            "Reconcile sum(net_revenue) (filtered) to trusted total; log it.",
            "Write the memo last — numbers first, adjectives second.",
          ],
          stretch: [
            "Add a third pivot for week-over-week.",
            "Attach region names with XLOOKUP from a dimension table.",
          ],
          solution: {
            lang: "text",
            filename: "sample-memo-shape.txt",
            code: `Decision: Pause weakest paid campaigns next week?
Headline: Net revenue −6% WoW; paid conversion −1.1 pp; AOV flat.
Pivot 1: conversion by channel (last 4 weeks).
Pivot 2: paid revenue by campaign (this week).
Bridge: analysis total vs finance week extract −0.2% → pass.
Action: Growth lead pauses Campaign Z for 7 days; watch paid conversion daily.
Footer: cards = net revenue, paid conversion; data as-of Monday refresh.`,
          },
          solutionNote: "Structure beats copying this story. Your channels and moves can differ.",
        },
        code(
          `order_date | channel | region | units | net_revenue
2026-03-01 | paid    | N      | 2     | 54.00
…`,
          "text",
          { filename: "minimal-columns.txt" },
        ),
      ],
      40,
    ),
    part(
      "extend",
      "Extend",
      "Make it your own",
      [
        ul([
          "Swap in a real anonymised extract if you have one.",
          "Add the metric dictionary tab from Project 1.",
          "Present the memo aloud in three minutes without reading every cell.",
        ]),
      ],
      5,
    ),
  ],
  takeaways: [
    "Pivots follow the decision; memos follow the pivots.",
    "Reconciliation is part of the deliverable, not an afterthought.",
    "One page: headline, drivers, action, footer.",
  ],
  next: {
    id: "m04-is-this-change-real-insight-memo",
    connection: "Next: judge whether a change is real — and write the memo with discipline.",
  },
});
