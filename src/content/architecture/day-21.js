// Day 21 · Test your business logic without a database.
// Based on the "Hexagonal and clean architecture" carousel, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const hexagon = scene({
  label: "Rules in the middle, tools at the edges",
  concern: "The pricing rules ask for what they need through ports. Adapters connect real tools, or fakes in tests.",
  cols: 3,
  rows: 4,
  nodes: [
    N("domain", "Pricing rules", "service", 0, 1, "Plain code that holds the business rules. It knows nothing about databases, the web or queues.", ["Delivery fee and discounts", "No database code"], { sublabel: "the domain" }),
    N("repo", "Order repo", "doc", 1, 0, "A port named OrderRepository: an interface in the domain's own words, with save and find.", ["Named after what the domain needs"], { sublabel: "port" }),
    N("dist", "Distance", "doc", 1, 2, "A port named DistanceProvider: how far is it from the restaurant to the customer?", ["Never names a maps provider"], { sublabel: "port" }),
    N("db", "Database", "db", 2, 0, "Production: stores orders in the real database.", ["Implements OrderRepository"], { sublabel: "adapter" }),
    N("mem", "In-memory", "infra", 2, 1, "Tests: keeps orders in memory, so no database is needed.", ["Implements OrderRepository"], { sublabel: "test adapter" }),
    N("maps", "Maps", "external", 2, 2, "Production: calls the real maps service.", ["Implements DistanceProvider"], { sublabel: "adapter" }),
    N("fake", "Fake", "infra", 2, 3, "Tests: returns a fixed distance instantly.", ["Implements DistanceProvider"], { sublabel: "test adapter" }),
  ],
  edges: [
    E("domain", "repo", "needs"), E("domain", "dist", "needs"),
    E("repo", "db", "prod"), E("repo", "mem", "test"),
    E("dist", "maps", "prod"), E("dist", "fake", "test"),
  ],
});

const steps = [
  step("domain", "repo", "The rules ask through a port", "The order asks for an OrderRepository, with save and find. It never names a database."),
  step("domain", "dist", "A second port for distance", "The delivery fee needs a distance. The rules ask a DistanceProvider and never mention a maps service."),
  step("repo", "db", "In production: a database adapter", "One adapter per technology, kept outside the domain, connects the port to the real database."),
  step("repo", "mem", "In a test: an in-memory adapter", "Swap in a fake for the same port, without touching the rules. The test runs in milliseconds, with no database and no network."),
  step("dist", "maps", "The same idea for the maps service", "Production calls the real service through its own adapter. Tests use a fake that returns a fixed distance."),
];

