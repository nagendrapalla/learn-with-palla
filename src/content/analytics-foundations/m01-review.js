// Module 1 · Review
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m01-review",
  module: 1,
  title: "Module 1 review",
  introduction:
    "You have finished Think like an analyst. This page pulls the module together: a one-page recap, a mini project, a real-world case, and a quiz.",
  objectives: [
    "Recall lifecycle, framing, KPI vocabulary and metric cards without looking back",
    "Build a small measurement pack for one decision",
    "See how weak definitions create real stakeholder fights",
    "Find gaps with a quiz across concepts and scenarios",
  ],
  ids: [
    "m01-analytics-lifecycle",
    "m01-business-problems-and-analytical-thinkin",
    "m01-kpis-metrics-dimensions-measures-grain",
    "m01-building-a-kpi-tree",
    "m01-metric-definitions-numerator-denominator",
    "m01-data-types-quality-and-a-validation-log",
    "m01-case-studies-retail-ops-finance-product",
  ],
  notes: [
    "Question → Metrics → Data → Analysis → Insight → Action, with a hand-off at each stage.",
    "Rewrite asks into decision, owner, deadline, constraints, success and assumptions.",
    "KPI vs metric; dimension, measure and grain — averages of rates are dangerous.",
    "Shallow KPI trees mark levers vs diagnostics.",
    "Metric cards: numerator, denominator, window, filters, source, owner, caveats.",
    "Validation log: expected vs observed before you trust a story.",
    "Same toolkit across retail, ops/finance and product.",
  ],
  project: {
    short: "a one-decision measurement pack",
    block: {
      title: "Measurement pack for one decision",
      goal: "Pick a real or invented decision. Deliver a framing sheet, a 3-level KPI tree, two complete metric cards, and one validation-log row template filled with a plausible check.",
      requirements: [
        "Decision sentence with owner and deadline",
        "KPI tree with at least one lever and one diagnostic marked",
        "Two metric cards with all core fields filled",
        "One validation-log example (expected vs observed, status, note)",
      ],
      steps: [
        "Write the decision first — not the dashboard.",
        "Sketch the tree from the North Star down.",
        "Fill two cards; kill vague words like engagement.",
        "Invent one trusted-total check you would run.",
      ],
      stretch: ["Add a guardrail metric card.", "Map each tree node to a future report tile."],
      solution: {
        lang: "text",
        filename: "sample-pack.txt",
        code: `Decision: Add weekend packers at Warehouse B if SLA misses stay high (owner: Ops lead; deadline: Friday).
Tree: Ship-on-time % → volume & speed & quality; weekend staffing = lever; mix of promise dates = diagnostic.
Cards: Ship-on-time %; Median hours paid→shipped — full fields.
Log: sum(shipped orders) vs WMS daily count; status warn if gap >0.5%.`,
      },
      solutionNote: "Your domain can differ. Score clarity of decision, marked levers, and complete cards.",
    },
  },
  real: {
    lead: "When teams skip definitions, they argue about ghosts.",
    helps: [
      t("Lifecycle", "Stops jumping from a complaint to a 20-chart deck."),
      t("Metric cards", "Give finance, product and ops one shared number."),
      t("Validation", "Surfaces extract bugs before the board meeting."),
    ],
    title: "Real-world pattern",
    text: "A retail company ran three different “active customer” counts in three tools. Growth, finance and CRM each defended their number in the same meeting. The fix was not a new dashboard — it was one metric card with a key action, window and owner, plus a weekly reconcile to billing.",
    takeaway: "Agree the card before you automate the tile.",
    tryIt: [
      "List every “active users” definition your org uses.",
      "Write one card and socialise it with two stakeholders.",
      "Add a validation-log row the first week you report it.",
    ],
  },
  quizIntro: "Fifteen questions across the module. Answer without looking back, then read the explanations.",
  quiz: [
    q("concept", "Which sequence best matches the analytics lifecycle taught in this module?", ["Data → Dashboard → Insight → Question", "Question → Metrics → Data → Analysis → Insight → Action", "Insight → Metrics → Question → Data", "Action → Data → Metrics → Question"], 1, "The course lifecycle starts from the decision/question and ends in owned action."),
    q("concept", "What is the difference between a metric and a KPI?", ["KPIs are always percentages; metrics are always counts", "A KPI is a metric chosen as a key indicator for a goal; not every metric is a KPI", "Metrics live in Excel; KPIs live in dashboards", "There is no difference in practice"], 1, "KPIs are a privileged subset of metrics tied to goals."),
    q("concept", "Grain answers which question?", ["Who owns the dashboard?", "What does one row of the table represent?", "How many charts fit on a page?", "Which colour encodes the KPI?"], 1, "Grain is the row meaning — order, daily store-channel, click, and so on."),
    q("concept", "A metric card for a rate should always include:", ["Only the numerator, because the denominator is obvious", "Numerator, denominator, time window and filters (plus grain/source/owner)", "A screenshot of a chart", "The AI prompt used to draft it"], 1, "Rates need matching numerator and denominator logic, window and filters."),
    q("concept", "The AI habit in this course is:", ["Generate → paste → ship", "Specify → draft → check → own", "Ask → accept → automate", "Draft → publish → monitor"], 1, "You specify first, optionally draft with AI, then check and own."),
    q("concept", "On a KPI tree, a lever is:", ["Any number that went up", "A node someone can change with a project, budget or policy", "Always the North Star", "A chart colour"], 1, "Levers are actionable; diagnostics only explain."),
    qs("A stakeholder asks for “all engagement metrics by Friday.” You have four hours.", "What is the best first move?", ["Build a 20-chart engagement dashboard", "Rewrite the ask into a decision, owner and success criteria, then agree 1–3 metrics", "Export every event table to Excel", "Ask an AI chat for a full metric list and use it unchanged"], 1, "Frame the decision before producing artefacts."),
    qs("Daily conversion rates for 30 days are averaged to report “monthly conversion.” Traffic varies a lot by day.", "What is the main problem?", ["Conversion cannot be monthly", "Unweighted averages of daily rates ignore uneven traffic; better to use monthly totals", "You must always use a median of daily rates", "Excel cannot divide two columns"], 1, "Return to measures and divide."),
    qs("Finance’s March revenue is $1.25M. Your extract sums to $1.248M. Refunds sometimes post after the export.", "What should you do before presenting externally?", ["Hide the difference — it is under 1%", "Log expected vs observed, note the caveat, and confirm treatment with finance", "Add $2k as a plugged balancing figure", "Delete refund rows until the numbers match"], 1, "Validation logs and honest caveats beat silent plugs."),
    qs("Online revenue fell. Visits flat, conversion down, AOV flat.", "Using a simple Revenue → Orders × AOV and Orders → Visits × Conversion tree, what do you analyse first?", ["AOV promotions", "Conversion, with cuts such as channel or device", "Brand colour on the dashboard", "Visit bots only"], 1, "Follow the child that moved: conversion."),
    qs("Two teams disagree on “active users.”", "Best next step?", ["Pick the larger number for optimism", "Facilitate a metric card and report labeled definitions until agreed", "Stop measuring users", "Average the two definitions"], 1, "Shared cards beat forced single numbers without agreement."),
    q("advanced", "An orders_line table repeats shipping_fee on every line of a multi-item order. An analyst sums shipping_fee to report total shipping collected.", ["The sum is fine because fees are numeric", "The sum likely double-counts fees; shipping should be taken at order grain or from a fee table", "They should average shipping_fee instead", "Grain does not matter for money metrics"], 1, "Measures that live at order grain inflate at line grain.", "A common grain trap in retail extracts."),
    q("advanced", "A PM wants a dashboard before naming a decision or metric definitions.", ["Build it quickly to unblock them", "Push for a decision and cards first; offer a one-pager before automation", "Refuse all dashboards forever", "Only build in Power BI"], 1, "Undefined dashboards become wallpaper."),
    qs("Warehouse B SLA misses concentrate on weekends. Ops can add cover.", "Which Action-stage hand-off is strongest?", ["Email a chart with no owner", "Recommend weekend cover for two weeks with an owner and daily SLA follow-up metric", "Wait for next quarter’s roadmap", "Change the SLA definition quietly"], 1, "Action needs owner, next step and follow-up metric."),
    q("concept", "Which field is least optional on a count metric’s card?", ["Denominator", "Window, filters, grain and source", "Chart colour", "Pie slice order"], 1, "Counts still need window, filters, grain and source."),
  ],
  takeaways: [
    "If a question tripped you, reopen that lesson and rewrite one metric card from memory.",
    "Module 2 moves into Excel — definitions and validation still apply.",
  ],
  references: [
    { title: "Metric definition discipline", author: "Course Module 1", note: "Cards before dashboards." },
    { title: "Analytics lifecycle", author: "Course Module 1", note: "Question through Action hand-offs." },
  ],
  packSlug: "m01",
  next: { id: "m02-overview", connection: "Module 2 puts these ideas into Excel: tables, formulas, cleaning, pivots and a one-page report." },
});
