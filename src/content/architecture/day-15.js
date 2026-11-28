// Day 15 · Use the business's words in the code.
// Based on the "One word. One meaning" carousel, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const names = scene({
  label: "One thing, four names",
  concern: "The same concept in a typical system, with a translation at every step.",
  cols: 4,
  rows: 1,
  nodes: [
    N("biz", "Business", "actor", 0, 0, "Says “member”.", ["Speaks in business terms"], { sublabel: "“member”" }),
    N("code", "Code", "service", 1, 0, "Says “Customer”.", ["Class names"], { sublabel: "“Customer”" }),
    N("db", "Database", "db", 2, 0, "Says “client_acct”.", ["Table names"], { sublabel: "“client_acct”" }),
    N("support", "Support tool", "ui", 3, 0, "Says “user”.", ["Ticket fields"], { sublabel: "“user”" }),
  ],
  edges: [E("biz", "code", "translate"), E("code", "db", "translate"), E("db", "support", "translate")],
});

const steps = [
  step("biz", "code", "The business says “member”", "The code calls the same thing Customer. Somebody has to translate, in their head, every time.", { fail: ["code"] }),
  step("code", "db", "The code says “Customer”", "The database calls it client_acct. A bug report about members now means searching for two other words.", { fail: ["db"] }),
  step("db", "support", "The database says “client_acct”", "The support tool calls it user. Every translation is a place for a bug to hide.", { fail: ["support"] }),
  step("biz", "code", "The fix: one word everywhere", "Agree on one word with the business, then use it in conversation, documents, tickets, code and tables. Keep a one-line glossary owned by the business.", { dir: "reverse" }),
];

