// Day 6 · A good design still needs people to agree to it.
// Based on the "Office politics for architects" carousel, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const talk = scene({
  label: "Build agreement before the meeting",
  concern: "A design that surprises the teams who must use it rarely survives the first deadline.",
  cols: 3,
  rows: 2,
  nodes: [
    N("arch", "Architect", "actor", 0, 0, "Proposes a new API layer that will change other teams' work.", ["Listens first", "Shows what each team gains"]),
    N("a", "Team A", "team", 1, 0, "Calls the database directly today, and has a deadline.", ["Raises concerns early", "Helps shape the plan"]),
    N("b", "Team B", "team", 1, 1, "Same: the new layer would cost it time before it pays off.", ["Raises concerns early", "Helps shape the plan"]),
    N("api", "New API layer", "service", 2, 0, "The change everyone must adopt.", ["Gets used when people agree to it"]),
    N("meeting", "Big meeting", "doc", 0, 1, "Where the decision is announced.", ["Confirms agreement, instead of creating it"]),
  ],
  edges: [E("arch", "a", "talk first"), E("arch", "b", "talk first"), E("a", "api", "adopts"), E("b", "api", "adopts"), E("meeting", "arch", "announce")],
});

const steps = [
  step("meeting", "arch", "The surprise version", "The architect announces the new layer in a big meeting. Nobody asked the teams, and they see only the cost.", { fail: ["a", "b"] }),
  step("arch", "a", "Talk to Team A first", "Hear their concerns, show what they gain, and adjust the plan with them."),
  step("arch", "b", "Talk to Team B first", "Same conversation, separately. Their deadline matters to them more than the diagram does."),
  step("a", "api", "Team A adopts it", "By the meeting, the teams already agree, because the plan already reflects what they said."),
  step("b", "api", "Team B adopts it", "The new layer gets used, and the meeting only confirms what is already settled."),
];

