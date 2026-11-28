// Day 12 · Write down why, not only what.
// Based on the "Architecture decision records" carousel, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const queueScene = scene({
  label: "Orders, a queue and Email",
  concern: "The reason for the queue is not visible in the code. A record keeps it.",
  cols: 4,
  rows: 1,
  nodes: [
    N("orders", "Orders", "service", 0, 0, "Takes the order and moves on.", ["Never waits for Email"]),
    N("queue", "Queue", "queue", 1, 0, "Holds each confirmation until Email can take it.", ["Absorbs Email's downtime"]),
    N("email", "Email", "service", 2, 0, "Sends confirmations. It goes down sometimes.", ["Reads from the queue when it is back"]),
    N("adr", "ADR-004", "doc", 3, 0, "A one-page note that says why the queue exists.", ["Context, decision, consequences"]),
  ],
  edges: [E("orders", "queue", "confirmation"), E("queue", "email", "delivered later"), E("adr", "queue", "explains")],
});

const steps = [
  step("orders", "queue", "Orders sends a message to the queue", "Instead of calling Email directly, Orders drops a confirmation on a queue and carries on."),
  step("queue", "email", "Email is down, and nothing is lost", "The queue keeps the confirmations until Email returns. Orders never waited for it.", { fail: ["email"] }),
  step("adr", "queue", "A new developer reads the record first", "Without it, they see a queue that looks like overkill and remove it, and confirmations are lost the next time Email fails. The ADR says why it is there.", { noPacket: false }),
];

