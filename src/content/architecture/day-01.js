// Day 1 · Think like a Software Architect.
// An article-style lesson: the engine renders it with the article layout (see src/lesson-engine/ArticleLesson.jsx).
// Based on the "Think Like a Software Architect" carousel, written up in our own words.
// Block types used here: p, h3, list, quote, aside, figure, pair, verdicts, more, takeaways, reflection.

import { withPractice } from "./_article.js";

export default withPractice({
  layout: "article",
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
      title: "Introduction",
      blocks: [
        { type: "p", lead: true, text: "Open any codebase and you will find two kinds of change. Some you finish before lunch. Others need meetings, a migration plan and a lot of nerve. This chapter is about the second kind." },
        {
          type: "figure", ref: "layers",
          alt: "Three layers: UI details are easy to change, features and code are changeable, architecture decisions are hard to undo",
          caption: "The lower the layer, the more is built on top of it.",
        },
      ],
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
      blocks: [
        {
          type: "quote", term: "Software architecture",
          text: "The decisions about a system's structure that you cannot cheaply reverse, because so much else gets built on top of them.",
          note: "It is not the code and it is not the framework. It is the set of choices everything else leans on.",
        },
        { type: "h3", text: "The official view" },
        { type: "p", text: "The international standard for describing architectures, ISO/IEC/IEEE 42010, turns that idea into four expectations:" },
        {
          type: "list", items: [
            { title: "Fundamental", text: "Architecture is a basic property of every system, not an optional extra." },
            { title: "Environment", text: "It has to suit the surroundings the system will live in." },
            { title: "Description", text: "It is written down, showing how the system serves what its stakeholders need." },
            { title: "Views", text: "No single picture suits everyone, so each view answers one group's concerns. Operations want a deployment view; developers want a module view." },
          ],
        },
        { type: "h3", text: "Is it architecture?" },
        {
          type: "pair", columns: [
            { title: "Architecture", style: "check", items: ["Choosing synchronous calls or asynchronous events", "How the database is structured", "A public API contract"] },
            { title: "Not architecture", style: "cross", items: ["The colour of a button", "A private field inside one class"] },
          ],
        },
        { type: "p", text: "To tell the two apart, ask two questions: who else is affected, and how hard would it be to undo? Many people plus hard to undo means it is architecture." },
        {
          type: "figure", ref: "test",
          alt: "A grid of who is affected against how hard it is to undo: a button colour and a private field are in the easy corner, a public API contract and database structure are in the architecture corner",
          caption: "Both answers high: architecture.",
        },
        {
          type: "verdicts", title: "Try the test", items: [
            { text: "Change the colour of the Buy button.", why: "Nobody depends on a colour, and it is reversed in minutes." },
            { text: "Rename a private field inside one class.", why: "It is invisible outside the class, and the compiler catches mistakes." },
            { text: "Choose between direct calls and asynchronous events between two services.", architecture: true, why: "It shapes how both services behave under load and failure, and reversing it means rewriting both sides." },
            { text: "Decide how the database tables are structured for several services.", architecture: true, why: "Every service that reads the data depends on its shape, and changing it later means migrating." },
            { text: "Publish a public API that outside partners will build against.", architecture: true, why: "Partners now depend on the contract. You cannot change it without breaking them." },
          ],
        },
      ],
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
      blocks: [
        { type: "p", lead: true, text: "However large a system is, you can describe its architecture with three things: its parts, how those parts relate, and what each part offers the others." },
        {
          type: "figure", ref: "parts",
          alt: "A UI calls an Order Service through its public interface, and the Order Service uses a Postgres database",
        },
        {
          type: "list", items: [
            { title: "Elements", text: "The parts you can name: a UI, services, a database." },
            { title: "Relationships", text: "Who calls whom, and where data flows." },
            { title: "Public interfaces", text: "What each element exposes. That is its contract; everything else stays private." },
          ],
        },
        { type: "h3", text: "One system, several views" },
        { type: "p", text: "Take a small online shop: a React UI, an Order Service, a Payment Service and a Postgres database. Developers want to know which parts exist and who calls whom. Operations want to know where it runs and what faces the internet. It is the same shop, drawn twice." },
        {
          type: "figure", ref: "views",
          alt: "The same shop as a module view with UI, Order and Payment, and as a deployment view with a load balancer, app servers and a database",
          caption: "Each view answers the concerns of one group of stakeholders.",
        },
        { type: "h3", text: "Hide the internals, show the contracts" },
        { type: "p", text: "Each element shows the others only its public interface, its contract, and keeps the rest private. Changing an internal is free. Changing the contract is expensive, because everyone who depends on it is affected." },
        {
          type: "figure", ref: "contract",
          alt: "An Order Service with a public API on its edge and hidden internals inside; consumers reach it only through the API",
          caption: "Consumers go through the contract, never around it.",
        },
        { type: "p", text: "Follow one order through the shop. The UI sends the cart to the Order Service, which asks the Payment Service to charge, which records the payment in the database. The result travels back the same way. That is four elements and three relationships, and every boundary is a place where change can be contained." },
        { type: "aside", title: "A boundary only counts if something enforces it", text: "“Only this service touches this database” must be a rule, not a hope." },
      ],
    },

    // ---------------------------------------------------------------- 4
    {
      sectionId: "trade-offs",
      short: "Why it matters",
      minutes: 2,
      title: "Why it matters, and who looks after it",
      blocks: [
        { type: "p", text: "Good architecture earns its keep in five ways:" },
        {
          type: "list", items: [
            { title: "Qualities you can rely on", text: "It enables or blocks performance, security and the like." },
            { title: "Problems seen early", text: "You can predict how the system will behave before the code exists." },
            { title: "A shared language", text: "Business, QA, operations and developers talk about the same picture." },
            { title: "Small changes", text: "Most changes land on a single element." },
            { title: "Faster onboarding", text: "Newcomers learn the structure, not the whole codebase." },
          ],
        },
        { type: "p", text: "Change is inevitable, so it helps to sort it. A change touches one element, a few elements, or the structure itself. A good design keeps most changes in the first two." },
        { type: "h3", text: "Many people depend on it" },
        { type: "p", text: "Developers, operations, QA and the teams that integrate with you read the architecture directly. Managers, analysts, domain experts and end users are affected by it. End users never see the diagrams, but they feel the architecture in speed, reliability and how quickly features arrive." },
        {
          type: "figure", ref: "stakeholders",
          alt: "Architecture in the centre, direct readers in the inner ring and indirectly affected people in the outer ring",
          caption: "Inner ring: direct readers. Outer ring: indirectly affected.",
        },
        { type: "aside", title: "There is no silver bullet", text: "Every architecture trades one quality for another: security against performance, flexibility against simplicity. Good architects choose on purpose, for their context." },
        {
          type: "more", title: "More benefits, the architect's role and toolkit", minutes: 4, blocks: [
            { type: "h3", text: "Four more benefits" },
            {
              type: "list", items: [
                { title: "Meets requirements", text: "Each requirement is turned into part of a design." },
                { title: "A reusable model", text: "You reuse decisions, not only code." },
                { title: "Implementation constraints", text: "It keeps developers from making choices that break the design." },
                { title: "Better estimates", text: "It drives how work is broken down, and so cost and effort. Estimate top-down from deliverables and bottom-up from tasks, and use both." },
              ],
            },
            { type: "h3", text: "More than a title" },
            {
              type: "list", items: [
                { title: "A technical leader", text: "Owns the architecture, its design and its documentation, and bridges management, customers and developers." },
                { title: "The accidental architect", text: "Someone who makes architecture decisions without the title. It happens when nobody owns the design." },
                { title: "A good fit", text: "You care about the software and everyone it serves, enjoy communicating, and like to learn and mentor." },
              ],
            },
            {
              type: "figure", ref: "tshape", size: "xs",
              alt: "A tall thin shape for a senior developer and a T shape for an architect",
              caption: "Know why a solution will work, and why it will not.",
            },
            { type: "aside", title: "Avoid the ivory tower", text: "Stay hands-on, teach rather than preach, and take feedback on your designs." },
            { type: "h3", text: "The architect's toolkit" },
            {
              type: "pair", columns: [
                { title: "Technical", style: "bullets", items: ["Quality attributes", "Patterns and trade-offs", "Cross-cutting concerns", "Performance and security", "DevOps and deployment", "Legacy integration"] },
                { title: "Non-technical", style: "bullets", items: ["Leadership", "Mentoring", "Estimation", "Business domain", "Requirements", "Communication"] },
              ],
            },
            { type: "p", text: "The list is long, so do not be overwhelmed. Real projects build it up over time." },
          ],
        },
      ],
      references: [
        { title: "“No Silver Bullet: Essence and Accident in Software Engineering”", author: "Frederick P. Brooks Jr.", year: "1986" },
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
            "Architecture is the set of important decisions that are hard to undo.",
            "To spot one, ask who else is affected and how hard it is to undo.",
            "Describe a system as elements, relationships and public interfaces, and hide the internals.",
            "Good architecture keeps most changes small and is felt by end users even though they never see it.",
            "There is no silver bullet: every choice trades one quality for another, and context decides.",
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
});