export default makeArticle({
  day: 6,
  week: 1,
  title: "A good design still needs people to agree to it",
  subtitle: "Week 1: Office politics for architects",
  introduction:
    "Architecture decisions change other people's work, so they need other people's help. In the useful sense, office politics means building agreement. This lesson covers five habits that build trust.",
  whyItMatters:
    "The best design still fails if nobody supports it, and a surprise decision rarely gets support.",
  objectives: [
    "Explain why architects cannot avoid office politics.",
    "Name the five habits that build trust.",
    "Know when to compromise, and how to prepare for it.",
  ],
  outcomes: ["Bring people along with a design instead of announcing it to them."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "An architect designs a clean new API layer and announces it in a big meeting. Two teams quietly keep calling the database directly. Nobody asked them, and the new layer would have cost them their deadlines." },
      { type: "callout", tone: "idea", title: "The idea", text: "The decision changed their work without their input, so they saw the cost and none of the benefit. Talk to people before the meeting, not only in it." },
    ],
    keyTakeaways: ["A design needs agreement as much as it needs correctness."],
    context: {
      terms: [{ term: "Political capital", definition: "Goodwill and influence. Every action can spend, earn or borrow it." }],
      insights: ["As an architect you talk to more stakeholders, more often, than you did as a senior developer."],
      related: ["Day 2: Architect roles", "Day 9: Stakeholders"],
    },
  },

  core: {
    title: "Five habits that build trust",
    description: "What to do routinely, and why you cannot opt out.",
    blocks: [
      {
        type: "definition", label: "In plain words", term: "Office politics",
        text: "Knowing who is affected by a decision, talking to them early, and building agreement before it is announced. It is part of the architect's job, not a distraction from it.",
        note: "You cannot avoid it: people come with their own goals, and getting things done needs other people's help.",
      },
      {
        type: "rows", title: "The five habits", items: [
          { title: "1. Know the organisation's goals", text: "Understand strategy, and how the company makes and invests money. Asking for people, tools or licences is asking for an investment, so be ready to say what return it brings." },
          { title: "2. Address concerns promptly", text: "Unresolved issues get escalated and look bigger than they are. Show you listened and understood; if you will not act, explain why." },
          { title: "3. Help others with their goals", text: "Assist when it does not conflict with your values or company goals, and expect nothing in return. Goodwill builds up." },
          { title: "4. Know when to compromise", text: "Compromise when you lack leverage, or when it pays off later. Decide beforehand what matters and what is acceptable." },
          { title: "5. Mind cultural differences", text: "Teams, customers and partners span the world. Learn about the people you work with, and communicate clearly." },
        ],
      },
      {
        type: "decisionTree", title: "Should you compromise?",
        intro: "A compromise is a plan, not a loss.",
        start: "a",
        nodes: {
          a: { question: "Have you decided what matters to you, and what you can accept?", yes: "b", no: "r1" },
          b: { question: "Do you lack leverage here, or would giving way now pay off later?", yes: "r2", no: "r3" },
          r1: { result: { title: "Prepare first", text: "Decide beforehand what you must keep and what you can give. Without that, you may lose anyway.", tone: "tip" } },
          r2: { result: { title: "Compromise, on purpose", text: "Listen to understand the other side first. It may give you extra points to make, or show you the middle ground." } },
          r3: { result: { title: "Hold your position, and explain your reasoning", text: "Explain why. Ask what the other side really needs from this.", tone: "warning" } },
        },
      },
    ],
    keyTakeaways: ["Politics for an architect is mostly relationships.", "Prepare before you negotiate, and compromise on purpose."],
    context: {
      terms: [{ term: "Leverage", definition: "The power to influence an outcome in a negotiation." }],
      insights: ["Asking “what does the other side really need from this?” is often the shortest path to agreement."],
      related: ["Day 9: Stakeholders"],
    },
  },

  how: {
    title: "Build agreement before the meeting",
    description: "The surprise version against the talk-first version of the same decision.",
    blocks: [
      { type: "p", lead: true, text: "The same design can land two ways. Step through the surprise version, then the version where the architect talked first." },
      { type: "flow", spec: { alt: "An architect talking to two teams before a meeting about a new API layer", ...talk }, steps, title: "Surprise, then agreement", explanation: "The design did not change. What changed was who had a say in it before the announcement." },
      {
        type: "columns", title: "Trust, not tricks", columns: [
          { title: "Builds trust", tone: "hot", style: "check", items: ["Listening", "Following up", "Helping", "Explaining your reasoning"] },
          { title: "Burns trust", style: "cross", items: ["Ignoring concerns", "Keeping score", "Surprising people"] },
        ],
      },
    ],
    keyTakeaways: ["Agreement built before the meeting survives it.", "Follow up on every concern, even when the answer is no."],
    context: {
      terms: [{ term: "Escalate", definition: "Pass an unresolved issue up to someone with more authority." }],
      insights: ["At minimum, make sure the person knows their concern has been noted."],
      related: ["Day 5: Late projects", "Day 12: ADRs"],
    },
  },

  why: {
    title: "Why it matters, and the common mistakes",
    description: "What goes wrong when agreement is skipped.",
    blocks: [
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "If the design is right, people will accept it.", reality: "Trying to win the argument instead of the agreement leaves people feeling overruled." },
          { myth: "A big meeting is the place to announce the decision.", reality: "Surprising people in a large meeting makes them defend their position instead of hearing yours." },
          { myth: "Only the builders matter.", reality: "Ignoring the people who will maintain the design costs you later." },
        ],
      },
      { type: "callout", tone: "tip", title: "Good architecture needs good relationships", text: "Done well, politics makes good technical decisions easier to land." },
      {
        type: "deeper", title: "The politics checklist", minutes: 2,
        blocks: [{ type: "list", style: "numbered", items: ["Know the organisation's goals.", "Answer concerns promptly.", "Help others without keeping score.", "Know when to compromise.", "Respect cultural differences."] }],
      },
    ],
    keyTakeaways: ["Talk to people before the meeting, not only in it."],
    context: {
      terms: [{ term: "Stakeholder", definition: "Anyone affected by, or with a stake in, the system or the decision." }],
      insights: ["Outsourced work and global customers make cultural awareness part of the job."],
      related: ["Day 9: Stakeholders", "Day 14: Conway's law"],
    },
  },

  recap: [
    "Architects cannot avoid office politics: decisions change other people's work.",
    "Know the organisation's goals, so you can say what return a request brings.",
    "Address concerns promptly, and help others without keeping score.",
    "Know when to compromise, and decide beforehand what matters to you.",
    "Build agreement before the meeting: the best design fails if nobody supports it.",
  ],

  quiz: [
    q("concept", "In the useful sense, what is office politics for an architect?", ["Scheming against colleagues", "Knowing who is affected, talking to them early and building agreement", "Avoiding meetings", "Winning every argument"], 1, "It is relationship work: making sure decisions that affect others have their input."),
    q("concept", "What is “political capital”?", ["Money in the budget", "Goodwill that every action can spend, earn or borrow", "The title on a business card", "A company's headquarters"], 1, "A little political skill goes a long way."),
    q("concept", "Why should you know the organisation's goals?", ["To impress executives", "Asking for people, tools or licences is asking for an investment, so you need to say how it fits the company's goals", "So that you can skip meetings", "So that you can set your own goals"], 1, "Be ready to say how a request fits the goals and what return it brings."),
    q("concept", "What is the minimum response to a concern someone raises?", ["Nothing", "Make sure the person knows the concern has been noted", "Forward it to their manager", "Argue with it"], 1, "Unresolved issues get escalated and look bigger than they are."),
    q("concept", "When is it sensible to compromise?", ["Always", "When you lack leverage, or when giving way now pays off later", "Never", "Only with executives"], 1, "Decide beforehand what matters and what is acceptable."),
    q("scenario", "What should the architect have done?", ["Escalate to management", "Talk to each team before the meeting, hear their concerns and adjust the plan with them", "Make the layer mandatory", "Cancel the design"], 1, "The teams saw only the cost because they had no say. Early conversations give them one.", "An architect announces a new API layer in a big meeting. Two teams quietly keep calling the database directly."),
    q("scenario", "What is the best way to handle the request?", ["Do nothing", "Help them if it does not conflict with your values or company goals, and expect nothing in return", "Help, but keep a record of favours", "Refuse all help requests"], 1, "Avoid a reputation for favours with strings attached. Goodwill builds up.", "A colleague from another team asks for a day of your time on their problem."),
    q("scenario", "What should you do first?", ["Insist on your plan", "Decide what matters to you and what you can accept", "Agree to everything", "Delay the talks"], 1, "Preparation is what makes a compromise a plan, not a loss.", "You are about to negotiate the scope of a design with another team."),
    q("advanced", "Why does “winning the argument” often backfire?", ["Because arguments are expensive", "Because people who feel overruled do not support the outcome", "Because it takes too long", "Because architects never argue"], 1, "A decision people do not support gets worked around. Agreement beats victory."),
    q("advanced", "Why is listening to the other side first valuable in a negotiation?", ["It wastes their time", "It may give you extra points to make, or show you the middle ground", "It delays the decision indefinitely", "It lets you avoid compromising"], 1, "You learn what the other side really needs from this."),
  ],

  reflection: "What has helped you win support for a technical decision, and what would you do differently next time?",

  next: {
    day: 7,
    title: "Every risk gets one of four answers",
    connection: "Today covered building agreement. Tomorrow covers another thing teams need to agree on: what could go wrong and what to do about it.",
  },
});
