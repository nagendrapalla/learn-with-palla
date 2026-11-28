// Day 19 · Not every object deserves an ID.
// Based on the "Entities, value objects and aggregates" carousel, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const model = scene({
  label: "An order, modelled three ways",
  concern: "An entity has an identity, a value object is defined by its values, and an aggregate keeps things consistent together.",
  cols: 3,
  rows: 2,
  nodes: [
    N("customer", "Customer", "actor", 0, 0, "An entity: same person, new address, still the same person.", ["Identified by an ID"], { sublabel: "entity" }),
    N("order", "Order 4812", "service", 1, 0, "An entity and the aggregate root. It stays the same order as its status changes.", ["The only way in to its line items", "Checks the rules"], { sublabel: "aggregate root" }),
    N("lines", "Order lines", "doc", 2, 0, "Live inside the Order. Outside code talks only to the root.", ["Changed together with the order"]),
    N("address", "Delivery address", "doc", 1, 1, "A value object: no ID, replaced, not edited. Copied into each order when it is placed.", ["Equal values mean equal objects"], { sublabel: "value object" }),
  ],
  edges: [E("customer", "order", "places"), E("order", "lines", "contains"), E("address", "order", "copied in")],
});

const steps = [
  step("customer", "order", "Entity: identity over time", "Order 4812 stays the same order as its status changes. It is defined by its ID, not its fields, and two with identical data are still different orders."),
  step("address", "order", "Value object: defined by its values", "A delivery address, or a price of 250 rupees. Replace it, do not edit it. A new address applies to new orders, and old orders keep what was true when they shipped."),
  step("order", "lines", "Aggregate: one unit of change", "The order is the root and its line items live inside it. Outside code talks only to the root, so its rules are always checked in one place."),
];

