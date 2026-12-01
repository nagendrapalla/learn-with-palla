// Module 4 · Project 1
import { makeAnalyticsPage, part, p, lead, h3, ul, t, note, pages, code } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m04-kpi-tree-measurement-plan-dict",
  number: 21,
  module: 4,
  kind: "project",
  eyebrow: "Project 1 · Module 4",
  title: "Project 1: KPI tree, measurement plan and metric dictionary",
  subtitle: "KPI tree, measurement plan and metric dictionary",
  introduction:
    "Pick a real or invented product/team goal. Deliver a one-page KPI tree, a short measurement plan tied to a decision, and a metric dictionary with at least four cards. This is the foundation hiring managers look for before fancy dashboards.",
  minutes: 45,
  objectives: [
    "Write a decision and North Star for a concrete context",
    "Sketch a shallow KPI tree with levers vs diagnostics",
    "Produce a measurement plan (owner, window, sources, checks)",
    "Fill at least four metric cards in a dictionary sheet",
  ],
  sections: [
    part(
      "introduction",
      "Brief",
      "What you will build",
      [
        lead(
          "You will produce three artefacts in one workbook (or Docs + sheet): a KPI tree, a measurement plan, and a metric dictionary. Choose a domain you can talk about — retail, support, SaaS activation, campus club, anything with a decision.",
        ),
        p("This project uses ideas from Module 1. Refresh if needed:"),
        pages(
          [
            "m01-analytics-lifecycle",
            "m01-building-a-kpi-tree",
            "m01-metric-definitions-numerator-denominator",
            "m01-data-types-quality-and-a-validation-log",
          ],
          [
            "Question → action hand-offs.",
            "Tree shape and levers.",
            "Metric card fields.",
            "Validation habit.",
          ],
        ),
      ],
    ),
    part(
      "plan",
      "Plan",
      "Plan it first",
      [
        ul([
          t("Context (5 min)", "One paragraph: team, decision this month, constraint."),
          t("Tree (15 min)", "North Star → 2–3 children → levers marked."),
          t("Plan (10 min)", "Sources, windows, owners, first checks."),
          t("Dictionary (15 min)", "≥4 cards: name, purpose, grain, num/den, window, filters, source, owner, caveats."),
        ]),
        note(
          "AI habit",
          "Specify context and decision before asking AI for a tree. Check every edge for a real identity or causal story. Own the cards you keep.",
        ),
      ],
      5,
    ),
    part(
      "build",
      "Build",
      "Build it",
      [
        {
          type: "project",
          title: "Measurement pack",
          goal: "Ship a workbook (or equivalent) with a KPI tree sheet, a measurement-plan sheet, and a metric-dictionary sheet with at least four complete cards.",
          requirements: [
            "Decision sentence naming owner and deadline",
            "KPI tree ≤3 levels with at least one lever and one diagnostic marked",
            "Measurement plan: sources, windows/timezone, refresh cadence, first three validation checks",
            "≥4 metric cards with numerator/denominator (or count fields), filters, source, owner, caveats",
            "One validation-log starter row template filled as an example",
          ],
          steps: [
            "Write the decision and North Star on the plan sheet.",
            "Sketch the tree (cells or a text tree is fine).",
            "List data sources and the trusted totals you will reconcile to.",
            "Fill four cards; peer-read for ambiguous words (engagement, active, revenue).",
            "Add one sample validation-log row showing expected vs observed format.",
          ],
          stretch: [
            "Add a fifth card for a guardrail metric.",
            "Map each tree node to a future dashboard tile (one line each).",
          ],
          solution: {
            lang: "text",
            filename: "sample-outline.txt",
            code: `Context: D2C skincare shop; decide whether to raise paid spend next week.
North Star: Weekly net revenue (shop TZ, Mon–Sun).
Tree:
  Weekly net revenue
  ├─ Orders (Visits × Conversion)  [lever: ads, site UX]
  └─ AOV [diagnostic: mix; lever: bundles]
Plan: source = Orders Table + Ads spend; refresh Monday 09:00; reconcile net revenue to finance weekly extract; check duplicate order_id; exclude tests.
Cards (examples): Weekly net revenue; Conversion; Visits; AOV — each with full fields.
Log example: check sum(net_revenue) vs finance; expected 125000; observed …; status …`,
          },
          solutionNote: "Your domain can differ. Score yourself on decision clarity, marked levers, and complete cards — not on matching this shop story.",
        },
      ],
      30,
    ),
    part(
      "extend",
      "Extend",
      "Make it your own",
      [
        ul([
          "Socialise the tree with one stakeholder and note what they renamed.",
          "Turn the dictionary into the first tab of every later project workbook.",
          "Add a “open questions” list for data you do not have yet.",
        ]),
      ],
      5,
    ),
  ],
  takeaways: [
    "A decision + tree + dictionary beats a dashboard with undefined tiles.",
    "Mark levers vs diagnostics; write validation checks up front.",
    "Ambiguous words die on metric cards.",
  ],
  next: {
    id: "m04-sales-workbook-pivots-insight",
    connection: "Next: put a sales Table through pivots and write the insight memo.",
  },
});
