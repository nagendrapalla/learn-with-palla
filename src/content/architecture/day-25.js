// Day 25 · Both services pass their tests. They still fail when they meet.
// Based on the "Contract testing" slides, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const contract = scene({
  label: "A contract between two services",
  concern: "The caller writes down what it needs. The provider checks its code against it on every build.",
  cols: 3,
  rows: 1,
  nodes: [
    N("checkout", "Checkout", "ui", 0, 0, "The consumer: it calls POST /orders.", ["Writes down what it expects"], { sublabel: "consumer" }),
    N("contract", "Contract", "doc", 1, 0, "For POST /orders with a customerId and amount, expect an orderId and a status of CREATED.", ["Endpoint", "What is sent", "What should come back"]),
    N("order", "Order Service", "service", 2, 0, "The provider: it checks its code against the contract on every build.", ["Runs the check in its pipeline"], { sublabel: "provider" }),
  ],
  edges: [E("checkout", "contract", "expects"), E("order", "contract", "verifies")],
});

const steps = [
  step("checkout", "contract", "The caller writes the agreement down", "For POST /orders with a customerId and amount, I expect an orderId and a status of CREATED."),
  step("order", "contract", "The provider checks itself against it", "The Order Service runs the check every time it builds. Pact is a common tool for sharing and checking these contracts."),
  step("order", "contract", "The rename fails the build", "The Order team renames orderStatus to status. The contract check fails in their pipeline, and they fix it, or talk to Checkout, before anything ships.", { fail: ["order"] }),
];

