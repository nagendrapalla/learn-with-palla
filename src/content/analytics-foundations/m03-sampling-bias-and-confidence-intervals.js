// Module 3 · Lesson 17: Sampling, bias and confidence intervals
import { makeAnalyticsPage, part, p, lead, h3, ul, t, note, warn, ex } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m03-sampling-bias-and-confidence-intervals",
  number: 17,
  module: 3,
  eyebrow: "Lesson 17 · Module 3",
  title: "Sampling, bias and confidence intervals",
  subtitle: "Reason with numbers",
  introduction:
    "Wrong population beats wrong formula. This lesson covers common sampling biases analysts meet, and a plain-language reading of confidence intervals — enough to challenge a slide, not to derive theorems.",
  minutes: 15,
  objectives: [
    "Name common biases (selection, survivorship, response, seasonality)",
    "Ask who is missing from a dataset before analysing",
    "Read a confidence interval without magical thinking",
    "Know what CIs do not prove about decisions",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "Who got counted?",
      [
        lead(
          "If your sample is “users who answered the survey,” you do not have “all users.” Bias is often a story about who is absent — not a spreadsheet error.",
        ),
      ],
    ),
    part(
      "bias",
      "Bias",
      "Biases you will meet",
      [
        ul([
          t("Selection", "Ads data only includes people who clicked; support tickets only people who complained."),
          t("Survivorship", "Active subscribers look happier than the full cohort that churned."),
          t("Response", "NPS from people with time to answer skews extreme."),
          t("Seasonality / time", "A “launch week” sample is not a steady-state week."),
          t("Instrumentation", "Events missing on one platform silently drop a segment."),
        ]),
        h3("Analyst questions"),
        p("Who could not appear in this table? What decision assumes they behave like the people who did?"),
        warn(
          "Bigger is not unbiased",
          "A million biased rows are still biased. Volume does not cancel a broken sampling process.",
        ),
      ],
      5,
    ),
    part(
      "ci",
      "Intervals",
      "Confidence intervals in plain language",
      [
        p(
          "A 95% confidence interval for a rate is a range produced by a method that, under its assumptions, covers the true rate in 95% of repeated samples. It is not “95% probability this one interval contains the truth” in casual speech — and it is not a licence to ship if the business cost of being wrong is huge.",
        ),
        ul([
          t("Wider with less data", "Small n → wide interval; do not fake precision."),
          t("Overlap ≠ automatic ignore", "Overlapping CIs need care; also look at effect size and decision threshold."),
          t("Assumptions matter", "Independence, stable measurement, no peeking bias in experiments."),
        ]),
        note(
          "AI habit",
          "Specify the population you claim to speak for. Draft a caveat list. Check sample n and who is excluded. Own whether the interval is decision-useful.",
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
          "name-bias",
          "build",
          "Name the bias",
          "A PM says: “Users love the new onboarding — average rating 4.8 from in-app prompt after completion.” Write (1) the claimed population, (2) who is missing, (3) one better check.",
          ["Completers ≠ starters.", "Non-responders matter."],
          `Claimed population: all users (implied) or “users who saw onboarding.”
Missing: users who abandoned before the prompt; users who dismissed without rating; possibly unhappy users less likely to rate.
Better check: completion rate and time-to-aha for all starters; rating only as a secondary among completers; compare retention of raters vs non-raters.`,
          "Ratings after completion are conditioned on success — say so.",
        ),
        ex(
          "ci-read",
          "predict",
          "What can you claim?",
          "Conversion CI 95%: 4.8%–5.4% (n large). Target to ship a change is 6%. Is “we’re basically at target” fair?",
          ["Interval sits entirely below 6%.", "Precision ≠ hitting the bar."],
          "No — the interval is below 6%. You may be precise and still short of the decision threshold. Discuss lift plans or whether 6% was realistic; do not blur the gap.",
          "CIs describe estimate uncertainty; targets are business rules.",
          { expected: "No — CI is below 6%; precision does not equal hitting target." },
        ),
      ],
      5,
    ),
  ],
  takeaways: [
    "Ask who is missing before you trust a glowing average.",
    "Common biases: selection, survivorship, response, time, instrumentation.",
    "Confidence intervals communicate uncertainty — not automatic go/no-go magic.",
    "Big n does not fix a biased sampling process.",
  ],
  next: {
    id: "m03-correlation-vs-causation-metric-traps",
    connection: "Next: correlation vs causation, and metric/chart traps that fool smart people.",
  },
});
