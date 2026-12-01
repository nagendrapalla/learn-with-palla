// Module 4 · Project 3
import { makeAnalyticsPage, part, p, lead, ul, t, note, pages } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m04-is-this-change-real-insight-memo",
  number: 23,
  module: 4,
  kind: "project",
  eyebrow: "Project 3 · Module 4",
  title: "Project 3: is this change real? insight memo",
  subtitle: "Is this change real? insight memo",
  introduction:
    "Someone claims a metric “moved.” Your job is to decide whether the change is real enough to act on — checking definitions, mix, bias, and a simple comparison — then write an insight memo with a clear call.",
  minutes: 50,
  objectives: [
    "Frame the claimed change as a decision question",
    "Rebuild the comparison with rates from totals and mix checks",
    "List alternative explanations (seasonality, mix, instrumentation)",
    "Write ship / watch / dig-more with owned next steps",
  ],
  sections: [
    part(
      "introduction",
      "Brief",
      "What you will build",
      [
        lead(
          "Deliverable: a short evidence pack (sheet + one-page memo). Use a real workplace claim if you can, or invent one (for example “conversion jumped after the banner change” or “refund rate spiked”). You may reuse Project 2’s Table with a planted story.",
        ),
        p("Lean on Module 3:"),
        pages(
          [
            "m03-descriptive-stats-that-change-decisions",
            "m03-sampling-bias-and-confidence-intervals",
            "m03-correlation-vs-causation-metric-traps",
            "m03-checking-a-simple-comparison-in-excel",
          ],
          ["Right summary stats.", "Who is missing.", "Mix and causal humility.", "Excel comparison checklist."],
        ),
      ],
    ),
    part(
      "plan",
      "Plan",
      "Plan it first",
      [
        ul([
          t("Claim", "Quote the stakeholder claim in one sentence."),
          t("Metric card", "Rewrite the metric properly before comparing."),
          t("Comparison", "Window A vs B (or variant A vs B) with n and mix."),
          t("Call", "Act / watch / dig — never “interesting” alone."),
        ]),
        note(
          "AI habit",
          "Specify the claim and card first. Draft alternative explanations with AI if stuck. Check arithmetic in Excel. Own the call.",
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
          title: "Change-realism memo",
          goal: "Decide whether the claimed change is real enough to act on, with spreadsheet evidence and a one-page memo.",
          requirements: [
            "Quoted claim + rewritten decision",
            "Metric card for the primary measure",
            "Rebuilt comparison: counts, rates from totals, absolute pp or % change",
            "At least one mix or bias check documented",
            "≥2 alternative explanations considered",
            "Memo call: act / watch / dig-more with owner and next check date",
            "Validation note (what you reconciled or could not)",
          ],
          steps: [
            "Write claim and decision on a Plan sheet.",
            "Confirm window, filters and grain on the metric card.",
            "Compute both sides from totals; record n.",
            "Check mix (channel/device/region) and any instrumentation gaps.",
            "List alternatives; pick the call; write the memo last.",
          ],
          stretch: [
            "Add a rough uncertainty note (small n → wide doubt).",
            "Propose a simple holdout or A/B if the claim is causal.",
          ],
          solution: {
            lang: "text",
            filename: "sample-call.txt",
            code: `Claim: “Banner drove conversion +2 pp last week.”
Decision: Keep the banner another week?
Card: conversion = paid orders / sessions; shop TZ; exclude staff.
Rebuild: prior week 5.0% (400/8000); banner week 5.4% (459/8500) → +0.4 pp not +2.
Mix: more branded search (easier) share → explains part of lift.
Alternatives: seasonality, other launch same week, tracking change on mobile.
Call: watch (do not treat as proven causal) — owner Growth; re-check next week with mix-standardised rate; consider a geo holdout if keeping banner is costly.
Validation: session counts vs analytics admin −0.3% pass.`,
          },
          solutionNote: "Your numbers will differ. The discipline is the product: rebuild, mix, alternatives, owned call.",
        },
      ],
      35,
    ),
    part(
      "extend",
      "Extend",
      "Make it your own",
      [
        ul([
          "Present the memo to a friend; ask them to attack the call.",
          "File the pack in your portfolio with the metric cards from Project 1.",
          "Note one thing you would automate in SQL/Python later — still out of scope here.",
        ]),
      ],
      5,
    ),
  ],
  takeaways: [
    "Rebuild the claim before you debate it.",
    "Mix and alternatives keep you from false victory laps.",
    "Every memo ends with act / watch / dig and an owner.",
  ],
  next: {
    id: "m01-interview",
    connection: "Practise saying Module 1 ideas out loud on the interview pages.",
  },
});
