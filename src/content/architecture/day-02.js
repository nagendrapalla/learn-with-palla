// Day 2 · Every architect role answers a different question.
// Based on the "Architecture inside an organization" carousel, written up in our own words.
import { makeLesson, N, E, scene, step, q } from "./_kit.js";

const roles = scene({
  label: "One new app",
  concern: "Seven architects look at the same new application and each ask a different question.",
  cols: 3,
  rows: 3,
  nodes: [
    N("ent", "Enterprise", "actor", 0, 0, "Looks across every system in the company.", ["Sets the technical direction", "Keeps designs in line with the big picture"]),
    N("sol", "Solution", "actor", 1, 0, "Turns the requirements of one project into an architecture.", ["Works with analysts and product owners", "Picks technologies"]),
    N("appa", "Application", "actor", 2, 0, "Owns the design of one or more applications.", ["Stays close to the team", "Reviews designs and code"]),
    N("data", "Data / Info", "actor", 0, 1, "Organises data for the system, and information for people.", ["Data models and backups", "How users find information"]),
    N("app", "New app", "service", 1, 1, "The system everyone is looking at.", ["Gets designed, built and run"]),
    N("infra", "Infrastructure", "actor", 2, 1, "Designs what software runs on.", ["Servers, network, storage", "Capacity and redundancy"]),
    N("sec", "Security", "actor", 0, 2, "Designs protection in from the start.", ["Assess, design, test, learn"]),
    N("cloud", "Cloud", "actor", 1, 2, "Decides how the company uses the cloud.", ["Provider and model", "Migration and governance"]),
  ],
  edges: [
    E("app", "ent", "strategy"),
    E("app", "sol", "requirements"),
    E("app", "appa", "build"),
    E("app", "data", "data"),
    E("app", "infra", "load"),
    E("app", "sec", "attack"),
    E("app", "cloud", "hosting"),
  ],
});

const steps = [
  step("app", "ent", "Enterprise asks: does it fit our strategy?", "The enterprise architect checks the new app against the direction of the whole company, not just this project."),
  step("app", "sol", "Solution asks: does the design meet the requirements?", "The solution architect makes sure what is being built answers what the business asked for."),
  step("app", "appa", "Application asks: how is it built, reviewed and delivered?", "The application architect stays with the team through development, reviewing designs and code."),
  step("app", "data", "Data and information ask: where does the data live, and can users find it?", "One role organises the data for the system. The other organises information so people can find it."),
  step("app", "infra", "Infrastructure asks: can the servers and network handle the load?", "Great code on weak infrastructure is still a weak system."),
  step("app", "sec", "Security asks: how could it be attacked?", "Security is designed in from the start, not bolted on at the end."),
  step("app", "cloud", "Cloud asks: should it run in the cloud, and how?", "The cloud architect chooses the provider and the model, and plans any migration."),
];

