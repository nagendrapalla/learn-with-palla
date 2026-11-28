// Day 1 · Think like a Software Architect.
// Content only: the lesson engine (src/lesson-engine) renders this data. See schema.js for the shape.
// Based on the "Think Like a Software Architect" carousel, written up in our own words.

// ---------- One small shop, seen two ways ----------

const cell = { w: 186, h: 100, nodeW: 120, nodeH: 56 };

const moduleView = {
  id: "module",
  label: "Module view",
  concern: "Developers: which parts exist, who calls whom, and what each part promises.",
  cols: 4,
  rows: 1,
  cell,
  nodes: [
    {
      id: "ui", label: "React UI", kind: "ui", col: 0, row: 0,
      summary: "The screens a customer clicks through. It knows how to call the Order Service and nothing about how orders are stored or paid for.",
      responsibilities: ["Draw the catalogue, cart and checkout", "Call the Order Service", "Show the outcome to the customer"],
      hides: ["Component structure", "State handling", "Styling"],
    },
    {
      id: "order", label: "Order Service", kind: "service", col: 1, row: 0,
      summary: "Owns the idea of an order: what is being bought and what stage it has reached.",
      responsibilities: ["Check and price the cart", "Track the order's status", "Ask the Payment Service to charge"],
      exposes: ["POST /orders", "GET /orders/{id}"],
      hides: ["Validation rules", "Pricing logic"],
    },
    {
      id: "pay", label: "Payment Service", kind: "service", col: 2, row: 0,
      summary: "Takes care of money. Keeping this in one place means a change of payment approach touches one element.",
      responsibilities: ["Charge the customer", "Keep a record of every payment", "Make repeated requests safe"],
      exposes: ["charge(orderId, amount)"],
      hides: ["How the charge is made", "Retry rules"],
    },
    {
      id: "db", label: "Postgres", sublabel: "database", kind: "db", col: 3, row: 0,
      summary: "Durable storage. Who is allowed to read and write it is itself an architectural decision.",
      responsibilities: ["Store data durably", "Keep it consistent"],
      exposes: ["SQL, for the services that own it"],
      hides: ["Table design", "Indexes"],
    },
  ],
  edges: [
    { id: "e-ui-order", from: "ui", to: "order", label: "POST /orders" },
    { id: "e-order-pay", from: "order", to: "pay", label: "charge()" },
    { id: "e-pay-db", from: "pay", to: "db", label: "SQL" },
  ],
};

const deploymentView = {
  id: "deployment",
  label: "Deployment view",
  concern: "Operations: where the system runs, what faces the internet, and what must stay up.",
  cols: 4,
  rows: 1,
  cell,
  nodes: [
    { id: "browser", label: "Customer browser", kind: "actor", col: 0, row: 0, summary: "A device and network we do not control.", responsibilities: ["Runs the UI"] },
    { id: "lb", label: "Load balancer", kind: "infra", col: 1, row: 0, summary: "The front door: ends the secure connection and spreads traffic.", responsibilities: ["Terminate HTTPS", "Spread requests", "Skip unhealthy servers"] },
    { id: "app", label: "App servers", sublabel: "Order + Payment", kind: "infra", col: 2, row: 0, summary: "Several identical copies of the services, so one failure does not stop the shop.", responsibilities: ["Run the services", "Scale by adding copies"] },
    { id: "pg", label: "Managed Postgres", kind: "db", col: 3, row: 0, summary: "A database operated by a cloud provider. Backups are theirs; sizing and recovery plans are still ours.", responsibilities: ["Store data", "Back up and recover"] },
  ],
  edges: [
    { from: "browser", to: "lb", label: "HTTPS" },
    { from: "lb", to: "app", label: "HTTP" },
    { from: "app", to: "pg", label: "SQL" },
  ],
  groups: [
    { id: "net-public", label: "Public internet", nodes: ["browser", "lb"] },
    { id: "net-private", label: "Private network", nodes: ["app", "pg"] },
  ],
};

