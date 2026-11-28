// Day 28 · Split the code, not the deployment.
// Based on the "The modular monolith" slides, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const walls = scene({
  label: "One app, walls inside",
  concern: "Orders reaches Billing only through its public interface. A build check enforces the wall.",
  cols: 3,
  rows: 2,
  nodes: [
    N("orders", "Orders", "service", 0, 0, "A module with its own logic and data.", ["Calls Billing only through its door"]),
    N("api", "Public API", "doc", 1, 0, "getInvoiceTotal(orderId): the one door into Billing.", ["Stays the same when the inside changes"], { sublabel: "the door" }),
    N("billing", "Billing", "service", 2, 0, "A module that owns its invoices and its rules.", ["Can change inside freely"]),
    N("tables", "Invoices", "db", 2, 1, "Billing's private table. Its column amount became total.", ["Private to Billing"], { sublabel: "private table" }),
    N("check", "Build check", "shield", 0, 1, "Fails the build if Orders reaches past the public interface.", ["Runs on every build", "ArchUnit, for Java"]),
  ],
  edges: [E("orders", "api", "calls"), E("api", "billing", "delegates"), E("billing", "tables", "owns"), E("check", "orders", "guards")],
});

const steps = [
  step("orders", "api", "Orders calls the one door", "Billing offers getInvoiceTotal(orderId) as its public interface. Its tables and internal classes stay private to Billing."),
  step("billing", "tables", "Billing renames a column inside", "amount becomes total, and Billing updates getInvoiceTotal to match. Orders still calls getInvoiceTotal(orderId), so Orders does not change."),
  step("check", "orders", "A reach past the wall fails the build", "If someone in Orders reads the invoices table anyway, the build fails. The change stays inside Billing, and the wall is checked at build time.", { fail: ["orders"] }),
];

