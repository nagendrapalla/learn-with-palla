// Module 2 · Lesson 13: PivotTables and pivot charts
import { makeAnalyticsPage, part, p, lead, h3, ul, t, note, warn, code, ex } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m02-pivottables-and-pivot-charts",
  number: 13,
  module: 2,
  eyebrow: "Lesson 13 · Module 2",
  title: "PivotTables and pivot charts",
  subtitle: "Excel for analyst work",
  introduction:
    "PivotTables are how analysts slice clean Tables without writing every SUMIF by hand. This lesson covers building pivots, choosing aggregations, avoiding classic traps, and keeping pivot charts honest.",
  minutes: 15,
  objectives: [
    "Build a PivotTable from an Excel Table",
    "Choose Sum vs Count vs Distinct-style patterns carefully",
    "Use filters, slicers and sort to answer a decision question",
    "Create a simple pivot chart without chart junk",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "Pivot from a decision, not from curiosity",
      [
        lead(
          "A pivot with twelve row fields is a fishing net. Start from the question: “Revenue by channel this month versus last” needs channel on rows, month on columns or filters, and net_revenue summed — nothing else until that answer is clear.",
        ),
      ],
    ),
    part(
      "build",
      "Build",
      "Build the pivot",
      [
        ul([
          t("Source", "Click inside an Excel Table → Insert → PivotTable → New sheet."),
          t("Layout", "Dimensions to Rows/Columns/Filters; measures to Values."),
          t("Value field settings", "Sum for additive measures; Count for rows; Average only when grain and meaning allow."),
          t("Refresh", "Right-click → Refresh after the Table grows (or use a refresh-all habit)."),
        ]),
        code(
          `Rows: channel
Values: Sum of net_revenue, Sum of units
Filter: order_date (or a month helper)
Optional: region_name under channel for a drill`,
          "text",
          { filename: "pivot-layout.txt" },
        ),
        h3("Sheets"),
        p("Data → Pivot table; same ideas. Slicers and some value settings differ slightly — the decision-first layout still applies."),
      ],
      4,
    ),
    part(
      "traps",
      "Traps",
      "Pivot traps",
      [
        ul([
          t("Count instead of Sum", "Blank or text measures make Excel Count — check the Value Field Settings label."),
          t("Averaging rates", "Do not put conversion rate in Values as Average across days; pivot the raw conversions and visits, then compute the rate beside the pivot."),
          t("Hidden filters", "A stale filter on a removed channel quietly drops revenue — glance at the filter well every time."),
          t("Calculated fields too early", "Prefer helper columns on the source Table for logic you must audit."),
        ]),
        warn(
          "Pivot charts inherit the pivot",
          "If the pivot is filtered wrong, the chart lies beautifully. Fix the pivot first; then chart.",
        ),
        note(
          "AI habit",
          "Specify the question and the row/value layout first. Draft field lists with AI if you want. Check Grand Total against your Table SUM. Own the chart title as a sentence that answers the question.",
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
          "pivot-layout",
          "build",
          "Design a pivot for a decision",
          "Decision: “Should we cut paid spend this week?” Sketch the PivotTable field list (filters, rows, columns, values) you would build from Orders, and one number you would reconcile to beforehand.",
          ["Keep fields few.", "Paid vs other channels should be visible."],
          `Filter: week_start = this week (or order_date range)
Rows: channel (or channel_norm)
Values: Sum net_revenue, Sum units (or order count)
Optional columns: none on first pass
Reconcile: Sum of net_revenue Grand Total = SUM(Orders[net_revenue]) for the same filter window`,
          "A tight layout plus a reconcile beat a wide exploratory pivot for a spend decision.",
        ),
        ex(
          "count-trap",
          "predict",
          "Why is Grand Total so small?",
          "You meant to Sum net_revenue but the pivot says Count of net_revenue and the Grand Total equals the number of orders. What went wrong and how do you fix it?",
          ["Count of a numeric field usually means Excel treated it as non-additive or defaulted wrong.", "Value Field Settings → Sum."],
          "The value aggregation is Count (often because of blanks/text or a mis-set field). Open Value Field Settings → Sum. Then confirm types on net_revenue in the source Table.",
          "Always read the field label: Sum of … vs Count of …",
          {
            expected: "Values set to Count; switch to Sum and fix source types if needed.",
          },
        ),
        ex(
          "pivot-fix-filter",
          "fix",
          "Fix the empty Grand Total",
          "Pivot shows Grand Total $0; Filter `channel` is set to `(blank)` only. Two clicks/steps to fix and one sentence on what you verify after.",
          ["Clear accidental filters.", "Reconcile to SUMIFS."],
          `Clear channel filter (select All) or remove blank-only slice; refresh pivot.
Verify Grand Total = SUM(Orders[net_revenue]) on same date filter via sheet formula or Table total.`,
          "Blank filters are the fastest way to panic-spend on cut ads.",
        ),
        ex(
          "pivot-complete-fields",
          "complete",
          "Complete the field list",
          "Decision: compare conversion by device for paid traffic only. Complete: Filters ___, Rows ___, Values ___ (two metrics max on first pass).",
          ["Filters hold scope.", "Values = numerators at right grain."],
          `Filters: channel = paid; date = target week.
Rows: device (or device_norm).
Values: Sum of sessions (or visits), Sum of conversions — then compute rate outside pivot or via calculated field if you must (prefer sheet rate = conversions/visits).`,
          "If Values has more than two metrics, you may not have a decision yet.",
        ),
        ex(
          "pivot-challenge-rate",
          "challenge",
          "Rate in the pivot",
          "Stakeholder wants average of daily conversion in Values. You refuse. Write the workaround: where you compute period conversion instead, and how you prove pivot Grand Total matches visits sum.",
          ["Period rate from sums.", "Document reconcile."],
          `Build pivot with Sum visits + Sum conversions by device; add sheet column conv_rate = conversions/visits referencing pivot cells or GETPIVOTDATA; reconcile each device row + grand totals to SUMIFS on source Table with same filters.`,
          "Pivot charts should never average rates when traffic is uneven.",
        ),
      ],
      5,
    ),
  ],
  takeaways: [
    "Build pivots from a decision: few fields, clear Values aggregation.",
    "Watch Count vs Sum, hidden filters and averages of rates.",
    "Reconcile pivot Grand Total to a Table SUM on the same filter.",
    "Charts come after the pivot is trustworthy.",
  ],
  next: {
    id: "m02-clear-charts-and-a-one-page-weekly-repor",
    connection: "Next: clear charts and a one-page weekly report a manager will actually read.",
  },
});
