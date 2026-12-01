// Module 1 · Lesson 7: Case studies
import { makeAnalyticsPage, part, p, lead, h3, ul, t, note, ex } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m01-case-studies-retail-ops-finance-product",
  number: 7,
  module: 1,
  eyebrow: "Lesson 7 · Module 1",
  title: "Case studies: retail, ops/finance and product",
  subtitle: "Think like an analyst",
  introduction:
    "Theory sticks when you use it. This lesson walks three short cases — retail growth, ops/finance reconciliation, and product activation — using the lifecycle, framing, KPI trees, metric cards and validation habits from Module 1.",
  minutes: 18,
  objectives: [
    "Apply the lifecycle to three different domain asks",
    "Draft a KPI tree branch and a metric card for a case",
    "Name the first validation check you would run",
    "Write a one-paragraph insight with an action owner",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "Same toolkit, different domains",
      [
        lead(
          "Retail, finance and product speak different dialects, but the analyst moves stay the same: frame the decision, define the metric, check the data, then recommend an action someone owns.",
        ),
        p("Skim all three cases, then complete the practice for at least two. Depth beats touring all three shallowly."),
      ],
    ),
    part(
      "retail",
      "Retail",
      "Case A — Retail: “Sales feel soft”",
      [
        h3("Brief"),
        p(
          "A category manager says weekly online revenue for Category Blue is down versus last year. They can cut price, buy more ads, or do nothing before next week’s planning meeting.",
        ),
        ul([
          t("Frame", "Decision: price vs ads vs wait. Owner: category manager. Deadline: planning meeting."),
          t("Tree", "Revenue → Orders × AOV; Orders → Visits × Conversion; cut by channel."),
          t("Card", "Define Category Blue revenue: net of discounts? include tax? category mapping version?"),
          t("Validate", "Sum category revenue vs finance category report for last complete week."),
          t("Action shape", "Say which lever moved and what to try for seven days with a follow-up metric."),
        ]),
      ],
      4,
    ),
    part(
      "ops",
      "Ops / finance",
      "Case B — Ops/finance: “Did we miss SLA?”",
      [
        h3("Brief"),
        p(
          "Ops believes warehouse ship-on-time % dropped. Finance cares because late orders drive refunds. They need a yes/no for adding overtime this weekend.",
        ),
        ul([
          t("Frame", "Decision: overtime or not. Dual stakeholders: ops and finance."),
          t("Definition", "On-time = shipped_at ≤ promised_ship_by; timezone; exclude customer-delayed holds."),
          t("Validate", "Order counts by day vs WMS; refund $ tied to late reason code."),
          t("Insight", "Separate volume surge from rate drop; name the warehouse or shift if concentrated."),
        ]),
      ],
      3,
    ),
    part(
      "product",
      "Product",
      "Case C — Product: “Activation is fine… right?”",
      [
        h3("Brief"),
        p(
          "A PM claims activation is healthy because signups are up. The growth lead suspects new users never reach the “aha” moment. They can ship a guided checklist next sprint if evidence supports it.",
        ),
        ul([
          t("Frame", "Decision: build checklist or not. Signup count is not activation."),
          t("Card", "Activation = % of new users completing key action X within 24h/7d — pick one window."),
          t("Tree", "Activated users → Signups × Activation rate; watch quality of signup source mix."),
          t("Validate", "Event completeness for action X; exclude internal testers."),
        ]),
        note(
          "AI habit",
          "Specify the decision and metric card before asking AI for “insights.” Draft optional. Check against a validation log row. Own the recommendation to the PM.",
        ),
      ],
      3,
    ),
    part(
      "practice",
      "Practice",
      "Your turn",
      [
        ex(
          "case-retail",
          "build",
          "Retail mini-memo",
          "Using Case A, write: (1) one decision sentence, (2) a 4–6 line KPI tree, (3) one validation check, (4) a three-sentence insight+action assuming conversion fell on paid channel while AOV was flat.",
          [
            "Keep the tree shallow.",
            "Action needs an owner and a follow-up metric.",
          ],
          `Decision: Choose whether to raise paid spend, discount Category Blue, or hold before Monday planning.
Tree:
Category Blue weekly net revenue
├─ Orders (Visits × Conversion)
└─ AOV
Validation: Sum net revenue for Category Blue last week vs finance category extract; log expected vs observed.
Insight: Visits held but paid-channel conversion dropped while AOV was flat, so revenue softness is an efficiency problem on paid, not a basket-size problem. Action: Category manager pauses the weakest paid ad set for 7 days and watches paid conversion and net revenue daily; revisit Monday.`,
          "Your wording can differ; score yourself on decision clarity, tree structure, a real check, and an owned next step.",
        ),
        ex(
          "case-product",
          "predict",
          "Challenge the PM",
          "In Case C the PM says “signups are up, so activation is fine.” In one or two sentences, what do you reply, and which metric card field forces the issue?",
          ["Separate signup volume from activation rate.", "Numerator/denominator or the key-action definition is the wedge."],
          "Reply: signup growth can hide a falling share of users who complete the aha action — we should look at activation rate, not signups alone. The metric card’s numerator (the key action) and window force that conversation.",
          "Volume vanity is common in product. Definitions bring the debate back to the decision.",
          {
            expected:
              "Signups ≠ activation; push activation rate via key-action numerator/window on the card.",
          },
        ),
        ex(
          "case-ops-fix",
          "fix",
          "Fix the ops memo",
          "Ops memo: “Utilisation is bad — do something.” No baseline, no owner. Rewrite headline insight and action for Case B style capacity (assume utilisation fell on night shift only).",
          ["Name the segment that moved.", "Action needs staffing lever + follow-up metric."],
          `Insight: Overall utilisation flat, but night-shift utilisation fell 12 pp WoW while day shift rose — backlog risk is overnight, not plant-wide.
Action: Ops manager shifts one crew block to nights for two weeks; follow-up = night utilisation and order backlog at 06:00 daily.`,
          "Case memos fail when they average away the segment that actually moved.",
        ),
        ex(
          "case-finance-complete",
          "complete",
          "Complete the validation line",
          "Finance case: margin bridge shows COGS up but units flat. Complete: “Before attributing to pricing, I reconcile ___ to ___ and check ___ grain.”",
          ["Reconcile to finance extract.", "Margin needs line or SKU grain match."],
          `Before attributing to pricing, I reconcile sum(extended_cost) to finance COGS for the same fiscal week and check SKU-line grain matches the bridge (not order-header averages).`,
          "Finance cases start with the same validation log as retail revenue.",
        ),
        ex(
          "case-cross-challenge",
          "challenge",
          "Pick the case toolkit",
          "Monday you have: (1) retail category miss, (2) finance margin bridge off, (3) product activation drop. You can only fully work two before stand-up. Rank them, name which Module 1 artefact you ship for each (tree, card, log), and what you defer with one sentence.",
          ["Rank by decision deadline and data trust.", "Never ship without log + decision line."],
          `Priority example: #1 retail (revenue decision tomorrow) — KPI tree + validation log + memo; #2 product activation (sprint gate) — metric card refresh + activation rate cut; defer finance bridge with note: “COGS reconcile pending finance file — no margin claim until pass.”`,
          "Module 1 is one toolkit; case labels only change the nouns.",
        ),
      ],
      6,
    ),
  ],
  takeaways: [
    "The same Module 1 toolkit applies across retail, ops/finance and product.",
    "Always connect a case to a decision, a definition and a validation check.",
    "Insight without an owner and follow-up metric is unfinished work.",
    "Watch vanity volume metrics that skip rates and definitions.",
  ],
  next: {
    id: "m01-review",
    connection: "Finish Module 1 with a short recap and quiz.",
  },
});
