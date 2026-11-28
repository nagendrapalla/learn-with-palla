// Day 14 · Your system ends up shaped like your teams.
// Based on the "Conway's law and team topologies" carousel, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const gate = scene({
  label: "A gate at the end",
  concern: "Compliance sat in a separate team at the end of the process, so its checks became a gate in the system.",
  cols: 4,
  rows: 1,
  nodes: [
    N("dev", "Developers", "team", 0, 0, "Build first, ask later.", ["Ship features"]),
    N("gate", "Compliance gate", "shield", 1, 0, "A separate team at the end. Its sign-off became a hand-off in the system.", ["Checks at the end"]),
    N("review", "Month-end review", "doc", 2, 0, "Where the surprises surfaced.", ["Late findings"]),
    N("risk", "Risk and compliance", "team", 3, 0, "Two developers now sit with this team.", ["Weekly reviews"]),
  ],
  edges: [E("dev", "gate", "hand off"), E("gate", "review", "late findings"), E("risk", "dev", "weekly review")],
});

const steps = [
  step("dev", "gate", "The org chart becomes a gate", "Compliance is a separate team at the end, so its checks became a gate in the system. Developers built first and asked later."),
  step("gate", "review", "Surprises at month end", "Findings arrive late, when they are expensive to fix.", { fail: ["review"] }),
  step("risk", "dev", "The fix: change the teams", "Two developers moved to sit with risk and compliance. Reviews became weekly, and the gate stopped being a gate."),
];

