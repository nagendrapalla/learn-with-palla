// Module 1 · Review
import { makeAnalyticsPage, part, p, lead, ul, t, q, qs } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m01-review",
  number: 0,
  module: 1,
  kind: "review",
  eyebrow: "Module 1 · Review",
  title: "Module 1 review",
  subtitle: "Check what you learned in Module 1",
  introduction:
    "This page recaps Think like an analyst and checks you with a short quiz. Revisit any lesson whose ideas still feel fuzzy — Module 2 will assume you can frame a question and define a metric.",
  minutes: 20,
  objectives: [
    "Recall the analytics lifecycle and framing sheet",
    "Use KPI, metric, dimension, measure and grain correctly",
    "Describe a metric card and a validation log entry",
    "Apply the ideas on short scenarios in the quiz",
  ],
  sections: [
    part(
      "introduction",
      "Recap",
      "What Module 1 covered",
      [
        lead(
          "You learned to move from a messy ask to a decision, to define what you measure, and to check the data before you trust a story.",
        ),
        ul([
          t("Lifecycle", "Question → Metrics → Data → Analysis → Insight → Action."),
          t("Framing", "Decision, owner, deadline, constraints, success, assumptions."),
          t("Vocabulary", "KPI, metric, dimension, measure, grain."),
          t("KPI tree", "Outcome linked to drivers and levers."),
          t("Metric card", "Numerator, denominator, window, filters, source, owner."),
          t("Validation", "Expected vs observed in a log; reconcile to a trusted total."),
          t("AI habit", "Specify → draft → check → own."),
        ]),
        p("Interview-style practice for these ideas sits in the Interview module later in the course. The quiz below is for you."),
      ],
      5,
    ),
    part(
      "assessment",
      "Quiz",
      "Check yourself",
      [
        p("Ten questions: concepts, scenarios and a harder case. Your answers stay in this browser."),
        { type: "assessment" },
      ],
      15,
    ),
  ],
  takeaways: [
    "If a question tripped you, reopen that lesson and rewrite one metric card or framing sheet from memory.",
    "Module 2 moves into Excel tables, formulas, cleaning and pivots — definitions and validation still apply.",
  ],
  quiz: [
    q(
      "concept",
      "Which sequence best matches the analytics lifecycle taught in this module?",
      [
        "Data → Dashboard → Insight → Question",
        "Question → Metrics → Data → Analysis → Insight → Action",
        "Insight → Metrics → Question → Data",
        "Action → Data → Metrics → Question",
      ],
      1,
      "The course lifecycle starts from the decision/question and ends in owned action.",
    ),
    q(
      "concept",
      "What is the difference between a metric and a KPI?",
      [
        "KPIs are always percentages; metrics are always counts",
        "A KPI is a metric chosen as a key indicator for a goal; not every metric is a KPI",
        "Metrics live in Excel; KPIs live in dashboards",
        "There is no difference in practice",
      ],
      1,
      "KPIs are a privileged subset of metrics tied to goals.",
    ),
    q(
      "concept",
      "Grain answers which question?",
      [
        "Who owns the dashboard?",
        "What does one row of the table represent?",
        "How many charts fit on a page?",
        "Which colour encodes the KPI?",
      ],
      1,
      "Grain is the row meaning — order, daily store-channel, click, and so on.",
    ),
    q(
      "concept",
      "A metric card for a rate should always include:",
      [
        "Only the numerator, because the denominator is obvious",
        "Numerator, denominator, time window and filters (plus grain/source/owner)",
        "A screenshot of a chart",
        "The AI prompt used to draft it",
      ],
      1,
      "Rates need matching numerator and denominator logic, window and filters — documented on the card.",
    ),
    q(
      "concept",
      "The AI habit in this course is:",
      [
        "Generate → paste → ship",
        "Specify → draft → check → own",
        "Ask → accept → automate",
        "Draft → publish → monitor",
      ],
      1,
      "You specify first, optionally draft with AI, check against reality, and own the result.",
    ),
    qs(
      "A stakeholder asks for “all engagement metrics by Friday.” You have four hours.",
      "What is the best first move?",
      [
        "Build a 20-chart engagement dashboard",
        "Rewrite the ask into a decision, owner and success criteria, then agree 1–3 metrics",
        "Export every event table to Excel",
        "Ask an AI chat for a full metric list and use it unchanged",
      ],
      1,
      "Frame the decision before producing artefacts; curiosity dumps burn the deadline.",
    ),
    qs(
      "Daily conversion rates for 30 days are averaged to report “monthly conversion.” Traffic varies a lot by day.",
      "What is the main problem?",
      [
        "Conversion cannot be monthly",
        "Unweighted averages of daily rates ignore uneven traffic; better to use monthly totals",
        "You must always use a median of daily rates",
        "Excel cannot divide two columns",
      ],
      1,
      "Averaging rates across unequal volumes distorts the month; return to measures and divide.",
    ),
    qs(
      "Finance’s March revenue is $1.25M. Your extract sums to $1.248M. Refunds sometimes post after the export.",
      "What should you do before presenting externally?",
      [
        "Hide the difference — it is under 1%",
        "Log expected vs observed, note the caveat, and confirm treatment with finance",
        "Add $2k as a plugged balancing figure",
        "Delete refund rows until the numbers match",
      ],
      1,
      "Validation logs and honest caveats beat silent plugs.",
    ),
    qs(
      "Online revenue fell. Visits flat, conversion down, AOV flat.",
      "Using a simple Revenue → Orders × AOV and Orders → Visits × Conversion tree, what do you analyse first?",
      [
        "AOV promotions",
        "Conversion, with cuts such as channel or device",
        "Brand colour on the dashboard",
        "Visit bots only",
      ],
      1,
      "Follow the child that moved: conversion.",
    ),
    q(
      "advanced",
      "An orders_line table repeats shipping_fee on every line of a multi-item order. An analyst sums shipping_fee to report total shipping collected.",
      [
        "The sum is fine because fees are numeric",
        "The sum likely double-counts fees; shipping should be taken at order grain or from a fee table",
        "They should average shipping_fee instead",
        "Grain does not matter for money metrics",
      ],
      1,
      "Measures that live at order grain will inflate if summed at line grain without care.",
      "A common grain trap in retail extracts.",
    ),
  ],
  next: {
    id: "m02-overview",
    connection: "Module 2 puts these ideas into Excel: tables, formulas, cleaning, pivots and a one-page report.",
  },
});
