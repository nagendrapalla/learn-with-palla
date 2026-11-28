// Day 17 · Spend your best effort where the business competes.
// Based on the "Core, supporting and generic subdomains" carousel, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const effort = scene({
  label: "Where the effort goes",
  concern: "A delivery company sorts its parts into core, supporting and generic.",
  cols: 3,
  rows: 2,
  nodes: [
    N("team", "Team effort", "team", 1, 0, "Limited: the same sprint capacity and the same senior engineers.", ["Cannot fund everything equally"]),
    N("core", "Route planning", "gear", 0, 1, "Core: the part that makes the company better than its rivals.", ["Build in-house", "Best people", "Protect it"], { sublabel: "core" }),
    N("supporting", "Scheduling", "doc", 1, 1, "Supporting: needed, but nobody picks you for it.", ["Keep it simple", "In-house or outsourced is fine"], { sublabel: "supporting" }),
    N("generic", "Login and email", "shield", 2, 1, "Generic: solved problems that every business has.", ["Buy or adopt", "Do not build"], { sublabel: "generic" }),
  ],
  edges: [E("team", "core", "best people"), E("team", "supporting", "keep simple"), E("team", "generic", "buy")],
});

const steps = [
  step("team", "core", "Core: build it, with your best people", "The part a competitor would love to copy. Matching orders to riders is the example for food delivery."),
  step("team", "supporting", "Supporting: keep it simple", "It has to work, but it will not win deals. Restaurant onboarding and menu admin are examples. In-house or outsourced is fine."),
  step("team", "generic", "Generic: buy or adopt", "Everyone has these, and good solutions exist. Login, payments and notifications are examples. Teams that build their own auth when vendors solved it years ago leak money.", { fail: ["generic"] }),
];

