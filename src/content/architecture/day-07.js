// Day 7 · Every risk gets one of four answers.
// Based on the "Software risk management" carousel, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const answers = scene({
  label: "Four answers to a risk",
  concern: "Once a risk is named and rated, you choose one of four responses.",
  cols: 3,
  rows: 3,
  nodes: [
    N("avoid", "Avoid", "shield", 1, 0, "Change the project to remove the risk.", ["Choose a familiar technology if it meets the needs"]),
    N("transfer", "Transfer", "doc", 0, 1, "Move the risk to another party, for example through a contract.", ["Add penalties for late or poor work"]),
    N("risk", "A named risk", "step", 1, 1, "Listed, rated and owned.", ["Has an owner", "Has an agreed answer"]),
    N("mitigate", "Mitigate", "gear", 2, 1, "Reduce the likelihood or the damage.", ["Assign a mentor to a new team member"]),
    N("accept", "Accept", "clock", 1, 2, "Accept the risk and its consequences, on purpose, with a plan.", ["Decide after analysis"]),
  ],
  edges: [E("risk", "avoid", "remove"), E("risk", "transfer", "hand over"), E("risk", "mitigate", "reduce"), E("risk", "accept", "plan for")],
});

const steps = [
  step("risk", "avoid", "Avoid: remove the risk", "The team is unfamiliar with a new language, and the learning curve may delay the project. Choose a familiar technology if it meets the needs. Not every risk can be avoided, and avoiding one can create others."),
  step("risk", "transfer", "Transfer: move it to someone else", "A subcontractor builds the UI. The risk is late delivery or poor quality, so add penalties to the contract. The other party carries the consequences if it goes wrong."),
  step("risk", "mitigate", "Mitigate: make it less likely", "A new team member is less experienced. Assign a mentor to teach, answer questions and review. You do not remove the risk: you make it less likely."),
  step("risk", "accept", "Accept: decide on purpose", "You started later, so you may not be first to market. You decide a better, unrushed product is worth it. Acceptance should come after analysis, not from ignoring the risk."),
];

