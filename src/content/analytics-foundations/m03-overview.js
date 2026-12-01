// Analytics Foundations, Module 3 overview.
import { makeAnalyticsPage, part, p, lead, ul, t, note, pages, pack } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m03-overview",
  number: 0,
  module: 3,
  kind: "overview",
  eyebrow: "Module 3 · Overview",
  packSlug: "m03",
  packTitle: "Module 3 — Reason with numbers",
  title: "Module 3: Reason with numbers",
  subtitle: "Lean stats for decisions: sense-checks, bias, traps and reading experiment results",
  introduction:
    "Module 3 is lean statistics for analysts who already have clean Tables and metric cards. You will sense-check distributions, spot bias, avoid chart traps, read a simple A/B result and check a comparison in Excel — without turning into a full statistics course.",
  minutes: 5,
  objectives: [
    "Use descriptive stats that change decisions",
    "Spot sampling bias and read a plain confidence interval",
    "Separate correlation from causation and common metric traps",
    "Read an experiment result and check a comparison in Excel",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "Where this module fits",
      [
        lead(
          "Modules 1–2 got you to trustworthy numbers. Module 3 asks whether those numbers mean what people claim — before SQL or a stats package enters the chat.",
        ),
        pages(["m02-review"], ["Skim Excel + reconciliation if your weekly report habit is rusty."]),
        pack(
          "m03",
          "Module 3 practice pack",
          "Orders extract for descriptives and mix checks, A/B variant totals to rebuild, and finance weekly totals.",
        ),
      ],
    ),
    part(
      "lessons",
      "The lessons",
      "What is in the module",
      [
        p("Five lessons, then a review. Keep `af-practice.xlsx` open for the final comparison lesson."),
        pages(
          [
            "m03-descriptive-stats-that-change-decisions",
            "m03-sampling-bias-and-confidence-intervals",
            "m03-correlation-vs-causation-metric-traps",
            "m03-reading-an-experiment-or-ab-result",
            "m03-checking-a-simple-comparison-in-excel",
            "m03-review",
          ],
          [
            "Mean, median, spread and when each changes a call.",
            "Sampling, bias and what a confidence interval is saying.",
            "Correlation vs causation; metric and chart traps.",
            "Reading an A/B or experiment readout as an analyst.",
            "Check a simple comparison yourself in Excel.",
            "Recap and quiz.",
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
          t("Stay decision-tied", "Every stat answers “so what do we do?”"),
          t("Hand examples first", "Tiny tables beat memorising formulas."),
          t("AI habit", "Specify the claim. Draft an explanation. Check against the numbers. Own the recommendation."),
        ]),
        note(
          "After Module 3",
          "Projects pull metrics, Excel and reasoning into portfolio pieces. Interview pages come in their own module.",
        ),
      ],
      2,
    ),
  ],
  takeaways: [
    "Module 3 has five lessons and a review — lean stats, not a degree.",
    "Bring forward metric cards and reconciliation from Modules 1–2.",
  ],
  next: {
    id: "m03-descriptive-stats-that-change-decisions",
    connection: "Start with descriptive stats that actually change a decision.",
  },
});
