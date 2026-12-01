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