export default makeArticle({
  day: 21,
  week: 3,
  title: "Test your business logic without a database",
  subtitle: "Week 3: Hexagonal and clean architecture",
  introduction:
    "Hexagonal architecture, also called ports and adapters, and clean architecture share one idea: business logic sits in the middle and does not depend on frameworks, databases or outside services. This lesson shows how the pieces fit, and a two-question test for your own design.",
  whyItMatters:
    "When business rules call the database and the network directly, every test needs both. Tests get slow and flaky, and changing a tool means touching the rules.",
  objectives: [
    "Explain the domain, ports and adapters, and which way dependencies point.",
    "Say how a fake adapter makes business rules testable in milliseconds.",
    "Run a two-question test on your own design.",
  ],
  outcomes: ["Tell whether the tools have leaked into your business rules."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "Picture a food delivery app where the delivery-fee code reads from the database and calls a maps service inside the same function. Testing one fee rule needs a running database and a network connection. Tests are slow and flaky, so people stop running them." },
      { type: "callout", tone: "idea", title: "The idea", text: "The business rules were mixed with the tools they used, so you could not test one without the other. Keep the business rules in the middle and the tools at the edges." },
    ],
    keyTakeaways: ["Rules mixed with tools cannot be tested, or changed, on their own."],
    context: {
      terms: [{ term: "Ports and adapters", definition: "Another name for hexagonal architecture: the domain talks through ports, and adapters connect them to tools." }],
      insights: ["Rules that call an ORM, a web framework and a payment API directly make even a simple test need a database and a network."],
      related: ["Day 19: Aggregates", "Day 22: SOLID", "Day 25: Contract tests"],
    },
  },

  core: {
    title: "The domain in the middle",
    description: "What ports and adapters are, and how clean architecture says the same thing.",
    blocks: [
      {
        type: "definition", label: "In plain words", term: "Hexagonal architecture",
        text: "The domain sits in the middle and knows nothing about databases, web or queues. Everything else depends on it, never the reverse.",
        note: "Food delivery: pricing and discount rules live in the domain, with no database code.",
      },
      {
        type: "columns", title: "Port and adapter", columns: [
          { title: "Port: what the domain needs", tone: "hot", style: "squares", items: ["An interface in the domain's own words", "PaymentGateway, with a charge operation", "OrderRepository, with save and find"] },
          { title: "Adapter: how a tool fits a port", style: "squares", items: ["One adapter per technology, outside the domain", "A database adapter and an in-memory one for the same port", "Swap them without touching the rules"] },
        ],
      },
      {
        type: "decisionSimulator", title: "Inside the middle, or at the edge?",
        intro: "Sort each piece of a delivery app.",
        questions: [{ key: "rule", label: "Is it a business rule that would exist whichever tools you use?" }],
        verdicts: { domain: { label: "In the domain", text: "Plain code, no tools." }, adapter: { label: "At the edge", text: "An adapter that connects a tool to a port." } },
        table: { T: "domain", F: "adapter" },
        legend: true,
        scenarios: [
          { id: "s1", text: "“Orders over 500 rupees get free delivery.”", rule: true, verdict: "domain", explanation: "A rule of the business. It stays the same whichever database or framework you use." },
          { id: "s2", text: "An SQL query that loads an order from Postgres.", rule: false, verdict: "adapter", explanation: "It is how one tool fits the OrderRepository port." },
          { id: "s3", text: "An HTTP call to a maps provider for the distance.", rule: false, verdict: "adapter", explanation: "It belongs in an adapter behind the DistanceProvider port." },
          { id: "s4", text: "The discount calculation for a coupon.", rule: true, verdict: "domain", explanation: "Business logic. It should be testable with no tools running." },
        ],
      },
    ],
    keyTakeaways: ["The domain depends on nothing; ports are its own words; adapters are outside.", "Dependencies point inward only."],
    context: {
      terms: [
        { term: "Port", definition: "An interface, written in the domain's words, that says what the domain needs." },
        { term: "Adapter", definition: "Code that fits a tool to a port, kept outside the domain." },
        { term: "Domain", definition: "The business rules, as plain code." },
      ],
      insights: ["Clean architecture says the same in rings: entities and use cases in the centre, frameworks and databases at the edge."],
      related: ["Day 19: Entities and aggregates"],
    },
  },

  how: {
    title: "Swapping an adapter",
    description: "One port, two adapters: the real one and a fake.",
    blocks: [
      { type: "flow", spec: { alt: "Pricing rules with two ports, each with a production adapter and a test adapter", ...hexagon }, steps, title: "Ports, and the adapters that fit them", explanation: "In a test, give the pricing rules a fake DistanceProvider. They run in milliseconds, with no database and no network." },
      {
        type: "rows", title: "Clean architecture, in rings", items: [
          { title: "Centre", text: "Entities and use cases: the business rules." },
          { title: "Edge", text: "Frameworks, databases and other tools." },
          { title: "Rule of thumb", text: "Source code dependencies point inward only." },
        ],
      },
    ],
    keyTakeaways: ["A port can have a real adapter and a fake one.", "Tests use the fake, production uses the real one."],
    context: {
      terms: [{ term: "Fake", definition: "A simple stand-in for a tool, used in tests." }],
      insights: ["Swapping the adapter does not change the rules."],
      related: ["Day 24: TDD", "Day 26: Refactoring"],
    },
  },

  why: {
    title: "Why it matters, and the test for your design",
    description: "Two questions, and where this goes wrong.",
    blocks: [
      {
        type: "checklist", id: "hex-test", title: "A quick test for your design",
        intro: "Tick what is true of your own system. Yes to both means the boundary is working. Otherwise, tools have leaked in.",
        items: ["I can run the business rules with no database or network.", "I can swap a provider by writing one new adapter."],
      },
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "Name the port after the tool, such as PostgresOrderRepository.", reality: "Then the domain still knows the database. Name ports after what the domain needs." },
          { myth: "Framework classes in the business code are fine.", reality: "Framework classes leaking into the rules tie them to the framework." },
          { myth: "Add layers and interfaces everywhere.", reality: "For a small app, or code that will never change, extra layers cost more than they give." },
        ],
      },
      { type: "callout", tone: "warning", title: "Do not put the rules in the adapters", text: "If business rules live inside an adapter, they are tied to a tool again, and cannot be tested without it." },
    ],
    keyTakeaways: ["Keep the business rules in the middle and the tools at the edges."],
    context: {
      terms: [{ term: "Leak", definition: "A tool-specific detail appearing inside the domain." }],
      insights: ["Yes to both questions: the boundary is working."],
      related: ["Day 22: SOLID, dependency inversion"],
    },
  },

  recap: [
    "Hexagonal and clean architecture put business logic in the middle, independent of frameworks, databases and outside services.",
    "A port is an interface in the domain's words; an adapter fits a tool to it.",
    "A fake adapter lets rules run in milliseconds, with no database or network.",
    "Source code dependencies point inward only.",
    "Ask: can I run the rules with no tools, and swap a provider with one new adapter?",
  ],

  quiz: [
    q("concept", "What is a port?", ["A network port number", "An interface, in the domain's own words, that says what the domain needs", "A database connection", "A server"], 1, "For example PaymentGateway or OrderRepository."),
    q("concept", "What is an adapter?", ["A power cable", "Code outside the domain that fits a tool to a port", "A new business rule", "A type of test"], 1, "One adapter per technology, kept outside the domain."),
    q("concept", "Which way do dependencies point?", ["Outward, from the domain to the tools", "Inward, towards the domain", "Both ways", "There is no rule"], 1, "The domain depends on nothing; everything else depends on it."),
    q("concept", "What does clean architecture put in the centre?", ["Frameworks", "Entities and use cases", "The database", "The user interface"], 1, "Frameworks and databases are at the edge."),
    q("concept", "Which name is better for a port?", ["PostgresOrderRepository", "OrderRepository", "SqlOrders", "OrdersTable"], 1, "A port is named after what the domain needs, not the tool."),
    q("scenario", "What is the problem?", ["The maps service is slow", "The business rules are mixed with the tools they use, so one cannot be tested without the other", "The database is too large", "The tests are too short"], 1, "A port plus a fake adapter makes the fee rule testable in milliseconds.", "Testing one delivery-fee rule needs a running database and a network connection."),
    q("scenario", "What should the team do?", ["Write one new adapter for the new provider", "Rewrite the domain", "Edit every rule", "Wait for the old provider"], 0, "The domain talks to a port, so only the adapter changes.", "A team wants to swap its maps provider for another."),
    q("scenario", "What does this tell you?", ["Nothing", "The boundary is leaking: the domain still knows the database", "The database is fast", "The class is well named"], 1, "Ports should be named after what the domain needs.", "A class named PostgresOrderRepository is used directly in the domain."),
    q("advanced", "Why can adding interfaces everywhere be a mistake?", ["Interfaces are illegal", "For simple code that will never change, every extra layer is more to read and maintain", "They make code faster", "They break tests"], 1, "Use the boundary where it pays: around tools that change or slow tests."),
    q("advanced", "Why is it a problem to put business rules inside an adapter?", ["Adapters are slow", "The rules become tied to a tool again and cannot be tested without it", "Adapters cannot hold code", "It breaks naming rules"], 1, "The point is to keep rules free of tools."),
  ],

  reflection: "Can you test your business logic without a database? How long would the test take?",

  next: {
    day: 22,
    title: "Make change cheaper with SOLID",
    connection: "Today kept business rules apart from tools. Tomorrow looks at five habits that keep code cheap to change, including the one behind ports and adapters.",
  },
});
