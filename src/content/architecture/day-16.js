// Day 16 · One word can mean different things in different parts of the business.
// Based on the "Bounded contexts" carousel, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const contexts = scene({
  label: "Three contexts, one ID",
  concern: "Each context has its own Customer model. They connect only through the customer's ID.",
  cols: 3,
  rows: 2,
  nodes: [
    N("sales", "Sales", "team", 0, 0, "Customer means a lead with a deal stage.", ["Owns the lead model"], { sublabel: "a lead" }),
    N("billing", "Billing", "team", 1, 0, "Customer means an account with an invoice address.", ["Owns the account model"], { sublabel: "an account" }),
    N("support", "Support", "team", 2, 0, "Customer means a caller with open tickets.", ["Owns the caller model"], { sublabel: "a caller" }),
    N("id", "Customer ID", "doc", 1, 1, "The only thing the contexts share.", ["A small, stable identifier"]),
  ],
  edges: [E("id", "sales", "ID"), E("id", "billing", "ID"), E("id", "support", "ID")],
});

const steps = [
  step("id", "sales", "Sales keeps its own model", "A lead with a deal stage. Sales can change it without asking anyone."),
  step("id", "billing", "Billing keeps its own model", "An account with tax IDs, payment terms and an invoice address.", { fail: [] }),
  step("id", "support", "Support keeps its own model", "A caller with open tickets and contact history."),
  step("id", "billing", "Billing changes its model", "It adds payment fields and changes a rule. Sales and Support carry on, because they never shared the class. Each team changes its own model without asking the others.", { dir: "reverse" }),
];