export default makeArticle({
  day: 25,
  week: 4,
  title: "Both services pass their tests. They still fail when they meet",
  subtitle: "Week 4: Testing strategy and contract tests",
  introduction:
    "Each team tests its own side, and nobody tests whether the two sides agree. A contract test writes the agreement down and checks it automatically. This lesson covers how, and where it fits among other kinds of test.",
  whyItMatters:
    "Independent deployment needs independent confidence. Without it, passing tests can still hide a break that appears in production.",
  objectives: [
    "Explain what a contract is and who writes it in the consumer-driven approach.",
    "Place contract tests among unit, integration and end-to-end tests.",
    "Say when contract tests are worth the effort.",
  ],
  outcomes: ["Decide whether a pair of services in your system needs a contract test."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "Checkout calls the Order Service with POST /orders, and both have green unit tests. The Order team renames the field orderStatus to status. Both test suites still pass. In production, Checkout asks for orderStatus, gets status, and breaks." },
      { type: "callout", tone: "idea", title: "The idea", text: "Each team tested its own assumption. Nobody tested whether the two assumptions match. A contract writes the agreement down, and a failing test says when a change breaks it." },
    ],
    keyTakeaways: ["Green tests on both sides do not prove the two sides agree."],
    context: {
      terms: [{ term: "Contract test", definition: "A check that a service still gives its callers what they expect." }],
      insights: ["Each service tests only itself, not the agreement between them."],
      related: ["Day 24: TDD", "Day 29: Microservices"],
    },
  },

  core: {
    title: "A contract writes the agreement down",
    description: "What it says, and who writes it.",
    blocks: [
      {
        type: "definition", label: "In plain words", term: "Contract",
        text: "A plain description of what one service expects from another: which endpoint it calls, what it sends, and what should come back (fields, types and status codes).",
        note: "If a change breaks the agreement, a test fails.",
      },
      {
        type: "comparison", title: "Who writes it: the consumer-driven way",
        columns: [{ id: "c", label: "Consumer (Checkout)" }, { id: "p", label: "Provider (Order Service)" }],
        rows: [
          { label: "Says", values: { c: "For POST /orders with a customerId and amount, I expect an orderId and a status of CREATED.", p: "I will check my code against that every time I build." } },
          { label: "Does", values: { c: "Writes down what it needs. The caller goes first.", p: "Runs the check in its own pipeline." } },
        ],
      },
      {
        type: "decisionTree", title: "Do you need contract tests?",
        start: "a",
        nodes: {
          a: { question: "Do different teams own the caller and the API?", yes: "b", no: "r2" },
          b: { question: "Do the services deploy on their own schedules?", yes: "r1", no: "r2" },
          r1: { result: { title: "Contract tests pay off", text: "Independent deployment needs independent confidence. Several callers using one API is the best fit." } },
          r2: { result: { title: "Probably not yet", text: "One team owning both sides, and deploying together, can often rely on a shared environment or integration tests.", tone: "tip" } },
        },
      },
    ],
    keyTakeaways: ["The caller writes down what it needs; the provider checks against it.", "Contract tests pay off when teams ship on their own schedules."],
    context: {
      terms: [
        { term: "Consumer", definition: "The service that calls an API." },
        { term: "Provider", definition: "The service that offers the API." },
      ],
      insights: ["Consumer-driven means the caller says what it needs."],
      related: ["Day 16: Context maps and contracts"],
    },
  },

  how: {
    title: "In the pipeline",
    description: "The same rename, now caught at build time.",
    blocks: [
      { type: "flow", spec: { alt: "Checkout, a contract and the Order Service that verifies it", ...contract }, steps, title: "Now the rename fails the build", explanation: "The conversation happens at build time, not in production." },
      {
        type: "rows", title: "Each kind of test asks a different question", items: [
          { title: "Unit", text: "Is my own logic right?" },
          { title: "Integration", text: "Do I work with my database and queues?" },
          { title: "Contract", text: "Will the services that call me still understand me?" },
          { title: "End-to-end", text: "Does the whole user journey work?" },
        ],
      },
    ],
    keyTakeaways: ["Contract tests add one more layer, not a replacement.", "They fail the provider's build, before release."],
    context: {
      terms: [{ term: "Pipeline", definition: "The automated steps that build, test and release code." }],
      insights: ["Pact is a common tool for sharing and checking contracts."],
      related: ["Day 24: TDD"],
    },
  },

  why: {
    title: "Why it matters, and where it goes wrong",
    description: "Three ways teams get this wrong.",
    blocks: [
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "A schema check is the whole job.", reality: "A contract also covers behaviour and status codes." },
          { myth: "Write contracts, but never check the provider.", reality: "An unchecked contract is only a wish." },
          { myth: "Let contracts stay as they are.", reality: "An old contract protects an old API. Keep them current." },
          { myth: "A shared test environment is enough.", reality: "It is often out of date, and detects breaks late." },
        ],
      },
      { type: "callout", tone: "tip", title: "Worth it when", text: "Different teams own the caller and the API and deploy on their own schedules. It pays off most in microservices where several callers use one API." },
      {
        type: "deeper", title: "How does your team check API compatibility?", minutes: 1,
        blocks: [{ type: "list", items: ["Contract tests.", "A shared integration environment.", "We find out after release."] }],
      },
    ],
    keyTakeaways: ["Independent deployment needs independent confidence."],
    context: {
      terms: [{ term: "Compatibility", definition: "Whether a change keeps working for the callers that exist today." }],
      insights: ["Contracts are most useful when API changes are frequent and mistakes are costly."],
      related: ["Day 28: Modular monolith"],
    },
  },

  recap: [
    "Passing tests on both sides do not prove the two sides agree.",
    "A contract writes the agreement down: the endpoint, what is sent, what comes back.",
    "In consumer-driven contract testing, the caller writes what it needs and the provider checks it on every build.",
    "Unit, integration, contract and end-to-end tests each ask a different question.",
    "Contracts pay off when different teams deploy on their own schedules.",
  ],

  quiz: [
    q("concept", "What does a contract test check?", ["That a service still gives its callers what they expect", "That a service is fast", "That code is tidy", "That tests run in parallel"], 0, "It tests the agreement between the two services."),
    q("concept", "Who writes the contract in the consumer-driven approach?", ["The provider alone", "The team that calls the API", "A third party", "Operations"], 1, "The caller says what it needs."),
    q("concept", "Where does the provider run the contract check?", ["Never", "In its own pipeline, on every build", "Only before a big release", "In production"], 1, "A rename then fails the build, not production."),
    q("concept", "Which question does a contract test answer?", ["Is my own logic right?", "Will the services that call me still understand me?", "Does the whole user journey work?", "Do I work with my database?"], 1, "Unit tests check logic, integration tests check databases and queues, end-to-end tests check the journey."),
    q("concept", "Which tool is mentioned for sharing and checking contracts?", ["Pact", "ArchUnit", "OpenTelemetry", "Kafka"], 0, "Pact is a common tool for this."),
    q("scenario", "Why did production break?", ["The Order team made a mistake", "Each team tested its own assumption, and nobody tested whether the two matched", "The network failed", "Checkout had a bug in its own logic"], 1, "A contract would have failed the Order team's build.", "The Order team renamed orderStatus to status. Both test suites passed, but Checkout broke in production."),
    q("scenario", "Are contract tests likely to pay off?", ["Yes: different teams, independent deployment, frequent API changes", "No: never", "Only for databases", "Only for monoliths"], 0, "That is the best fit.", "Several teams call one API and deploy on their own schedules."),
    q("scenario", "What is the problem?", ["Nothing", "An unchecked contract is only a wish: the provider never verifies it", "Contracts are too long", "The consumer wrote it"], 1, "The provider must run the check in its build.", "A team writes contracts but the Order Service never runs them."),
    q("advanced", "Why is a shared integration environment often not enough?", ["It is too fast", "It is often out of date and finds breaks late", "It has no database", "It cannot run tests"], 1, "A contract check runs on every build, before release."),
    q("advanced", "Why does the caller write the contract first?", ["Callers are more senior", "The caller knows what it really needs, so the provider does not guess", "It is a legal rule", "It reduces tests"], 1, "That keeps the contract tied to real usage."),
  ],

  reflection: "How does your team check API compatibility between services: contract tests, a shared environment, or after release?",

  next: {
    day: 26,
    title: "Small steps make refactoring safe",
    connection: "Today covered making sure two services agree. Tomorrow covers changing code safely inside one service, in small steps.",
  },
});
