// Module 3 · Lesson 20: Checking a simple comparison in Excel
import { makeAnalyticsPage, part, p, lead, h3, ul, ol, t, note, code, ex } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m03-checking-a-simple-comparison-in-excel",
  number: 20,
  module: 3,
  eyebrow: "Lesson 20 · Module 3",
  title: "Checking a simple comparison in Excel",
  subtitle: "Reason with numbers",
  introduction:
    "Before you trust a slide that says “B beats A,” rebuild the comparison in your workbook. This lesson walks a practical Excel check: definitions, counts, rates, mix, and a short written conclusion.",
  minutes: 15,
  objectives: [
    "Rebuild a two-group comparison from a clean Table",
    "Compute rates from totals, not averages of rates",
    "Check sample sizes and mix before declaring a winner",
    "Write a three-line conclusion with caveats",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "Recreate before you argue",
      [
        lead(
          "Analyst credibility compounds when you can reproduce a comparison in ten minutes. Use your Orders-style Table (or a tiny hand-built A/B sheet) and follow the same steps every time.",
        ),
      ],
    ),
    part(
      "steps",
      "Steps",
      "A repeatable comparison checklist",
      [
        ol([
          "Write the decision and the primary metric card (numerator, denominator, window, filters).",
          "Filter the Table to the comparison window; log row counts per group (A/B or this week/last week).",
          "Sum numerators and denominators per group; compute rates from those totals.",
          "Check mix: did channel/device weights change between groups?",
          "Note absolute and relative differences; compare to a decision threshold if you have one.",
          "Conclude: ship/iterate/watch — with caveats (bias, n, mix).",
        ]),
        h3("Excel sketch"),
        code(
          `// Example helper pivots or SUMIFS
=SUMIFS(Orders[converted], Orders[variant], "A")
=SUMIFS(Orders[visits], Orders[variant], "A")
=A_conversions / A_visits
// Do NOT average a column of per-row "rates" unless grain justifies it`,
          "text",
          { filename: "compare.txt" },
        ),
        note(
          "AI habit",
          "Specify the metric card and groups first. Draft the conclusion sentence. Check the arithmetic in Excel yourself. Own the call.",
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
          "rebuild-compare",
          "build",
          "Rebuild this comparison",
          "Variant A: 800 visits, 40 conversions. Variant B: 820 visits, 49 conversions. Decision threshold: +0.5 percentage points absolute on conversion to ship. Compute both rates, the absolute difference in pp, and your call (ship/iterate/stop) with one caveat about sample size.",
          ["Rate = conversions/visits.", "pp difference = (rB−rA)×100."],
          `A: 40/800 = 5.0%
B: 49/820 ≈ 5.98%
Absolute lift ≈ +0.98 pp (≥ 0.5 pp threshold)
Call: ship (or iterate if guardrails unknown) — caveat: still modest n; confirm no peeking/mix issues and that visits are the right denominator per the metric card.`,
          "Show the arithmetic; threshold makes the call less vibes-based.",
        ),
        ex(
          "avg-rate-trap",
          "predict",
          "Spot the bad method",
          "An analyst averages daily conversion for A and for B across 14 days, then subtracts. Visits vary wildly by day. What should they do instead?",
          ["Totals first.", "Same Module 1/2 lesson."],
          "Sum conversions and visits over the period for each variant, then divide. Averaging daily rates ignores uneven traffic and can flip the winner.",
          "Period rates come from period totals.",
          {
            expected: "Use period totals (conversions/visits) per variant; do not average daily rates.",
          },
        ),
        ex(
          "compare-fix-formula",
          "fix",
          "Fix the rate cells",
          "Sheet has `=AVERAGE(C2:C15)` for variant A conversion (daily rates). Visits vary. Replace with the correct period-rate pattern using totals in cells B_conv, B_visits (write formula words).",
          ["Sum conversions / sum visits.", "Label cells clearly."],
          `Variant A period rate = B_conv_A / B_visits_A (or =SUM(conv_range)/SUM(visits_range)); repeat for B; pp diff = (rate_B - rate_A)*100.`,
          "Excel checks should mirror the metric card’s period definition.",
        ),
        ex(
          "threshold-complete",
          "complete",
          "Complete the decision line",
          "A: 5.0%, B: 5.98%, threshold +0.5 pp absolute. Complete: “Absolute lift = ___ pp; call = ___ because ___.”",
          ["Subtract rates then ×100 for pp.", "Caveat sample if small."],
          `Absolute lift ≈ +0.98 pp; call = meet threshold → ship if guardrails ok because 0.98 ≥ 0.5 pp (note modest sample / peeking if applicable).`,
          "Threshold turns arithmetic into a defendable recommendation.",
        ),
        ex(
          "excel-compare-challenge",
          "challenge",
          "Rebuild from scratch",
          "You inherit a comparison sheet with blended populations, daily-averaged rates, and no note on filters. List five rebuild steps in order (definition through call) you would execute before updating the stakeholder — one phrase each.",
          ["Same checklist as lesson.", "Log filters."],
          `1) Open metric card definitions.
2) Filter both arms to same window/population.
3) Sum conversions and visits per arm; compute period rates.
4) Check mix (device/channel) if overall rate moved.
5) Compute pp diff vs threshold, state call + caveats in memo footer.`,
          "Simple comparisons still fail in the same boring ways — rebuild beats patch.",
        ),
      ],
      5,
    ),
  ],
  takeaways: [
    "Rebuild comparisons: definition → counts → rates from totals → mix → call.",
    "Never average daily rates to compare periods when traffic varies.",
    "Sample size and mix caveats belong in the conclusion.",
    "Decision thresholds turn debates into checks.",
  ],
  next: {
    id: "m03-review",
    connection: "Finish Module 3 with a recap and quiz.",
  },
});
