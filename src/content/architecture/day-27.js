// Day 27 · Use a pattern when the problem shows up.
// Based on the "Design patterns that still matter" slides, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const strategy = scene({
  label: "Strategy: one interface, many rules",
  concern: "Checkout calls one interface. Each shipping rule is its own class.",
  cols: 3,
  rows: 3,
  nodes: [
    N("checkout", "Checkout", "service", 0, 1, "Picks one rule and calls cost(order), with no if and else.", ["Does not know how any rule works out its price"]),
    N("rule", "ShippingRule", "doc", 1, 1, "An interface with one method: cost(order).", ["The promise every rule keeps"], { sublabel: "interface" }),
    N("standard", "Standard", "money", 2, 0, "StandardShipping implements ShippingRule.", ["Its own class, its own test"]),
    N("express", "Express", "money", 2, 1, "ExpressShipping implements ShippingRule.", ["Untouched by new carriers"]),
    N("carrier", "New carrier", "step", 2, 2, "One new class that follows ShippingRule.", ["A typo can only break this class"]),
  ],
  edges: [E("checkout", "rule", "cost(order)"), E("rule", "standard", "standard"), E("rule", "express", "express"), E("rule", "carrier", "just add")],
});

const steps = [
  step("checkout", "rule", "Checkout calls one interface", "ShippingRule has one method: cost(order). Checkout does not need to know how any rule works out its price."),
  step("rule", "standard", "Each rule is its own class", "StandardShipping, ExpressShipping and PickupShipping each implement the interface."),
  step("rule", "express", "Express is not touched", "Nobody edits it when something else changes, so its price cannot be broken by accident."),
  step("rule", "carrier", "A new carrier is a new class", "New variants arrive as new code, not as edits to working code. A typo can only break the new class, and its own test catches it."),
];