export default makeArticle({
  day: 17,
  week: 3,
  title: "Spend your best effort where the business competes",
  subtitle: "Week 3: Core, supporting and generic subdomains",
  introduction:
    "Not every part of a system deserves the same effort. Domain-driven design sorts the parts into three kinds of problem: core, supporting and generic. This lesson shows how to tell them apart, and what to do with each.",
  whyItMatters:
    "Building your own login while your key feature gets the leftovers is a common way to waste a team.",
  objectives: [
    "Define core, supporting and generic subdomains.",
    "Sort features with a two-question test.",
    "Explain why the classification changes over time.",
  ],
  outcomes: ["Sort the parts of your own system and see where engineering time really goes."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "A delivery company builds its own login system and email sender from scratch. Route planning, the part that makes the company better than its rivals, gets the least time and the least experienced developers." },
      { type: "callout", tone: "idea", title: "The idea", text: "Three kinds of problems, funded as one. Sort the parts: build the core, keep supporting parts simple, and buy the generic." },
    ],
    keyTakeaways: ["Treating every part equally sends effort to parts any company could buy."],
    context: {
      terms: [{ term: "Subdomain", definition: "A part of the business domain. Core, supporting or generic." }],
      insights: ["The supporting work always feels more urgent, so the core often gets whoever is free."],
      related: ["Day 8: The business behind the system", "Day 16: Bounded contexts"],
    },
  },

  core: {
    title: "Three kinds of problem",
    description: "What each kind is, with food-delivery examples, and a test for sorting.",
    blocks: [
      {
        type: "columns", title: "Core, supporting, generic", columns: [
          { title: "Core: why customers choose you", tone: "hot", style: "squares", items: ["Build it in-house", "Best people, protected", "Example: matching orders to riders"] },
          { title: "Supporting: needed, nobody picks you for it", style: "squares", items: ["Keep it simple", "In-house or outsourced", "Example: restaurant onboarding, menu admin"] },
          { title: "Generic: solved problems", style: "squares", items: ["Buy or adopt", "Do not build", "Example: login, payments, notifications"] },
        ],
      },
      {
        type: "decisionSimulator", title: "The sorting test",
        intro: "Ask two questions per feature, for a food-delivery company.",
        questions: [
          { key: "lose", label: "Would losing it lose us customers to a competitor?" },
          { key: "vendor", label: "Could a vendor do it just as well?" },
        ],
        verdicts: { core: { label: "Core", text: "Build it in-house with your best people." }, generic: { label: "Generic", text: "Buy or adopt." }, supporting: { label: "Supporting", text: "Keep it simple." } },
        table: { TF: "core", TT: "generic", FT: "generic", FF: "supporting" },
        legend: true,
        scenarios: [
          { id: "s1", text: "Matching orders to nearby riders.", answers: { lose: true, vendor: false }, verdict: "core", explanation: "Yes to the first question only: this is why customers choose the service." },
          { id: "s2", text: "Sign-in with email and password.", answers: { lose: false, vendor: true }, verdict: "generic", explanation: "A vendor can do it just as well." },
          { id: "s3", text: "Restaurant onboarding.", answers: { lose: false, vendor: false }, verdict: "supporting", explanation: "Specific to the business, but not what customers choose you for." },
          { id: "s4", text: "Sending order notifications by SMS.", answers: { lose: false, vendor: true }, verdict: "generic", explanation: "Every business needs notifications, and vendors do it well." },
        ],
      },
    ],
    keyTakeaways: ["Core is why customers choose you.", "Yes to the first question is core, yes to the second is generic, neither is supporting."],
    context: {
      terms: [
        { term: "Core subdomain", definition: "What makes the business different from competitors." },
        { term: "Supporting subdomain", definition: "Specific to the business, but not what it competes on." },
        { term: "Generic subdomain", definition: "Something every business needs, such as login or email." },
      ],
      insights: ["Yes to question 1 is core. Yes to question 2 is generic. Neither is supporting."],
      related: ["Day 8: The business behind the system"],
    },
  },

  how: {
    title: "Spending the effort",
    description: "Where each kind of problem should go.",
    blocks: [
      { type: "flow", spec: { alt: "Team effort split between core, supporting and generic parts", ...effort }, steps, title: "Three answers for one team", explanation: "The aim is to put the strongest people on the core, and as little effort as possible on the generic." },
      {
        type: "rows", title: "Where the money leaks", items: [
          { title: "Building your own authentication", text: "Vendors solved it years ago." },
          { title: "Staffing the core with whoever is free", text: "Supporting work always feels more urgent." },
        ],
      },
    ],
    keyTakeaways: ["Strongest people on the core.", "Do not build what vendors solved years ago."],
    context: {
      terms: [{ term: "Moat", definition: "An advantage a competitor cannot easily copy." }],
      insights: ["A custom login page can get more care than the product itself."],
      related: ["Day 14: Team topologies"],
    },
  },

  why: {
    title: "Why it matters: it moves",
    description: "Classifications change, so revisit them.",
    blocks: [
      { type: "callout", tone: "warning", title: "Today's core is tomorrow's generic", text: "Reclassify once a year. Otherwise you will defend a moat that became a commodity." },
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "Build the generic parts yourself.", reality: "That puts months of effort into something every competitor can buy." },
          { myth: "Outsource the core.", reality: "The core is where you differ. It deserves your best people and your attention." },
          { myth: "Give every part the same attention.", reality: "Equal funding means the core gets what the generic parts leave." },
        ],
      },
      {
        type: "deeper", title: "A question to take away", minutes: 1,
        blocks: [{ type: "p", text: "Which of core, supporting or generic is eating most of your engineering time? If it is not the core, that is your first opportunity." }],
      },
    ],
    keyTakeaways: ["Build the core, keep supporting parts simple, and buy the generic."],
    context: {
      terms: [{ term: "Commodity", definition: "Something so common that every provider offers it at similar quality." }],
      insights: ["Reclassify once a year."],
      related: ["Day 18: Event storming"],
    },
  },

  recap: [
    "Three kinds of problem: core, supporting and generic.",
    "Build the core with your best people, keep supporting parts simple, buy the generic.",
    "Ask: would losing it lose customers? Could a vendor do it just as well?",
    "Teams leak money building their own auth and staffing the core with whoever is free.",
    "Reclassify once a year: today's core can become tomorrow's generic.",
  ],

  quiz: [
    q("concept", "What is a core subdomain?", ["Anything with a database", "What makes the business different from competitors", "Login and email", "Reports"], 1, "It is the part a competitor would love to copy."),
    q("concept", "What should you do with a generic subdomain?", ["Build it with your best people", "Buy or adopt it", "Ignore it", "Outsource the core instead"], 1, "Everyone has them, and good solutions already exist."),
    q("concept", "Which is an example of a supporting subdomain for a food-delivery company?", ["Matching orders to riders", "Restaurant onboarding and menu admin", "Payments", "Login"], 1, "It has to work, but it will not win deals."),
    q("concept", "How should you read the two-question test?", ["Yes to 1 is generic", "Yes to 1 is core, yes to 2 is generic, neither is supporting", "Yes to 2 is core", "Always supporting"], 1, "That is the sorting rule."),
    q("concept", "How often should you reclassify?", ["Never", "Once a year", "Every day", "Only when a competitor does"], 1, "Today's core is tomorrow's generic."),
    q("scenario", "How should you classify it?", ["Core", "Supporting", "Generic", "None"], 2, "A vendor can do it just as well, so buy it.", "A company is building its own email-sending service."),
    q("scenario", "What went wrong?", ["The core had too much attention", "Effort was equal, so the core got the least time and the least experienced developers", "Login is core", "Nothing"], 1, "A custom login page got more care than the product.", "Route planning gets leftovers while the team builds its own login."),
    q("scenario", "What does the company do?", ["Keep defending it as core", "Reclassify it as generic and switch to a vendor if one does the job as well", "Delete it", "Hire more staff"], 1, "Defending a moat that became a commodity wastes effort.", "A feature that once made the company different is now offered by several vendors."),
    q("advanced", "Why does the core often get the least attention?", ["It is easy", "Supporting work always feels more urgent, so the core gets whoever is free", "It is boring", "It has no stakeholders"], 1, "Urgency and importance are different things."),
    q("advanced", "Why is the classification relative to the business?", ["Because it is arbitrary", "A feature that is core for one company (matching riders) is generic for another", "Because vendors differ", "Because it changes hourly"], 1, "It depends on what customers choose you for."),
  ],

  reflection: "Which of these is eating most of your engineering time: core, supporting or generic?",

  next: {
    day: 18,
    title: "Map your whole business on one wall",
    connection: "Today sorted the parts of a business. Tomorrow covers a workshop for discovering them: event storming.",
  },
});
