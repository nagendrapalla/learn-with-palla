// Module 1 · Lesson 1: Analytics lifecycle
import { makeAnalyticsPage, part, p, lead, h3, ul, ol, t, note, analogy, table, ex } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m01-analytics-lifecycle",
  number: 1,
  module: 1,
  eyebrow: "Lesson 1 · Module 1",
  title: "Analytics lifecycle",
  subtitle: "Think like an analyst",
  introduction:
    "Analyst work is a loop, not a one-off chart. This lesson walks the path from a business question to a decision, names what usually goes wrong in the middle, and gives you a checklist you will reuse for the rest of the course.",
  minutes: 15,
  objectives: [
    "Name the stages of a simple analytics lifecycle",
    "Spot when a request has skipped framing or definition",
    "Map a short example from question through action",
    "List what you will hand off at each stage",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "Why a lifecycle beats a dump of charts",
      [
        lead(
          "Stakeholders rarely ask for “insights”. They ask whether something is working, what to change next week, or why a number moved. Your job is to turn that pressure into a sequence you can defend.",
        ),
        p(
          "A useful lifecycle is short enough to remember under stress. We will use six stages. Later lessons deepen definitions and data quality; this page is the map.",
        ),
      ],
    ),
    part(
      "stages",
      "Stages",
      "Six stages, in order",
      [
        ol([
          t("Question", "What decision or action could this change? Who owns it? By when?"),
          t("Metrics", "What will we measure, and how is each metric defined?"),
          t("Data", "Where does the data live, at what grain, and can we trust it?"),
          t("Analysis", "What cuts, comparisons and checks answer the question?"),
          t("Insight", "What did we learn in plain language, with uncertainty named?"),
          t("Action", "What should someone do, stop or watch — and how will we know it worked?"),
        ]),
        table(
          ["Good enough looks like"],
          ["Question → Metrics", "A written decision and 1–3 candidate metrics"],
          ["Metrics → Data", "Metric cards plus source and grain"],
          ["Data → Analysis", "A cleaned slice and a validation note"],
          ["Analysis → Insight", "A claim with evidence and caveats"],
          ["Insight → Action", "An owner, a next step and a follow-up metric"],
        ),
        note(
          "Where AI fits",
          "Specify the question and metric candidates yourself. Draft wording or outline cuts with AI if you want. Check every number and definition. Own the recommendation you send.",
        ),
      ],
      4,
    ),
    part(
      "skips",
      "Common skips",
      "What people skip (and the cost)",
      [
        ul([
          t("Jumping to a dashboard", "Pretty charts without a decision waste attention and invite vanity metrics."),
          t("Undefined metrics", "Two teams can both be “right” about revenue and still disagree on the number."),
          t("Trusting the extract", "A wrong join or filter quietly poisons every insight downstream."),
          t("Insight without action", "A clever finding that nobody owns dies in a deck."),
        ]),
        analogy(
          "Think of the lifecycle as a relay. Dropping the baton between Metrics and Data is like sprinting with no baton: you look busy and finish with nothing to hand over. The analogy breaks for exploratory work — sometimes you need a short loop inside Analysis — but you still return to Question and Action.",
        ),
      ],
      3,
    ),
    part(
      "example",
      "Example",
      "A worked mini-loop",
      [
        h3("Scene"),
        p(
          "A retail ops lead asks: “Are we slower at fulfilling online orders this month?” They can add temporary staff next week if the answer is yes.",
        ),
        ul([
          t("Question", "Should we add temporary packers next week because fulfilment is slower?"),
          t("Metrics", "Median hours from paid order to shipped; % of orders shipped within SLA."),
          t("Data", "Orders table at order grain; ship timestamp; exclude cancelled and store-pickup."),
          t("Analysis", "Compare this month vs last month and vs SLA; segment by warehouse."),
          t("Insight", "Median time rose mainly in Warehouse B; SLA misses concentrated on weekend orders."),
          t("Action", "Add weekend cover at B for two weeks; watch SLA % daily."),
        ]),
      ],
      3,
    ),
    part(
      "practice",
      "Practice",
      "Your turn",
      [
        ex(
          "lifecycle-map",
          "build",
          "Map a messy request",
          "A marketing manager says: “Can you pull engagement for the new campaign?” Write one sentence per lifecycle stage. Invent only what you must — mark assumptions.",
          [
            "Start by rewriting the request as a decision: what will they do differently with the answer?",
            "Pick one primary metric and one supporting metric, even if you rename “engagement”.",
          ],
          `Question: Decide whether to extend Campaign X another week based on whether it drives incremental signups.
Metrics: Incremental signups attributed to X; cost per incremental signup (assumptions on attribution window noted).
Data: Signup events + campaign spend at daily grain; exclude internal test accounts.
Analysis: Compare signup rate in exposed vs holdout (or pre/post if no holdout); check spend pacing.
Insight: State whether incremental signups cleared the bar, with caveats on attribution.
Action: Extend / stop / redesign creative; owner = marketing manager; follow-up metric = cost per incremental signup next week.`,
          "Any solid answer names a decision, concrete metrics, data grain, a comparison, a claim with caveats, and an owner. Vague “pull engagement” is not a stage — it is the problem you rewrite.",
        ),
        ex(
          "lifecycle-skip",
          "predict",
          "Name the skipped stage",
          "An analyst delivers a 20-chart dashboard titled “Engagement overview” with no written metric definitions and no recommended next step. Which two lifecycle stages are most clearly missing, and what would you ask for first?",
          ["Look at hand-offs: Metrics and Action are often the quiet gaps.", "Ask what decision the dashboard is meant to change."],
          "Metrics (definitions) and Action (owner + next step) are missing. Ask first: what decision should this change this week, and how is each chart’s metric defined?",
          "Without definitions and action, the dashboard is a gallery. Fix framing before polishing visuals.",
          {
            expected:
              "Missing Metrics and Action. Ask for the decision and metric definitions before more charts.",
          },
        ),
        ex(
          "lifecycle-fix-handoff",
          "fix",
          "Repair a weak Insight hand-off",
          "A teammate wrote: “Insight: Revenue looks bad. Action: Do more analysis.” Rewrite the Insight line as one evidence-backed claim with a caveat, and the Action line with owner, next step, and follow-up metric.",
          ["Insight needs what you learned plus uncertainty.", "Action names a person and a measurable follow-up."],
          `Insight: Paid-channel conversion fell ~1.2 pp WoW while AOV held flat, so the revenue dip is likely traffic-quality not basket size — but attribution is incomplete for two small campaigns.
Action: Category manager pauses the weakest paid ad set for 7 days; CX lead watches paid conversion daily; success = paid conversion back within 0.3 pp of prior week.`,
          "Lifecycle hand-offs fail when Insight is a mood and Action has no owner.",
        ),
        ex(
          "lifecycle-complete-checklist",
          "complete",
          "Fill the pre-analysis checklist",
          "Before pulling data, complete these lines: (1) Decision owner: ___. (2) Primary metric definition (one line): ___. (3) Data grain: ___. (4) Validation check: ___ vs trusted ___.",
          ["Use the retail fulfilment example from the lesson if you are stuck.", "Each blank should be specific enough to disagree on."],
          `(1) Decision owner: Retail ops lead (staffing call).
(2) Primary metric: median hours from paid order to shipped, order grain, exclude cancelled/pickup.
(3) Data grain: one row per order_id.
(4) Validation: sum(net_revenue) vs finance weekly total for same window and filters.`,
          "If you cannot fill a line, you are not ready for Analysis — return to Question or Metrics.",
        ),
        ex(
          "lifecycle-challenge-queue",
          "challenge",
          "Two urgent requests, one hour",
          "You have one hour today. (A) CFO wants every region’s revenue in a deck “for interest.” (B) Ops needs to know whether Warehouse B fulfilment slowdown justifies weekend overtime next week. Map each request to the lifecycle stage that is weakest in the ask, and say which you do first with two sentences of rationale.",
          ["Queue by decision deadline and missing framing.", "Name the stage that is skipped in each ask."],
          `A: weakest stages — Question (no decision) and Action (no owner/deadline); mostly an Analysis dump waiting to happen.
B: Question is clearer (staffing decision, next week); may still need Metrics/Data validation but the loop is closer to complete.
Do B first: a time-bound operational decision beats an open-ended gallery; A gets a reply offering a framed question (“what decision should regional revenue change this week?”).`,
          "The lifecycle is also a triage tool when everything feels urgent.",
        ),
      ],
      5,
    ),
  ],
  takeaways: [
    "Lifecycle: Question → Metrics → Data → Analysis → Insight → Action.",
    "Each stage has a hand-off you can write in a few lines.",
    "Skipping definitions or action is how dashboards become wallpaper.",
    "AI helps after you specify; you still check and own the result.",
  ],
  next: {
    id: "m01-business-problems-and-analytical-thinkin",
    connection: "Next: turn fuzzy stakeholder requests into problems you can analyse.",
  },
});