export default makeArticle({
  day: 27,
  week: 5,
  title: "Use a pattern when the problem shows up",
  subtitle: "Week 5: Design patterns that still matter",
  introduction:
    "A design pattern is a name for a fix many teams already use for a common problem. This lesson uses the Strategy pattern as the main example, mentions three others, and says when a pattern is worth it.",
  whyItMatters:
    "A long if-else chain gets riskier every time someone adds a case, and a pattern added too early adds classes nobody needs.",
  objectives: [
    "Say what a design pattern and an interface are.",
    "Describe how Strategy removes an if-else chain.",
    "Say when to reach for a pattern, and when to wait.",
  ],
  outcomes: ["Recognise a place in your code where the same kind of change keeps arriving."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "An order service has one function, calculateShipping, that checks standard, express and pickup with if and else. A new carrier is added in the same function, with a typo in the new branch. The express price now breaks, though nobody meant to touch express." },
      { type: "callout", tone: "idea", title: "The idea", text: "The editor assumed only the new case would change. But all cases share one function, so that assumption was wrong. Give each variant its own class behind one interface." },
    ],
    keyTakeaways: ["Cases that share a function share each other's risk."],
    context: {
      terms: [{ term: "Design pattern", definition: "A name for a fix that many teams have already used for a common problem." }],
      insights: ["The old cases were never meant to change, but every edit puts them at risk."],
      related: ["Day 22: SOLID, open/closed"],
    },
  },

  core: {
    title: "A pattern is a named fix",
    description: "Strategy, and three other patterns that still matter.",
    blocks: [
      {
        type: "definition", label: "In plain words", term: "Strategy",
        text: "Put each variant of a rule in its own class behind one interface. One rule, one class, one shared method.",
        note: "An interface is a promise: every class offers the same method.",
      },
      {
        type: "rows", title: "Four patterns that still matter", items: [
          { title: "Strategy", text: "Swap one rule for another behind one interface." },
          { title: "Factory", text: "One place decides which class to create." },
          { title: "Observer", text: "Other parts get told when something changes." },
          { title: "Singleton", text: "Exactly one shared instance, so use it with care." },
        ],
      },
      {
        type: "decisionSimulator", title: "Reach for a pattern now, or wait?",
        questions: [{ key: "again", label: "Has this kind of change already arrived more than once?" }],
        verdicts: { use: { label: "Use the pattern", text: "The problem has shown up." }, wait: { label: "Wait", text: "Do not add classes nobody needs yet." } },
        table: { T: "use", F: "wait" },
        legend: true,
        scenarios: [
          { id: "s1", text: "calculateShipping has just gained its third carrier.", again: true, verdict: "use", explanation: "The same kind of change keeps arriving." },
          { id: "s2", text: "A function with two branches that have not changed in two years.", again: false, verdict: "wait", explanation: "Nothing varies, so there is nothing to gain." },
          { id: "s3", text: "An interface over a class that will only ever have one version.", again: false, verdict: "wait", explanation: "Nothing varies, so nothing is gained." },
          { id: "s4", text: "A new payment method arrives every quarter.", again: true, verdict: "use", explanation: "A rule that keeps getting new variants." },
        ],
      },
    ],
    keyTakeaways: ["A pattern names a known fix for a recurring problem.", "Use one when the same kind of change keeps arriving."],
    context: {
      terms: [{ term: "Interface", definition: "A promise: every class offers the same method." }],
      insights: ["Patterns give a team one shared word for an idea."],
      related: ["Day 22: SOLID", "Day 20: Observer as events"],
    },
  },

  how: {
    title: "Strategy in the code",
    description: "A new carrier is a new class.",
    blocks: [
      { type: "flow", spec: { alt: "Checkout calling a ShippingRule interface with standard, express and a new carrier", ...strategy }, steps, title: "Who does what", explanation: "New variants arrive as new code, not as edits to working code." },
      { type: "callout", tone: "tip", title: "Why it works", text: "Checkout does not need to know how any rule works out its price. It picks one rule and calls cost(order)." },
    ],
    keyTakeaways: ["One interface, one class per variant.", "Edits become additions."],
    context: {
      terms: [{ term: "Implements", definition: "A class promises to offer all the methods of an interface." }],
      insights: ["Each variant gets its own test."],
      related: ["Day 21: Ports and adapters"],
    },
  },

  why: {
    title: "Why it matters, and where it goes wrong",
    description: "Three ways teams misuse patterns, and when it pays off.",
    blocks: [
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "Add a pattern before the problem shows up.", reality: "It adds classes nobody needs yet." },
          { myth: "Put an interface over every class.", reality: "With only one class behind it, nothing varies and nothing is gained." },
          { myth: "Use the name without the idea.", reality: "The team says Strategy but still edits the if-else." },
        ],
      },
      {
        type: "list", style: "numbered", title: "When a pattern pays off",
        items: ["A rule keeps getting new variants.", "Each variant needs its own test.", "The team needs one shared word for the idea."],
      },
      {
        type: "deeper", title: "When do you reach for a pattern?", minutes: 1,
        blocks: [{ type: "list", items: ["After the same problem shows up twice.", "At the start of a design.", "Only when a reviewer asks."] }],
      },
    ],
    keyTakeaways: ["Use a pattern when the problem shows up, not before."],
    context: {
      terms: [{ term: "Premature abstraction", definition: "Adding structure before there is a need for it." }],
      insights: ["Best fit: a rule with many variants that keep growing."],
      related: ["Day 28: Modular monolith"],
    },
  },

  recap: [
    "A design pattern is a name for a fix many teams already use.",
    "Strategy puts each variant of a rule in its own class behind one interface.",
    "A new variant is a new class, and existing ones stay untouched.",
    "Factory, Observer and Singleton solve other recurring problems.",
    "Use a pattern when the problem shows up, not before.",
  ],

  quiz: [
    q("concept", "What is a design pattern?", ["A drawing style", "A name for a fix that many teams already use for a common problem", "A framework", "A coding rule"], 1, "Patterns give teams a shared vocabulary."),
    q("concept", "What does Strategy do?", ["Creates objects", "Puts each variant of a rule in its own class behind one interface", "Tells others about changes", "Restricts a class to one instance"], 1, "One rule, one class, one shared method."),
    q("concept", "Which pattern tells other parts when something changes?", ["Observer", "Factory", "Singleton", "Strategy"], 0, "Observer: other parts get told when something changes."),
    q("concept", "What does a Factory do?", ["One place decides which class to create", "Swaps one rule for another", "Keeps one shared instance", "Notifies subscribers"], 0, "It centralises the choice of class."),
    q("concept", "What is an interface?", ["A user interface", "A promise: every class offers the same method", "A database", "A test"], 1, "ShippingRule has one method: cost(order)."),
    q("scenario", "What went wrong?", ["The new carrier was too slow", "All cases share one function, so editing one put the others at risk", "Express is hard to price", "The typo was unlucky"], 1, "Strategy would have put each rule in its own class.", "A typo in a new shipping branch breaks the express price."),
    q("scenario", "What should the team do?", ["Add an interface now, just in case", "Wait: nothing varies, so there is nothing to gain yet", "Add three patterns", "Rewrite it"], 1, "Do not add a pattern before the problem shows up.", "A function with two stable branches that have never changed."),
    q("scenario", "What does this show?", ["Strategy applied well", "Using the pattern's name without its idea", "A good refactor", "Nothing"], 1, "The if-else is still being edited.", "A team says they use Strategy, but still add new cases to an if-else."),
    q("advanced", "Why is an interface over a single class a poor trade?", ["Interfaces are slow", "Nothing varies, so you pay in indirection and gain nothing", "It breaks inheritance", "It is illegal"], 1, "Add the interface when something varies."),
    q("advanced", "Why does Strategy make each variant easier to test?", ["Tests are generated", "Each rule is its own class, so a test covers just that rule", "It skips tests", "Interfaces are tested automatically"], 1, "A typo can only break the new class, and its own test catches it."),
  ],

  reflection: "When do you reach for a design pattern: after the same problem shows up twice, at the start, or only when a reviewer asks?",

  next: {
    day: 28,
    title: "Split the code, not the deployment",
    connection: "Today covered structure inside a rule. Tomorrow zooms out to structure inside a whole application: the modular monolith.",
  },
});