export default makeArticle({
  day: 15,
  week: 3,
  title: "Use the business's words in the code",
  subtitle: "Week 3: Domain-driven design, ubiquitous language",
  introduction:
    "Domain-driven design starts with language. Ubiquitous language is one shared set of words that the business and the developers both use, in conversation and in the code. This lesson shows what goes wrong without it.",
  whyItMatters:
    "When the business, the code and the database each use a different word, every bug needs a translator, and things get lost in translation.",
  objectives: [
    "Explain ubiquitous language and where it comes from.",
    "Spot two problems: many words for one idea, and one word with many meanings.",
    "Build the language with four habits.",
  ],
  outcomes: ["Pick five words your teams use and check whether the code uses the same ones."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "The business calls it a booking, the code calls it Reservation, and the database table is called order_hdr. A bug report about cancelled bookings arrives. It takes a day to work out which classes and tables are involved." },
      { type: "callout", tone: "idea", title: "The idea", text: "Three words for one idea means people translate in their heads. If a word needs translating, it will be mistranslated. If the business says it, the code should say it too." },
    ],
    keyTakeaways: ["One idea, one word, used everywhere."],
    context: {
      terms: [{ term: "Ubiquitous language", definition: "One shared language that business and developers both use, within one part of the business. A term from domain-driven design (DDD)." }],
      insights: ["Eric Evans named it in domain-driven design."],
      related: ["Day 16: Bounded contexts", "Day 18: Event storming"],
    },
  },

  core: {
    title: "Two problems, one idea",
    description: "Many words for one idea, and one word for many ideas.",
    blocks: [
      {
        type: "definition", label: "In plain words", term: "Ubiquitous language",
        text: "The same words appear in conversation, in documents and tickets, and in code and tables. Business and developers use them alike.",
        note: "Eric Evans called it ubiquitous language: the language is everywhere the work is.",
      },
      {
        type: "columns", title: "Two ways a language breaks", columns: [
          { title: "One thing, many names", tone: "hot", style: "squares", items: ["Business says “member”", "Code says “Customer”", "Database says “client_acct”", "Support tool says “user”"] },
          { title: "One word, many meanings", style: "squares", items: ["Take the word “order”", "Sales: a signed quote", "The warehouse: a box to pick", "Finance: an invoice to collect"] },
        ],
      },
      {
        type: "decisionSimulator", title: "Which problem is it?",
        questions: [{ key: "many", label: "Are there several words for ONE idea?" }],
        yesNo: ["Several words, one idea", "One word, several ideas"],
        verdicts: { rename: { label: "Rename to one word", text: "Agree on a word, then rename the code and tables to match." }, boundary: { label: "Set boundaries", text: "Draw a boundary where the meaning changes (Day 16)." } },
        table: { T: "rename", F: "boundary" },
        scenarios: [
          { id: "s1", text: "The business says booking, the code says Reservation, the table says order_hdr.", many: true, verdict: "rename", explanation: "One idea with three names. Choose Booking and rename the rest." },
          { id: "s2", text: "In the meeting everybody agrees on “order”, then Sales builds a quote, the warehouse a pick list, and Finance an invoice.", many: false, verdict: "boundary", explanation: "One word means three things. You need boundaries, not a rename." },
          { id: "s3", text: "Support calls them users, Sales calls them leads, the code calls them Person, and they are all the same people.", many: true, verdict: "rename", explanation: "Several words for one idea inside one part of the business." },
        ],
      },
    ],
    keyTakeaways: ["Many names for one idea: rename. One name for many ideas: draw boundaries."],
    context: {
      terms: [{ term: "Glossary", definition: "A short list of the shared words, with one line each, owned by the business." }],
      insights: ["Everyone agrees in the meeting, then builds something different."],
      related: ["Day 16: Bounded contexts"],
    },
  },

  how: {
    title: "How a language gets lost, and how to build it",
    description: "Follow one concept through four names, then four habits that fix it.",
    blocks: [
      { type: "flow", spec: { alt: "One concept named differently by the business, code, database and support tool", ...names }, steps, title: "Translation at every step", explanation: "The fix does not change the system's behaviour. It removes the translators." },
      {
        type: "rows", title: "Build it with four habits", items: [
          { title: "Keep a one-line glossary", text: "Owned by the business." },
          { title: "Ask “what do you mean?”", text: "Especially when a word feels obvious." },
          { title: "Name classes and tables after the glossary", text: "So the code speaks the same language." },
          { title: "Rename in code when the business renames", text: "A language is alive, and the code follows it." },
        ],
      },
    ],
    keyTakeaways: ["Every translation is a place for a bug to hide.", "Four habits build the language."],
    context: {
      terms: [{ term: "Domain", definition: "The area of the business the software is about." }],
      insights: ["The next bug report says booking, and the developer searches the code for Booking."],
      related: ["Day 18: Event storming"],
    },
  },

  why: {
    title: "Why it matters, and the catch",
    description: "Meanings can differ across boundaries, so name where the boundaries are.",
    blocks: [
      {
        type: "rows", title: "The catch: meanings can differ across boundaries", items: [
          { title: "Inside one boundary", text: "A word has one meaning." },
          { title: "Across boundaries", text: "Translate on purpose at the edge." },
          { title: "Ownership", text: "Name who owns each meaning." },
        ],
      },
      { type: "callout", tone: "tip", title: "Draw the boundary, then fix the word", text: "Tomorrow covers where those boundaries go: bounded contexts." },
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "Translate business words into technical words in your head.", reality: "Every translation is a chance for misunderstanding. Use the business's word in the code." },
          { myth: "One word can stand for two different things.", reality: "Decide whether it is one idea, or two ideas that need separate names and boundaries." },
          { myth: "Write the glossary once and be done.", reality: "A glossary nobody keeps up to date turns into one more source of confusion." },
        ],
      },
      {
        type: "deeper", title: "The language checklist", minutes: 2,
        blocks: [{ type: "list", style: "numbered", items: ["List the five words your teams use most.", "Write one line for each, with its business owner.", "Check the code uses the same words.", "Find words with two meanings and set boundaries.", "Rename what does not match."] }],
      },
    ],
    keyTakeaways: ["Fix the word first, and the design gets easier."],
    context: {
      terms: [{ term: "Boundary", definition: "A line inside which a word has one clear meaning." }],
      insights: ["Inside one boundary, one meaning."],
      related: ["Day 16: Bounded contexts"],
    },
  },

  recap: [
    "Ubiquitous language: the same words in conversation, documents, code and tables.",
    "Two problems: many words for one idea, and one word for many ideas.",
    "Build it with a business-owned glossary, honest questions, and code named after it.",
    "Inside one boundary a word has one meaning. Across boundaries, translate on purpose.",
    "Fix the word first, and the design gets easier.",
  ],

  quiz: [
    q("concept", "What is ubiquitous language?", ["A programming language", "One shared language that business and developers both use, in conversation and in code", "A translation tool", "A naming convention for files"], 1, "It comes from domain-driven design."),
    q("concept", "Who should own the glossary?", ["The business", "The database team", "A single developer", "The build system"], 0, "It records the business's words."),
    q("concept", "What should a developer do when a word feels obvious?", ["Move on", "Ask “what do you mean?”", "Look it up online", "Rename it"], 1, "Obvious words hide different meanings."),
    q("concept", "What does “one word, many meanings” look like?", ["The word “order” meaning a quote, a pick list and an invoice to different teams", "A typo", "A word with a long name", "A deprecated word"], 0, "Everyone agrees in the meeting, then builds something different."),
    q("concept", "What does the passage say every translation is?", ["A place for a bug to hide", "A step in the glossary", "A form of testing", "A cost saving"], 0, "If a word needs translating, it will be mistranslated."),
    q("scenario", "What should the team do?", ["Keep three names", "Agree one word, such as Booking, rename the class and table, and keep a short glossary", "Rename only the table", "Ask the database team"], 1, "Then the next bug report says booking and the developer searches for Booking.", "The business says booking, the code says Reservation, and the table is order_hdr."),
    q("scenario", "What is the better approach?", ["Make one Order class for all three", "Draw boundaries where the meaning changes, and translate at the edges", "Ban the word “order”", "Ask Finance to decide for everyone"], 1, "One word with three meanings needs boundaries, not a single model.", "Sales, the warehouse and Finance each mean something different by “order”."),
    q("scenario", "What should happen in the code?", ["Keep the old name", "Rename it when the business renames it", "Add a comment", "Wait a year"], 1, "A language is alive, and the code follows it.", "The business decides to call members “subscribers”."),
    q("advanced", "Why does ubiquitous language reduce bugs?", ["It removes translation steps where meanings get lost", "It makes code shorter", "It replaces testing", "It speeds up servers"], 0, "Each translation is a chance for misunderstanding."),
    q("advanced", "Why must meanings still be allowed to differ across boundaries?", ["They cannot", "Different parts of the business legitimately use a word differently; the answer is to make boundaries explicit and translate at the edge", "To save effort", "Because words are random"], 1, "That leads to bounded contexts, tomorrow's topic."),
  ],

  reflection: "Which word means two things in your company, and which two teams disagree about it?",

  next: {
    day: 16,
    title: "One word can mean different things in different parts of the business",
    connection: "Today was about one shared language. Tomorrow covers what to do when a word legitimately means different things: draw a boundary.",
  },
});
