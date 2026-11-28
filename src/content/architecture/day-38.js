// Day 38 · Publish the data like a product.
// Based on the "Data ownership and data products" slides, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const shop = scene({
  label: "One table, two teams",
  concern: "Marketing's report can read Orders' table directly, or a dataset Orders publishes on purpose.",
  cols: 3,
  rows: 2,
  nodes: [
    N("orders", "Orders team", "team", 0, 0, "Creates the order data and changes its own table when the business changes.", ["Writes and changes the table", "Knows what each status means"]),
    N("table", "Orders table", "db", 1, 0, "The team's own table. Its columns are internal.", ["Internal to Orders"], { sublabel: "internal" }),
    N("report", "Revenue report", "chart", 2, 0, "Marketing's report. It adds up orders to show revenue.", ["Reads orders for reports"]),
    N("daily", "orders_daily", "doc", 1, 1, "A dataset Orders publishes on purpose, with fixed fields, an owner and a version.", ["Field is_completed covers delivered and picked up"], { sublabel: "data product" }),
  ],
  edges: [
    E("orders", "table", "writes"),
    E("table", "report", "direct"),
    E("table", "daily", "publishes"),
    E("daily", "report", "reads"),
  ],
});

const steps = [
  step("orders", "table", "Orders keeps its data in its own table", "Orders knows what each status means, because it creates the orders. “Complete” is one of them."),
  step("table", "report", "Marketing reads the table directly", "The Revenue report adds up every order with the status “complete”. It works, and it is quick to set up."),
  step("table", "report", "Orders splits “complete”, and the report never finds out", "Orders replaces “complete” with “delivered” and “picked up”. Its tests pass, nothing crashes and nobody gets an alert. The report still counts only “complete”, so new orders quietly vanish from revenue.", { fail: ["report"] }),
  step("table", "daily", "The fix: Orders publishes orders_daily", "It has fixed fields, an owner you can talk to and a version. One field, is_completed, is true for both delivered and picked up orders."),
  step("daily", "report", "The report reads the published dataset", "Marketing reads orders_daily and never the raw table, so it depends on a promise and not on Orders' internals."),
  step("table", "daily", "Orders splits the status again, and nothing breaks", "Orders changes its own table freely. orders_daily still says is_completed for both, so revenue stays right and nobody had to stop and coordinate."),
];