export default makeArticle({
  day: 7,
  week: 1,
  title: "Every risk gets one of four answers",
  subtitle: "Week 1: Software risk management",
  introduction:
    "A risk is a potential problem. This lesson covers how to find risks, rate them, and answer each one with avoid, transfer, mitigate or accept.",
  whyItMatters:
    "A risk nobody named becomes an emergency nobody planned for. Left unmanaged, risks cause cost and time overruns, rework, operational failures and even total project failure.",
  objectives: [
    "List the six categories of risk to look for.",
    "Rate a risk by impact and likelihood.",
    "Choose among avoid, transfer, mitigate and accept, and check what new risks that creates.",
  ],
  outcomes: ["Run a short risk review for a project and leave with owners and answers."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "A shop depends on one outside payment provider for every payment. One evening the provider goes down. Nobody can pay, and nobody knows what to do, because nobody had talked about it." },
      { type: "callout", tone: "idea", title: "The idea", text: "The risk was real all along, but it had no owner and no agreed answer. Name each risk, give it an owner, and choose avoid, transfer, mitigate or accept." },
    ],
    keyTakeaways: ["Risks are potential problems. Name them before they become incidents."],
    context: {
      terms: [{ term: "Risk tolerance", definition: "How much risk an organisation is willing to carry. Every organisation has its own." }],
      insights: ["Every organisation should have a risk plan, and the architect assists project managers with it."],
      related: ["Day 4: Estimation", "Day 5: Late projects", "Day 11: Trade-offs"],
    },
  },

  core: {
    title: "Identify and evaluate",
    description: "Where to look for risks, and how to decide which ones come first.",
    blocks: [
      {
        type: "definition", label: "In plain words", term: "Risk management",
        text: "Listing the things that could go wrong, rating each by impact and likelihood, choosing a response, and reviewing as the project changes.",
        note: "Your experience can find what others miss.",
      },
      {
        type: "rows", title: "Six places to look for risks", items: [
          { title: "Functional", text: "Wrong requirements, little user involvement." },
          { title: "Technical", text: "Complexity, size, unfamiliar tools, vendors." },
          { title: "Personnel", text: "Missing skills, cannot staff, productivity." },
          { title: "Financial", text: "Not enough funding, return on investment hard to meet." },
          { title: "Legal", text: "Regulations, changing rules, contracts." },
          { title: "Management", text: "Weak planning or communication." },
        ],
      },
      {
        type: "quadrant", title: "Rate each risk by impact and likelihood", start: 1,
        intro: "Select a cell to see what to do about risks that land there.",
        yLabel: "Impact", xLabel: "Likelihood",
        cells: [
          { tag: "High impact, low likelihood", label: "Watch closely", text: "Unlikely, but costly if it happens. Have an answer ready." },
          { tag: "High impact, high likelihood", label: "Deal with first", hot: true, text: "The most critical risks. Choose a response now and give it an owner." },
          { tag: "Low impact, low likelihood", label: "Note it", text: "Keep it on the list and review it as the project changes." },
          { tag: "Low impact, high likelihood", label: "Reduce the nuisance", text: "Likely, but cheap. Often a mitigation is enough." },
        ],
      },
    ],
    keyTakeaways: ["Look across six categories to find risks.", "Rate by impact and likelihood, and deal with high-high first."],
    context: {
      terms: [
        { term: "Impact", definition: "How much damage the risk does if it happens." },
        { term: "Likelihood", definition: "How probable it is that the risk occurs." },
      ],
      insights: ["A shared list beats risks held in people's heads."],
      related: ["Day 9: Stakeholders"],
    },
  },

  how: {
    title: "Avoid, transfer, mitigate or accept",
    description: "The four responses, each with an example.",
    blocks: [
      { type: "flow", spec: { alt: "A named risk with four responses around it", ...answers }, steps, title: "Four answers to one risk", explanation: "None of the four is always best. Choose the one that fits the risk, then check what new risk it creates." },
      {
        type: "decisionTree", title: "Which answer fits?",
        intro: "Answer for a risk on your list.",
        start: "a",
        nodes: {
          a: { question: "Can you change the project to remove the risky part and still meet the need?", yes: "r1", no: "b" },
          b: { question: "Can another party carry the consequences, for example through a contract?", yes: "r2", no: "c" },
          c: { question: "Can you lower the likelihood or the damage?", yes: "r3", no: "r4" },
          r1: { result: { title: "Avoid", text: "Remove the risk by changing the plan, such as picking a familiar technology." } },
          r2: { result: { title: "Transfer", text: "Move the risk to the party better placed to carry it, with the contract to back it." } },
          r3: { result: { title: "Mitigate", text: "You do not remove the risk: you make it less likely, or less damaging." } },
          r4: { result: { title: "Accept, on purpose", text: "Decide with analysis, record it, and agree a plan for when it happens.", tone: "warning" } },
        },
      },
    ],
    keyTakeaways: ["Four answers: avoid, transfer, mitigate, accept.", "Choose on purpose and write down why."],
    context: {
      terms: [
        { term: "Avoidance", definition: "Changing the project to remove the risk." },
        { term: "Transfer", definition: "Moving the risk to another party." },
        { term: "Mitigation", definition: "Reducing the likelihood or the damage." },
        { term: "Acceptance", definition: "Knowingly carrying the risk, with a plan." },
      ],
      insights: ["Every option is a trade-off. The goal is to choose on purpose."],
      related: ["Day 11: Trade-offs", "Day 12: ADRs"],
    },
  },

  why: {
    title: "Why it matters: fixes create new risks",
    description: "Check what your response adds, and avoid the common traps.",
    blocks: [
      {
        type: "beforeAfter", title: "A risk and its fix",
        before: {
          title: "The risk", text: "Not first to market: you may lose some market share.",
          diagram: { id: "risk-a", cols: 2, rows: 1, cell: { w: 128, h: 80, nodeW: 108, nodeH: 46 }, nodes: [N("a", "Start later", "clock", 0, 0, "A later start."), N("b", "Lose share", "money", 1, 0, "Some market share lost.")], edges: [E("a", "b", "may cost")] },
        },
        after: {
          title: "The fix", text: "Rush to finish sooner: greater chance of missed requirements and poor quality.",
          diagram: { id: "risk-b", cols: 2, rows: 1, cell: { w: 128, h: 80, nodeW: 108, nodeH: 46 }, nodes: [N("a", "Rush", "gear", 0, 0, "Finish sooner."), N("b", "Poor quality", "step", 1, 0, "Missed requirements.")], edges: [E("a", "b", "may cause")] },
        },
        caption: "Mitigating or transferring a risk can add risks of its own. Analyse the response too.",
      },
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "Risks can live in people's heads.", reality: "Keep them on a shared list so everyone sees the same picture." },
          { myth: "A risk without an owner is still managed.", reality: "No owner means no action. Name one person for each risk." },
          { myth: "Accepting a risk is the same as ignoring it.", reality: "Acceptance is a decision made after analysis, with a plan. Ignoring is not." },
        ],
      },
      {
        type: "deeper", title: "The risk checklist", minutes: 2,
        blocks: [{ type: "list", style: "numbered", items: ["List the risks: functional, technical, personnel, financial, legal, management.", "Rate impact and likelihood.", "Choose: avoid, transfer, mitigate or accept.", "Check the new risks your choice creates.", "Review as the project changes."] }],
      },
    ],
    keyTakeaways: ["Name each risk, give it an owner, and choose an answer.", "Check what new risk your answer creates."],
    context: {
      terms: [{ term: "Residual risk", definition: "The risk that remains after you have applied a response." }],
      insights: ["Review the list as the project changes: risks appear, shrink and expire."],
      related: ["Day 5: Late projects"],
    },
  },

  recap: [
    "A risk is a potential problem. Name it, give it an owner, and choose an answer.",
    "Look for risks across six categories: functional, technical, personnel, financial, legal, management.",
    "Rate impact and likelihood, and deal with high-impact, high-likelihood risks first.",
    "The four answers are avoid, transfer, mitigate and accept.",
    "Every fix can create new risks, so analyse the response too.",
  ],

  quiz: [
    q("concept", "Which is NOT one of the four risk responses?", ["Avoid", "Transfer", "Mitigate", "Ignore"], 3, "Accepting on purpose is a response. Ignoring is not."),
    q("concept", "What does risk transfer mean?", ["Removing the risk", "Moving the risk to another party, for example through a contract", "Hiding the risk", "Reducing the likelihood only"], 1, "The other party carries the consequences if it goes wrong."),
    q("concept", "What is the difference between avoid and mitigate?", ["None", "Avoid removes the risk by changing the plan; mitigate makes it less likely or less damaging", "Mitigate removes the risk", "Avoid only applies to legal risks"], 1, "Mitigation does not remove the risk; it reduces its chance or damage."),
    q("concept", "Which risks should be dealt with first?", ["Low impact, low likelihood", "High impact and high likelihood", "Those that are easiest to fix", "Those raised first"], 1, "They are the most critical on both axes."),
    q("concept", "Which is a technical risk?", ["A change in regulations", "Unfamiliar tools or vendors, and complexity", "Not enough funding", "Weak planning"], 1, "Complexity, size, unfamiliar tools and vendors are technical risks."),
    q("scenario", "What should the team do?", ["Nothing: it has never happened", "List the risk, give it an owner and choose an answer, such as adding a second provider or planning a clear message when payments are down", "Switch to a different shop", "Remove the payment feature"], 1, "Mitigate by adding a second provider, or accept with a plan. Either way, it is decided on purpose.", "A shop relies on a single payment provider for every payment."),
    q("scenario", "Which response is this?", ["Avoid", "Transfer", "Mitigate", "Accept"], 1, "The contract moves the consequences of late or poor work to the subcontractor.", "A subcontractor builds the UI, and the contract adds penalties for late or poor work."),
    q("scenario", "Which response is this?", ["Avoid", "Transfer", "Mitigate", "Accept"], 2, "A mentor lowers the likelihood and the damage without removing the risk.", "A new team member is less experienced, so you assign a mentor to teach and review their work."),
    q("advanced", "Why must you analyse the fix, not only the risk?", ["Because fixes are free", "Mitigating or transferring a risk can add risks of its own", "Because fixes are always bad", "To delay the project"], 1, "For example, rushing to finish sooner reduces the market-share risk but raises the quality risk."),
    q("advanced", "What makes acceptance a valid response?", ["Nobody noticed the risk", "It comes after analysis and the decision is recorded, with a plan for when it happens", "The risk is small", "The owner is on holiday"], 1, "Acceptance is a deliberate choice to carry the consequences."),
  ],

  reflection: "Which risk do projects in your organisation most often ignore, and who would own it if you named it today?",

  next: {
    day: 8,
    title: "Learn how the business makes money before you design",
    connection: "Week 1 covered the architect's role and the work around it. Week 2 turns to understanding the problem, starting with the business behind the system.",
  },
});