const shopSpec = {
  alt: "The same online shop shown in two views: modules for developers and deployment for operations",
  views: [moduleView, deploymentView],
  explanation:
    "One system, two pictures. ISO/IEC/IEEE 42010 calls these views: each answers the concerns of one group of stakeholders. Select an element, then read its blast radius.",
};

const flowSpec = { alt: "Module view of the shop, used to animate an order", ...moduleView };

const flowSteps = [
  { edge: "e-ui-order", title: "The customer presses Buy", text: "The UI sends the cart to the Order Service. It relies only on the published contract, never on how orders work inside." },
  { edge: "e-order-pay", title: "Payment is requested", text: "The Order Service asks the Payment Service to charge. It does not know how the money actually moves." },
  { edge: "e-pay-db", title: "The payment is recorded", text: "The Payment Service writes what it did to the database, so there is a trail for every charge." },
  { edge: "e-pay-db", dir: "reverse", title: "The database confirms", text: "The write is safely stored, and the Payment Service can answer with confidence." },
  { edge: "e-order-pay", dir: "reverse", title: "The result travels back", text: "The Order Service learns whether the payment worked, and nothing more than that." },
  { edge: "e-ui-order", dir: "reverse", title: "The customer sees the outcome", text: "Four elements, three relationships. Every one of them was a decision, and every boundary is a place where change can be contained." },
];

// ---------- Lesson ----------