export default makeArticle({
  day: 14,
  week: 2,
  title: "Your system ends up shaped like your teams",
  subtitle: "Week 2: Conway's law and team topologies",
  introduction:
    "Your system will copy your org chart. This lesson covers Conway's law, how to use it on purpose, and four kinds of team that make a good shape.",
  whyItMatters:
    "When every feature needs two teams to agree, the code grows a wall between them.",
  objectives: [
    "State Conway's law and recognise it in a real system.",
    "Explain the “inverse Conway manoeuvre”.",
    "Name the four team types and three interaction modes.",
  ],
  outcomes: ["Look at an org chart next to a system diagram and spot the boundaries that need attention."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "An online shop has one frontend team and one backend team. Every feature needs both teams to agree, so changes wait on meetings, and a thick layer of code grows between front and back." },
      { type: "callout", tone: "idea", title: "The idea", text: "A system ends up mirroring how the teams that build it communicate. Design the teams and the system together." },
    ],
    keyTakeaways: ["Systems copy the teams that build them."],
    context: {
      terms: [{ term: "Conway's law", definition: "A system's structure mirrors the communication structure of the organisation that builds it." }],
      insights: ["Melvin Conway wrote this down in the late 1960s."],
      related: ["Day 5: Late projects", "Day 16: Bounded contexts"],
    },
  },

  core: {
    title: "Conway's law",
    description: "What it says, and an example of it going wrong.",
    blocks: [
      {
        type: "definition", label: "In plain words", term: "Conway's law",
        text: "The system follows how people communicate. Teams that rarely talk build parts that connect badly.",
        note: "A split in the org becomes a split in the system, and a sign-off step becomes a hand-off between components.",
      },
      { type: "flow", spec: { alt: "Developers, a compliance gate and a month-end review", ...gate }, steps, title: "A credit platform, and a gate at the end", explanation: "The system took the shape of the org chart. Changing the teams changed the system." },
      {
        type: "comparison", title: "By accident and on purpose",
        columns: [{ id: "a", label: "By accident" }, { id: "p", label: "On purpose" }],
        rows: [
          { label: "What happens", values: { a: "The system takes whatever shape the org chart has.", p: "Group people around the system you want, then let it follow." } },
        ],
        guidance: [{ when: "Order matters:", choose: "change the teams first. The architecture follows." }],
      },
    ],
    keyTakeaways: ["The inverse Conway manoeuvre shapes the teams to get the system you want.", "Change the teams first."],
    context: {
      terms: [{ term: "Inverse Conway manoeuvre", definition: "Shaping the team structure on purpose to encourage the architecture you want." }],
      insights: ["If the boundaries in your code cut across one team, expect friction."],
      related: ["Day 16: Bounded contexts"],
    },
  },

  how: {
    title: "Four team types and three ways to interact",
    description: "A simple vocabulary from Team Topologies, by Matthew Skelton and Manuel Pais.",
    blocks: [
      {
        type: "rows", title: "Four kinds of team", items: [
          { title: "Stream-aligned", text: "Owns one flow of work end to end." },
          { title: "Platform", text: "Gives others a paved road to build on." },
          { title: "Enabling", text: "Helps other teams learn something new." },
          { title: "Specialist", text: "Owns one hard part few people understand." },
        ],
      },
      { type: "callout", tone: "tip", title: "Most teams should be stream-aligned", text: "The others exist to help them." },
      {
        type: "cards", title: "Three ways teams interact", items: [
          { title: "Collaboration", tone: "hot", text: "Work closely, for a short and defined time. It is expensive, so give it an end date." },
          { title: "As a service", text: "One team simply uses what another provides." },
          { title: "Facilitating", text: "One team coaches another." },
        ],
      },
    ],
    keyTakeaways: ["Four team types: stream-aligned, platform, enabling, specialist.", "Collaboration is expensive: give it an end date."],
    context: {
      terms: [
        { term: "Stream-aligned team", definition: "A team that owns one flow of work from end to end." },
        { term: "Platform team", definition: "A team that provides shared tools and services to others." },
      ],
      insights: ["Platform and enabling teams exist to make stream-aligned teams faster."],
      related: ["Day 17: Core, supporting and generic"],
    },
    references: [{ title: "Team Topologies", author: "Matthew Skelton and Manuel Pais", year: "2019", note: "IT Revolution." }],
  },

  why: {
    title: "Why it matters: team size and load",
    description: "A team can only hold so much in its head.",
    blocks: [
      {
        type: "list", style: "numbered", title: "Give each team a scope it can truly understand",
        items: ["Too much to know means slow, careless changes.", "Split by what the business does, not by technical layer.", "Keep teams small, roughly five to nine people."],
      },
      { type: "callout", tone: "tip", title: "The test", text: "Can the team explain its whole area without opening a document?" },
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "Redesign the services and the problem is solved.", reality: "Redesigning services without changing the teams brings the old shape back." },
          { myth: "One shared service many teams change is efficient.", reality: "A service that many teams must change together is a coordination bottleneck." },
          { myth: "Split teams by technical layer.", reality: "Frontend and backend teams cannot deliver a feature independently." },
        ],
      },
      {
        type: "checklist", id: "conway", title: "The Conway checklist",
        intro: "Tick each step as you do it with your own teams and systems.",
        items: ["Draw the teams next to the system diagram.", "Find boundaries that cut across one team.", "Find hand-offs that need a ticket and a wait.", "Decide the shape you want in a year.", "Change the team shape first."],
      },
    ],
    keyTakeaways: ["Design the teams and the system together."],
    context: {
      terms: [{ term: "Hand-off", definition: "Work passing from one team to another, usually needing a ticket and a wait." }],
      insights: ["A ten-person team that owns a business area end to end beats three teams that must agree."],
      related: ["Day 15: Ubiquitous language"],
    },
  },

  recap: [
    "Conway's law: a system mirrors the communication structure of the teams that build it.",
    "A split in the organisation becomes a split in the system.",
    "Use it on purpose: change the team shape first, and the architecture follows.",
    "Four team types (stream-aligned, platform, enabling, specialist); most should be stream-aligned.",
    "Keep teams small, and split by what the business does, not by technical layer.",
  ],

  quiz: [
    q("concept", "What does Conway's law say?", ["Bigger teams ship faster", "A system's structure mirrors the communication structure of the organisation that builds it", "Code should be commented", "Meetings are useful"], 1, "Teams that rarely talk build parts that connect badly."),
    q("concept", "What is a stream-aligned team?", ["A team that owns one flow of work end to end", "A team of specialists in one tool", "A team that only does testing", "A temporary task force"], 0, "Most teams should be stream-aligned."),
    q("concept", "What does a platform team do?", ["Owns one hard part few people understand", "Gives others a paved road to build on", "Coaches other teams", "Works closely with one team for a short time"], 1, "Platform teams provide shared tools and services."),
    q("concept", "Which interaction mode is expensive and should have an end date?", ["As a service", "Collaboration", "Facilitating", "Specialist"], 1, "Collaboration means working closely together, which should be time-limited."),
    q("concept", "Roughly how big should a team be?", ["One or two", "Five to nine", "Twenty", "As big as needed"], 1, "A team can only hold so much in its head."),
    q("scenario", "What is Conway's law in action?", ["Nothing", "The compliance team sat at the end, so its checks became a gate in the system", "Developers were slow", "Compliance was too strict"], 1, "A sign-off step became a hand-off between components.", "A credit platform has a separate compliance team at the end. Surprises appear at month-end review."),
    q("scenario", "What is the likely fix?", ["Add a third team", "Reorganise around business areas, so one team owns a feature end to end", "Add more meetings", "Hire more backend engineers"], 1, "Teams split by technical layer cannot deliver independently.", "A shop with separate frontend and backend teams finds every feature needs both to agree."),
    q("scenario", "What comes first?", ["The architecture", "The team structure", "The meeting schedule", "The tooling"], 1, "Change the teams first. The architecture follows.", "You want a system split into independent business areas."),
    q("advanced", "Why does redesigning services without changing teams often fail?", ["Services are hard to design", "Communication patterns stay the same, so the old structure re-emerges", "Teams dislike diagrams", "It is too expensive"], 1, "Conway's law says the communication structure wins."),
    q("advanced", "Why split teams by what the business does rather than by layer?", ["It looks neater", "A team that owns a business area end to end can ship without waiting on others", "Layers do not exist", "It saves money"], 1, "Ownership of the whole flow removes hand-offs."),
  ],

  reflection: "Does your system look like your org chart? Which boundary in the code is also a boundary between teams?",

  next: {
    day: 15,
    title: "Use the business's words in the code",
    connection: "Today covered how teams shape systems. Week 3 starts domain-driven design with a deceptively simple idea: use the business's own words.",
  },
});
