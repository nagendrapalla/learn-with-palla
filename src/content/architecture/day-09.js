// Day 9 · Each stakeholder needs a different answer from the architecture.
// Based on the "Stakeholders: who needs what" carousel, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const voices = scene({
  label: "One system, many voices",
  concern: "Each group cares about the same system for different reasons.",
  cols: 3,
  rows: 3,
  nodes: [
    N("users", "Users", "actor", 0, 0, "Customers outside the company and staff inside it. They want the job done.", ["Fast pages, simple steps", "Fewer clicks, fewer errors"]),
    N("biz", "Business owners", "money", 2, 0, "They rarely ask for technology. They ask for outcomes.", ["More sales or lower costs", "Launch dates they can plan around", "Reports with numbers they trust"]),
    N("sys", "The system", "service", 1, 1, "One system answering several different questions.", ["Has to serve all of them"]),
    N("dev", "Developers", "team", 0, 2, "They build and change it, and pay for every shortcut months later.", ["Readable code, fast builds", "Tests they can trust"]),
    N("ops", "Operations", "gear", 1, 2, "They run and fix it, and get the 3 AM calls.", ["Clear alerts", "Safe releases and easy rollbacks"]),
    N("sec", "Security", "shield", 2, 2, "They need evidence, not promises.", ["Who accessed what, and when", "Where the data lives", "Proof that rules are followed"]),
  ],
  edges: [E("sys", "users", "easy"), E("sys", "biz", "measurable"), E("sys", "dev", "changeable"), E("sys", "ops", "runnable"), E("sys", "sec", "provable")],
});

const steps = [
  step("sys", "users", "Users want the job done", "Customers want fast pages, simple steps and no surprises at checkout. Staff want fewer clicks and screens that match their work. It becomes speed, ease of use and reliability."),
  step("sys", "biz", "The business wants proof it pays off", "More sales or lower costs, launch dates to plan around, reports with numbers they trust, and no headline-making failures. Ask: which number should this system move?"),
  step("sys", "dev", "Developers live with it daily", "Readable code, fast builds and tests they can trust. They pay for every shortcut months later."),
  step("sys", "ops", "Operations run and fix it", "Clear alerts, safe releases and easy rollbacks. A design that is hard to run will be blamed on the architect."),
  step("sys", "sec", "Security needs evidence", "A promise is not enough. They want to see who accessed what, where data lives, proof that rules are followed, and a plan for when something goes wrong."),
];

