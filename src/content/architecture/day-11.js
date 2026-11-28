// Day 11 · Every design choice gives something up.
// Based on the "Constraints and trade-offs" carousel, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const four = scene({
  label: "Four questions for every trade-off",
  concern: "Ask these before you decide, and write the answers down.",
  cols: 3,
  rows: 3,
  nodes: [
    N("gain", "What do we gain?", "step", 1, 0, "The benefit of this choice.", ["Name it plainly"]),
    N("give", "What do we give up?", "money", 0, 1, "The cost of this choice. A cost nobody named gets argued again later.", ["Name it plainly"]),
    N("choice", "The choice", "gear", 1, 1, "One option from several.", ["Fits the constraints", "Matches the top qualities"]),
    N("who", "Who feels the cost?", "team", 2, 1, "Users, the team, operations, the business.", ["Ask them early"]),
    N("when", "When do we revisit?", "clock", 1, 2, "A date or a trigger that reopens the decision.", ["Write it in the record"]),
  ],
  edges: [E("choice", "gain", "gain"), E("choice", "give", "give up"), E("choice", "who", "who pays"), E("choice", "when", "revisit")],
});

const steps = [
  step("choice", "gain", "What do we gain?", "State the benefit in plain words, such as going live sooner."),
  step("choice", "give", "What do we give up?", "Every choice has a price somebody pays. Name it, such as less control or a vendor to depend on.", { fail: ["give"] }),
  step("choice", "who", "Who feels the cost?", "Is it the users, the team on call, or the business? They should hear about it before it lands."),
  step("choice", "when", "When would we revisit this?", "A trade-off made for a reason today may stop making sense. Pick the trigger or the date to look again."),
];

