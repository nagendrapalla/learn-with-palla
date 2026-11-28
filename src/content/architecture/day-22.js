// Day 22 · Make change cheaper with SOLID.
// Based on the "SOLID in practice" carousel, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const pay = scene({
  label: "Checkout and payment methods",
  concern: "Checkout depends on one interface. Each payment method is its own class.",
  cols: 3,
  rows: 2,
  nodes: [
    N("checkout", "Checkout", "service", 0, 0, "Collects payment through the interface. It never names a card or a wallet.", ["Calls pay()", "Is never edited for a new method"]),
    N("iface", "PaymentMethod", "doc", 1, 0, "An interface with one method: pay().", ["The promise every method keeps"], { sublabel: "interface" }),
    N("card", "Card", "money", 2, 0, "Card payments, in their own class.", ["Implements pay()"]),
    N("wallet", "Wallet", "money", 2, 1, "Wallet payments, in their own class.", ["Implements pay()"]),
    N("newm", "New method", "step", 1, 1, "The next payment method is one new class.", ["Implements pay()", "Nothing else changes"]),
  ],
  edges: [E("checkout", "iface", "pay()"), E("iface", "card", "card"), E("iface", "wallet", "wallet"), E("iface", "newm", "just add")],
});

const steps = [
  step("checkout", "iface", "Checkout depends on the interface", "Not on the classes behind it. Checkout calls pay() and does not know which method it is talking to."),
  step("iface", "card", "Card payments stay untouched", "Each method is its own class behind PaymentMethod, so a change to one cannot break another."),
  step("iface", "wallet", "Wallet is another class", "Same interface, a different class, a different reason to change."),
  step("iface", "newm", "A new payment method is one new class", "Checkout and card payments stay untouched. A small mistake can only break the new class, and its own test catches it."),
];