export default {
  dayId: "arch-day-01",
  dayNumber: 1,
  chapterNumber: 1,
  title: "Think like a Software Architect",
  subtitle: "Chapter 1: What is architecture, really?",
  introduction:
    "Every system has an architecture, whether or not anyone chose it. This chapter gives you a working definition, a quick test for spotting it, and a picture of the person who looks after it.",
  whyItMatters:
    "A wrong colour is fixed in a minute. A wrong foundation can take a quarter. Knowing which is which is the first architectural skill.",
  estimatedDuration: "11 minutes",
  estimatedMinutes: 11,
  prerequisites: ["Basic programming experience", "A rough idea of how a web app works: UI, server, database"],
  learningObjectives: [
    { id: "o1", text: "Explain architecture as the important decisions that are hard to undo." },
    { id: "o2", text: "Use two questions to tell architecture from everyday design and code." },
    { id: "o3", text: "Describe a system as elements, relationships and public interfaces." },
    { id: "o4", text: "Say why architecture matters to teams and users, and what an architect does." },
  ],
  outcomes: ["Look at a system and point out which of its decisions are architectural."],

  sections: [
    // ---------------------------------------------------------------- 1
    {
      sectionId: "introduction",
      short: "Introduction",
      minutes: 1,
      title: "Introduction and learning objectives",
      description: "What this chapter covers and what you will be able to do afterwards.",
      blocks: [
        { type: "p", lead: true, text: "Open any codebase and you will find two kinds of change. Some you finish before lunch. Others need meetings, a migration plan and a lot of nerve. This chapter is about the second kind." },
        {
          type: "illustration", ref: "layers-of-change",
          title: "Three layers of a system",
          alt: "Three layers: UI details are easy to change, features and code are changeable, architecture decisions are hard to undo",
          caption: "Select a layer. The lower the layer, the more is built on top of it.",
        },
      ],
      keyTakeaways: ["Some changes are cheap and some are not. That gap is what architecture is about."],
      context: {
        terms: [{ term: "Architecture", definition: "The important decisions about a system's structure that are costly to change later." }],
        insights: ["A decision is important because of how much depends on it, not because it sounds technical."],
        related: ["Day 2: Architect roles", "Day 12: Architecture decision records"],
      },
      references: [
        { title: "“Who Needs an Architect?”", author: "Martin Fowler", year: "2003", note: "IEEE Software." },
      ],
    },

    // ---------------------------------------------------------------- 2
    {
      sectionId: "core-concept",
      short: "What it is",
      minutes: 3,
      title: "What architecture really is",
      description: "A definition, the standard behind it, and a test you can apply to any decision.",
      blocks: [
        {
          type: "definition", label: "In plain words", term: "Software architecture",
          text: "The decisions about a system's structure that you cannot cheaply reverse, because so much else gets built on top of them.",
          note: "It is not the code and it is not the framework. It is the set of choices everything else leans on.",
        },
        {
          type: "subsection", title: "The official view: ISO/IEC/IEEE 42010",
          blocks: [
            { type: "p", text: "The international standard for describing architectures turns that idea into four expectations:" },
            {
              type: "rows", items: [
                { title: "Fundamental", text: "Architecture is a basic property of every system, not an optional extra." },
                { title: "Environment", text: "It has to suit the surroundings the system will live in." },
                { title: "Description", text: "It is written down, showing how the system serves what its stakeholders need." },
                { title: "Views", text: "No single picture suits everyone, so each view answers one group's concerns. Operations want a deployment view; developers want a module view." },
              ],
            },
          ],
        },
        {
          type: "subsection", title: "Is it architecture?",
          blocks: [
            {
              type: "columns", columns: [
                { title: "Architecture", tone: "hot", style: "check", items: ["Choosing synchronous calls or asynchronous events", "How the database is structured", "A public API contract"] },
                { title: "Not architecture", style: "cross", items: ["The colour of a button", "A private field inside one class"] },
              ],
            },
            { type: "callout", tone: "idea", title: "The test", text: "Ask two questions: who else is affected, and how hard would it be to undo? Many people plus hard to undo means it is architecture." },
            {
              type: "decisionSimulator", title: "Try the test",
              intro: "Answer both questions for each change, then check.",
              scenarios: [
                { id: "s1", text: "Change the colour of the Buy button.", affects: false, hard: false, verdict: "implementation", explanation: "Nobody depends on a colour, and it is reversed in minutes." },
                { id: "s2", text: "Rename a private field inside one class.", affects: false, hard: false, verdict: "implementation", explanation: "It is invisible outside the class, and the compiler catches mistakes." },
                { id: "s3", text: "Choose between direct calls and asynchronous events between two services.", affects: true, hard: true, verdict: "architecture", explanation: "It shapes how both services behave under load and failure, and reversing it means rewriting both sides." },
                { id: "s4", text: "Decide how the database tables are structured for several services.", affects: true, hard: true, verdict: "architecture", explanation: "Every service that reads the data depends on its shape, and changing it later means migrating." },
                { id: "s5", text: "Publish a public API that outside partners will build against.", affects: true, hard: true, verdict: "architecture", explanation: "Partners now depend on the contract. You cannot change it without breaking them." },
              ],
            },
          ],
        },
      ],
      keyTakeaways: [
        "Architecture is the set of important decisions that are hard to undo.",
        "ISO/IEC/IEEE 42010 asks for it to be described in views, one per group of concerns.",
        "The test: who else is affected, and how hard is it to undo?",
      ],
      context: {
        terms: [
          { term: "Stakeholder", definition: "Anyone affected by the system or with a stake in it." },
          { term: "Concern", definition: "Something a stakeholder cares about, such as cost or security." },
          { term: "View", definition: "A picture of the architecture for one set of concerns." },
        ],
        insights: ["Architecture is relative: a decision is architectural for the people who depend on it."],
        related: ["Day 9: Stakeholders", "Day 10: Quality attributes", "Day 13: Diagrams (C4)"],
      },
      references: [
        { title: "ISO/IEC/IEEE 42010", author: "ISO/IEC/IEEE", year: "2022", note: "Software, systems and enterprise: architecture description." },
        { title: "Software Architecture in Practice", author: "Bass, Clements and Kazman", note: "Addison-Wesley." },
      ],
    },

    // ---------------------------------------------------------------- 3
    {
      sectionId: "internals",
      short: "How it works",
      minutes: 3,
      title: "How an architecture is described",
      description: "Three building blocks, one system in two views, and the contract idea.",
      blocks: [
        { type: "p", lead: true, text: "However large a system is, you can describe its architecture with three things: its parts, how those parts relate, and what each part offers the others." },
        {
          type: "rows", title: "The three building blocks", items: [
            { title: "Elements", text: "The parts you can name: a UI, services, a database." },
            { title: "Relationships", text: "Who calls whom, and where data flows." },
            { title: "Public interfaces", text: "What each element exposes. That is its contract; everything else stays private." },
          ],
        },
        { type: "diagram", spec: shopSpec },
        { type: "callout", tone: "tip", title: "Try this", text: "Select Postgres and read its blast radius, then switch to the deployment view. Same shop, two pictures." },
        {
          type: "illustration", ref: "contract-boundary",
          title: "Hide the internals, show the contracts",
          alt: "An Order Service with a public API on its edge and hidden internals inside",
          caption: "Changing an internal is free. Changing the contract is expensive.",
        },
        {
          type: "flow", spec: flowSpec, steps: flowSteps, title: "One order, step by step",
          explanation: "Each element knows its neighbour's contract and nothing more. That is what keeps most changes inside one element.",
        },
      ],
      keyTakeaways: [
        "Describe a system as elements, relationships and public interfaces.",
        "Hide the internals and show the contracts.",
        "Different stakeholders need different views of the same system.",
      ],
      context: {
        terms: [
          { term: "Element", definition: "A named part of the system, such as a service or database." },
          { term: "Relationship", definition: "A dependency or communication path between elements." },
          { term: "Interface", definition: "The promise an element makes to those that use it." },
          { term: "Blast radius", definition: "Everything that can be affected when one element changes." },
        ],
        insights: ["A boundary only counts if something enforces it. “Only this service touches this database” must be a rule, not a hope."],
        related: ["Day 13: C4 diagrams", "Day 21: Hexagonal architecture", "Day 25: Contract tests"],
      },
    },

    // ---------------------------------------------------------------- 4
    {
      sectionId: "trade-offs",
      short: "Why it matters",
      minutes: 2,
      title: "Why it matters, and who looks after it",
      description: "What good architecture buys you, how change spreads, and who it affects.",
      blocks: [
        {
          type: "benefits", title: "What good architecture gives you", items: [
            { icon: "target", title: "Qualities you can rely on", text: "It enables or blocks performance, security and the like." },
            { icon: "trend", title: "Problems seen early", text: "You can predict how the system will behave before the code exists." },
            { icon: "chat", title: "A shared language", text: "Business, QA, operations and developers talk about the same picture." },
            { icon: "refresh", title: "Small changes", text: "Most changes land on a single element." },
            { icon: "book", title: "Faster onboarding", text: "Newcomers learn the structure, not the whole codebase." },
          ],
        },
        {
          type: "illustration", ref: "change-buckets",
          title: "Change is inevitable",
          alt: "A grid of nine elements showing how many are affected by a small, medium or architectural change",
          caption: "Every change falls into one of three buckets. A good design keeps most of them in the first two.",
        },
        {
          type: "illustration", ref: "stakeholder-map",
          title: "Many people depend on it",
          alt: "Architecture in the centre, direct readers in the inner ring and indirectly affected people in the outer ring",
          caption: "End users never see the diagrams, but they feel the architecture in speed, reliability and how quickly features arrive.",
        },
        { type: "callout", tone: "warning", title: "There is no silver bullet", text: "Every architecture trades one quality for another: security against performance, flexibility against simplicity. Good architects choose on purpose, for their context." },
        {
          type: "deeper", title: "More benefits, the architect's role and toolkit", minutes: 4,
          blocks: [
            {
              type: "rows", title: "Four more benefits", items: [
                { title: "Meets requirements", text: "Each requirement is turned into part of a design." },
                { title: "A reusable model", text: "You reuse decisions, not only code." },
                { title: "Implementation constraints", text: "It keeps developers from making choices that break the design." },
                { title: "Better estimates", text: "It drives how work is broken down, and so cost and effort. Estimate top-down from deliverables and bottom-up from tasks, and use both." },
              ],
            },
            {
              type: "cards", title: "More than a title", items: [
                { title: "A technical leader", tone: "hot", text: "Owns the architecture, its design and its documentation, and bridges management, customers and developers." },
                { title: "The accidental architect", text: "Someone who makes architecture decisions without the title. It happens when nobody owns the design." },
                { title: "Is the role right for you?", tone: "key", text: "You care about the software and everyone it serves, enjoy communicating, and like to learn and mentor." },
              ],
            },
            {
              type: "illustration", ref: "t-shape", title: "Senior developer and architect",
              alt: "A tall thin I shape for a senior developer and a T shape for an architect",
              caption: "Know why a solution will work, and why it will not.",
            },
            { type: "callout", tone: "warning", title: "Avoid the ivory tower", text: "Stay hands-on, teach rather than preach, and take feedback on your designs." },
            {
              type: "columns", title: "The architect's toolkit", columns: [
                { title: "Technical", tone: "hot", style: "squares", items: ["Quality attributes", "Patterns and trade-offs", "Cross-cutting concerns", "Performance and security", "DevOps and deployment", "Legacy integration"] },
                { title: "Non-technical", style: "squares", items: ["Leadership", "Mentoring", "Estimation", "Business domain", "Requirements", "Communication"] },
              ],
            },
            { type: "callout", tone: "tip", title: "Do not be overwhelmed", text: "The list is long. Real projects build it up over time." },
          ],
        },
      ],
      keyTakeaways: [
        "Good architecture gives reliable qualities, early insight, a shared language and small changes.",
        "Most changes should stay in one or a few elements.",
        "Many people depend on it, and end users feel it even though they never see it.",
      ],
      context: {
        terms: [
          { term: "Quality attribute", definition: "A property such as performance, security or availability." },
          { term: "Trade-off", definition: "Gaining one quality at the expense of another." },
          { term: "Accidental architect", definition: "Someone making architectural decisions without the title or the ownership." },
        ],
        insights: ["The same decision can be right for one business and wrong for another. Context decides."],
        related: ["Day 2: Architect roles", "Day 10: Quality attributes", "Day 11: Constraints and trade-offs"],
      },
      references: [
        { title: "“No Silver Bullet: Essence and Accident in Software Engineering”", author: "Frederick P. Brooks Jr.", year: "1986" },
      ],
    },

    // ---------------------------------------------------------------- 5
    {
      sectionId: "assessment",
      short: "Check yourself",
      minutes: 2,
      title: "Check yourself and recap",
      description: "Ten quick questions, the key points, and what comes next.",
      blocks: [
        { type: "assessment" },
        {
          type: "takeaways", title: "Key takeaways",
          items: [
            "Architecture is the set of important decisions that are hard to undo.",
            "To spot one, ask who else is affected and how hard it is to undo.",
            "Describe a system as elements, relationships and public interfaces, and hide the internals.",
            "Good architecture keeps most changes small and is felt by end users even though they never see it.",
            "There is no silver bullet: every choice trades one quality for another, and context decides.",
          ],
        },
        { type: "reflection", title: "Your turn" },
        { type: "nextDay" },
      ],
      context: {
        terms: [{ term: "Silver bullet", definition: "A single technique that solves every problem. Brooks argued in 1986 that none exists." }],
        insights: ["Retention comes from retrieval. Try the questions again in a week, without looking back."],
        related: ["Day 2: Architect roles in an organisation"],
      },
    },
  ],

  caseStudies: [],
  architectureDecisions: [],
  handsOnExercises: [],
  interviewQuestions: [],

  // ---------- Assessment ----------
  quizQuestions: [
    {
      id: "q1", level: "concept",
      prompt: "Which description fits software architecture best?",
      options: ["The code written in the first sprint", "The important decisions about structure that are hard to undo", "Whatever framework the team picked", "The diagrams kept in the wiki"],
      correct: 1,
      explanation: "Architecture is about the structural decisions that are costly to reverse. Code, frameworks and diagrams may relate to it, but none of them is the definition.",
    },
    {
      id: "q2", level: "concept",
      prompt: "Which of these is NOT an architectural concern?",
      options: ["Synchronous APIs versus asynchronous events", "How the database is structured", "The colour of a button", "A public API contract"],
      correct: 2,
      explanation: "A button colour affects nobody else and is undone in minutes. The other three shape how many parts of the system work together.",
    },
    {
      id: "q3", level: "concept",
      prompt: "Which three things are the building blocks for describing an architecture?",
      options: ["Classes, methods and tests", "Elements, relationships and public interfaces", "Frontend, backend and database", "Requirements, design and code"],
      correct: 1,
      explanation: "The parts, how they relate, and what each one exposes. That is enough to describe a system of any size.",
    },
    {
      id: "q4", level: "concept",
      prompt: "Why does ISO/IEC/IEEE 42010 describe an architecture through views?",
      options: ["To make documentation longer", "Different stakeholders need different pictures of the same system", "Because it requires exactly four diagrams", "Because views make the system faster"],
      correct: 1,
      explanation: "Each view answers the concerns of one group, for example deployment for operations and modules for developers.",
    },
    {
      id: "q5", level: "concept",
      prompt: "What does “hide the internals, show the contracts” ask of an element?",
      options: ["Publish all its code", "Expose a stable public interface and keep everything else private so it can change freely", "Never change its interface", "Hide its existence from other teams"],
      correct: 1,
      explanation: "Others depend on the contract. If the inside stays private, it can change without anyone noticing.",
    },
    {
      id: "q6", level: "scenario",
      prompt: "Which view serves this concern?",
      scenario: "An operations engineer asks where the system runs and what must stay up.",
      options: ["The module view", "The deployment view", "The source-code view", "None: operations do not need a view"],
      correct: 1,
      explanation: "The deployment view shows where the system runs and what faces the internet. The module view answers a developer's questions.",
    },
    {
      id: "q7", level: "scenario",
      prompt: "Which bucket does this change fall into?",
      scenario: "A team renames a field in a public API, and every consumer breaks.",
      options: ["One element", "A few elements", "An architectural change: many elements depended on that contract", "None: it is just a bug"],
      correct: 2,
      explanation: "A public contract is something many others rely on, so changing it spreads widely. That is why contracts deserve the most care.",
    },
    {
      id: "q8", level: "scenario",
      prompt: "What does this describe?",
      scenario: "Nobody owns the design of a system, yet developers keep making structural decisions.",
      options: ["A technical leader", "The accidental architect", "An ivory tower", "A senior developer"],
      correct: 1,
      explanation: "When nobody owns the design, decisions still get made, by whoever happens to be there. That is the accidental architect.",
    },
    {
      id: "q9", level: "advanced",
      prompt: "Why do end users “feel” the architecture even though they never see a diagram?",
      options: ["Diagrams are shown in the app", "It determines qualities they experience: speed, reliability and how quickly new features arrive", "Architecture sets the colours", "They do not feel it at all"],
      correct: 1,
      explanation: "Qualities such as speed and reliability come from structural decisions, and so does how fast the team can ship changes.",
    },
    {
      id: "q10", level: "advanced",
      prompt: "What does “no silver bullet” mean for architecture?",
      options: ["One best architecture exists for everything", "Each choice gains one quality at the cost of another, so the right answer depends on context", "Architecture is not worth the effort", "Only the newest technology works"],
      correct: 1,
      explanation: "Qualities pull against each other, such as security and performance. Architects weigh them for a particular business, rather than apply one universal answer.",
    },
  ],

  reflectionQuestions: [
    { id: "r1", prompt: "What is the biggest architecture decision you have seen on a project? Who was affected by it, and how hard would it be to undo?" },
  ],

  nextDayPreview: {
    day: 2,
    title: "Every architect role answers a different question",
    connection:
      "Today covered what architecture is. Tomorrow looks at the people around it: the different architect roles inside an organisation.",
  },
};