export default makeArticle({
  day: 11,
  week: 2,
  title: "Every design choice gives something up",
  subtitle: "Week 2: Constraints and trade-offs",
  introduction:
    "You cannot have everything. A constraint is a limit you cannot change; a trade-off is a choice where getting more of one thing means less of another. This lesson shows how to tell them apart and how to write both down.",
  whyItMatters:
    "Picking the best of everything usually means paying for things you cannot afford, and hidden trade-offs surface as late surprises.",
  objectives: [
    "Tell a constraint from a trade-off.",
    "List the five common constraints and ask for the hidden ones.",
    "Ask four questions about every trade-off, and record the answer.",
  ],
  outcomes: ["Explain a design choice by what it gained and what it gave up."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "A team picks the fastest database, the newest framework and a setup that runs in several regions: the best of everything. The cloud bill grows past the budget, few people on the team know the new framework, and the launch slips." },
      { type: "callout", tone: "idea", title: "The idea", text: "Each choice had a cost, and nobody weighed it against what the team could not change: the budget, the deadline and the team's skills. Good design is knowing what you gave up." },
    ],
    keyTakeaways: ["“Fast, cheap and perfect” is not on the menu."],
    context: {
      terms: [{ term: "Trade-off", definition: "A choice where getting more of one thing means getting less of another." }],
      insights: ["Design is the art of choosing what to give up."],
      related: ["Day 7: Risk management", "Day 10: Quality attributes"],
    },
  },

  core: {
    title: "Constraints and trade-offs",
    description: "Two different things, and the five limits that shape most designs.",
    blocks: [
      {
        type: "columns", title: "A constraint is fixed. A trade-off is a choice.", columns: [
          { title: "Constraint: you cannot change it", tone: "hot", style: "squares", items: ["Launch by 1 March", "Customer data stays in India"] },
          { title: "Trade-off: you must choose", style: "squares", items: ["Release sooner, or spend longer on testing"] },
        ],
      },
      {
        type: "decisionSimulator", title: "Constraint or trade-off?",
        questions: [{ key: "change", label: "Is this something you can choose to change?" }],
        verdicts: { constraint: { label: "A constraint", text: "Fixed. It shrinks the options." }, tradeoff: { label: "A trade-off", text: "A choice among options." } },
        table: { T: "tradeoff", F: "constraint" },
        legend: true,
        scenarios: [
          { id: "s1", text: "The contract says the product must launch on 1 March.", change: false, verdict: "constraint", explanation: "A date that cannot move." },
          { id: "s2", text: "Pick the framework the team knows, or the newest one.", change: true, verdict: "tradeoff", explanation: "Both are available. Each costs something different." },
          { id: "s3", text: "Law requires customer data to stay in India.", change: false, verdict: "constraint", explanation: "Rules cannot be traded." },
          { id: "s4", text: "Release sooner, or spend another week hardening it.", change: true, verdict: "tradeoff", explanation: "Speed against quality: a classic trade-off." },
        ],
      },
      {
        type: "rows", title: "Five common constraints", items: [
          { title: "Time", text: "Dates that cannot move." },
          { title: "Budget", text: "Money for build and run." },
          { title: "People", text: "The skills you actually have." },
          { title: "Technology", text: "What you must reuse or integrate with." },
          { title: "Rules", text: "Law, security and compliance." },
        ],
      },
    ],
    keyTakeaways: ["Constraints shrink the options. Trade-offs pick among them.", "Write constraints down before you draw anything."],
    context: {
      terms: [{ term: "Constraint", definition: "A fixed limit such as budget, deadline, regulation or team skills." }],
      insights: ["Constraints nobody mentions still apply. Ask early and ask plainly."],
      related: ["Day 8: The business behind the system"],
    },
  },

  how: {
    title: "Four questions before you decide",
    description: "Find the hidden constraints, then weigh the classic trade-offs.",
    blocks: [
      {
        type: "list", style: "numbered", title: "Ask early, to find the hidden constraints",
        items: ["Which dates can never move?", "What must we reuse or integrate with?", "What do the rules require?", "Who can build and run this, and by when?"],
      },
      { type: "flow", spec: { alt: "A choice with four questions around it", ...four }, steps, title: "Four questions for every trade-off", explanation: "A cost nobody named gets argued again later." },
      {
        type: "matrix", title: "One feature, two designs: build or buy?",
        intro: "Neither is wrong. They cost different things. Set what matters to this business and watch the answer move.",
        options: [{ id: "build", label: "Build it" }, { id: "buy", label: "Buy it" }],
        qualities: [
          { id: "time", label: "Time to live", meaning: "How soon can it go live?", scores: {
            build: { score: "worse", note: "About six months." },
            buy: { score: "better", note: "About three weeks." },
          } },
          { id: "control", label: "Control", meaning: "How much can you shape it?", scores: {
            build: { score: "better", note: "Full control." },
            buy: { score: "worse", note: "Less control." },
          } },
          { id: "cost", label: "Cost and ownership", meaning: "Who pays and who fixes it?", scores: {
            build: { score: "worse", note: "Higher cost, and your team owns every fix." },
            buy: { score: "mixed", note: "Lower build cost, but you depend on a vendor." },
          } },
        ],
      },
    ],
    keyTakeaways: ["Ask four questions about every trade-off.", "The same choice can be right for one business and wrong for another."],
    context: {
      terms: [{ term: "Vendor lock-in", definition: "Dependence on a supplier that is costly to leave." }],
      insights: ["Decide by which cost this business can afford to pay."],
      related: ["Day 12: ADRs", "Day 17: Core, supporting and generic"],
    },
  },

  why: {
    title: "Why it matters: record the reasons",
    description: "Classic trade-offs and what an unrecorded one costs.",
    blocks: [
      {
        type: "cards", title: "Classic trade-offs", items: [
          { title: "Speed vs quality", text: "Ship sooner, with less time to harden it." },
          { title: "Cost vs resilience", text: "Spares and backups are paid for before they are needed." },
          { title: "Simple vs flexible", text: "Every option you add is something to maintain." },
        ],
      },
      { type: "callout", tone: "tip", title: "Choose it, then write it down", text: "An unrecorded trade-off gets re-argued every month. A short note with the choice, the reasons and what was given up ends that. Tomorrow covers that note: the decision record." },
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "Choose the best option everywhere.", reality: "Without counting the cost, you pay for things you cannot afford." },
          { myth: "Constraints can live in someone's head.", reality: "Write them down so everyone designs inside the same limits." },
          { myth: "Record what you chose, not what you gave up.", reality: "The cost you accepted is the part people forget, and need most later." },
        ],
      },
      {
        type: "deeper", title: "The trade-off checklist", minutes: 2,
        blocks: [{ type: "list", style: "numbered", items: ["List the real constraints.", "Rank the qualities that matter most.", "Name what you are giving up.", "Agree it with the stakeholders.", "Record the reasons."] }],
      },
    ],
    keyTakeaways: ["Write down what you gave up, not only what you chose."],
    context: {
      terms: [{ term: "Resilience", definition: "How well a system keeps working when parts of it fail." }],
      insights: ["Hidden trade-offs surface as late surprises."],
      related: ["Day 12: ADRs"],
    },
  },

  recap: [
    "A constraint is fixed; a trade-off is a choice among options.",
    "Common constraints are time, budget, people, technology and rules: write them down first.",
    "Gaining one thing usually costs another, such as speed against quality.",
    "Ask what you gain, what you give up, who feels the cost and when you will revisit.",
    "Record the choice and the reasons, including what was given up.",
  ],

  quiz: [
    q("concept", "What is a constraint?", ["A choice among options", "Something you cannot change, such as a date or a rule", "A bug", "A preference"], 1, "Constraints shrink the options; trade-offs pick among them."),
    q("concept", "Which of these is a trade-off?", ["Customer data must stay in India", "Release sooner, or spend longer on testing", "The launch is on 1 March", "The budget is fixed"], 1, "Both options exist, and each costs something."),
    q("concept", "Which is NOT one of the five common constraints?", ["Time", "Budget", "People", "Colour palette"], 3, "The five are time, budget, people, technology and rules."),
    q("concept", "What does “simple vs flexible” mean as a trade-off?", ["Every option you add is something to maintain", "Simple is always better", "Flexible is always cheaper", "They are the same thing"], 0, "Flexibility costs complexity."),
    q("concept", "Why write down the cost you accepted?", ["For compliance only", "Because an unrecorded trade-off gets argued again later", "To blame someone", "To avoid decisions"], 1, "“Why did we do it this way?” is the question a record answers."),
    q("scenario", "What went wrong?", ["The team chose badly in each case", "Each choice had a cost nobody weighed against the budget, deadline and skills", "The cloud was too expensive", "The framework was too old"], 1, "Writing the constraints first and naming what each choice gives up would have shown the problem.", "A team picks the fastest database, the newest framework and multi-region hosting. The bill exceeds the budget and the launch slips."),
    q("scenario", "Which is the best-fitting design?", ["Build it for full control", "Buy it, if the business cannot spend six months and values going live in three weeks", "Neither", "Build it twice"], 1, "Decide by which cost this business can afford to pay.", "A feature can be built in about six months, or bought and live in about three weeks, with less control."),
    q("scenario", "What should the team add?", ["A trigger or date to revisit the decision", "More meetings", "Nothing", "A bigger budget"], 0, "A trade-off made for a reason today may stop making sense.", "A team has chosen a vendor and recorded the gains and costs."),
    q("advanced", "Why does the same choice suit one business and not another?", ["Because businesses differ in what costs they can afford to pay", "Because architects are inconsistent", "Because technology changes daily", "Because choices are random"], 0, "Constraints and priorities differ, so the best trade-off differs."),
    q("advanced", "Why ask “who feels the cost?”", ["To assign blame", "The people who carry the cost, such as users or on-call teams, should hear about it before it lands", "To increase cost", "To avoid recording"], 1, "A cost nobody named, borne by someone who did not agree, gets re-argued."),
  ],

  reflection: "What trade-off did you accept on your last project, and was it written down anywhere?",

  next: {
    day: 12,
    title: "Write down why, not only what",
    connection: "Today covered making trade-offs on purpose. Tomorrow covers the short document that keeps the reasons alive: the architecture decision record.",
  },
});