export default makeArticle({
  day: 22,
  week: 4,
  title: "Make change cheaper with SOLID",
  subtitle: "Week 4: SOLID in practice",
  introduction:
    "SOLID is five design habits. This lesson walks through each with a food-delivery order, and focuses on how they make the next change an addition, not an edit.",
  whyItMatters:
    "Many classes keep growing until every change is risky. Each change then touches more code than it should.",
  objectives: [
    "State the five SOLID principles in a sentence each.",
    "Spot which principle a design is breaking.",
    "Explain how SOLID is a goal to aim for, and not a rule to obey.",
  ],
  outcomes: ["Name which principle your own codebase breaks most."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "A food delivery checkout has one long switch over payment methods: card, wallet and cash. A new method is added by editing the same switch. A small mistake breaks card payments, which nobody meant to touch." },
      { type: "callout", tone: "idea", title: "The idea", text: "Checkout had many reasons to change, and every new method meant editing code that already worked. Arrange code so the next change is an addition, not an edit." },
    ],
    keyTakeaways: ["Every change to working code is a chance to break it."],
    context: {
      terms: [{ term: "SOLID", definition: "Five design principles: single responsibility, open/closed, Liskov substitution, interface segregation, dependency inversion." }],
      insights: ["One class that prices the order, sends the SMS and saves it changes for three different reasons."],
      related: ["Day 21: Ports and adapters", "Day 23: Coupling and cohesion"],
    },
  },

  core: {
    title: "Five habits",
    description: "One line each, with a food-delivery example.",
    blocks: [
      {
        type: "rows", title: "S, O, L, I, D", items: [
          { title: "S: single responsibility", text: "A class should answer to one part of the business. Pricing, notifications and saving change for different reasons, so give each its own class. Example: pull price calculation out of OrderService." },
          { title: "O: open and closed", text: "Add without editing. Put the part that varies behind an interface and add one class for each new case. A new payment method is a new PaymentMethod class." },
          { title: "L: Liskov substitution", text: "Keep the promise. A subtype accepts what the base type accepts and gives back what callers expect. A ScheduledOrder that cannot be cancelled breaks code written for Order." },
          { title: "I: interface segregation", text: "Small interfaces. Clients should depend only on what they use. The driver app needs Delivery, not the whole Order with billing." },
          { title: "D: dependency inversion", text: "Depend on abstractions. The domain owns the interface, and adapters implement it, as in Day 21." },
        ],
      },
      {
        type: "decisionTree", title: "Which habit is being broken?",
        intro: "Answer for a piece of code that is hard to change.",
        start: "a",
        nodes: {
          a: { question: "Does one class change for several different reasons?", yes: "rs", no: "b" },
          b: { question: "Does a new case mean editing old code that already works?", yes: "ro", no: "c" },
          c: { question: "Does a subtype surprise code that was written for its base type?", yes: "rl", no: "d" },
          d: { question: "Is a client forced to depend on methods it never uses?", yes: "ri", no: "e" },
          e: { question: "Do the business rules depend directly on tools?", yes: "rd", no: "rn" },
          rs: { result: { title: "Single responsibility", text: "Split the class so each part has one reason to change." } },
          ro: { result: { title: "Open and closed", text: "Put the varying part behind an interface, and add new cases as new classes." } },
          rl: { result: { title: "Liskov substitution", text: "A subtype must accept what the base type accepts and give back what callers expect." } },
          ri: { result: { title: "Interface segregation", text: "Split the big interface by who uses it." } },
          rd: { result: { title: "Dependency inversion", text: "Let the domain own the interface, and have the tools implement it.", tone: "tip" } },
          rn: { result: { title: "No obvious breach", text: "Do not add structure for its own sake. Leave simple code simple.", tone: "tip" } },
        },
      },
    ],
    keyTakeaways: ["Five habits, each keeping a change small.", "Match the symptom to the habit."],
    context: {
      terms: [
        { term: "Responsibility", definition: "A reason for a piece of code to change." },
        { term: "Substitution", definition: "Using a subtype wherever the base type is expected, without surprise." },
      ],
      insights: ["Three habits matter most for adding payment methods: single responsibility, open/closed and dependency inversion."],
      related: ["Day 21: Hexagonal architecture"],
    },
  },

  how: {
    title: "Adding a payment method without editing checkout",
    description: "Open/closed and dependency inversion at work.",
    blocks: [
      { type: "flow", spec: { alt: "Checkout depending on a PaymentMethod interface with card, wallet and a new method", ...pay }, steps, title: "One interface, many classes", explanation: "Each method becomes its own class behind one PaymentMethod interface with a pay() method. The next one is one new class." },
      { type: "callout", tone: "tip", title: "Single responsibility in one sentence", text: "If you describe a class with the word “and”, it probably has two reasons to change." },
    ],
    keyTakeaways: ["Put the part that varies behind an interface.", "Checkout depends on the interface, not on the classes."],
    context: {
      terms: [{ term: "Interface", definition: "A promise: every class offers the same methods." }],
      insights: ["A mistake in a new class can only break that class."],
      related: ["Day 27: Strategy pattern"],
    },
  },

  why: {
    title: "Why it matters, and where it goes wrong",
    description: "Goals to aim for, not rules to obey.",
    blocks: [
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "Apply all five principles everywhere.", reality: "In simple code the structure costs more than it saves." },
          { myth: "An interface for every class by default.", reality: "Each change then touches two files. Add an interface when something varies." },
          { myth: "Split classes as small as possible.", reality: "Splitting so small that nobody can follow one order through the code is its own problem." },
          { myth: "SOLID is a set of rules.", reality: "They are goals to aim for. They help when change is the problem." },
        ],
      },
      {
        type: "deeper", title: "Which one does your codebase break most?", minutes: 1,
        blocks: [{ type: "list", items: ["One class does everything.", "New cases mean editing old code.", "Tools leak into the rules."] }],
      },
    ],
    keyTakeaways: ["Arrange code so the next change is an addition, not an edit."],
    context: {
      terms: [{ term: "Over-engineering", definition: "Adding structure that the problem does not need." }],
      insights: ["The principles pay off when the same kind of change keeps arriving."],
      related: ["Day 26: Refactoring", "Day 27: Design patterns"],
    },
  },

  recap: [
    "S: one reason to change. O: add without editing. L: keep the promise.",
    "I: small interfaces. D: depend on abstractions, as in ports and adapters.",
    "A new payment method should be one new class, and checkout should stay untouched.",
    "Do not apply every principle everywhere, or put an interface over every class.",
    "SOLID is a set of goals to aim for, not rules to obey.",
  ],

  quiz: [
    q("concept", "What does the single responsibility principle say?", ["A class should have only one method", "A class should answer to one part of the business, with one reason to change", "A class must be short", "Only one class per file"], 1, "Pricing, notifications and saving change for different reasons."),
    q("concept", "What does open/closed ask for?", ["Add new behaviour by adding code, not by editing working code", "Keep every class open for editing", "Close all interfaces", "Never change anything"], 0, "Put the part that varies behind an interface."),
    q("concept", "What does the Liskov substitution principle protect?", ["Code written for a base type, from being surprised by a subtype", "File names", "Database schemas", "Build times"], 0, "A ScheduledOrder that cannot be cancelled breaks code written for Order."),
    q("concept", "What does interface segregation say?", ["Interfaces should be as large as possible", "Clients should depend only on what they use", "Never use interfaces", "One interface per project"], 1, "Split a big interface by who uses it."),
    q("concept", "What does dependency inversion say?", ["Business rules should not depend on tools; the domain owns the interface", "Tools should own the domain", "Avoid dependencies entirely", "Always depend on concrete classes"], 0, "That is the port and adapter idea from Day 21."),
    q("scenario", "Which principle is being broken?", ["Single responsibility only", "Open/closed: a new case means editing old, working code", "Liskov only", "None"], 1, "A new class behind one PaymentMethod interface keeps the old ones untouched.", "Adding a payment method means editing the same long switch, and card payments break."),
    q("scenario", "Which principle is being broken?", ["Interface segregation: the driver app depends on the whole Order, including billing", "Single responsibility", "Open/closed", "None"], 0, "The driver app needs only Delivery.", "The driver app imports an Order interface that includes billing methods it never uses."),
    q("scenario", "What is the likely issue?", ["Single responsibility: one class prices, sends SMS and saves", "Liskov", "Nothing", "Naming only"], 0, "Each part changes for a different reason, so give each its own class.", "OrderService prices the order, sends the SMS and saves it."),
    q("advanced", "Why is an interface on every class a mistake?", ["Interfaces are slow", "Nothing varies, so each change touches two files for no gain", "Interfaces are insecure", "They break inheritance"], 1, "An interface pays off where something varies."),
    q("advanced", "Why treat SOLID as goals, not rules?", ["Rules are boring", "Applying them mechanically adds structure simple code does not need", "They are unproven", "Teams ignore rules"], 1, "The aim is cheaper change."),
  ],

  reflection: "Which SOLID habit does your codebase break most: one class does everything, new cases edit old code, or tools leak into the rules?",

  next: {
    day: 23,
    title: "Parts that change together belong together",
    connection: "Today covered habits for each class. Tomorrow zooms out to how parts of a system relate: coupling and cohesion.",
  },
});
