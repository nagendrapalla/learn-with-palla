// Day 8 · Learn how the business makes money before you design.
// Based on the "The business behind the system" carousel, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const biz = scene({
  label: "Four questions about the business",
  concern: "Ask these before you decide what to build well.",
  cols: 3,
  rows: 3,
  nodes: [
    N("money", "How does it make money?", "money", 1, 0, "Who pays, for what, and how often. The revenue model shapes the architecture.", ["Subscription: billing, renewals, retention", "One-time sale: checkout, delivery, refunds"]),
    N("numbers", "What does it measure?", "chart", 0, 1, "The numbers tell you what to protect.", ["Revenue and cost", "Conversion and churn", "Support tickets and complaints"]),
    N("goal", "Business goal", "step", 1, 1, "If this system works, the business gets ______.", ["Name it before you design"]),
    N("fail", "Where does failure hurt?", "shield", 2, 1, "Not every outage costs the same.", ["Reports late: annoying", "Checkout down: lost sales"]),
    N("edge", "What makes it different?", "gear", 1, 2, "Build the features customers choose you for. Buy or keep simple what everyone has.", ["Your edge: design with care", "Login, email, payments: usually buy"]),
  ],
  edges: [E("goal", "money", "who pays"), E("goal", "numbers", "tracked"), E("goal", "fail", "impact"), E("goal", "edge", "edge")],
});

const steps = [
  step("goal", "money", "Question 1: how does the company make money?", "Ask three things: who pays, for what, and how often. A subscription needs billing, renewals and work to keep customers. A one-time sale needs a smooth checkout, delivery and refunds."),
  step("goal", "numbers", "Question 2: what does the business measure?", "Revenue and cost, conversion (visitors who become customers), churn (customers who leave), and support tickets. Ask your product owner which number they report every month."),
  step("goal", "fail", "Question 3: where does failure hurt most?", "A reporting page down for an hour is annoying and nobody loses money. Checkout down for an hour means lost sales and angry customers. Spend design effort where business impact is highest.", { fail: ["fail"] }),
  step("goal", "edge", "Question 4: what makes the business different?", "The features customers choose you for deserve care. Login, email sending, payments and file storage are things everyone has. Teams often spend months building what they could have bought."),
];