export default makeArticle({
  day: 16,
  week: 3,
  title: "One word can mean different things in different parts of the business",
  subtitle: "Week 3: Domain-driven design, bounded contexts",
  introduction:
    "A bounded context is the line where a word's meaning ends. This lesson shows why one shared model for the whole company grows until every change breaks someone else, and how to draw boundaries instead.",
  whyItMatters:
    "A single shared model for every meaning grows into a giant class that every team is afraid to touch.",
  objectives: [
    "Define a bounded context and say what it contains.",
    "Spot where a boundary belongs with three signs.",
    "Explain how contexts talk, and why a context is not a microservice.",
  ],
  outcomes: ["Take one word from your business and mark where its meaning changes."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "Sales, Billing and Support all use one shared Customer class. Billing adds payment fields and changes a rule, and Support's screens break, because they used the same class for a different purpose." },
      { type: "callout", tone: "idea", title: "The idea", text: "Customer means a lead to Sales, an account to Billing and a person with tickets to Support. One class tried to be all three. Give each meaning its own model and its own boundary." },
    ],
    keyTakeaways: ["One model for everyone ends up fitting nobody."],
    context: {
      terms: [{ term: "Bounded context", definition: "A boundary inside which a word has one clear meaning and one model." }],
      insights: ["Eric Evans introduced it in domain-driven design."],
      related: ["Day 15: Ubiquitous language", "Day 14: Conway's law"],
    },
  },

  core: {
    title: "A boundary around one meaning",
    description: "What a context is, and three signs of where to draw the line.",
    blocks: [
      {
        type: "definition", label: "In plain words", term: "Bounded context",
        text: "A bounded context is where a word's meaning ends. Inside it, every word has one meaning and there is one model, owned by one team. Outside it, the same word may mean something else.",
      },
      {
        type: "decisionSimulator", title: "Does a boundary belong here?",
        intro: "Three signs suggest a boundary. Mark which are true, then check.",
        questions: [
          { key: "meaning", label: "Does the same word change meaning here?" },
          { key: "language", label: "Does the language of the business change?" },
          { key: "owner", label: "Does a different team own the decisions?" },
        ],
        verdicts: { boundary: { label: "Draw a boundary", text: "Follow the language, not the database tables." }, same: { label: "Same context", text: "One meaning, one language, one owner." } },
        table: { TTT: "boundary", TTF: "boundary", TFT: "boundary", TFF: "boundary", FTT: "boundary", FTF: "boundary", FFT: "boundary", FFF: "same" },
        legend: true,
        scenarios: [
          { id: "s1", text: "Between Sales and Billing: “customer” means a lead on one side and an account on the other, and different teams decide.", answers: { meaning: true, language: true, owner: true }, verdict: "boundary", explanation: "All three signs are present." },
          { id: "s2", text: "Within Billing: the same people, the same words, one team, one model.", answers: { meaning: false, language: false, owner: false }, verdict: "same", explanation: "Nothing changes, so there is no need for a boundary." },
          { id: "s3", text: "Between Support and Billing: both say customer, but Support means a caller and Billing an account.", answers: { meaning: true, language: true, owner: true }, verdict: "boundary", explanation: "The word changes meaning, and so does the owner." },
        ],
      },
      { type: "callout", tone: "tip", title: "Rule of thumb", text: "Follow the language, not the database tables." },
    ],
    keyTakeaways: ["Inside a context, one meaning and one model, owned by one team.", "Follow the language, not the tables."],
    context: {
      terms: [{ term: "Context map", definition: "A picture of the contexts and how they connect." }],
      insights: ["Each team changes its own model without asking the others."],
      related: ["Day 17: Core, supporting and generic"],
    },
  },

  how: {
    title: "How contexts talk",
    description: "Share only what the other side needs, and translate at the border.",
    blocks: [
      { type: "flow", spec: { alt: "Sales, Billing and Support contexts connected only by a customer ID", ...contexts }, steps, title: "Same word, three contexts", explanation: "The shared ID is the only thing that crosses the boundary." },
      {
        type: "list", style: "numbered", title: "Four rules for a context map",
        items: ["Share only what the other side needs, such as an ID, not the whole record.", "Translate at the border, in one place.", "Agree the contract and version it.", "Never reach into another context's database."],
      },
    ],
    keyTakeaways: ["Contexts share IDs and messages, not whole models.", "Never read another context's database."],
    context: {
      terms: [{ term: "Contract", definition: "The agreed shape of what crosses a boundary, kept stable and versioned." }],
      insights: ["Translate once, at the border, not everywhere."],
      related: ["Day 25: Contract tests"],
    },
  },

  why: {
    title: "Why it matters: a context is not a microservice",
    description: "Draw the boundary first, then choose the deployment.",
    blocks: [
      {
        type: "rows", title: "A context is not a microservice", items: [
          { title: "It can live in one application", text: "A context is about meaning, not deployment." },
          { title: "Start with clear modules", text: "Split into services later if you must." },
          { title: "Many tiny services with one blurry meaning", text: "Still a mess, only with network calls." },
        ],
      },
      { type: "callout", tone: "idea", title: "In one line", text: "Draw the boundary first, then choose the deployment." },
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "One model for the whole company.", reality: "It grows until every change breaks someone else." },
          { myth: "Draw contexts by technical layer.", reality: "Contexts follow the business language, not the tiers." },
          { myth: "A context can be shared by many teams.", reality: "A context with no clear owning team has no one to decide what it means." },
        ],
      },
      {
        type: "deeper", title: "The boundary checklist", minutes: 2,
        blocks: [{ type: "list", style: "numbered", items: ["List the words your teams use most.", "Mark where each one changes meaning.", "Draw a box around each meaning.", "Name the owner of each box.", "Write down how the boxes talk."] }],
      },
    ],
    keyTakeaways: ["Draw the boundary where the meaning changes."],
    context: {
      terms: [{ term: "Microservice", definition: "A small, independently deployed service. A deployment choice, not a boundary of meaning." }],
      insights: ["A context can be a module inside one application."],
      related: ["Day 21: Hexagonal architecture"],
    },
  },

  recap: [
    "A bounded context is a boundary inside which a word has one meaning and one model.",
    "Signs of a boundary: the word changes meaning, the language changes, a different team owns decisions.",
    "Contexts talk by sharing IDs and messages, translating at the border and agreeing a contract.",
    "Never reach into another context's database.",
    "A context is about meaning, not deployment: draw the boundary first.",
  ],

  quiz: [
    q("concept", "What is a bounded context?", ["A microservice", "A boundary inside which a word has one clear meaning and one model", "A database schema", "A team name"], 1, "It is where a word's meaning ends."),
    q("concept", "Which is NOT a sign that a boundary belongs here?", ["The same word changes meaning", "The language of the business changes", "A different team owns the decisions", "The tables are in different schemas"], 3, "Follow the language, not the database tables."),
    q("concept", "What should contexts share?", ["The whole customer record", "Only what the other side needs, such as an ID", "Their databases", "Their classes"], 1, "Share the minimum, and translate at the border."),
    q("concept", "What is true of a context and a microservice?", ["They are the same", "A context can live inside one application", "A context must be deployed separately", "Microservices are always contexts"], 1, "Draw the boundary first, then choose the deployment."),
    q("concept", "What does “Customer” mean to Support in the example?", ["A lead", "An account", "A caller with open tickets", "A tax ID"], 2, "Sales: a lead. Billing: an account. Support: a caller."),
    q("scenario", "What went wrong?", ["Billing made a mistake", "One shared Customer class tried to be three things, so a Billing change broke Support", "Support tested badly", "The class was too small"], 1, "Each area needed its own model, sharing only the ID.", "Billing changes a rule in the shared Customer class and Support's screens break."),
    q("scenario", "What should the team do?", ["Merge all three models into a bigger class", "Give each area its own Customer model, and share only the customer's ID", "Delete the class", "Rewrite everything in microservices"], 1, "Then each team changes its model freely.", "Sales, Billing and Support all depend on one Customer class."),
    q("scenario", "What is the danger?", ["Nothing", "Reaching into another context's database couples you to its internal structure", "It is faster", "It is more secure"], 1, "A contract exists so that internals can change.", "One team wants to read another context's tables directly."),
    q("advanced", "Why start with modules rather than microservices?", ["Modules are fashionable", "You can draw clear boundaries without the cost of network calls, and split later if you must", "Microservices cannot have contexts", "Modules are always faster"], 1, "Many small services with a blurry meaning is still a mess."),
    q("advanced", "Why does naming the owner of each context matter?", ["For payroll", "Someone has to decide what the words in that context mean and keep the model consistent", "It is a legal requirement", "It reduces code"], 1, "A context with no clear owning team has no one to decide what it means."),
  ],

  reflection: "Where does one model end and another begin in your system? Which word would you draw a boundary around first?",

  next: {
    day: 17,
    title: "Spend your best effort where the business competes",
    connection: "Today drew boundaries around meanings. Tomorrow asks which of the resulting areas deserve your best engineers.",
  },
});