export default makeArticle({
  day: 9,
  week: 2,
  title: "Each stakeholder needs a different answer from the architecture",
  subtitle: "Week 2: Stakeholders and what each one needs",
  introduction:
    "A stakeholder is anyone who cares about the system. Each group defines “good” differently, and one diagram rarely answers them all. This lesson covers who they are, how to map them, and how to ask what they need.",
  whyItMatters:
    "One diagram for everyone answers the developers and leaves the rest guessing, and their concerns arrive after launch, when they are expensive.",
  objectives: [
    "Name the main stakeholder groups and what each one needs.",
    "Map stakeholders by power and interest.",
    "Ask three questions that uncover needs, and make trade-offs visible.",
  ],
  outcomes: ["Leave a design review with a list of who cares and what each one needs."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "An architect shows one diagram of services and calls in a design review. Developers follow it. Operations cannot see how to monitor or restart anything, and Security cannot see where customer data goes. Their concerns arrive after launch." },
      { type: "callout", tone: "idea", title: "The idea", text: "Each group came with a different question, and the diagram answered only one of them. List who cares about the system, and answer each one's question." },
    ],
    keyTakeaways: ["Every system has more than one customer."],
    context: {
      terms: [{ term: "Stakeholder", definition: "Anyone who cares about the system or is affected by it: users, business, developers, operations, security, and sometimes regulators." }],
      insights: ["Ask first: who is affected when this system changes?"],
      related: ["Day 1: Views", "Day 13: C4 diagrams"],
    },
  },

  core: {
    title: "Who cares, and how much",
    description: "The main groups, and a grid for deciding how to engage each one.",
    blocks: [
      {
        type: "definition", label: "In plain words", term: "Stakeholder",
        text: "Anyone who cares about the system. Users want it easy and fast, the business wants results it can measure, operations want fewer 3 AM calls, and security wants control and proof.",
      },
      {
        type: "decisionSimulator", title: "Where does this stakeholder go on the grid?",
        intro: "Power is the ability to influence the decision. Interest is how much they care about the outcome.",
        questions: [
          { key: "power", label: "Does this person or group have high power over the decision?" },
          { key: "interest", label: "Do they have high interest in the outcome?" },
        ],
        verdicts: {
          manage: { label: "Manage closely", text: "High power, high interest. Talk every week." },
          satisfied: { label: "Keep satisfied", text: "High power, low interest. Update them at key moments." },
          informed: { label: "Keep informed", text: "Low power, high interest. Share progress openly." },
          monitor: { label: "Monitor", text: "Low power, low interest. Check in now and then." },
        },
        table: { TT: "manage", TF: "satisfied", FT: "informed", FF: "monitor" },
        legend: true,
        scenarios: [
          { id: "s1", text: "The product owner who sets priorities and joins every demo.", answers: { power: true, interest: true }, verdict: "manage", explanation: "They steer the work and care about every step, so talk weekly." },
          { id: "s2", text: "A finance director who approves the budget but rarely reads project updates.", answers: { power: true, interest: false }, verdict: "satisfied", explanation: "High power, low interest: update them at the moments that matter." },
          { id: "s3", text: "Support agents who will use the new screens daily and have no say in the budget.", answers: { power: false, interest: true }, verdict: "informed", explanation: "They care a lot, so share progress openly and listen to their experience." },
          { id: "s4", text: "A department only loosely affected, a year from now.", answers: { power: false, interest: false }, verdict: "monitor", explanation: "Check in now and then." },
        ],
      },
    ],
    keyTakeaways: ["Five groups matter most: users, business, developers, operations, security.", "Map stakeholders by power and interest."],
    context: {
      terms: [{ term: "Power and interest grid", definition: "A 2x2 for deciding how closely to engage each stakeholder." }],
      insights: ["Do it in 10 minutes: write every name on a sticky note and place it on the grid."],
      related: ["Day 6: Office politics"],
    },
  },

  how: {
    title: "Five groups, five different questions",
    description: "What each group needs from the system, and how to handle disagreement.",
    blocks: [
      { type: "flow", spec: { alt: "The system in the centre with five stakeholder groups around it", ...voices }, steps, title: "One system, five voices", explanation: "Needs translate into qualities: speed, ease of use, measurability, changeability, runnability and provability." },
      {
        type: "rows", title: "Stakeholders will disagree", items: [
          { title: "Launch fast or review deeply", text: "Product and security pull in opposite directions." },
          { title: "More features or lower cost", text: "The business wants both, and budgets say no." },
          { title: "Flexible or simple", text: "Developers want freedom, operations want fewer moving parts." },
        ],
      },
      { type: "callout", tone: "tip", title: "Your job", text: "Make the trade-off visible, then record the decision." },
    ],
    keyTakeaways: ["Needs turn into qualities.", "Disagreements are normal: make the trade-off visible."],
    context: {
      terms: [{ term: "Trade-off", definition: "Gaining one thing at the cost of another." }],
      insights: ["Invite security and compliance in week one, not the week before launch."],
      related: ["Day 11: Trade-offs", "Day 12: ADRs"],
    },
  },

  why: {
    title: "Why it matters: ask early, and ask the right questions",
    description: "Three questions that uncover needs, and the mistakes to avoid.",
    blocks: [
      {
        type: "list", style: "numbered", title: "Three questions to ask each group",
        items: ["What does success look like for you?", "What would make you say no to this design?", "What keeps you up at night about this system?"],
      },
      { type: "callout", tone: "idea", title: "Why these work", text: "They surface goals, limits and fears before you draw a single box." },
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "One diagram can serve everyone.", reality: "Each audience needs the view that answers its own question." },
          { myth: "Operations and security can join at the end.", reality: "Their concerns shape the design. Raised after launch, they are expensive." },
          { myth: "Listen to whoever is loudest.", reality: "The quiet groups often hold the constraints that hurt later." },
        ],
      },
      {
        type: "deeper", title: "The stakeholder checklist", minutes: 2,
        blocks: [{ type: "list", style: "numbered", items: ["List everyone the system affects.", "Write what each group needs, in plain words.", "Map them by power and interest.", "Spot the conflicts early.", "Record the trade-offs you choose."] }],
      },
    ],
    keyTakeaways: ["List who cares about the system, and answer each one's question."],
    context: {
      terms: [{ term: "Concern", definition: "Something a stakeholder cares about, such as cost or security." }],
      insights: ["Problems raised in the review are cheap to fix. After launch, they are not."],
      related: ["Day 10: Quality attributes"],
    },
  },

  recap: [
    "A stakeholder is anyone who cares about the system, and each group defines “good” differently.",
    "Users want speed and ease, the business wants measurable results, developers and operations live with the design, and security wants evidence.",
    "Map stakeholders by power and interest to decide how closely to engage each one.",
    "Ask what success looks like, what would make them say no, and what keeps them up at night.",
    "Stakeholders disagree: make the trade-off visible and record the decision.",
  ],

  quiz: [
    q("concept", "What is a stakeholder?", ["Only the person paying", "Anyone who cares about the system or is affected by it", "Only the developers", "Only managers"], 1, "Users, the business, developers, operations, security, testers and sometimes regulators."),
    q("concept", "What does operations most want from a design?", ["Pretty diagrams", "Clear alerts, safe releases and easy rollbacks", "More features", "Less documentation"], 1, "They run and fix the system, and want fewer 3 AM calls."),
    q("concept", "What does security need that a promise does not give?", ["Evidence", "Longer meetings", "More code", "A new logo"], 0, "Who accessed what and when, where the data lives, and proof that rules are followed."),
    q("concept", "Which quadrant is for high power and low interest?", ["Manage closely", "Keep satisfied", "Keep informed", "Monitor"], 1, "Update them at key moments, since they can decide but do not follow the details."),
    q("concept", "Which is a good question to ask every stakeholder group?", ["What does success look like for you?", "Why are you here?", "Can you code?", "When is lunch?"], 0, "It surfaces goals before any boxes are drawn."),
    q("scenario", "What went wrong?", ["The diagram was drawn badly", "The diagram answered only the developers' question, so operations and security concerns arrived after launch", "Developers did not follow it", "The review was too short"], 1, "Each group came with a different question, and one diagram answered one.", "An architect shows one diagram of services and calls. Operations cannot see how to monitor and security cannot see where data goes."),
    q("scenario", "What should the architect do?", ["Pick one and ignore the other", "Make the trade-off visible and record the decision", "Let the loudest win", "Delay the project"], 1, "A visible, recorded trade-off keeps the decision honest and avoids re-arguing.", "Product wants to launch fast; security wants a deeper review."),
    q("scenario", "Where does this person go on the grid?", ["Manage closely", "Keep satisfied", "Keep informed", "Monitor"], 2, "Low power, high interest: share progress openly.", "Support agents will use the screens daily but have no say in the budget."),
    q("advanced", "Why invite security and compliance in week one?", ["It looks good in reports", "Their concerns shape the design, and raised late they are expensive to fix", "They like early meetings", "It reduces testing"], 1, "Fixing a concern in review costs little compared with fixing it after launch."),
    q("advanced", "Why do needs become qualities?", ["To make the list longer", "“Fast pages” becomes performance, “fewer 3 AM calls” becomes operability: qualities are how needs are designed for", "Because qualities are cheaper", "Because stakeholders ask for them by name"], 1, "Translating needs into qualities is the first step towards measurable requirements (tomorrow's topic)."),
  ],

  reflection: "Which stakeholder do you forget most often, and what would change if you asked them what keeps them up at night?",

  next: {
    day: 10,
    title: "Turn “the system shall be fast” into something you can measure",
    connection: "Today collected what each group needs. Tomorrow turns vague needs like “fast” into numbers you can test.",
  },
});
