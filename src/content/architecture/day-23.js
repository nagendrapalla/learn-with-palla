// Day 23 · Parts that change together belong together.
// Based on the "Coupling and cohesion" carousel, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const pricing = scene({
  label: "One home for the discount rule",
  concern: "Cart, Checkout and Invoice all ask Pricing for the price, so the rule lives in one place.",
  cols: 3,
  rows: 2,
  nodes: [
    N("cart", "Cart", "ui", 0, 0, "Shows the total while shopping.", ["Asks Pricing"]),
    N("checkout", "Checkout", "service", 1, 0, "Charges the customer.", ["Asks Pricing"]),
    N("invoice", "Invoice", "doc", 2, 0, "Prints the final amount.", ["Asks Pricing"]),
    N("pricing", "Pricing", "gear", 1, 1, "Holds every discount rule, and nothing else.", ["High cohesion: only price rules live here", "A small, stable interface"]),
  ],
  edges: [E("cart", "pricing", "asks price"), E("checkout", "pricing", "asks price"), E("invoice", "pricing", "asks price")],
});

const steps = [
  step("cart", "pricing", "Cart asks Pricing", "It does not know how a discount is worked out. It uses a small interface.", { }),
  step("checkout", "pricing", "Checkout asks Pricing", "The same rule, the same answer. No copy of the discount lives in Checkout."),
  step("invoice", "pricing", "Invoice asks Pricing", "Before this fix, Invoice was the part that got missed, and its total no longer matched checkout."),
];