export default makeArticle({
  day: 19,
  week: 3,
  title: "Not every object deserves an ID",
  subtitle: "Week 3: Entities, value objects and aggregates",
  introduction:
    "Most domain models treat every object the same: an ID and a table. Domain-driven design offers three building blocks: entity, value object and aggregate. This lesson shows how to choose between them.",
  whyItMatters:
    "Giving every object its own ID and row can make one change leak into old records, and rules end up scattered with nothing to guard them.",
  objectives: [
    "Tell an entity from a value object.",
    "Explain what an aggregate and its root do.",
    "Size aggregates small, and spot two common mistakes.",
  ],
  outcomes: ["Look at a model and say which objects should have an identity and which should not."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "A team gives every object an ID and its own table, including Address. Orders point to the customer's Address row. A customer moves house and updates the address, and every old order now shows the new address, including parcels already delivered." },
      { type: "callout", tone: "idea", title: "The idea", text: "An address is just a set of values. Sharing one row with an ID made old orders depend on something that was meant to change. Give IDs only to things that must be tracked over time." },
    ],
    keyTakeaways: ["Not every object needs an identity."],
    context: {
      terms: [{ term: "Domain model", definition: "The objects and rules that represent the business in code." }],
      insights: ["Rules end up scattered when everything is saved on its own."],
      related: ["Day 18: Event storming", "Day 20: Domain events"],
    },
  },

  core: {
    title: "Three building blocks",
    description: "Entity, value object and aggregate, with a test for each object.",
    blocks: [
      {
        type: "columns", title: "Entity and value object", columns: [
          { title: "Entity: identity over time", tone: "hot", style: "squares", items: ["Defined by its ID, not its fields", "Two with identical data are still different", "Order 4812 stays the same order as its status changes"] },
          { title: "Value object: defined by its values", style: "squares", items: ["Immutable: replace it, do not edit it", "Equal values mean equal objects", "A delivery address, or a price of 250 rupees"] },
        ],
      },
      {
        type: "decisionSimulator", title: "Entity or value object?",
        questions: [{ key: "which", label: "Do you care which one it is, or only what it holds?" }],
        yesNo: ["Which one it is", "What it holds"],
        verdicts: { entity: { label: "Entity", text: "It needs an identity that lasts." }, value: { label: "Value object", text: "Replace it, do not edit it." } },
        table: { T: "entity", F: "value" },
        legend: true,
        scenarios: [
          { id: "s1", text: "Order 4812.", which: true, verdict: "entity", explanation: "It stays the same order as its status changes." },
          { id: "s2", text: "A delivery address.", which: false, verdict: "value", explanation: "Only the values matter. Swap it for an equal one and nothing changes." },
          { id: "s3", text: "A price of 250 rupees.", which: false, verdict: "value", explanation: "Any 250 rupees equals any other." },
          { id: "s4", text: "A customer account.", which: true, verdict: "entity", explanation: "Same person, new address, still the same person." },
        ],
      },
    ],
    keyTakeaways: ["Which one: entity. What it holds: value object.", "Value objects are immutable: replace, do not edit."],
    context: {
      terms: [
        { term: "Entity", definition: "An object defined by an identity that stays the same over time." },
        { term: "Value object", definition: "An object defined only by its values, with no ID." },
        { term: "Immutable", definition: "Not changed once created: you replace it." },
      ],
      insights: ["Do I care which one it is, or only what it holds?"],
      related: ["Day 15: Ubiquitous language"],
    },
  },

  how: {
    title: "Aggregates: one unit of change",
    description: "A cluster of objects that must stay consistent together.",
    blocks: [
      { type: "flow", spec: { alt: "A customer, an order with lines, and a delivery address", ...model }, steps, title: "An order, modelled three ways", explanation: "The aggregate boundary is also a consistency boundary: its rules are checked in one place." },
      {
        type: "rows", title: "Sizing: keep aggregates small", items: [
          { title: "Change one aggregate per transaction", text: "Big ones lock more data and fail together." },
          { title: "Refer to other aggregates by ID", text: "Do not hold them inside each other." },
          { title: "Include only what must be consistent right now", text: "That is the rule of thumb." },
        ],
      },
    ],
    keyTakeaways: ["An aggregate has one root, and outside code talks only to the root.", "Keep aggregates small and refer to others by ID."],
    context: {
      terms: [{ term: "Aggregate root", definition: "The one entity through which an aggregate is changed." }],
      insights: ["Include only what must change together."],
      related: ["Day 21: Hexagonal architecture"],
    },
  },

  why: {
    title: "Why it matters, and where it goes wrong",
    description: "Two typical mistakes, and one more test.",
    blocks: [
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "Make Customer own every order.", reality: "Saving one order then loads thousands, and big aggregates lock half the database." },
          { myth: "Give money or addresses their own IDs and tables.", reality: "They are value objects. An ID makes them shared and changeable behind old data's back." },
          { myth: "Change objects inside an aggregate directly.", reality: "Always go through the root, so its rules are checked." },
        ],
      },
      {
        type: "decisionTree", title: "Same aggregate, or separate?",
        start: "a",
        nodes: {
          a: { question: "Must these objects change together, to stay consistent right now?", yes: "r1", no: "r2" },
          r1: { result: { title: "Same aggregate", text: "Put them behind one root, and change them in one transaction." } },
          r2: { result: { title: "Separate aggregates", text: "Refer to the other one by ID. Eventual consistency is fine.", tone: "tip" } },
        },
      },
      {
        type: "deeper", title: "Which sounds like your codebase?", minutes: 1,
        blocks: [{ type: "list", items: ["Everything is an entity.", "Aggregates are too big.", "Boundaries are unclear."] }],
      },
    ],
    keyTakeaways: ["Give IDs only to things that must be tracked over time."],
    context: {
      terms: [{ term: "Eventual consistency", definition: "Different parts of a system settle on the same state shortly after a change, not instantly." }],
      insights: ["Rules end up scattered, and nothing guards them, when every object is treated the same."],
      related: ["Day 20: Domain events"],
    },
  },

  recap: [
    "An entity is defined by identity; a value object is defined by its values.",
    "Value objects are immutable: replace them, do not edit them.",
    "An aggregate is a cluster that must stay consistent together, with one root.",
    "Keep aggregates small, change one per transaction and refer to others by ID.",
    "Give IDs only to things that must be tracked over time.",
  ],

  quiz: [
    q("concept", "What defines an entity?", ["Its values", "Its identity, which stays the same over time", "Its size", "Its table"], 1, "Two entities with identical data are still different."),
    q("concept", "What is a value object?", ["An object defined only by its values, with no ID", "An object with an ID", "A database row", "A class with no methods"], 0, "Swap it for an equal one and nothing changes."),
    q("concept", "What does immutable mean for a value object?", ["It cannot be created", "You replace it instead of editing it", "It is stored forever", "It has no fields"], 1, "A change means a new value."),
    q("concept", "What is an aggregate?", ["A group of tables", "A cluster of objects that must stay consistent together, with one entity as the root", "A type of index", "A summary report"], 1, "Outside code talks only to the root."),
    q("concept", "How should aggregates be sized?", ["As big as possible", "Small: include only what must be consistent right now", "One per table", "One per team"], 1, "Big ones lock more data and fail together."),
    q("scenario", "What went wrong?", ["The customer moved too often", "Address was given an ID and a shared row, so a change leaked into old orders", "Orders were too old", "The address was invalid"], 1, "Address should be a value object, copied into each order when it is placed.", "A customer updates their address and every old order now shows the new one."),
    q("scenario", "What should the model do?", ["Make Customer own every order", "Keep Order as its own aggregate and refer to the customer by ID", "Merge Order and Customer tables", "Duplicate the customer"], 1, "Saving one order should not load thousands.", "Saving a single order loads thousands of other orders for the same customer."),
    q("scenario", "Entity or value object?", ["Entity", "Value object", "Aggregate root", "Neither"], 1, "Only what it holds matters, not which one it is.", "A price of 250 rupees."),
    q("advanced", "Why refer to other aggregates by ID?", ["IDs are shorter", "It keeps each aggregate small and changeable in one transaction", "Databases require it", "It improves colours"], 1, "Holding whole objects couples aggregates together."),
    q("advanced", "Why must outside code go through the root?", ["To make code longer", "So the aggregate's rules are always checked in one place", "Because roots are faster", "Because it is a convention only"], 1, "That is what makes the aggregate a consistency boundary."),
  ],

  reflection: "Which sounds like your codebase: everything is an entity, aggregates are too big, or boundaries are unclear?",

  next: {
    day: 20,
    title: "Your code should remember what happened",
    connection: "Today covered the building blocks of a model. Tomorrow adds what aggregates do when they change: record a domain event.",
  },
});
