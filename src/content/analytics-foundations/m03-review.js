// Module 3 · Review
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m03-review",
  module: 3,
  title: "Module 3 review",
  introduction:
    "You have finished Reason with numbers. Recap, build a change-realism mini check, study a real-world case, then take the quiz.",
  objectives: [
    "Recall descriptives, bias, causation humility and experiment discipline",
    "Rebuild a comparison from totals and write an act/watch/dig call",
    "See how mix shifts and peeking create false wins",
    "Find gaps with a quiz",
  ],
  ids: [
    "m03-descriptive-stats-that-change-decisions",
    "m03-sampling-bias-and-confidence-intervals",
    "m03-correlation-vs-causation-metric-traps",
    "m03-reading-an-experiment-or-ab-result",
    "m03-checking-a-simple-comparison-in-excel",
  ],
  notes: [
    "Match mean/median/tails to the decision.",
    "Ask who is missing; CIs ≠ automatic go.",
    "Correlation ≠ causation; watch mix shifts and chart junk.",
    "Primary metric, peeking, guardrails, ship/iterate/stop.",
    "Excel comparison: rates from totals, mix, written caveats.",
  ],
  project: {
    short: "is this lift real?",
    block: {
      title: "Rebuild the A/B claim",
      goal: "Using ab_variants.csv from the Module 3 pack, compute both conversion rates from totals, absolute lift in pp, compare to a +0.5 pp ship bar, list two caveats, and write act / watch / dig with an owner.",
      requirements: [
        "Rates from conversions/visits for A and B",
        "Absolute difference in percentage points",
        "Call vs +0.5 pp threshold",
        "≥2 caveats (n, peeking, mix, or guardrails unknown)",
        "Owned next check date",
      ],
      steps: [
        "Open ab_variants.csv.",
        "Compute rates and lift.",
        "Write caveats before the verb ship.",
        "End with owner + date.",
      ],
      stretch: ["Invent a mix table that could flip the story.", "Propose a primary metric card for a re-run."],
      solution: {
        lang: "text",
        filename: "sample-ab.txt",
        code: `A 5.0% (40/800); B ≈5.98% (49/820); lift ≈ +0.98 pp → clears +0.5 pp bar.
Call: ship candidate only if guardrails/mix/peeking checked — else watch.
Caveats: modest n; unknown peeking; no guardrail sheet in the pack.
Owner: Growth lead; re-check Friday with mix-standardised rate.`,
      },
      solutionNote: "Arithmetic first; process caveats decide whether “ship” is earned.",
    },
  },
  real: {
    lead: "False experiment wins waste quarters of roadmap.",
    helps: [
      t("Primary metric", "Stops shopping among secondaries."),
      t("Mix checks", "Explain overall moves without blaming every segment."),
      t("Excel rebuilds", "Catch dashboard arithmetic mistakes in minutes."),
    ],
    title: "Real-world pattern",
    text: "A team peeked daily on a checkout test and shipped when a secondary “add-to-cart” metric hit p<0.05 on day four. Primary purchase conversion was flat. Refunds rose the next month. A rebuild with pre-declared primary, fixed runtime and guardrails would have said iterate — not ship.",
    takeaway: "Process quality is part of the result.",
    tryIt: [
      "Ask for the primary metric card on the last test you saw.",
      "Rebuild one comparison from totals in Excel.",
      "Write act/watch/dig with one caveat aloud.",
    ],
  },
  quizIntro: "Fifteen questions on Module 3 judgement.",
  quiz: [
    q("concept", "When is median usually better than mean for a “typical customer” story?", ["Never — mean is always best", "When the distribution is skewed or outliers dominate the mean", "Only for dates", "Only inside PivotCharts"], 1, "Skewed money and time metrics often need median."),
    q("concept", "A glowing in-app rating collected only after onboarding completion most clearly risks:", ["Integer overflow", "Selection / survivorship-style bias (abandoners never rate)", "Too many confidence intervals", "Excel Table corruption"], 1, "Completers are not all starters."),
    q("concept", "Correlation between chatbot launch month and higher NPS proves the chatbot caused NPS to rise:", ["True — timing is enough", "False — association without design/controls is not causation", "True if the chart is green", "True for any n > 30"], 1, "Need stronger design."),
    q("concept", "Overall conversion falls while every channel’s conversion rises. Likely explanation:", ["Excel bug only", "Mix shift toward weaker channels", "Medians cannot be trusted", "Pies were used"], 1, "Weights changed."),
    q("concept", "In an A/B readout, the pre-declared primary metric matters because:", ["Secondary metrics are illegal", "It prevents shopping among many metrics after seeing results", "Primary metrics cannot be rates", "It replaces the need for sample size"], 1, "Pre-declaration limits fishing."),
    q("concept", "P90 wait time is often better than mean for staffing because:", ["P90 is always smaller", "Operational pain often lives in the tail", "Means are illegal", "Excel cannot compute means"], 1, "Tails drive experience."),
    qs("AOVs: mostly $20–$35 plus one $500 order. Free-shipping threshold should track typical baskets.", "Which headline number fits best?", ["Mean alone", "Median (mention the outlier separately)", "Maximum", "Count of columns"], 1, "Typical → median."),
    qs("Someone averages 30 daily conversion rates to report monthly conversion.", "What is the fix?", ["Average twice", "Sum conversions and visits for the month, then divide", "Use a pie of days", "Drop weekends only"], 1, "Period rates from period totals."),
    qs("Experiment stopped on day 3 when a secondary metric first hit p<0.05 after daily peeks. Primary is flat.", "Best call?", ["Ship immediately", "Do not ship on this evidence — re-run or iterate with discipline", "Ship because p<0.05 appeared once", "Delete the primary metric"], 1, "Peeking + fishing + flat primary."),
    qs("95% CI for conversion is 4.8%–5.4%. Ship bar is 6%.", "Fair claim?", ["We’re basically at target", "We’re precisely estimated but still below the decision bar", "CI guarantees the true rate is 5.1%", "n must be too small to decide"], 1, "Precision below target is still a miss."),
    qs("Survey NPS from email respondents only.", "Main bias risk?", ["Too many decimals", "Response / selection — non-respondents may differ", "Excel Tables", "Missing XLOOKUP"], 1, "Who answered is not everyone."),
    q("advanced", "Variant A 5.0% (40/800), B ≈5.98% (49/820). Threshold +0.5 pp to ship. Ignoring other risks, absolute lift ≈ +0.98 pp. Best immediate arithmetic call?", ["Stop — lift is under 1% relative only thinking", "Ship candidate on threshold (then still check guardrails/mix/peeking)", "Average the two rates and ship", "Require median conversion instead"], 1, "Absolute pp clears +0.5; still verify process.", "Threshold check on a rebuilt rate comparison."),
    q("advanced", "Each segment’s conversion rose but overall fell. What do you show stakeholders?", ["Only the overall number", "Segment rates plus the traffic-mix table", "A 3D pie", "Nothing — delete the analysis"], 1, "Mix explains Simpson-style patterns."),
    qs("Stakeholder says the banner “drove” conversion +2 pp with no holdout.", "Best title rewrite?", ["Banner proved +2 pp", "Conversion +X pp in the banner week (no causal test yet) — check mix and alternatives", "Ignore the claim", "Ship worldwide tomorrow"], 1, "Humble verbs until design earns drove."),
    q("concept", "specify → draft → check → own on a shaky causal claim means:", ["Let AI publish the slide", "Write the claim/card first, optionally draft alternatives, check rebuilt numbers, then own humble wording", "Skip checks if n is large", "Always say proved"], 1, "AI assists; you sign."),
  ],
  takeaways: [
    "If a quiz item stung, reopen that lesson and rewrite one comparison from memory.",
    "Projects apply Modules 1–3 end to end.",
  ],
  references: [
    { title: "Experiment design hygiene", author: "Course Module 3", note: "Primary metrics, peeking and guardrails." },
    { title: "Mix shifts and Simpson-style patterns", author: "Course Module 3", note: "Segment rates plus weights." },
  ],
  packSlug: "m03",
  next: { id: "m04-overview", connection: "Projects apply metrics, Excel and reasoning in end-to-end pieces you can show." },
});