export default makeLesson({
  day: 2,
  week: 1,
  title: "Every architect role answers a different question",
  subtitle: "Week 1: Software architect roles in an organisation",
  introduction:
    "“Architect” is not one job. It is a family of roles, each looking at the system from a different distance. This lesson tells them apart and shows why it matters to know which one to ask.",
  whyItMatters:
    "When nobody knows which architect owns which decision, work either waits or gets decided twice.",
  objectives: [
    "Name the seven common architect roles and what each one looks after.",
    "Match a question to the role that should answer it.",
    "Explain why a technically perfect design can still fail inside an organisation.",
  ],
  outcomes: ["Know who to ask for each kind of architecture question."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "A payment team wants to add a new way to pay. They ask who decides how it fits the existing systems, and two architects give two different answers. The team waits. Nobody did anything wrong: nobody had written down which decisions belong to whom." },
      { type: "callout", tone: "idea", title: "The idea", text: "Architects differ by zoom level and by focus. The titles matter less than knowing which decisions each person owns." },
    ],
    keyTakeaways: ["Architect roles differ by zoom level, and the useful thing to know is who owns which decision."],
    context: {
      terms: [{ term: "Architect role", definition: "A set of architecture decisions someone is responsible for, whatever their job title." }],
      insights: ["Titles differ from company to company. Ask what a person decides, not what their badge says."],
      related: ["Day 1: What architecture is", "Day 9: Stakeholders"],
    },
  },

  core: {
    title: "Seven roles, one family",
    description: "What shapes an architect's work, and how the seven roles group together.",
    blocks: [
      {
        type: "definition", label: "In plain words", term: "Architect roles",
        text: "Different architects look at the same software at different zoom levels, from the whole company down to one application, or at one concern such as data or security.",
        note: "A technically perfect design can still fail if it ignores the business around it.",
      },
      {
        type: "list", style: "numbered", title: "Four things in the organisation shape every architect's work",
        items: ["Business goals and objectives", "Stakeholders", "Project management", "Company processes"],
      },
      {
        type: "columns", title: "Two ways to group the roles", columns: [
          { title: "By scope", tone: "hot", style: "squares", items: ["Enterprise", "Solution", "Application"] },
          { title: "By focus", style: "squares", items: ["Data and information", "Infrastructure", "Security", "Cloud"] },
        ],
      },
      {
        type: "analogy", title: "A city", text: "Think of a city. Someone plans the whole city, someone designs a district, someone designs one building.",
        fromLabel: "In the city", toLabel: "In the company",
        pairs: [["City planner", "Enterprise architect"], ["Designer of one district", "Solution architect"], ["Designer of one building", "Application architect"]],
        limit: "Data, infrastructure, security and cloud are not bigger or smaller. They are specialists every building needs, like plumbing, power and locks.",
      },
      {
        type: "decisionTree", title: "Whom should you ask?",
        intro: "Answer yes or no to find the role that owns the question.",
        start: "a",
        nodes: {
          a: { question: "Is it about company-wide direction, policy or reuse across many systems?", yes: "r1", no: "b" },
          b: { question: "Is it about turning one project's requirements into a design?", yes: "r2", no: "c" },
          c: { question: "Is it about how one application is structured, built and reviewed?", yes: "r3", no: "d" },
          d: { question: "Is it about data models, backup or how users find information?", yes: "r4", no: "e" },
          e: { question: "Is it about servers, networks, storage or capacity?", yes: "r5", no: "f" },
          f: { question: "Is it about defending the system against attack?", yes: "r6", no: "r7" },
          r1: { result: { title: "Enterprise architect", text: "They keep technology and business strategy moving together across the whole organisation." } },
          r2: { result: { title: "Solution architect", text: "They turn requirements into an architecture for one solution, and bridge enterprise and application architects." } },
          r3: { result: { title: "Application architect", text: "They own the design of the application and stay close to the team that builds it." } },
          r4: { result: { title: "Data or information architect", text: "Data architects organise data for the system. Information architects organise information for people." } },
          r5: { result: { title: "Infrastructure architect", text: "They design the foundation every application stands on: servers, network, storage and facilities." } },
          r6: { result: { title: "Security architect", text: "They design controls that protect systems and data, test them, and learn from every incident." } },
          r7: { result: { title: "Cloud architect", text: "They decide how the organisation uses the cloud, from provider choice to governance." } },
        },
      },
    ],
    keyTakeaways: [
      "Roles group by scope (enterprise, solution, application) and by focus (data, infrastructure, security, cloud).",
      "The business around the system shapes what every architect does.",
    ],
    context: {
      terms: [
        { term: "Enterprise architect", definition: "Sets technical direction for the whole organisation." },
        { term: "Solution architect", definition: "Designs how systems fit together for one project." },
        { term: "Application architect", definition: "Owns the design of one or more applications." },
      ],
      insights: ["The roles overlap, and in small companies one person often wears several of them."],
      related: ["Day 8: The business behind the system", "Day 9: Stakeholders"],
    },
    references: [{ title: "Software Architect's Handbook", author: "Joseph Ingeno", year: "2018", note: "Packt. Chapter on architecture in an organisation." }],
  },

  how: {
    title: "One new app, seven questions",
    description: "Watch each role look at the same system and ask something different.",
    blocks: [
      { type: "p", lead: true, text: "The easiest way to tell the roles apart is by their questions. Step through what each one asks when a new app arrives." },
      { type: "flow", spec: { alt: "A new app in the centre with seven architect roles around it", ...roles }, steps, title: "Each role asks its own question", explanation: "Good architecture is a team sport: every question needs an answer before the system ships." },
      {
        type: "rows", title: "What each role looks after", items: [
          { title: "Enterprise", text: "Technical direction, policies, reuse, and mentoring other architects." },
          { title: "Solution", text: "Requirements into design, technology choices, and reusing patterns across projects." },
          { title: "Application", text: "Involved in every development step, reviews, and alignment with company strategy." },
          { title: "Data and information", text: "Database design and backups on one side; usability and findability on the other." },
          { title: "Infrastructure", text: "Servers, network, storage and facilities, watching load, latency and redundancy." },
          { title: "Security", text: "Assess, design, test and learn, plus awareness programmes, because people are part of the system." },
          { title: "Cloud", text: "Provider and model, migration, governance and service-level agreements." },
        ],
      },
    ],
    keyTakeaways: ["Each role is defined by the question it answers.", "Every question needs an owner before the system ships."],
    context: {
      terms: [
        { term: "SLA", definition: "Service-level agreement: what a provider promises about uptime and support." },
        { term: "Governance", definition: "The rules and checks that keep many teams using a technology consistently." },
      ],
      insights: ["A concern nobody owns is a concern nobody checks."],
      related: ["Day 10: Quality attributes", "Day 13: C4 diagrams"],
    },
  },

  why: {
    title: "Why it matters, and how roles get staffed",
    description: "What goes wrong when ownership is vague, and the three common ways to organise.",
    blocks: [
      {
        type: "cards", title: "Three ways organisations staff the roles", items: [
          { title: "One person, several roles", tone: "hot", text: "Common in smaller teams. It works if that person knows which hat they are wearing." },
          { title: "One owner per role", text: "Clear ownership, at the price of hand-offs between people." },
          { title: "A shared architecture team", text: "A group covers the roles together, which needs regular syncing." },
        ],
      },
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "A title tells you what someone decides.", reality: "Without decisions attached, a title is just a label. Write down who owns what." },
          { myth: "An architect can design alone and hand it over.", reality: "A design nobody built with the developers tends not to match what they can build." },
          { myth: "The architect is simply the most senior coder.", reality: "The job adds business context, stakeholders and communication on top of technical depth." },
        ],
      },
      {
        type: "deeper", title: "More on data, security and cloud", minutes: 3,
        blocks: [
          {
            type: "columns", title: "Data architect and information architect", columns: [
              { title: "Data architect: faces the database", tone: "hot", style: "squares", items: ["Database design and data models", "Data security", "Backup, archiving and recovery", "Performance"] },
              { title: "Information architect: faces the user", style: "squares", items: ["How easy it is to use", "Usability testing, with UX designers", "How users find information"] },
            ],
          },
          {
            type: "rows", title: "A security architect in four verbs", items: [
              { title: "Assess", text: "Security assessments, vulnerability testing and gap analysis." },
              { title: "Design", text: "Controls that protect systems and data." },
              { title: "Test", text: "Checks that the controls actually work." },
              { title: "Learn", text: "Post-incident analysis after every breach or attack." },
            ],
          },
          {
            type: "cards", title: "Three cloud models", items: [
              { title: "SaaS", text: "Use the finished software." },
              { title: "PaaS", text: "Build on a ready platform." },
              { title: "IaaS", text: "Rent the raw infrastructure." },
            ],
          },
        ],
      },
    ],
    keyTakeaways: ["A role is useful only when everyone knows which decisions it owns.", "Good architecture is a team sport."],
    context: {
      terms: [
        { term: "SaaS", definition: "Software as a service: you use finished software." },
        { term: "PaaS", definition: "Platform as a service: you build on a ready platform." },
        { term: "IaaS", definition: "Infrastructure as a service: you rent servers, storage and network." },
      ],
      insights: ["The same decision can sit with different roles in different companies. What matters is that it sits somewhere."],
      related: ["Day 7: Risk management", "Day 9: Stakeholders"],
    },
  },

  recap: [
    "Architect roles differ by zoom level (enterprise, solution, application) and by focus (data, infrastructure, security, cloud).",
    "Titles vary between companies, so find out which decisions each person owns.",
    "Each role answers a different question about the same system.",
    "The business around the system shapes the architect's work, and a perfect design can still fail if it ignores that.",
    "A role is only useful when everyone knows which decisions it owns.",
  ],

  quiz: [
    q("concept", "What mainly separates the enterprise, solution and application architect?", ["The programming language they use", "The zoom level they work at", "The size of their salary", "Whether they write code"], 1, "They look at the same software at different distances: the whole company, one solution, or one application."),
    q("concept", "Which role keeps technology and business strategy moving together across the whole company?", ["Enterprise architect", "Application architect", "Information architect", "Cloud architect"], 0, "That is the enterprise architect's job: the big picture across every system."),
    q("concept", "What is the difference between a data architect and an information architect?", ["There is none", "One organises data for the system, the other organises information for people", "One works on paper, one on code", "One is for cloud, one for on-premises"], 1, "The data architect faces the database. The information architect faces the user, and how easily they find what they need."),
    q("concept", "Which of these does an infrastructure architect design?", ["Servers, network elements, storage and facilities", "Button colours", "Sales targets", "Test cases"], 0, "They design the foundation every application stands on."),
    q("concept", "What does SaaS mean in the cloud models?", ["Rent raw infrastructure", "Build on a ready platform", "Use finished software", "Sell software as a service to partners only"], 2, "SaaS is the finished software. PaaS is the platform and IaaS is the raw infrastructure."),
    q("scenario", "What is the best fix?", ["Ask the newest architect to decide", "Write down which decisions each role owns", "Remove one architect", "Delay the payment feature"], 1, "The roles were fine. The missing piece was a clear owner for each kind of decision.", "A payment team asks who decides how a new payment flow fits existing systems. Two architects give two different answers."),
    q("scenario", "Which role is asking this question?", ["Cloud architect", "Enterprise architect", "Infrastructure architect", "Solution architect"], 2, "Capacity, load and redundancy are infrastructure concerns.", "In a launch review someone asks: “Can the servers and network handle the load?”"),
    q("scenario", "Is this a problem in itself?", ["Yes: one person must never hold several roles", "No: one person can play several roles, as long as everyone knows who decides what", "Yes: it breaks the standard", "No, but only for startups with no customers"], 1, "The roles overlap and titles differ by company. Ownership of decisions is what matters.", "In a small company, one person acts as solution architect, application architect and security architect."),
    q("advanced", "Why can a technically perfect design still fail?", ["Because technology is unreliable", "Because it can ignore the business goals, stakeholders, projects and processes around it", "Because architects design too slowly", "It cannot fail if it is technically perfect"], 1, "Architecture serves an organisation. A design that ignores that context is solving the wrong problem."),
    q("advanced", "Why does an application architect stay close to the team?", ["To control them", "To be involved in every development step, review designs and code, and keep the build aligned with the design", "Because they are not allowed to work alone", "To avoid talking to other architects"], 1, "Staying close is how a design survives contact with real code."),
  ],

  reflection: "Which architect role does your team need most right now, and who in your organisation plays it today?",

  next: {
    day: 3,
    title: "Agile changes when you design, not whether you design",
    connection: "Today looked at who makes architecture decisions. Tomorrow looks at when: how Waterfall and Agile change the timing of design.",
  },
});
