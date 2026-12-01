// Module 2 · Lesson 14: Clear charts and a one-page weekly report
import { makeAnalyticsPage, part, p, lead, h3, ul, ol, t, note, pair, ex } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m02-clear-charts-and-a-one-page-weekly-repor",
  number: 14,
  module: 2,
  eyebrow: "Lesson 14 · Module 2",
  title: "Clear charts and a one-page weekly report",
  subtitle: "Excel for analyst work",
  introduction:
    "A weekly report should answer last week’s decisions in one page. This lesson covers chart choices that stay honest and a simple report layout: headline, two supporting views, caveats and next checks.",
  minutes: 15,
  objectives: [
    "Pick chart types that match the comparison you need",
    "Strip chart junk: dual axes tricks, 3D, excess decimals",
    "Assemble a one-page weekly report from pivots and a headline metric",
    "Include definition links and validation notes on the page",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "One page, one job",
      [
        lead(
          "If a manager needs a scavenger hunt to find the answer, the report failed. Lead with the decision metric, show the driver that moved, and end with what you recommend watching next.",
        ),
      ],
    ),
    part(
      "charts",
      "Charts",
      "Chart choices that stay honest",
      [
        pair(
          "Reach for",
          [
            "Line: one metric over time",
            "Bar/column: compare categories",
            "Stacked bar: part-to-whole with care (few parts)",
            "Scatter: relationship between two measures (later)",
          ],
          "Avoid by default",
          [
            "Pie with many slices",
            "3D charts",
            "Dual axis with mismatched scales",
            "Truncated bars that exaggerate gaps",
          ],
        ),
        ul([
          t("Title as a sentence", "“Paid conversion fell 1.2 pp week-on-week” beats “Conversion chart”."),
          t("Sort with intent", "Categories by size or by a business order — not random."),
          t("Source note", "Small caption: Table name, filter window, refresh date."),
        ]),
      ],
      4,
    ),
    part(
      "report",
      "Report",
      "One-page weekly layout",
      [
        ol([
          "Headline KPI vs prior week and vs target (number + one clause).",
          "Driver view: pivot or chart of the child metric that moved (from your KPI tree).",
          "Segment view: where it concentrated (channel, region, warehouse).",
          "Actions / watches: owner, next check date, metric to follow.",
          "Footer: metric card names, validation status, data as-of timestamp.",
        ]),
        h3("What not to put on page one"),
        p("Every raw pivot, every region, every experiment idea. Those belong in an appendix sheet. Page one is the decision brief."),
        note(
          "AI habit",
          "Specify the headline claim from the numbers first. Draft wording with AI if you want. Check every figure against the pivot. Own the action line — AI does not assign owners.",
        ),
      ],
      4,
    ),
    part(
      "practice",
      "Practice",
      "Your turn",
      [
        ex(
          "report-outline",
          "build",
          "Outline a one-pager",
          "Using the retail story (revenue soft; paid conversion down; AOV flat), write a one-page outline with headline, driver chart, segment chart, action line and footer fields. No need to build the file — structure is enough.",
          ["Headline must include a comparison.", "Action needs an owner."],
          `Headline: Category Blue net revenue −8% WoW; driven by paid conversion (−1.2 pp), AOV flat.
Driver chart: line or bar of paid conversion for last 8 weeks.
Segment chart: conversion by device or campaign within paid.
Action: Category manager pauses weakest ad set for 7 days; watch paid conversion daily.
Footer: metrics = Category Blue net revenue, paid conversion (cards); validation = revenue vs finance week W09 pass; data as-of Monday 00:00 refresh.`,
          "Structure and ownership matter more than visual polish at this stage.",
        ),
        ex(
          "chart-choice",
          "predict",
          "Pick the chart",
          "You need to compare net revenue across five channels for one week. Which chart type and what must the title include?",
          ["Category comparison → bar/column.", "Title states the finding or at least the measure + window."],
          "A sorted bar/column chart of net revenue by channel for that week. Title like “Net revenue by channel — week of 2 Mar 2026” or a finding sentence if one channel dominates.",
          "Pies hide comparisons; bars make them scannable.",
          {
            expected: "Sorted bar/column; title includes measure and week (or the finding).",
          },
        ),
        ex(
          "headline-fix",
          "fix",
          "Fix the weak headline",
          "Headline: “Revenue overview for stakeholders.” Rewrite to decision-grade form with comparison, driver and timeframe in one sentence.",
          ["Include WoW/MoM or vs target.", "Name the driver that moved."],
          `Category Blue net revenue down 8% WoW (week of 2 Mar 2026), driven by paid conversion −1.2 pp while AOV flat.`,
          "Headlines are the insight stage compressed — not the deck title.",
        ),
        ex(
          "footer-complete",
          "complete",
          "Complete the report footer",
          "Fill: Data as-of ___ | Metrics: ___ (link to cards) | Validation: ___ | Owner: ___. Use the lesson’s retail example.",
          ["Footer builds trust.", "Validation names pass/warn."],
          `Data as-of Monday 06:00 refresh | Metrics: Category Blue net revenue, paid conversion (v2 cards) | Validation: revenue vs finance W09 pass −0.04% | Owner: Category manager (action), analyst (data).`,
          "Footers answer ‘can I forward this?’ without a reply-all thread.",
        ),
        ex(
          "chartjunk-challenge",
          "challenge",
          "One chart, one decision",
          "You have four charts and one page. Stakeholder insists on 3D pie, dual-axis line, and full data table on page one. Argue for keeping one driver chart + headline; name what moves to appendix and one accessibility/formatting rule you cite.",
          ["Bars/lines over pies and dual axis.", "Detail to appendix."],
          `Keep sorted bar of paid conversion by campaign (driver); move channel mix pie and 3D art to appendix; table → appendix or second sheet; cite rule: one primary comparison per chart, no dual-axis mixing units, title as sentence with source+week.`,
          "One-pager discipline is deleting charts, not shrinking them.",
        ),
      ],
      5,
    ),
  ],
  takeaways: [
    "One-page reports lead with the decision metric, then drivers and an owned action.",
    "Prefer lines and bars; avoid dual-axis tricks and chart junk.",
    "Title charts as sentences; note source and window.",
    "Put detail on appendix sheets — not on page one.",
  ],
  next: {
    id: "m02-reconciliation-against-a-trusted-total",
    connection: "Next: formalise reconciliation so the report’s numbers survive finance review.",
  },
});