export default makeArticle({
  day: 23,
  week: 4,
  title: "Parts that change together belong together",
  subtitle: "Week 4: Coupling and cohesion",
  introduction:
    "Many systems change one thing and break another. Coupling and cohesion are the two ideas that explain why, and how to aim for low coupling and high cohesion.",
  whyItMatters:
    "A rule spread across three modules needs three edits, and one of them gets missed. Small changes turn into big, risky ones.",
  objectives: [
    "Define coupling and cohesion, with an example of each.",
    "Spot tight coupling early.",
    "Name two ways to loosen coupling, and two mistakes that overdo it.",
  ],
  outcomes: ["Find where in your code a change would force edits in several places."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "A discount rule lives partly in Cart, partly in Checkout and partly in Invoice. The business changes the discount. Two places are updated and Invoice is missed, so the invoice total no longer matches checkout." },
      { type: "callout", tone: "idea", title: "The idea", text: "Things that change together were spread apart. That is low cohesion, and every module depending on the others' details is high coupling. Keep things that change together in one place." },
    ],
    keyTakeaways: ["A change in checkout should not need edits in invoices and reports."],
    context: {
      terms: [{ term: "Coupling", definition: "How much one part depends on the details of another." }],
      insights: ["Nobody is sure which parts depend on which."],
      related: ["Day 14: Conway's law", "Day 22: SOLID"],
    },
  },

  core: {
    title: "Two ideas that work as a pair",
    description: "Coupling is between parts. Cohesion is inside one part.",
    blocks: [
      {
        type: "comparison", title: "Coupling and cohesion",
        columns: [{ id: "cp", label: "Coupling: between parts" }, { id: "ch", label: "Cohesion: inside one part" }],
        rows: [
          { label: "Asks", values: { cp: "How much do the parts depend on each other?", ch: "How well does everything inside belong together?" } },
          { label: "Bad", values: { cp: "Tight: it reads another part's internals or tables.", ch: "Low: a utils class full of unrelated code." } },
          { label: "Good", values: { cp: "Loose: it talks through a small, stable interface.", ch: "High: all of it does the same job." } },
          { label: "Food delivery", values: { cp: "Billing reads the orders table directly. Rename a column and billing breaks.", ch: "An OrderPricing module holds only price rules." } },
        ],
        guidance: [{ when: "Aim for:", choose: "low coupling and high cohesion. High cohesion keeps related code in one place; low coupling keeps that place easy to change on its own." }],
      },
      {
        type: "decisionSimulator", title: "Coupling, cohesion, or both?",
        questions: [
          { key: "internals", label: "Does one part read another part's internals or tables?" },
          { key: "lump", label: "Is unrelated code lumped into one module?" },
        ],
        verdicts: { coupling: { label: "Tight coupling", text: "Use a small interface instead." }, cohesion: { label: "Low cohesion", text: "Split the module by purpose." }, both: { label: "Both problems", text: "Fix the boundary first, then the contents." }, fine: { label: "Looks healthy", text: "Related code together, small interfaces between parts." } },
        table: { TF: "coupling", FT: "cohesion", TT: "both", FF: "fine" },
        legend: true,
        scenarios: [
          { id: "s1", text: "Reporting reads tables owned by ordering.", answers: { internals: true, lump: false }, verdict: "coupling", explanation: "Use an API or an event instead of the table." },
          { id: "s2", text: "A utils class holds date helpers, email formatting and discount rules.", answers: { internals: false, lump: true }, verdict: "cohesion", explanation: "Unrelated code in one place. Split it by purpose." },
          { id: "s3", text: "An OrderPricing module with only price rules, used through a small interface.", answers: { internals: false, lump: false }, verdict: "fine", explanation: "High cohesion and loose coupling." },
        ],
      },
    ],
    keyTakeaways: ["Coupling is how much parts depend on each other; cohesion is how well a part belongs together.", "Parts that change together belong together."],
    context: {
      terms: [{ term: "Cohesion", definition: "How closely the things inside one part belong together." }],
      insights: ["The more one part knows about another, the more they change together."],
      related: ["Day 16: Bounded contexts"],
    },
  },

  how: {
    title: "Keep the rule in one place",
    description: "Move the discount rules into one module, and loosen what is tight.",
    blocks: [
      { type: "flow", spec: { alt: "Cart, Checkout and Invoice all asking a Pricing module for the price", ...pricing }, steps, title: "One edit instead of three", explanation: "The next discount change is one edit in Pricing, and all three totals agree." },
      {
        type: "rows", title: "Spot tight coupling early", items: [
          { title: "Services that share database tables", text: "Reporting reads tables owned by ordering." },
          { title: "Calls that depend on internal details", text: "Parts that cannot change alone." },
        ],
      },
      {
        type: "cards", title: "Two ways to loosen coupling", items: [
          { title: "Depend on an interface", tone: "hot", text: "As in Day 21: the caller knows a small contract, not the internals." },
          { title: "Publish an event", text: "As in Day 20: the sender announces what happened and others react." },
        ],
      },
    ],
    keyTakeaways: ["Put a small contract between parts.", "Interfaces and events both do it."],
    context: {
      terms: [{ term: "Contract", definition: "A small, stable agreement between two parts." }],
      insights: ["Both an interface and an event put a small contract between the parts."],
      related: ["Day 20: Domain events", "Day 21: Hexagonal architecture"],
    },
  },

  why: {
    title: "Why it matters, and where it goes wrong",
    description: "Do not chase zero coupling or dump unrelated code together.",
    blocks: [
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "Split code by technical layer.", reality: "Split by what changes together. A layer split spreads one rule across many modules." },
          { myth: "A shared utilities module is harmless.", reality: "Everything then depends on it, and unrelated code lives together." },
          { myth: "Remove all duplication.", reality: "Removing duplication in a way that ties unrelated things together is worse than a little repetition." },
          { myth: "Aim for zero coupling.", reality: "Chasing it by wrapping everything in extra layers adds cost without benefit." },
        ],
      },
      { type: "callout", tone: "tip", title: "Rule of thumb", text: "Parts that change together belong together." },
      {
        type: "deeper", title: "Where does your codebase feel it most?", minutes: 1,
        blocks: [{ type: "list", items: ["Tight coupling between parts.", "Catch-all classes, low cohesion.", "Both, honestly."] }],
      },
    ],
    keyTakeaways: ["Keep things that change together in one place."],
    context: {
      terms: [{ term: "Utils class", definition: "A catch-all class of unrelated helpers, a common sign of low cohesion." }],
      insights: ["Tight coupling often hides in shared tables."],
      related: ["Day 28: Modular monolith"],
    },
  },

  recap: [
    "Coupling is how much one part depends on the details of another; cohesion is how well things inside one part belong together.",
    "Aim for high cohesion and low coupling.",
    "Tight coupling shows up as shared tables and dependence on internals.",
    "Loosen coupling with a small interface or an event.",
    "Do not chase zero coupling with extra layers, or dump unrelated code in one class.",
  ],

  quiz: [
    q("concept", "What is coupling?", ["How many lines a class has", "How much one part depends on the details of another", "How fast code runs", "How well a team communicates"], 1, "The more one part knows about another, the more they change together."),
    q("concept", "What is cohesion?", ["How closely the things inside one part belong together", "How many modules exist", "How tightly parts depend on each other", "How fast tests run"], 0, "High cohesion: all of it does the same job."),
    q("concept", "Which pairing is the aim?", ["High coupling, low cohesion", "Low coupling, high cohesion", "High coupling, high cohesion", "Low coupling, low cohesion"], 1, "They work as a pair."),
    q("concept", "Which is a sign of tight coupling?", ["A small public interface", "Billing reading the orders table directly", "A module with one purpose", "An event between services"], 1, "Rename a column and billing breaks."),
    q("concept", "Which is a sign of low cohesion?", ["A utils class full of unrelated code", "An OrderPricing module with only price rules", "A small interface", "A module with a clear owner"], 0, "Unrelated things were put together because it was handy."),
    q("scenario", "What went wrong?", ["The business changed the discount", "The rule was spread across three modules, so one edit was missed", "Invoice has a bug", "Checkout was slow"], 1, "Moving all discount rules into one Pricing module makes the next change one edit.", "A discount rule lives in Cart, Checkout and Invoice. Two are updated and Invoice is missed."),
    q("scenario", "What is a better design?", ["Let Reporting read the table", "Use an API or an event instead of reading another part's tables", "Copy the table", "Merge both services"], 1, "A small contract between parts keeps them free to change.", "Reporting reads tables owned by ordering."),
    q("scenario", "What does this suggest?", ["Everything is fine", "Low cohesion: split the class by purpose", "Tight coupling only", "Nothing"], 1, "Unrelated code in one class changes for unrelated reasons.", "A class holds email formatting, date helpers and discount rules."),
    q("advanced", "Why is removing every duplication sometimes a mistake?", ["Duplication is good", "It can tie together things that only look alike but change for different reasons", "Tools forbid it", "It slows the build"], 1, "Parts that change together belong together; parts that do not should stay apart."),
    q("advanced", "Why is chasing zero coupling a mistake?", ["Zero coupling is easy", "Wrapping everything in extra layers adds cost and indirection without making change cheaper", "It breaks tests", "Because coupling is always good"], 1, "Parts that must work together will always depend on something."),
  ],

  reflection: "Where does your codebase feel it most: tight coupling between parts, catch-all classes, or both?",

  next: {
    day: 24,
    title: "A test you have never seen fail has not proved anything",
    connection: "Today covered how parts relate. Tomorrow covers how to know that a change to them is safe: tests, and how to trust them.",
  },
});