export default makeArticle({
  day: 28,
  week: 5,
  title: "Split the code, not the deployment",
  subtitle: "Week 5: The modular monolith",
  introduction:
    "A modular monolith is one app, deployed as one unit, split inside into modules with clear walls. This lesson shows how the walls work, how they are enforced, and where this sits between a tangled app and microservices.",
  whyItMatters:
    "Many teams split into services to get clean boundaries, then find the boundaries were the missing part.",
  objectives: [
    "Define a modular monolith: modules, public interfaces and private data.",
    "Explain how a build check enforces the walls.",
    "Compare it with a big ball of mud and with microservices.",
  ],
  outcomes: ["Say whether your own app has walls, or only folders."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "A shop is one app. The Orders part reads Billing's invoices table directly with SELECT amount. Billing renames the column amount to total. Billing's own tests pass. Orders still asks for amount, so it fails at checkout." },
      { type: "callout", tone: "idea", title: "The idea", text: "Billing assumed its tables were private. Orders assumed it could read them. Nothing in the app said which was true. Draw the walls inside one app before you put a network in between." },
    ],
    keyTakeaways: ["A boundary nobody enforces is only a hope."],
    context: {
      terms: [{ term: "Monolith", definition: "An app you deploy as one piece." }],
      insights: ["Billing's tests only check Billing's code, so they cannot see that Orders broke."],
      related: ["Day 16: Bounded contexts", "Day 23: Coupling and cohesion"],
    },
  },

  core: {
    title: "One app with walls inside",
    description: "What makes it modular, and how it compares with the alternatives.",
    blocks: [
      {
        type: "definition", label: "In plain words", term: "Modular monolith",
        text: "Monolith means you deploy it as one piece. Modular means it is split into parts. Each module owns its own logic and its own data, and other modules may call only its public interface, never its tables.",
        note: "A module can change inside, as long as its public interface stays the same.",
      },
      {
        type: "comparison", title: "Three ways to organise one system",
        columns: [{ id: "m", label: "Big ball of mud" }, { id: "mm", label: "Modular monolith" }, { id: "ms", label: "Microservices" }],
        rows: [
          { label: "Shape", values: { m: "One app where anything calls anything", mm: "One app, modules with walls", ms: "Separate apps over the network" } },
          { label: "Deploys", values: { m: "One", mm: "One", ms: "Many" } },
          { label: "Boundaries", values: { m: "None", mm: "Checked at build time", ms: "Enforced by the network" } },
        ],
        guidance: [{ when: "Walls inside one app", choose: "are cheaper to run than walls on the network." }],
      },
    ],
    keyTakeaways: ["Each module has a public interface and private data.", "One deploy, but with real boundaries."],
    context: {
      terms: [{ term: "Public interface", definition: "The small set of operations a module offers to others." }],
      insights: ["You can later move a module into its own service, because its edges are already clear."],
      related: ["Day 29: Microservices"],
    },
  },

  how: {
    title: "One door per module",
    description: "How the wall is built and checked.",
    blocks: [
      { type: "flow", spec: { alt: "Orders reaching Billing through a public interface, with a build check", ...walls }, steps, title: "The rename stays inside Billing", explanation: "Same app, same deployment. The rename now fails the build instead of production." },
      {
        type: "callout", tone: "tip", title: "Tooling", text: "Architecture tests, such as ArchUnit for Java, can run the check on every build.",
      },
    ],
    keyTakeaways: ["The door is a small public interface.", "A build check fails when someone goes around it."],
    context: {
      terms: [{ term: "Architecture test", definition: "An automated test of structure, such as “Orders must not import Billing's internals”." }],
      insights: ["A rule that no build checks is a hope."],
      related: ["Day 25: Contract tests"],
    },
  },

  why: {
    title: "Why it matters, and when to use it",
    description: "Three ways teams get this wrong, and who it fits.",
    blocks: [
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "Folders that look like modules are modules.", reality: "If anything can call anything, they are only folders." },
          { myth: "Modules can share tables freely.", reality: "Shared tables turn walls into suggestions." },
          { myth: "Keep the rules in a wiki.", reality: "A rule no build checks is a hope." },
          { myth: "Cut many tiny modules early.", reality: "Every extra boundary is one more interface to maintain." },
        ],
      },
      {
        type: "decisionTree", title: "Does this fit your system?",
        start: "a",
        nodes: {
          a: { question: "Do separate teams need to deploy their own parts on their own schedule?", yes: "r1", no: "b" },
          b: { question: "Do you want clear boundaries without running many services?", yes: "r2", no: "r3" },
          r1: { result: { title: "Consider splitting a module into a service", text: "Only when it needs its own deploy. Day 29 covers the cost.", tone: "tip" } },
          r2: { result: { title: "A modular monolith fits", text: "One team or a few own the app, you want one simple deploy and one place to debug, and you are still learning where the boundaries belong. Start here." } },
          r3: { result: { title: "Keep it simple", text: "A small app may not need walls yet. Add them as it grows.", tone: "warning" } },
        },
      },
      {
        type: "deeper", title: "How are the parts of your main app separated?", minutes: 1,
        blocks: [{ type: "list", items: ["Modules with public APIs.", "Folders only.", "Anything can call anything."] }],
      },
    ],
    keyTakeaways: ["Draw the walls inside one app before you put a network in between."],
    context: {
      terms: [{ term: "Big ball of mud", definition: "An app where anything calls anything." }],
      insights: ["Split a module into a service only when it needs its own deploy."],
      related: ["Day 29: Microservices and their real costs"],
    },
  },

  recap: [
    "A modular monolith is one app, deployed as one piece, split into modules with walls.",
    "Each module has a public interface and private data.",
    "A build check, such as an architecture test, enforces the walls.",
    "It sits between a tangled app and microservices, and is cheaper to run than a network.",
    "Start here, and split a module into a service only when it needs its own deploy.",
  ],

  quiz: [
    q("concept", "What does “modular monolith” mean?", ["Many services, many deploys", "One app deployed as one piece, split into modules with clear walls", "A tangled app", "A cloud function"], 1, "Monolith is how it is deployed; modular is how it is split."),
    q("concept", "What may other modules call?", ["Any of its classes", "Only its public interface, never its tables", "Its tables directly", "Nothing at all"], 1, "Each module owns its logic and its data."),
    q("concept", "What enforces the walls?", ["A wiki page", "A build check that fails when a module reaches past the interface", "Code review only", "Trust"], 1, "Architecture tests such as ArchUnit run on every build."),
    q("concept", "Where does a modular monolith sit?", ["Between a tangled app and microservices", "Beyond microservices", "Instead of tests", "Only for startups"], 0, "Walls inside one app are cheaper to run than walls on the network."),
    q("concept", "What does a big ball of mud mean?", ["A well-organised app", "One app where anything calls anything", "A database", "A microservice"], 1, "There are no boundaries to enforce."),
    q("scenario", "Why did Orders fail?", ["Billing's tests failed", "Orders read Billing's table, which Billing considered private, and nothing in the app said who was right", "The build was slow", "The database was down"], 1, "A public interface plus a build check would have turned this into a build failure.", "Billing renames the column amount to total. Billing's tests pass, but Orders fails at checkout."),
    q("scenario", "What does this tell you?", ["The modules are fine", "The walls are only suggestions: shared tables break the boundary", "Tables are modules", "Nothing"], 1, "Modules should not share tables.", "Two modules share tables freely."),
    q("scenario", "What should the team do?", ["Split into microservices now", "Draw clear module boundaries first, and split a module only when it needs its own deploy", "Do nothing", "Delete a module"], 1, "Jumping to microservices to fix a boundary problem is a mistake.", "A team with a tangled app wants clean boundaries."),
    q("advanced", "Why does a rule in a wiki not protect a boundary?", ["Wikis are slow", "A rule that no build checks is a hope", "Wikis are insecure", "Nobody writes wikis"], 1, "Automation is what makes a wall a wall."),
    q("advanced", "Why is a modular monolith a good place to learn where boundaries belong?", ["It is faster", "Moving a boundary is cheap inside one app, and once a network is in between it is costly", "It has fewer tests", "It needs no design"], 1, "Boundaries are hard to move once a network sits in the middle."),
  ],

  reflection: "How are the parts of your main app separated: modules with public APIs, folders only, or anything can call anything?",

  next: {
    day: 29,
    title: "Every service adds a call that can fail",
    connection: "Today drew walls inside one app. Tomorrow covers what happens when those walls become network calls: microservices and their costs.",
  },
});
