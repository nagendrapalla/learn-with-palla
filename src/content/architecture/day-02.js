// Day 2 · Every architect role answers a different question.
// An article-style lesson (see src/lesson-engine/ArticleLesson.jsx), like Day 1.
// Based on the "Architecture inside an organization" carousel, written up in our own words.
import { q } from "./_kit.js";
import { withPractice } from "./_article.js";

const quiz = [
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
];

export default withPractice({
  layout: "article",
  dayId: "arch-day-02",
  dayNumber: 2,
  chapterNumber: 1,
  title: "Every architect role answers a different question",
  subtitle: "Week 1: Software architect roles in an organisation",
  introduction:
    "“Architect” is not one job. It is a family of roles, each looking at the system from a different distance. This lesson tells them apart and shows why it matters to know which one to ask.",
  whyItMatters: "When nobody knows which architect owns which decision, work either waits or gets decided twice.",
  estimatedDuration: "11 minutes",
  estimatedMinutes: 11,
  prerequisites: ["Day 1 of this course helps, but is not required"],
  learningObjectives: [
    { id: "o1", text: "Name the seven common architect roles and what each one looks after." },
    { id: "o2", text: "Match a question to the role that should answer it." },
    { id: "o3", text: "Explain why a technically perfect design can still fail inside an organisation." },
  ],
  outcomes: ["Know who to ask for each kind of architecture question."],

  sections: [
    // ---------------------------------------------------------------- 1
    {
      sectionId: "introduction",
      short: "Introduction",
      minutes: 1,
      title: "Introduction",
      blocks: [
        { type: "p", lead: true, text: "A payment team wants to add a new way to pay. They ask who decides how it fits the existing systems, and two architects give two different answers. The team waits. Nobody did anything wrong: nobody had written down which decisions belong to whom." },
        {
          type: "figure", ref: "unclear",
          alt: "A payment team asks who decides, and two architects give different answers",
          caption: "Two good architects, two answers, and no owner.",
        },
        { type: "aside", title: "The idea", text: "Architects differ by zoom level and by focus. The titles matter less than knowing which decisions each person owns." },
      ],
    },

    // ---------------------------------------------------------------- 2
    {
      sectionId: "core-concept",
      short: "Seven roles",
      minutes: 3,
      title: "Seven roles, one family",
      blocks: [
        {
          type: "quote", term: "Architect roles",
          text: "Different architects look at the same software at different zoom levels, from the whole company down to one application, or at one concern such as data or security.",
          note: "A technically perfect design can still fail if it ignores the business around it.",
        },
        { type: "h3", text: "What shapes an architect's work" },
        { type: "p", text: "Four things in the organisation shape every architect's work:" },
        { type: "list", style: "numbered", items: ["Business goals and objectives", "Stakeholders", "Project management", "Company processes"] },
        { type: "h3", text: "Two ways to group the roles" },
        {
          type: "pair", columns: [
            { title: "By scope", style: "bullets", items: ["Enterprise", "Solution", "Application"] },
            { title: "By focus", style: "bullets", items: ["Data and information", "Infrastructure", "Security", "Cloud"] },
          ],
        },
        { type: "p", text: "Think of a city. Someone plans the whole city (the enterprise architect), someone designs a district (the solution architect), and someone designs one building (the application architect). Data, infrastructure, security and cloud are not bigger or smaller. They are specialists every building needs, like plumbing, power and locks." },
        {
          type: "figure", ref: "scopes",
          alt: "Three nested boxes: an enterprise architect looks at the whole company, a solution architect at one project, an application architect at one application",
          caption: "Scope: the same software at three zoom levels.",
        },
      ],
      references: [
        { title: "Software Architect's Handbook", author: "Joseph Ingeno", year: "2018", note: "Packt. Chapter on architecture in an organisation." },
      ],
    },

    // ---------------------------------------------------------------- 3
    {
      sectionId: "internals",
      short: "Seven questions",
      minutes: 3,
      title: "One new app, seven questions",
      blocks: [
        { type: "p", lead: true, text: "The easiest way to tell the roles apart is by their questions. When a new app arrives, each role looks at it and asks something different." },
        {
          type: "figure", ref: "specialists",
          alt: "A new app in the middle with four specialists around it: data, infrastructure, security and cloud",
          caption: "Focus: specialists that every application needs.",
        },
        {
          type: "verdicts", title: "Whom should you ask?", items: [
            { text: "Does it fit the company's strategy?", tag: "Enterprise", why: "Technical direction, policies, reuse, and mentoring other architects." },
            { text: "Does the design meet what the business asked for?", tag: "Solution", why: "Requirements into design, technology choices, and reusing patterns across projects." },
            { text: "How is it built, reviewed and delivered?", tag: "Application", why: "Involved in every development step, reviews, and alignment with company strategy." },
            { text: "Where does the data live, and can users find it?", tag: "Data / info", why: "Database design and backups on one side; usability and findability on the other." },
            { text: "Can the servers and network handle the load?", tag: "Infrastructure", why: "Servers, network, storage and facilities, watching load, latency and redundancy." },
            { text: "How could it be attacked?", tag: "Security", why: "Assess, design, test and learn, plus awareness programmes, because people are part of the system." },
            { text: "Should it run in the cloud, and how?", tag: "Cloud", why: "Provider and model, migration, governance and service-level agreements." },
          ],
        },
        { type: "aside", title: "Every question needs an owner", text: "Great code on weak infrastructure is still a weak system, and security bolted on at the end is a weak defence. Good architecture is a team sport: every question needs an answer before the system ships." },
      ],
    },

    // ---------------------------------------------------------------- 4
    {
      sectionId: "trade-offs",
      short: "Why it matters",
      minutes: 2,
      title: "Why it matters, and how roles get staffed",
      blocks: [
        { type: "p", text: "Organisations staff these roles in three common ways:" },
        {
          type: "list", items: [
            { title: "One person, several roles", text: "Common in smaller teams. It works if that person knows which hat they are wearing." },
            { title: "One owner per role", text: "Clear ownership, at the price of hand-offs between people." },
            { title: "A shared architecture team", text: "A group covers the roles together, which needs regular syncing." },
          ],
        },
        { type: "h3", text: "Common mistakes" },
        {
          type: "list", items: [
            { title: "Believing a title tells you what someone decides", text: "Without decisions attached, a title is just a label. Write down who owns what." },
            { title: "Designing alone and handing it over", text: "A design nobody built with the developers tends not to match what they can build." },
            { title: "Treating the architect as the most senior coder", text: "The job adds business context, stakeholders and communication on top of technical depth." },
          ],
        },
        { type: "aside", title: "The takeaway", text: "A role is useful only when everyone knows which decisions it owns. In small companies one person often wears several roles, and that is fine as long as the owner of each decision is clear." },
        {
          type: "more", title: "More on data, security and cloud", minutes: 3, blocks: [
            { type: "h3", text: "Data architect and information architect" },
            {
              type: "pair", columns: [
                { title: "Data architect: faces the database", style: "bullets", items: ["Database design and data models", "Data security", "Backup, archiving and recovery", "Performance"] },
                { title: "Information architect: faces the user", style: "bullets", items: ["How easy it is to use", "Usability testing, with UX designers", "How users find information"] },
              ],
            },
            { type: "h3", text: "A security architect in four verbs" },
            {
              type: "list", items: [
                { title: "Assess", text: "Security assessments, vulnerability testing and gap analysis." },
                { title: "Design", text: "Controls that protect systems and data." },
                { title: "Test", text: "Checks that the controls actually work." },
                { title: "Learn", text: "Post-incident analysis after every breach or attack." },
              ],
            },
            { type: "h3", text: "Three cloud models" },
            {
              type: "list", items: [
                { title: "SaaS", text: "Use the finished software." },
                { title: "PaaS", text: "Build on a ready platform." },
                { title: "IaaS", text: "Rent the raw infrastructure." },
              ],
            },
          ],
        },
      ],
    },

    // ---------------------------------------------------------------- 5
    {
      sectionId: "assessment",
      short: "Check yourself",
      minutes: 2,
      title: "Recap and quiz",
      blocks: [
        {
          type: "takeaways", title: "Key takeaways",
          items: [
            "Architect roles differ by zoom level (enterprise, solution, application) and by focus (data, infrastructure, security, cloud).",
            "Titles vary between companies, so find out which decisions each person owns.",
            "Each role answers a different question about the same system.",
            "The business around the system shapes the architect's work, and a perfect design can still fail if it ignores that.",
            "A role is only useful when everyone knows which decisions it owns.",
          ],
        },
        { type: "assessment" },
        { type: "reflection" },
        { type: "nextDay" },
      ],
    },
  ],

  caseStudies: [],
  architectureDecisions: [],
  handsOnExercises: [],
  interviewQuestions: [],

  quizQuestions: quiz.map((item, i) => ({ id: `q${i + 1}`, ...item })),

  reflectionQuestions: [{ id: "r1", prompt: "Which architect role does your team need most right now, and who in your organisation plays it today?" }],

  nextDayPreview: {
    day: 3,
    title: "Agile changes when you design, not whether you design",
    connection: "Today looked at who makes architecture decisions. Tomorrow looks at when: how Waterfall and Agile change the timing of design.",
  },
});
