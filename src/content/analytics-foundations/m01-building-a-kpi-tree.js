// Module 1 · Lesson 4: Building a KPI tree
import { makeAnalyticsPage, part, p, lead, h3, ul, t, note, code, ex } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m01-building-a-kpi-tree",
  number: 4,
  module: 1,
  eyebrow: "Lesson 4 · Module 1",
  title: "Building a KPI tree",
  subtitle: "Think like an analyst",
  introduction:
    "A KPI tree links a top outcome to the drivers a team can move. This lesson shows how to sketch one, keep it honest, and use it to choose what to analyse next.",
  minutes: 15,
  objectives: [
    "Explain what a KPI tree is for",
    "Sketch a small tree from a North Star to levers",
    "Mark which nodes are diagnostic vs actionable",
    "Use the tree to pick the next analysis",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "From one number to a map of drivers",
      [
        lead(
          "A single KPI without drivers invites magical thinking: “make revenue go up.” A tree forces you to say how — traffic, conversion, price, retention — and which of those you can change.",
        ),
        p(
          "Trees are working tools, not art. A messy one-page sketch that the team agrees on beats a polished diagram nobody uses.",
        ),
      ],
    ),
    part(
      "shape",
      "Shape",
      "How to shape a tree",
      [
        ul([
          t("North Star / outcome", "The result the organisation cares about for this product or team."),
          t("Mathematical children", "Where possible, use identities: Revenue ≈ Customers × AOV, or Visits × Conversion × AOV."),
          t("Levers", "Nodes someone can change with a project, budget or policy."),
          t("Diagnostics", "Nodes that explain movement but are not direct levers (for example mix shifts)."),
        ]),
        h3("A tiny retail example"),
        code(
          `Weekly online revenue
├─ Orders
│  ├─ Visits
│  └─ Conversion rate
└─ Average order value (AOV)
   ├─ Units per order
   └─ Average selling price`,
          "text",
          { filename: "kpi-tree.txt" },
        ),
        note(
          "Keep it shallow",
          "Three levels is usually enough for a working tree. Deeper trees become wallpaper. Add detail only on the branch you are investigating this week.",
        ),
      ],
      5,
    ),
    part(
      "use",
      "Using it",
      "How analysts use the tree",
      [
        ul([
          t("Explain a move", "Which child moved? Was it volume or rate?"),
          t("Prioritise work", "Which lever has headroom and an owner?"),
          t("Avoid vanity", "If a metric is not on the path to the outcome, ask why you are reporting it."),
        ]),
        p(
          "When two children both moved, decompose. When mix changed (more traffic from a weaker channel), say so — that is diagnosis, not a lever by itself.",
        ),
        note(
          "AI habit",
          "Specify the outcome and audience. Draft a tree with AI if stuck. Check every edge for a real identity or causal story. Own the tree you socialise with stakeholders.",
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
          "sketch-tree",
          "build",
          "Sketch a support KPI tree",
          "North Star for a support team: “customers resolve issues without waiting too long.” Sketch a tree with at least two levels under the North Star. Mark one node as a lever and one as diagnostic.",
          [
            "Think volume × time × quality: ticket volume, handle time, first-contact resolution.",
            "A mix shift toward harder issues can be diagnostic.",
          ],
          `Customer effort / wait (outcome)
├─ Ticket volume
│  ├─ New contacts (lever: self-serve deflection)
│  └─ Repeat contacts (diagnostic of quality)
├─ Speed
│  ├─ First response time (lever: staffing / routing)
│  └─ Time to resolve
└─ Quality
   ├─ First-contact resolution (lever: training, macros)
   └─ Reopen rate (diagnostic)

Example marks: first response time = lever; reopen rate = diagnostic.`,
          "Any coherent tree that separates levers from diagnostics is fine. The point is a shared map, not one official diagram.",
        ),
        ex(
          "tree-priority",
          "predict",
          "What to analyse next",
          "Online revenue fell. Visits are flat, conversion is down, AOV is flat. Using the retail tree above, which node do you analyse first and what is one good cut?",
          ["Follow the child that moved.", "Conversion often cuts by channel, device or landing page."],
          "Analyse conversion first (the child that moved). Cut by channel or device (or new vs returning) to see where conversion dropped.",
          "The tree tells you where to look; dimensions tell you how to cut.",
          { expected: "Conversion first; cut by channel/device (or similar segment)." },
        ),
        ex(
          "tree-fix-orphan",
          "fix",
          "Fix a broken tree node",
          "Tree draft: “Revenue → Marketing spend → Customer happiness.” The middle node is not a mathematical driver of revenue in the identity sense. Replace the middle level with two legitimate children under revenue for an e-commerce shop.",
          ["Prefer identities: revenue ≈ orders × AOV or visits × conversion × AOV.", "Levers should be influenceable."],
          `Revenue
├─ Orders (volume)
│  ├─ Visits
│  └─ Conversion rate
└─ AOV
   ├─ Units per order
   └─ Price / mix`,
          "Trees should decompose outcomes, not list feelings adjacent to spend.",
        ),
        ex(
          "lever-diagnostic-complete",
          "complete",
          "Mark lever vs diagnostic",
          "For “subscription churn,” complete: “Lever I might pull: ___.” “Diagnostic I watch when churn spikes: ___.” Give one sentence why each label fits.",
          ["Levers = actions you can take.", "Diagnostics explain but may not be directly movable."],
          `Lever: onboarding email sequence or in-app checklist completion prompts — we can ship and measure activation.
Diagnostic: share of churned users who never completed setup — explains who left but fixing it may still flow through the onboarding lever.`,
          "Mixing levers and diagnostics keeps prioritisation honest in review meetings.",
        ),
        ex(
          "tree-challenge-depth",
          "challenge",
          "Stop digging at the right level",
          "North Star: weekly active learners. A teammate wants a six-level tree down to individual button colours. In three sentences, argue for the shallowest tree that still supports a QBR decision, and name one node you would analyse first this week.",
          ["Shallow beats decorative depth.", "Tie depth to a decision on the calendar."],
          `QBR needs drivers leadership can influence, not a UI inventory — stop at activation funnel drivers (signups, completion rate, retention week-1) with one segment cut.
Analyse first: completion rate among new signups (moved last week) cut by course cohort or device.
Deeper UI nodes wait until a lever owner asks for them with a test plan.`,
          "Trees are navigation maps, not org charts of every metric ever logged.",
        ),
      ],
      5,
    ),
  ],
  takeaways: [
    "A KPI tree links an outcome to drivers and levers.",
    "Prefer mathematical identities where they exist; keep trees shallow.",
    "Use the tree to explain moves and to choose the next cut.",
    "Separate levers you can change from diagnostics that only explain.",
  ],
  next: {
    id: "m01-metric-definitions-numerator-denominator",
    connection: "Next: write metric definitions tight enough that two analysts get the same number.",
  },
});
