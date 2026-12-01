// Module 3 · Review
import { makeAnalyticsPage, part, p, lead, ul, t, q, qs } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m03-review",
  number: 0,
  module: 3,
  kind: "review",
  eyebrow: "Module 3 · Review",
  title: "Module 3 review",
  subtitle: "Check what you learned in Module 3",
  introduction:
    "This page recaps lean stats for decisions and checks you with a short quiz. Projects next will expect you to pick honest summaries, challenge biased samples and read comparisons carefully.",
  minutes: 20,
  objectives: [
    "Recall descriptive choices, bias and CI humility",
    "Separate correlation from causation and name traps",
    "Read experiment discipline and Excel comparison checks",
    "Apply the ideas on short scenarios",
  ],
  sections: [
    part(
      "introduction",
      "Recap",
      "What Module 3 covered",
      [
        lead(
          "You practised reasoning that keeps spreadsheet craft honest: choose the right summary, question the sample, avoid causal overclaim, read experiments with discipline and rebuild comparisons in Excel.",
        ),
        ul([
          t("Descriptives", "Mean vs median vs tails — match the decision."),
          t("Bias & CIs", "Who is missing; intervals ≠ automatic go."),
          t("Traps", "Correlation ≠ causation; mix shifts; chart junk."),
          t("Experiments", "Primary metric, peeking, guardrails, ship/iterate/stop."),
          t("Excel check", "Rates from totals; mix; written caveats."),
        ]),
      ],
      5,
    ),
    part(
      "assessment",
      "Quiz",
      "Check yourself",
      [
        p("Ten questions. Answers stay in this browser."),
        { type: "assessment" },
      ],
      15,
    ),
  ],
  takeaways: [
    "If a quiz item stung, reopen that lesson and rewrite one comparison or readout from memory.",
    "Projects apply Modules 1–3 end to end.",
  ],
  quiz: [
    q(
      "concept",
      "When is median usually better than mean for a “typical customer” story?",
      [
        "Never — mean is always best",
        "When the distribution is skewed or outliers dominate the mean",
        "Only for dates",
        "Only inside PivotCharts",
      ],
      1,
      "Skewed money and time metrics often need median for typical.",
    ),
    q(
      "concept",
      "A glowing in-app rating collected only after onboarding completion most clearly risks:",
      [
        "Integer overflow",
        "Selection / survivorship-style bias (abandoners never rate)",
        "Too many confidence intervals",
        "Excel Table corruption",
      ],
      1,
      "Completers are not all starters.",
    ),
    q(
      "concept",
      "Correlation between chatbot launch month and higher NPS proves the chatbot caused NPS to rise:",
      [
        "True — timing is enough",
        "False — association without design/controls is not causation",
        "True if the chart is green",
        "True for any n > 30",
      ],
      1,
      "Need stronger design; say “associated” until then.",
    ),
    q(
      "concept",
      "Overall conversion falls while every channel’s conversion rises. Likely explanation:",
      [
        "Excel bug only",
        "Mix shift toward weaker channels",
        "Medians cannot be trusted",
        "Pies were used",
      ],
      1,
      "Weights changed — check mix.",
    ),
    q(
      "concept",
      "In an A/B readout, the pre-declared primary metric matters because:",
      [
        "Secondary metrics are illegal",
        "It prevents shopping among many metrics after seeing results",
        "Primary metrics cannot be rates",
        "It replaces the need for sample size",
      ],
      1,
      "Pre-declaration limits fishing.",
    ),
    qs(
      "AOVs: mostly $20–$35 plus one $500 order. Free-shipping threshold should track typical baskets.",
      "Which headline number fits best?",
      [
        "Mean alone",
        "Median (mention the outlier separately)",
        "Maximum",
        "Count of columns",
      ],
      1,
      "Typical → median when whales skew the mean.",
    ),
    qs(
      "Someone averages 30 daily conversion rates to report monthly conversion.",
      "What is the fix?",
      [
        "Average twice",
        "Sum conversions and visits for the month, then divide",
        "Use a pie of days",
        "Drop weekends only",
      ],
      1,
      "Period rates from period totals.",
    ),
    qs(
      "Experiment stopped on day 3 when a secondary metric first hit p<0.05 after daily peeks. Primary is flat.",
      "Best call?",
      [
        "Ship immediately",
        "Do not ship on this evidence — re-run or iterate with discipline",
        "Ship because p<0.05 appeared once",
        "Delete the primary metric",
      ],
      1,
      "Peeking + secondary fishing + flat primary → weak evidence.",
    ),
    qs(
      "95% CI for conversion is 4.8%–5.4%. Ship bar is 6%.",
      "Fair claim?",
      [
        "We’re basically at target",
        "We’re precisely estimated but still below the decision bar",
        "CI guarantees the true rate is 5.1%",
        "n must be too small to decide",
      ],
      1,
      "Precision below target is still a miss.",
    ),
    q(
      "advanced",
      "Variant A 5.0% (40/800), B ≈5.98% (49/820). Threshold +0.5 pp to ship. Ignoring other risks, the absolute lift is about +0.98 pp. Best immediate arithmetic call?",
      [
        "Stop — lift is under 1% relative only thinking",
        "Ship candidate on threshold (then still check guardrails/mix/peeking)",
        "Average the two rates and ship",
        "Require median conversion instead",
      ],
      1,
      "Absolute pp clears +0.5; still verify process/guardrails before production ship.",
      "Threshold check on a rebuilt rate comparison.",
    ),
  ],
  next: {
    id: "m04-overview",
    connection: "Projects apply metrics, Excel and reasoning in end-to-end pieces you can show.",
  },
});
