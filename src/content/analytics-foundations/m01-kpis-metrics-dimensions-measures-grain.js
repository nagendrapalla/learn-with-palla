// Module 1 · Lesson 3: KPIs, metrics, dimensions, measures and grain
import { makeAnalyticsPage, part, p, lead, h3, ul, t, note, table, ex } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m01-kpis-metrics-dimensions-measures-grain",
  number: 3,
  module: 1,
  eyebrow: "Lesson 3 · Module 1",
  title: "KPIs, metrics, dimensions, measures and grain",
  subtitle: "Think like an analyst",
  introduction:
    "Teams argue past each other when they use the same words for different ideas. This lesson fixes five terms you will use every week: KPI, metric, dimension, measure and grain.",
  minutes: 15,
  objectives: [
    "Define KPI, metric, dimension, measure and grain in plain language",
    "Label parts of a simple table with those terms",
    "Explain why grain mistakes create double-counting",
    "Choose a primary KPI for a short scenario",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "Shared words, fewer fights",
      [
        lead(
          "When someone says “the metric is wrong,” they might mean the formula, the filter, the time window or the row level of the data. Naming the pieces stops that fog.",
        ),
        p("You do not need a textbook. You need definitions you can say out loud in a meeting."),
      ],
    ),
    part(
      "terms",
      "Terms",
      "Five definitions",
      [
        ul([
          t("Metric", "A quantified measurement you track — for example conversion rate or average order value."),
          t("KPI", "A metric chosen as a key indicator of success for a goal. Few KPIs; many metrics."),
          t("Measure", "A numeric field you aggregate — revenue, units, session count. Often the raw input to a metric."),
          t("Dimension", "A categorical slice — region, channel, plan, warehouse. How you group measures."),
          t("Grain", "What one row of the table represents — one order, one daily store-channel, one click."),
        ]),
        table(
          ["Label"],
          ["Orders table: one row per order_id", "Grain = order"],
          ["Column region", "Dimension"],
          ["Column revenue", "Measure"],
          ["Sum of revenue / count of orders", "Metric (AOV)"],
          ["Leadership watches AOV weekly against a growth goal", "AOV may be a KPI at that level"],
        ),
        note(
          "KPI vs metric",
          "Every KPI is a metric. Not every metric is a KPI. If everything is “key”, nothing is.",
        ),
      ],
      5,
    ),
    part(
      "grain",
      "Grain",
      "Why grain matters",
      [
        h3("Double-counting and silent filters"),
        p(
          "If your grain is order_line (each product line on an order) and you sum a shipping-fee column that is repeated on every line, you inflate shipping. If grain is daily totals and you average daily conversion as if days were equal, big days and small days get the same weight.",
        ),
        ul([
          t("Ask first", "What does one row mean?"),
          t("Then ask", "Which measures are additive at that grain?"),
          t("Then ask", "Which metrics need a careful roll-up (rates, uniques, distinct users)?"),
        ]),
        note(
          "AI habit",
          "Specify grain in your prompt (“one row per order, not line”). Draft a definition with AI if you want. Check with a tiny hand example. Own the grain you document on the metric card.",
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
          "label-table",
          "build",
          "Label the pieces",
          "A sheet has columns: date, store_id, channel, orders, revenue. Each row is one store + channel + day. Leadership watches “orders” against a weekly target. Label grain, dimensions, measures, one metric you might build, and whether raw “orders” is acting as a KPI here.",
          ["Grain is the combo of keys that make a row unique.", "A KPI is about role, not about being numeric."],
          `Grain: store × channel × day.
Dimensions: date (time), store_id, channel.
Measures: orders, revenue.
Example metric: revenue per order (revenue / orders) for that grain, or weekly sum of orders by store.
KPI: weekly (or total) orders against target — yes, orders is being used as a KPI for that goal; revenue per order would be a supporting metric unless leadership elevates it.`,
          "Naming grain first prevents wrong averages later. KPI status depends on the goal, not the column name.",
        ),
        ex(
          "grain-trap",
          "predict",
          "Spot the grain trap",
          "An analyst averages “daily conversion rate” across 30 days to report “monthly conversion.” What goes wrong, and what should they do instead?",
          ["Equal weight per day ignores traffic volume.", "Prefer totals: monthly conversions / monthly visits."],
          "Averaging daily rates treats quiet days like busy days. Better: sum conversions and visits over the month, then divide (or use a traffic-weighted average).",
          "Rates rarely average the way sums do. Return to the measures at the right grain.",
          {
            expected:
              "Unweighted average of daily rates is wrong; compute rate from monthly totals (or weight by visits).",
          },
        ),
        ex(
          "kpi-not-metric-fix",
          "fix",
          "Fix the KPI label",
          "A dashboard tags twelve columns “KPI” including `logo_colour` and `row_count`. Rewrite which two fields might deserve KPI status for a weekly revenue goal, and relabel the rest correctly (measure / dimension / junk).",
          ["KPI = tied to a goal someone owns.", "Dimensions slice; measures aggregate."],
          `KPI candidates: weekly net revenue vs target; maybe weekly order count vs target if ops owns throughput.
Measures: net revenue, orders, units.
Dimensions: channel, store_id, date.
Junk/metadata: row_count, logo_colour — not analytic fields.`,
          "KPI is a role in a decision story, not a badge on every numeric column.",
        ),
        ex(
          "grain-complete-sentence",
          "complete",
          "Complete the grain sentence",
          "Table has columns user_id, session_id, event_time, page. Rows are not unique on user_id alone. Complete: “One row represents ___.” Then state whether `COUNT(user_id)` and `COUNT(*)` differ and why.",
          ["Grain is the smallest key set that makes rows unique.", "Duplicates change counts."],
          `One row represents one event (or one page view) at event_time — user may appear many times.
COUNT(*) = all events; COUNT(user_id) may equal COUNT(*) if user_id is never null, but neither counts unique users — use COUNTA of user_id vs DISTINCT logic for unique people.`,
          "Saying grain aloud prevents shipping “users” when you counted events.",
        ),
        ex(
          "double-count-challenge",
          "challenge",
          "Spot double-count risk",
          "You join orders (order grain) to line_items (multiple lines per order) and sum revenue. Revenue doubles on multi-line orders. Describe the join mistake in one sentence and give one safe aggregation pattern (words or formula sketch).",
          ["Joining facts at wrong grain inflates sums.", "Aggregate to order first or use distinct keys."],
          `Mistake: summing order-level revenue on every line_item row duplicates order revenue per line.
Safe pattern: sum revenue at order grain first (one row per order_id), then roll up; or sum line-level extended_price only if revenue is defined at line grain on both sides.`,
          "Grain checks belong in the validation log before the pivot goes wide.",
        ),
      ],
      5,
    ),
  ],
  takeaways: [
    "Metrics measure; KPIs are the few metrics tied to a goal.",
    "Measures are numeric fields; dimensions are how you slice them.",
    "Grain = what one row means — get it wrong and you double-count.",
    "Never average rates blindly across uneven days or segments.",
  ],
  next: {
    id: "m01-building-a-kpi-tree",
    connection: "Next: connect a North Star to drivers you can actually influence.",
  },
});