export default makeArticle({
  day: 38,
  week: 6,
  title: "Publish the data like a product",
  subtitle: "Week 6: Data ownership and data products",
  introduction:
    "When teams read each other's tables, a change on one side silently breaks the other. Data ownership says who answers for what data means, and a data product is how that team shares it. This lesson covers both, and when they are worth the effort.",
  whyItMatters:
    "A report shows wrong numbers for weeks, with no error and no alert, because another team changed what one word meant.",
  objectives: [
    "Explain data ownership: the team that creates the data answers for what it means to everyone who reads it.",
    "Describe a data product: a dataset shared on purpose, with an owner, fixed fields and a version.",
    "Compare three ways to share data, and decide when a data product is worth it.",
  ],
  outcomes: ["Name who owns the data your reports read, and whether they read it safely."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "Marketing's Revenue report reads the Orders team's orders table directly. One day Orders splits the status “complete” into “delivered” and “picked up”. Their tests pass, nothing crashes and nobody gets an alert. But the report still counts only “complete”, so new orders quietly vanish from revenue, for weeks." },
      { type: "callout", tone: "idea", title: "The idea", text: "Nobody did anything wrong. Orders thought the table was theirs to change, and Marketing thought it would always mean the same. Nobody owned the data for the people who read it." },
    ],
  },

  core: {
    title: "Who answers for the data",
    description: "Ownership, and the data product that goes with it.",
    blocks: [
      {
        type: "definition", label: "In plain words", term: "Data ownership",
        text: "If you create the data, you answer for what it means to everyone who reads it.",
        note: "Orders knows what “complete” means, so Orders should be the one sharing it.",
      },
      {
        type: "list", style: "numbered", title: "Two rules that follow",
        items: ["You do not reach into another team's tables.", "They publish what you need, on purpose."],
      },
      {
        type: "definition", label: "In plain words", term: "Data product",
        text: "A dataset a team shares on purpose, the way it would ship an API.",
        note: "In our shop it is orders_daily, with one field, is_completed, that covers both delivered and picked up.",
      },
      {
        type: "rows", title: "What makes a dataset a product", items: [
          { title: "An owner you can talk to", text: "In our shop, the Orders team." },
          { title: "Fixed fields, each with a clear meaning", text: "Readers know what every column promises." },
          { title: "A version", text: "A change never surprises you, because it arrives as a new version." },
        ],
      },
      {
        type: "comparison", title: "Three ways to share data",
        columns: [{ id: "t", label: "Read their tables" }, { id: "a", label: "Call their API" }, { id: "d", label: "Read their data product" }],
        rows: [
          { label: "Good for", values: { t: "Something quick today", a: "One record at a time", d: "Reports, analytics and AI models" } },
          { label: "What goes wrong", values: { t: "It breaks without warning tomorrow", a: "It is painful for a big report", d: "It takes work to publish and keep up" } },
          { label: "Owner and version", values: { t: "None", a: "Yes", d: "Yes, made for readers" } },
        ],
      },
    ],
  },

  how: {
    title: "The same change, twice",
    description: "First with a direct read, then with a data product.",
    blocks: [
      { type: "p", lead: true, text: "The easiest way to see the difference is to make the same change twice. Follow the Orders table and the Revenue report." },
      { type: "flow", spec: { alt: "Orders table read directly by a report, and a published orders_daily dataset read instead", ...shop }, steps, title: "Reading the table directly, then the published dataset", explanation: "Orders changes its own table freely. Readers keep a promise that does not move." },
    ],
  },

  why: {
    title: "Why it matters, and when it is worth it",
    description: "Three mistakes, and three questions.",
    blocks: [
      {
        type: "misconceptions", title: "Three ways teams get this wrong", items: [
          { myth: "Calling raw tables “data products”.", reality: "Readers still depend on the internals, so the same silent break can happen again." },
          { myth: "Handing all data to one central team.", reality: "They do not know what it means, so every question waits in their queue." },
          { myth: "Skipping the contract and the version.", reality: "A change breaks readers silently, just like before." },
        ],
      },
      {
        type: "decisionTree", title: "Is it worth it for you?",
        intro: "Ask three questions about the data in front of you.",
        start: "a",
        nodes: {
          a: { question: "Do several teams read this data for reports or AI models?", yes: "r2", no: "b" },
          b: { question: "Would a wrong number lead to a wrong business decision?", yes: "r2", no: "c" },
          c: { question: "Does this data change as the business changes?", yes: "r2", no: "r1" },
          r1: { result: { title: "Keep it simple", text: "One team and one app do not need this yet.", tone: "tip" } },
          r2: { result: { title: "Publish it as a data product", text: "Give it an owner, fixed fields and a version, and let readers use that instead of the tables." } },
        },
      },
      { type: "callout", tone: "tip", title: "Best fit", text: "Reports, analytics and AI models should read data products." },
    ],
  },

  practice: {
    intro: "Most data problems at work are ownership problems: many people use the data, and nobody answers for what it means.",
    helps: [
      { title: "Find who owns what you read", text: "List the datasets behind your reports and dashboards, and name an owner for each. The gaps are your silent-break risks." },
      { title: "Replace direct reads with published data", text: "Reports, analytics and models should read a dataset the owner chose to publish, not another team's tables." },
      { title: "Agree the promise and a version", text: "Write down the fields, what each one means, the owner and a version. A change that breaks the promise becomes a new version, announced in advance." },
    ],
    example: {
      title: "Real-world example: data mesh",
      text: [
        "In 2019 Zhamak Dehghani, then at ThoughtWorks, published “How to Move Beyond a Monolithic Data Lake to a Distributed Data Mesh”. She argued that sending all of a company's data to one central team and one central lake becomes a bottleneck, because that team sits apart from the domains that create the data. Her alternative treats each business domain as the owner of its data and has it publish that data as a product, supported by a shared self-serve platform.",
        "She later expanded the idea into a book, Data Mesh, published by O'Reilly in 2022. Many organisations now use the name “data mesh” for this way of working.",
      ],
      takeaway: "The idea is an ownership rule more than a technology. The team that knows what the data means publishes it, with a promise readers can rely on.",
    },
    steps: [
      "List three reports, dashboards or models you rely on, and the tables each one reads. Mark any that read another team's tables directly.",
      "For the riskiest one, agree a published dataset with the owning team: its name, its fields with their meanings, its owner and its version.",
      "Move the report to the published dataset, and add a question to the owning team's change checklist: does this change a published field? If yes, make a new version.",
    ],
    references: [
      { title: "How to Move Beyond a Monolithic Data Lake to a Distributed Data Mesh", author: "Zhamak Dehghani", year: "2019", note: "martinfowler.com." },
      { title: "Data Mesh: Delivering Data-Driven Value at Scale", author: "Zhamak Dehghani", year: "2022", note: "O'Reilly." },
    ],
  },

  recap: [
    "If you create the data, you answer for what it means to everyone who reads it.",
    "Readers should not reach into another team's tables. The owner publishes what they need, on purpose.",
    "A data product is a dataset shared on purpose, with an owner, fixed fields and a version.",
    "Reports, analytics and AI models should read data products. Raw tables break without warning.",
    "It is worth it when several teams read the data, a wrong number costs a decision, or the data changes with the business. Otherwise keep it simple.",
  ],

  quiz: [
    q("concept", "What does data ownership mean?", ["The company owns all data equally", "The team that creates the data answers for what it means to everyone who reads it", "A central data team owns everything", "Whoever reads the data last owns it"], 1, "Orders knows what “complete” means, so Orders should be the one sharing it."),
    q("concept", "What is a data product?", ["A table that anyone may read", "A dataset a team shares on purpose, with an owner, fixed fields and a version", "A dashboard", "A report sold to customers"], 1, "It is shared the way an API would be shipped."),
    q("concept", "Why did Marketing's report break?", ["Orders' tests were weak", "It read Orders' table directly, so a change to what “complete” meant reached it with no warning", "The report was written in the wrong language", "The database was down"], 1, "Nothing crashed and nothing alerted, so the numbers stayed wrong for weeks."),
    q("concept", "Which way of sharing data is built for reports?", ["Reading another team's tables directly", "Calling their API for every record", "Reading their data product", "Sending screenshots"], 2, "It has an owner and a version, and it is made for readers."),
    q("concept", "Why does a data product have a version?", ["To make files bigger", "So a change never surprises its readers", "Because every dataset needs a number", "To hide old data"], 1, "A change arrives as a new version instead of silently altering the old one."),
    q("scenario", "What happens to the report?", ["It breaks like before", "Nothing changes: it reads orders_daily, whose is_completed field still covers both", "It shows zero revenue", "Marketing must rewrite it"], 1, "Orders can change its own table freely while the published promise stays the same.", "Orders splits a status again inside its own table, and Marketing's report reads orders_daily."),
    q("scenario", "Do you need data products yet?", ["Yes, always", "Probably not: keep it simple until more teams read the data or a wrong number costs a decision", "Only if you use AI", "Only if the company has a data team"], 1, "If the answer to all three questions is no, a data product is extra work for no benefit yet.", "A single team runs one app, and only that team reads its data."),
    q("scenario", "What went wrong?", ["The data was too large", "The central team does not know what the data means, so every question waits in its queue", "Nobody owns the servers", "The reports were too slow"], 1, "The team that creates the data is the one that knows what it means.", "A company hands all its data to one central team, and every question waits for them."),
    q("advanced", "Why is calling raw tables “data products” not enough?", ["Tables are too small", "Readers still depend on the internals, with no owner, contract or version to protect them", "Raw tables cannot be read", "It is only a naming problem"], 1, "A name does not change what readers depend on."),
    q("advanced", "Why can Orders change its own table freely once orders_daily exists?", ["Because nobody reads it any more", "Readers depend on the published fields, a promise that does not move, and not on the table", "Because changes are always tested", "Because the table is deleted"], 1, "If a change would break the promise, it becomes a new version."),
  ],

  reflection: "Who owns the data your reports read: the team that creates it, a central data team, or nobody clearly?",

  next: {
    day: 39,
    title: "Cloud-native and Kubernetes basics",
    connection: "Today covered who answers for the data. Next comes where systems run: cloud-native design and the basics of Kubernetes. That lesson is published on LinkedIn first and is not here yet.",
  },
});
