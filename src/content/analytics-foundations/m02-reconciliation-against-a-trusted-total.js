// Module 2 · Lesson 15: Reconciliation against a trusted total
import { makeAnalyticsPage, part, p, lead, h3, ul, ol, t, note, table, ex } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m02-reconciliation-against-a-trusted-total",
  number: 15,
  module: 2,
  eyebrow: "Lesson 15 · Module 2",
  title: "Reconciliation against a trusted total",
  subtitle: "Excel for analyst work",
  introduction:
    "Reconciliation is the habit that keeps analysts employed. This lesson turns Module 1’s validation log into a practical Excel checklist: pick a source of truth, bridge differences, and only then publish the report.",
  minutes: 15,
  objectives: [
    "Name trusted totals for common analyst domains",
    "Build a simple bridge from extract total to trusted total",
    "Decide pass / warn / fail thresholds with stakeholders",
    "Block report send when reconciliation fails without a written caveat",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "Match something that already matters",
      [
        lead(
          "A trusted total is a number another system or team already defends: finance revenue, billing charges, platform admin counts, warehouse ship counts. Your job is to land close enough — or explain the gap before anyone else finds it.",
        ),
      ],
    ),
    part(
      "truth",
      "Sources",
      "Pick a source of truth",
      [
        table(
          ["Trusted total examples"],
          ["Commerce revenue", "Finance P&L or recognised sales extract"],
          ["Orders shipped", "WMS / carrier manifest counts"],
          ["Signups", "Auth or CRM create events (not a marketing pixel alone)"],
          ["Ad spend", "Ad platform billing (not UI rounded charts)"],
        ),
        ul([
          t("Same window", "Timezone and inclusive dates must match the metric card."),
          t("Same filters", "Refunds, test accounts, cancelled orders — align both sides."),
          t("Same grain", "Do not reconcile line-level sums to order-level finance without a bridge."),
        ]),
      ],
      4,
    ),
    part(
      "bridge",
      "Bridge",
      "A one-screen bridge",
      [
        h3("Layout"),
        ol([
          "Trusted total (input).",
          "Your extract total before optional filters.",
          "Adjustments: rows you exclude (tests, cancellations) with counts and $.",
          "Your analysis total (after filters).",
          "Difference and % difference.",
          "Status: pass / warn / fail + note.",
        ]),
        note(
          "Thresholds",
          "Agree with finance or ops what “warn” means (for example under 0.5% vs over). Do not invent a comfort band alone on a board deck.",
        ),
        note(
          "AI habit",
          "Specify the bridge lines from your filter list. Draft wording for the caveat. Check the arithmetic by hand on the difference row. Own the status you assign.",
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
          "build-bridge",
          "build",
          "Fill a bridge",
          "Finance week revenue = $1,250,000. Your Orders Table sums to $1,262,000 before filters. You exclude $10,000 test orders and $2,500 cancelled-before-pay. Analysis total = $1,249,500. Write the bridge lines and a status with a one-line note.",
          ["Show each adjustment.", "Compute the remaining gap vs finance."],
          `Trusted (finance): 1,250,000
Extract raw: 1,262,000
− Test orders: 10,000
− Cancelled-before-pay: 2,500
Analysis total: 1,249,500
Difference vs finance: −500 (−0.04%)
Status: pass (or warn if your agreed band is tighter) — residual likely timing/refunds; confirm next refresh.`,
          "The arithmetic and the written residual reason matter as much as the label pass/warn.",
        ),
        ex(
          "fail-case",
          "predict",
          "Ship or stop?",
          "Difference vs finance is −3.2% after all known filters. The weekly report is due in 20 minutes. What do you do?",
          ["−3% is not a footnote.", "Caveat alone may not be enough without stakeholder OK."],
          "Stop the silent ship. Mark fail in the log, tell the report owner the gap and known checks, and either delay, send with a bold caveat they accept in writing, or correct the extract. Do not quietly publish as if reconciled.",
          "Speed does not outrank trust on revenue numbers.",
          {
            expected: "Do not silently ship; escalate fail, delay or send only with explicit accepted caveat.",
          },
        ),
        ex(
          "bridge-fix-sign",
          "fix",
          "Fix the bridge sign",
          "Bridge shows: Trusted 1,250,000; Analysis 1,262,000; Difference “+12,000” labelled pass because “bigger is safer.” Correct the status logic in two sentences.",
          ["Match window/filters before celebrating gap direction.", "Sign of gap ≠ pass."],
          `+12,000 means analysis exceeds finance without explained adjustments — warn or fail until bridge lines account for test orders, timing, refunds; “bigger” is not pass if definitions must match finance.
Pass only inside agreed absolute or % band after all documented adjustments.`,
          "Bridges document why the numbers differ; they do not moralise about direction.",
        ),
        ex(
          "band-complete",
          "complete",
          "Complete the pass rule",
          "Complete: “We ship external revenue if |difference| ≤ ___ or ___% and ___ is documented in the log with status ___.”",
          ["Bands are agreed with finance.", "Log row mandatory."],
          `We ship external revenue if |difference| ≤ $1,000 or 0.1% (example band — use your org’s) and every adjustment (test, timing, refunds) is documented in the log with status pass/warn/fail.`,
          "Without a written band, every week becomes a negotiation.",
        ),
        ex(
          "recon-challenge-timing",
          "challenge",
          "Timing mismatch",
          "Finance total is recognised revenue (ship date); your extract uses order date. Same week shows −2% gap you cannot close with filters. Write the stakeholder note: what you publish, what you do not claim, and next step.",
          ["Do not pretend definitions match.", "Parallel metrics or delay."],
          `Note: “Analysis uses order date; finance uses ship date — week W09 −2% gap expected. Publishing booked revenue with label ‘order date’ only; finance figure shown alongside without merging. Next step: align extract to ship date or maintain two official series with cards.”`,
          "Reconciliation failures from definition mismatch need product/process fixes, not hidden footnotes.",
        ),
      ],
      5,
    ),
  ],
  takeaways: [
    "Reconcile to a stakeholder-trusted total with matching window, filters and grain.",
    "Use a visible bridge: trusted → raw → adjustments → analysis → difference.",
    "Agree pass/warn/fail bands; log status every week.",
    "Failed reconcilations block quiet publishes.",
  ],
  next: {
    id: "m02-review",
    connection: "Finish Module 2 with a recap and quiz.",
  },
});