export default makeArticle({
  day: 12,
  week: 2,
  title: "Write down why, not only what",
  subtitle: "Week 2: Architecture decision records (ADRs)",
  introduction:
    "Code shows what you built. It cannot show why. An architecture decision record is a short note that keeps the reasons alive. This lesson covers what goes in one, when to write one, and how to keep them light.",
  whyItMatters:
    "A decision without its reason will be undone by the next person who does not understand it.",
  objectives: [
    "Explain what an ADR is, and what it is not.",
    "List the five parts of a one-page record.",
    "Decide when a choice deserves a record and where to keep it.",
  ],
  outcomes: ["Write a ten-minute decision record for a choice your team made."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "Orders sends a message through a queue to Email, instead of calling Email directly. A new developer thinks the queue is overkill and removes it. When Email goes down, order confirmations are lost." },
      { type: "callout", tone: "idea", title: "The idea", text: "The reason for the queue lived only in someone's head: Email goes down sometimes, and orders must not wait for it. A short note kept next to the code would have saved the confirmations." },
    ],
    keyTakeaways: ["Decisions outlive the people who made them. Their reasons need to as well."],
    context: {
      terms: [{ term: "ADR", definition: "Architecture decision record: a short note about one decision, its context, the choice and its consequences." }],
      insights: ["If the reason is not written down, it is lost."],
      related: ["Day 11: Trade-offs"],
    },
  },

  core: {
    title: "What an ADR is",
    description: "A short note about one decision: what goes in it, and an example.",
    blocks: [
      {
        type: "comparison", title: "A design document and a decision record",
        columns: [{ id: "d", label: "Design document" }, { id: "r", label: "Decision record" }],
        rows: [
          { label: "Length", values: { d: "Long and rarely updated", r: "Short and focused: one page" } },
          { label: "Covers", values: { d: "The whole system. Hard to find the one reason you need.", r: "One decision, its context and its costs." } },
          { label: "Effort", values: { d: "Days", r: "About ten minutes" } },
        ],
      },
      {
        type: "rows", title: "Five parts, one page", items: [
          { title: "Title and date", text: "What was decided, and when." },
          { title: "Context", text: "The problem and the constraints." },
          { title: "Decision", text: "What we chose, in one sentence." },
          { title: "Alternatives", text: "What we looked at and why not." },
          { title: "Consequences", text: "The gains and what we gave up. This is the part people forget." },
        ],
      },
      { type: "adr", ref: "ADR-004" },
    ],
    keyTakeaways: ["An ADR is one page about one decision.", "Consequences name what you gave up."],
    context: {
      terms: [{ term: "Consequence", definition: "What follows from a decision, good and bad." }],
      insights: ["It records the why, which the code cannot show."],
      related: ["Day 1: Architecture as decisions"],
    },
  },

  how: {
    title: "When to write one, and how to keep it",
    description: "A decision lifecycle, the record in action, and where records belong.",
    blocks: [
      { type: "flow", spec: { alt: "Orders, a queue, Email and a decision record that explains the queue", ...queueScene }, steps, title: "The record in action", explanation: "The record does not change the system. It stops the next person from breaking it by accident." },
      {
        type: "decisionSimulator", title: "Do you need a record?",
        questions: [
          { key: "hard", label: "Is the choice hard or costly to reverse?" },
          { key: "others", label: "Does it affect other teams, real money or a vendor?" },
        ],
        verdicts: { write: { label: "Write one", text: "Someone will ask “why?” in six months." }, skip: { label: "Skip it", text: "You could change it in an afternoon." } },
        table: { TT: "write", TF: "write", FT: "write", FF: "skip" },
        legend: true,
        scenarios: [
          { id: "s1", text: "Putting a queue between Orders and Email.", answers: { hard: true, others: true }, verdict: "write", explanation: "It shapes failure behaviour and affects another team." },
          { id: "s2", text: "Renaming a local variable.", answers: { hard: false, others: false }, verdict: "skip", explanation: "An afternoon at most. No record needed." },
          { id: "s3", text: "Signing a contract with a pricing vendor.", answers: { hard: true, others: true }, verdict: "write", explanation: "Real money and a vendor you will depend on." },
          { id: "s4", text: "Choosing the format of a log line in one service.", answers: { hard: false, others: false }, verdict: "skip", explanation: "Contained and easy to change." },
        ],
      },
    ],
    keyTakeaways: ["Write a record when a choice is hard to undo, affects others or involves money.", "Skip it for choices you could change in an afternoon."],
    context: {
      terms: [{ term: "Superseded", definition: "A record replaced by a newer one. It stays in the history." }],
      insights: ["Never delete an old record: it shows how the thinking moved on."],
      related: ["Day 11: Trade-offs"],
    },
  },

  why: {
    title: "Why it matters: keep them honest and light",
    description: "The lifecycle, where records live, and how to make the habit last.",
    blocks: [
      {
        type: "rows", title: "Decisions change, so records change too", items: [
          { title: "Proposed", text: "Written, open for comment." },
          { title: "Accepted", text: "Agreed and now in force." },
          { title: "Superseded", text: "Replaced by a newer record. Never delete it." },
        ],
      },
      {
        type: "comparison", title: "Where to keep them",
        columns: [{ id: "w", label: "Wiki page" }, { id: "r", label: "In the repo" }],
        rows: [
          { label: "Findability", values: { w: "Easy to lose. Drifts away from the code.", r: "Easy to find: plain text files, numbered, next to the code." } },
          { label: "Versioning", values: { w: "Nobody knows which version is current.", r: "Reviewed and versioned with the code." } },
        ],
        guidance: [{ when: "A habit to start:", choose: "name them 0001, 0002, 0003 and keep one folder." }],
      },
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "A long document is better.", reality: "Nobody reads it. One page, one choice." },
          { myth: "Write it months later, when things calm down.", reality: "Write it before you build, while the reasons are fresh." },
          { myth: "Records can stay as they are forever.", reality: "Mark old decisions as replaced so nobody follows an outdated one." },
        ],
      },
      {
        type: "deeper", title: "Keep it light, and a checklist", minutes: 2,
        blocks: [
          { type: "list", style: "numbered", title: "Make it a habit", items: ["Write it before you build, not after.", "Keep it to one page.", "Review it like code.", "Link it from the pull request."] },
          { type: "list", style: "numbered", title: "The ADR checklist", items: ["One decision per record.", "State the context and constraints.", "List the alternatives you rejected.", "Name the costs you accepted.", "Store it next to the code."] },
        ],
      },
    ],
    keyTakeaways: ["Keep records short, in the repo, and honest about what was given up."],
    context: {
      terms: [{ term: "Pull request", definition: "A proposed code change that others review before it is merged." }],
      insights: ["A ten-minute note can save a ten-week debate."],
      related: ["Day 6: Office politics"],
    },
    references: [{ title: "Documenting Architecture Decisions", author: "Michael Nygard", year: "2011", note: "The post that popularised ADRs." }],
  },

  adrs: [
    {
      id: "ADR-004",
      title: "Send order confirmations through a queue",
      status: "Accepted",
      context: "Orders must confirm every order to the customer by email. The Email service goes down from time to time, and an order must never wait for it or be lost because of it.",
      decision: "Orders puts each confirmation on a queue. Email reads from the queue when it is available.",
      options: [
        { name: "Call Email directly", chosen: false, summary: "Orders calls Email over HTTP while handling the order.", pros: ["Simplest to build", "One fewer moving part"], cons: ["When Email is down, orders slow down or confirmations are lost"] },
        { name: "Use a queue", chosen: true, summary: "Orders drops a message; Email picks it up later.", pros: ["Orders never waits for Email", "Confirmations survive Email downtime"], cons: ["A queue to run and monitor", "Confirmations can arrive late"] },
      ],
      consequences: {
        positive: ["Orders is isolated from Email's outages", "No confirmation is lost while Email is down"],
        negative: ["One more component to operate", "Emails may be delayed after an outage"],
      },
      risks: ["The queue itself becomes a single point of failure if it is not monitored"],
      assumptions: ["A delay of a few minutes in a confirmation is acceptable"],
    },
  ],

  recap: [
    "An ADR is a short note about one decision: context, decision, alternatives and consequences.",
    "It records the why, which the code cannot show.",
    "Write one when a choice is hard to undo, affects other teams, involves real money or a vendor, or someone will ask why.",
    "Keep records next to the code, numbered, reviewed and versioned.",
    "Never delete an old record. Mark it superseded.",
  ],

  quiz: [
    q("concept", "What does an ADR record?", ["The whole system design", "One decision: its context, the choice, and its consequences", "A list of bugs", "The team's holiday plans"], 1, "One page, one choice."),
    q("concept", "Which part of an ADR do people most often forget?", ["The title", "The consequences: the gains and what was given up", "The date", "The author"], 1, "The cost you accepted is what future readers need most."),
    q("concept", "What does “superseded” mean for a record?", ["Deleted", "Replaced by a newer record, but kept in the history", "Not yet written", "Rejected"], 1, "An old record shows how the thinking moved on."),
    q("concept", "Where should ADRs usually live?", ["In people's heads", "Next to the code, as numbered plain-text files", "In a chat thread", "On a whiteboard"], 1, "Records that are hard to find do not get read."),
    q("concept", "Which choice does NOT need a record?", ["Adding a queue between two services", "Renaming a private variable you could change in an afternoon", "Signing a contract with a vendor", "Choosing an API that partners will build on"], 1, "Skip it for small choices you could change in an afternoon."),
    q("scenario", "What would have prevented this?", ["A faster Email service", "A record explaining that Email goes down sometimes and orders must not wait for it", "A smaller team", "Removing the queue"], 1, "The reason lived in someone's head, so the next person undid the decision.", "A developer removes a queue as “overkill”, and confirmations are lost the next time Email goes down."),
    q("scenario", "What should the team do with ADR-007?", ["Delete it", "Mark it superseded, and link the new record", "Edit it so it looks as if the new choice was always made", "Hide it"], 1, "Superseded records preserve history.", "Six months later the team replaces a vendor decision recorded in ADR-007."),
    q("scenario", "Which is the better habit?", ["Write it three months after launch", "Write it before you build, in ten minutes, and link it from the pull request", "Write a 30-page document", "Skip it"], 1, "Light and early is what lasts.", "A team wants a decision-record habit that will survive deadlines."),
    q("advanced", "Why is a wiki page often a worse home than the repository?", ["Wikis are slow", "It drifts away from the code, and nobody knows which version is current", "Wikis cannot hold text", "Repositories are free"], 1, "Records versioned with the code stay in step with it."),
    q("advanced", "Why does a short record beat a long design document?", ["It looks tidier", "A one-page note on one decision is found, read and kept up to date; a long document is not", "Long documents are illegal", "It costs less to print"], 1, "Length is the enemy of upkeep."),
  ],

  reflection: "Does your team write down why decisions were made? Which recent decision would you record first?",

  next: {
    day: 13,
    title: "Draw the system at the zoom level your reader needs",
    connection: "Today covered writing down the why. Tomorrow covers drawing the what, so that each reader gets a picture they can understand.",
  },
});