export default makeArticle({
  day: 8,
  week: 2,
  title: "Learn how the business makes money before you design",
  subtitle: "Week 2: The business behind the system",
  introduction:
    "A perfect design can solve the wrong problem. This lesson gives you four questions to ask about the business before you decide what to build well.",
  whyItMatters:
    "A team can polish the wrong part of the system when it does not know what pays the bills.",
  objectives: [
    "Explain why the revenue model shapes the architecture.",
    "Ask the four questions that connect a system to its business.",
    "Turn business goals into design goals.",
  ],
  outcomes: ["Finish the sentence “If this system works, the business gets ___” for your own system."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "A team builds a food delivery app and spends weeks making the map screen perfect. The business earns its money from restaurant subscriptions. The restaurant dashboard stays slow and buggy, and restaurants start to leave." },
      { type: "callout", tone: "idea", title: "The idea", text: "The team improved what was visible, not what paid. Architecture serves a business, so learn how the business makes money before you decide what to build well." },
    ],
    keyTakeaways: ["Visible is not the same as valuable. Find out what pays the bills."],
    context: {
      terms: [{ term: "Revenue model", definition: "How a business earns money: for example subscriptions, one-time sales or advertising." }],
      insights: ["Every system exists to serve a business goal: revenue, savings, compliance or growth."],
      related: ["Day 2: Architect roles", "Day 9: Stakeholders", "Day 17: Core, supporting and generic"],
    },
  },

  core: {
    title: "Why the business comes first",
    description: "What the business needs from the system, and a test you can run on any feature.",
    blocks: [
      {
        type: "definition", label: "In plain words", term: "Business context",
        text: "Who pays, for what, how the business measures success, and what would hurt most if it failed. An architect needs these before choosing where to invest design effort.",
        note: "Ask this first: what does the business get if this system works?",
      },
      {
        type: "comparison", title: "The revenue model shapes the architecture",
        columns: [{ id: "s", label: "Subscription" }, { id: "o", label: "One-time sale" }],
        rows: [
          { label: "Customer pays", values: { s: "Every month", o: "Once" } },
          { label: "The system needs", values: { s: "Billing, renewals and work to keep customers", o: "A smooth checkout, delivery and refunds" } },
        ],
      },
      {
        type: "decisionSimulator", title: "Build with care, or buy?",
        intro: "For a food delivery company, decide whether customers choose it because of this feature.",
        questions: [{ key: "edge", label: "Do customers choose the company because of this feature?" }],
        verdicts: { build: { label: "Build with care", text: "Your edge. Put the best people on it." }, buy: { label: "Buy or keep simple", text: "Everyone has it. Do not spend months on it." } },
        table: { T: "build", F: "buy" },
        legend: true,
        scenarios: [
          { id: "s1", text: "Matching orders to nearby riders.", edge: true, verdict: "build", explanation: "Faster, smarter matching is why customers prefer this service over others." },
          { id: "s2", text: "Sign-in with email and password.", edge: false, verdict: "buy", explanation: "Every business needs login, and ready-made solutions exist." },
          { id: "s3", text: "Sending order-update text messages.", edge: false, verdict: "buy", explanation: "A generic capability a vendor can provide." },
          { id: "s4", text: "Taking card payments.", edge: false, verdict: "buy", explanation: "A solved problem. Buy it, and spend your effort elsewhere." },
        ],
      },
    ],
    keyTakeaways: ["The revenue model shapes the architecture.", "Build what customers choose you for. Buy or simplify the rest."],
    context: {
      terms: [
        { term: "Conversion", definition: "How many visitors become customers." },
        { term: "Churn", definition: "How many customers leave." },
      ],
      insights: ["Teams often spend months building what they could have bought."],
      related: ["Day 17: Core, supporting and generic subdomains"],
    },
  },

  how: {
    title: "Four questions to ask the business",
    description: "A short interview that turns business facts into design priorities.",
    blocks: [
      { type: "flow", spec: { alt: "A business goal in the centre with four questions around it", ...biz }, steps, title: "Four questions", explanation: "None of these is a technology question. Each one tells you where design effort pays off." },
      {
        type: "rows", title: "Business goals become design goals", items: [
          { title: "“Launch in 3 new countries”", text: "Flexibility: languages, currencies and local rules." },
          { title: "“A regulator audits us”", text: "Traceability: logs, data control and approvals." },
          { title: "“Sales double during festivals”", text: "Scalability: handle peaks without crashing." },
        ],
      },
    ],
    keyTakeaways: ["Four questions: money, numbers, failure, edge.", "Each business goal implies a design goal."],
    context: {
      terms: [{ term: "Traceability", definition: "Being able to show who did what, and when." }],
      insights: ["Support tickets are a hidden source: they show exactly where the system hurts the business."],
      related: ["Day 10: Quality attributes"],
    },
  },

  why: {
    title: "Why it matters, and where to learn it",
    description: "Who to talk to, and the mistakes to avoid.",
    blocks: [
      {
        type: "cards", title: "Talk to people outside engineering", items: [
          { title: "Product owners", tone: "hot", text: "The goals and priorities." },
          { title: "Sales", text: "What customers ask for." },
          { title: "Finance", text: "What costs and earns money." },
          { title: "Support", text: "Where customers struggle." },
        ],
      },
      { type: "callout", tone: "tip", title: "A simple test", text: "Finish this sentence before any design: “If this system works, the business gets ______.” Cannot fill the blank? Stop and ask someone in the business." },
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "Start from the technology.", reality: "Start from the business. Technology choices only make sense against a goal." },
          { myth: "Engineers do not need to meet the business side.", reality: "Without those conversations you cannot rank the work by what matters." },
          { myth: "Users and paying customers are the same people.", reality: "In the delivery example, restaurants pay, and diners use. They need different things." },
        ],
      },
      {
        type: "deeper", title: "The business checklist", minutes: 2,
        blocks: [{ type: "list", style: "numbered", items: ["Name the business goal.", "Know who pays, for what and how often.", "Know the numbers the business tracks.", "Protect what hurts most when it fails.", "Build your edge, buy the rest."] }],
      },
    ],
    keyTakeaways: ["Learn the business before you design the system."],
    context: {
      terms: [{ term: "Paying customer", definition: "The party that pays for the product. It may differ from the people who use it." }],
      insights: ["The restaurant dashboard was a revenue feature in disguise."],
      related: ["Day 9: Stakeholders"],
    },
  },

  recap: [
    "Every system exists to serve a business goal: revenue, savings, compliance or growth.",
    "Ask who pays, for what and how often: the revenue model shapes the architecture.",
    "Know the numbers the business tracks, and protect what hurts most when it fails.",
    "Build what makes the business different. Buy or keep simple what everyone has.",
    "Finish the sentence “If this system works, the business gets ___” before you design.",
  ],

  quiz: [
    q("concept", "Why does the revenue model matter to an architect?", ["It decides the colour scheme", "It shapes what the system needs, such as billing and renewals or a smooth checkout", "It decides the programming language", "It does not matter"], 1, "A subscription and a one-time sale need different things from the system."),
    q("concept", "What is churn?", ["How many visitors become customers", "How many customers leave", "How fast the site loads", "How many support tickets arrive"], 1, "Conversion is visitors who become customers; churn is customers who leave."),
    q("concept", "Which outage typically hurts a business most?", ["A reporting page down for one hour", "Checkout down for one hour", "A help page down for one hour", "All hurt the same"], 1, "Checkout down means lost sales and angry customers. Not every outage costs the same."),
    q("concept", "What does “your edge” mean?", ["The features customers choose you for", "The newest technology", "Your office address", "The cheapest option"], 0, "These are the parts to design with care."),
    q("concept", "Which of these is typically bought rather than built?", ["The feature customers choose you for", "Login and email sending", "Your competitive advantage", "The core algorithm"], 1, "Login, email, payments and file storage are things everyone has."),
    q("scenario", "What should the team have done?", ["Fix the map first anyway", "Ask the business who the paying customers are and what hurts them most, then rank the work", "Hire more map designers", "Ignore the dashboard"], 1, "Restaurants pay through subscriptions, so the dashboard comes first.", "A delivery team perfects the map screen while the restaurant dashboard, which brings in the revenue, stays slow and buggy."),
    q("scenario", "Which design goal does this imply?", ["Flexibility: languages, currencies and local rules", "Traceability only", "Nothing", "Scalability only"], 0, "New countries mean new languages, currencies and rules.", "The business says: “We will launch in three new countries.”"),
    q("scenario", "Which design goal does this imply?", ["Flexibility", "Scalability: handle peaks without crashing", "Traceability only", "None"], 1, "Peak traffic is a scalability concern.", "The business says: “Sales double during festivals.”"),
    q("advanced", "Why is “If this system works, the business gets ___” a useful test?", ["It makes the design shorter", "If you cannot fill it in, you cannot judge the design, so you should ask the business first", "It is required by law", "It identifies the programming language"], 1, "A design can only be judged against a goal."),
    q("advanced", "Why are support tickets a useful source for an architect?", ["They are entertaining", "They show exactly where the system hurts the business", "They list new features", "They replace testing"], 1, "Patterns in complaints show which parts of the system matter to customers."),
  ],

  reflection: "Do you know how your product makes money, and which part of your system matters most to that?",

  next: {
    day: 9,
    title: "Each stakeholder needs a different answer from the architecture",
    connection: "Today was about the business that pays for the system. Tomorrow looks at all the groups who care about it.",
  },
});
