// Module 3 · Lesson 16: Descriptive stats that change decisions
import { makeAnalyticsPage, part, p, lead, h3, ul, t, note, table, ex } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m03-descriptive-stats-that-change-decisions",
  number: 16,
  module: 3,
  eyebrow: "Lesson 16 · Module 3",
  title: "Descriptive stats that change decisions",
  subtitle: "Reason with numbers",
  introduction:
    "Means hide stories. This lesson shows when median, percentiles and a simple sense of spread change what you recommend — still in spreadsheet-friendly terms.",
  minutes: 15,
  objectives: [
    "Choose mean vs median for a skewed measure",
    "Use a percentile or simple range as a decision check",
    "Spot when a single summary is misleading",
    "Tie a descriptive choice back to a business decision",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "Summaries are decisions in disguise",
      [
        lead(
          "Reporting “average order value is $50” can green-light a plan that fails for most customers if a few whales pull the mean up. Pick the summary that matches the decision, not the one that looks nicest on a slide.",
        ),
      ],
    ),
    part(
      "toolkit",
      "Toolkit",
      "A small descriptive toolkit",
      [
        table(
          ["Use when the decision cares about"],
          ["Mean", "Total mass / expected sum (and the distribution is not wildly skewed)"],
          ["Median", "A typical unit when outliers dominate the mean"],
          ["Min / max / range", "Operational extremes (SLA breaches, stockouts)"],
          ["P90 / P95", "Tail experience (latency, delivery time, wait time)"],
          ["Count + missing rate", "Whether the sample is even usable"],
        ),
        h3("Skew in one picture"),
        p(
          "Five AOVs: 20, 22, 25, 28, 400. Mean ≈ 99; median = 25. A promo built on “≈$100 AOV” is fantasy for most baskets. A staffing plan based on median handle time can still fail if the P90 is three times larger.",
        ),
        note(
          "AI habit",
          "Specify which summary the decision needs. Draft a sentence with AI if you want. Check mean and median on the real column. Own which number you put in the headline.",
        ),
      ],
      5,
    ),
    part(
      "practice",
      "Practice",
      "Your turn",
      [
        ex(
          "mean-median",
          "build",
          "Pick the headline number",
          "Decision: set a free-shipping threshold near “typical” basket size. Data AOVs: 18, 20, 21, 24, 26, 27, 30, 32, 35, 220. Compute mean and median (approx is fine) and say which you put in the memo and why.",
          ["Sort for median.", "Call out the outlier."],
          `Sorted: 18,20,21,24,26,27,30,32,35,220
Median ≈ 26.5 (average of 26 and 27)
Mean ≈ 45.3 (pulled by 220)
Headline for “typical basket”: median (~27). Mention mean only with the outlier caveat — free shipping near $45 would miss most baskets.`,
          "Typical → median; total revenue planning might still use mean with segments.",
        ),
        ex(
          "p90-call",
          "predict",
          "Which stat for SLA?",
          "Ops will add staff if “customers wait too long.” You have mean wait 4 minutes, median 3, P90 18. Which number should drive the staffing decision and why?",
          ["Tails hurt experience.", "SLA is about the bad cases, not the centre."],
          "P90 (18 minutes) — staffing for the typical 3–4 minute wait still leaves many customers in an 18-minute tail. Pair with a volume estimate in that tail.",
          "Operational pain often lives in the tail.",
          { expected: "P90 (tail); mean/median understate the pain." },
        ),
        ex(
          "summary-fix-memo",
          "fix",
          "Fix the summary line",
          "Memo says: “Average handle time 18 min — typical experience improving.” Raw times are right-skewed: median 6, mean 18. Rewrite one honest summary line for staffing.",
          ["Mean follows outliers in skew.", "Typical ≠ mean here."],
          `Most interactions finish near ~6 minutes (median), but a long tail (mean 18) means staffing must cover P90/P95 waits — average alone overstates what “typical” customers see.`,
          "One wrong summary statistic misallocates headcount for a quarter.",
        ),
        ex(
          "percentile-complete",
          "complete",
          "Complete the ops brief",
          "Fill: “For capacity planning we report ___ (centre) and ___ (tail) because decisions about ___.” Use fulfilment or support wait times.",
          ["Pair centre + tail.", "Tie to a decision verb."],
          `For capacity planning we report median wait (centre) and P95 wait (tail) because decisions about weekend staffing must cover worst-case queues, not only the typical customer.`,
          "Completing the sentence forces the link from stat to action.",
        ),
        ex(
          "stats-challenge-mixed",
          "challenge",
          "One slide, three audiences",
          "CFO wants mean revenue per order for planning; product wants median session length; ops wants P95 ship time. You get one slide. Structure three bullets (stat + one-line why) and state what you refuse to collapse into a single “average.”",
          ["Different decisions → different summaries.", "Show n and missingness."],
          `Mean revenue/order — CFO total planning; median session length — typical product engagement; P95 ship time — ops SLA tail risk.
Refuse: one blended “average KPI” without labels; each metric keeps n and note on skew/outliers.`,
          "Descriptive stats are decision-specific; the analyst merges formats, not meanings.",
        ),
      ],
      5,
    ),
  ],
  takeaways: [
    "Match the summary (mean, median, percentile) to the decision.",
    "Skew and outliers make means lie about “typical.”",
    "Tails (P90/P95) often drive ops and experience calls.",
    "Always show count and missingness beside a summary.",
  ],
  next: {
    id: "m03-sampling-bias-and-confidence-intervals",
    connection: "Next: who is in the data, and what a confidence interval is trying to say.",
  },
});
