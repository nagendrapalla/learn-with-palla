// "In real projects": the practical section that follows the teaching in each article-style lesson.
// For every day: where the lesson helps on a real project, one documented real-world case, and three
// things to try on your own project. Cases are documented events, written in our own words; each
// lists its source under "Further reading". Numbers are only the ones those sources agree on.

import { PRACTICE_11_37 } from "./_practice-11-37.js";

const PRACTICE_1_10 = {
  1: {
    intro: "Architecture is easiest to see in real projects at the moment someone says, “we cannot change that now.”",
    helps: [
      { title: "Spot the expensive decisions early", text: "Ask the two questions from this lesson in design reviews: who else is affected, and how hard would it be to undo? Decisions that score high on both deserve a written record, a second opinion and more time." },
      { title: "Review at the right depth", text: "Approve a button colour or a private field quickly. Slow down for a public API, the shape of a shared database, or a choice between direct calls and events. This keeps reviews short without letting the costly decisions through." },
      { title: "Explain the system to different people", text: "Draw a module view for developers and a deployment view for operations, instead of one diagram that serves neither. Each group then sees the part of the architecture it has to act on." },
    ],
    example: {
      title: "Real-world example: the year 2000 problem",
      text: [
        "For decades, many systems stored a year as two digits, such as 98 for 1998, to save scarce memory and storage. It looked like a small, sensible choice, and countless teams made it independently. By the late 1990s it was built into file formats, databases and interfaces everywhere, so making 00 mean 2000 meant finding and changing it across all of them. Organisations around the world spent years checking and fixing systems before 1 January 2000.",
        "A related case is NASA's Mars Climate Orbiter, lost in 1999. The investigation found that software on the ground produced thruster data in pound-force seconds while the spacecraft software expected newton-seconds. The failure sat at the contract between two parts, which is exactly where this lesson says to look.",
      ],
      takeaway: "A decision that many things depend on becomes expensive long before anyone notices it was a decision, and the boundaries between parts are where mistakes hide. Naming both early is cheaper than fixing them later.",
    },
    steps: [
      "List the five biggest decisions in your current project. For each one, answer: who else is affected, and how hard would it be to undo?",
      "Pick one public contract (an API, an event or a shared table) and write down who owns it and what it promises, including units and formats.",
      "Draw one module view and one deployment view of your system, one page each. Show them to a developer and to someone in operations and ask what is missing.",
    ],
    references: [
      { title: "Mars Climate Orbiter Mishap Investigation Board, Phase I Report", author: "NASA", year: "1999" },
    ],
  },

  2: {
    intro: "In real organisations the job titles vary, but the questions do not. Knowing the questions is what makes the roles useful.",
    helps: [
      { title: "Get questions to the right person faster", text: "Use the seven questions as a map. When a new feature starts, each open question (fit, requirements, build, data, load, attack, hosting) gets a named owner instead of waiting in a shared inbox." },
      { title: "Find the gaps in a small team", text: "In a startup, one person often wears several hats. Naming the hats shows which questions nobody is asking, such as “how could this be attacked?”" },
      { title: "Hire and plan more precisely", text: "“We need an architect” becomes “we need someone to design this solution”, or “someone for data”, or “someone for security”. You get a better candidate and a clearer first month." },
    ],
    example: {
      title: "Real-world example: TOGAF",
      text: [
        "TOGAF, a widely used enterprise architecture framework from The Open Group, splits an organisation's architecture into four domains: business, data, application and technology. Organisations that adopt it often give each domain its own owner. That mirrors the idea in this lesson: the same system is looked at through different questions, and each question needs someone who answers it.",
        "Small companies do not need the framework. They need the habit it encodes: ask every one of those questions about a new system, and know who decides when two answers disagree.",
      ],
      takeaway: "Frameworks and titles differ between companies. The stable part is the list of questions and an owner for each one.",
    },
    steps: [
      "Write the seven questions on one page and put a name next to each. Use “nobody yet” where it is true.",
      "Look at the empty ones. Those are your unowned risks, and the best place to start.",
      "Agree who decides when two roles give different answers, and write it down where the team will find it.",
    ],
    references: [{ title: "The TOGAF Standard", author: "The Open Group" }],
  },

  3: {
    intro: "Most real projects mix both approaches, so the useful skill is knowing which decisions need design up front and which can wait.",
    helps: [
      { title: "Decide how much design goes first", text: "Even in a sprint-based team, hard-to-undo decisions (who owns the data, public APIs, how services talk) deserve thought before coding. Screen layouts and internal structure can follow the code." },
      { title: "Make design visible in sprints", text: "Add one question to backlog refinement: what decision does this story force, and could we undo it cheaply? It takes a minute and catches the stories that need a design conversation." },
      { title: "Choose the process for the project, not the trend", text: "Fixed requirements, regulation or a hard deadline may justify more planning up front. An uncertain new product needs short feedback loops. Say which one you are in." },
    ],
    example: {
      title: "Real-world example: the paper behind Waterfall",
      text: [
        "In 1970 Winston Royce published “Managing the Development of Large Software Systems”. It contains the diagram usually shown as the origin of Waterfall: analysis, design, coding, testing and operations in a strict sequence. The name came later, and Royce did not present that one-way version as the answer. His text called it risky and likely to fail, because a problem found in testing could force a redesign, and he went on to suggest further steps, such as building a pilot version first and involving the customer.",
        "Teams that adopted the one-way picture and skipped his cautions then ran into the late testing and costly change that this lesson describes.",
      ],
      takeaway: "The problem was never planning. It was waiting until the end to learn whether the plan worked, which is what short feedback loops fix.",
    },
    steps: [
      "List the decisions your next sprint will force, and mark the ones that would be hard to undo.",
      "For each marked decision, hold a short design conversation before the sprint and write a few lines on what you decided and why.",
      "After the sprint, check whether any early decision had to change, and note what you learned.",
    ],
    references: [
      { title: "Managing the Development of Large Software Systems", author: "Winston W. Royce", year: "1970", note: "Proceedings of IEEE WESCON." },
    ],
  },

  4: {
    intro: "Estimates rarely fail because of bad arithmetic. They fail because a single number hides how much is still unknown.",
    helps: [
      { title: "Give ranges people can plan with", text: "Say “six to ten weeks, depending on the payment provider's API” instead of “eight weeks”. Stakeholders can plan for the range and can see what would move it." },
      { title: "Spend a small prototype where the doubt is biggest", text: "A one or two day proof of concept on the riskiest piece often teaches more than a week of discussion, and it turns a guess into a measured number." },
      { title: "Learn from the gap", text: "Compare each estimate with what actually happened. After a few projects you will see whether your team leans optimistic or pessimistic, and you can correct for it." },
    ],
    example: {
      title: "Real-world example: the Sydney Opera House",
      text: [
        "The Sydney Opera House was first estimated at about A$7 million, with work expected to take around four years. It opened in 1973, roughly ten years late, at a cost of about A$102 million. Building began before the design of its famous roof had been worked out, so a single number was given for a project full of unknowns.",
      ],
      takeaway: "The more unknowns a piece of work has, the wider its range should be, and the more it pays to find things out (analysis, a prototype) before committing to a number.",
    },
    steps: [
      "Take your current estimate and turn it into a best case and a worst case. List the three biggest unknowns behind the gap.",
      "For the biggest unknown, plan a time-boxed spike of a day or two, and re-estimate afterwards.",
      "When the work ships, write the estimate and the actual side by side in a shared note.",
    ],
    references: [{ title: "Sydney Opera House facts", author: "Sydney Opera House" }],
  },

  5: {
    intro: "When a date slips, the first reaction decides the outcome. Having the options ready turns a stressful meeting into a decision.",
    helps: [
      { title: "Open with options, not an apology", text: "Show stakeholders the four levers and what each costs: reduce scope, overtime, add people, reallocate. Reducing scope and reallocating usually cost the least." },
      { title: "Make scope cuts concrete", text: "Rank the remaining features by value and cut from the bottom, with the product owner in the room. “Cut something” is hard to act on. “Cut these three” is not." },
      { title: "Act at the first sign", text: "A two week slip found in week four is cheap to absorb. The same slip found in week twelve is not. Agree early what triggers a conversation." },
    ],
    example: {
      title: "Real-world example: IBM OS/360 and Brooks's law",
      text: [
        "In the 1960s Fred Brooks managed the development of IBM's OS/360 operating system, a very large project that ran late. In his 1975 book The Mythical Man-Month he argued that adding people to a late software project makes it later. Newcomers have to be taught by the people already doing the work, and every added person adds more communication paths.",
        "The idea is now called Brooks's law, and teams still quote it when a deadline is slipping.",
      ],
      takeaway: "More hands help only when the work can be split and the newcomers can be absorbed. Otherwise, reduce what has to be done.",
    },
    steps: [
      "Rank your remaining features by value, so a scope cut is ready before you need one.",
      "Write the four options with their likely effect on date, morale, quality and cost, one line each.",
      "Agree a trigger in advance, for example “if we are two weeks behind at the midpoint, we revisit scope together”.",
    ],
    references: [{ title: "The Mythical Man-Month", author: "Frederick P. Brooks Jr.", year: "1975", note: "Addison-Wesley." }],
  },

  6: {
    intro: "A good design still has to be accepted by the people who will build it, run it and live with it. That is a project risk, not a soft skill.",
    helps: [
      { title: "Avoid surprises in design reviews", text: "A short conversation before the meeting means nobody hears about the change for the first time in front of their manager. Meetings become about confirming, not defending." },
      { title: "Find objections while they are cheap", text: "The team that will run the system often knows something the design misses, such as a deployment window or a data limit. Hearing it a week earlier costs a conversation, not a rework." },
      { title: "Make the design theirs", text: "People support what they helped shape. Naming whose input changed the design shows that feedback matters and makes adoption easier." },
    ],
    example: {
      title: "Real-world example: nemawashi",
      text: [
        "Japanese organisations have a long-standing practice called nemawashi. Before a formal decision meeting, the person proposing a change talks quietly with everyone it affects, so that objections surface early and the meeting confirms a shared view instead of starting an argument. The word comes from gardening, where the roots of a tree are prepared before it is moved.",
        "It is the habit this lesson recommends for architects: talk to the affected teams before the announcement, and bring what you learned to the meeting.",
      ],
      takeaway: "The design did not change in the story. What changed was who had a say in it before it was announced.",
    },
    steps: [
      "Before your next design review, list who is affected by the design, including the team that will run it.",
      "Have a 20 minute conversation with the two most affected people. Ask: what would make this hard for you?",
      "Update the design with what you heard, say whose input shaped it, and show that in the meeting.",
    ],
  },

  7: {
    intro: "Every project has risks. The ones that hurt are usually the ones nobody wrote down, or the ones someone accepted without knowing it.",
    helps: [
      { title: "Keep a living risk list", text: "Walk through the categories in this lesson at the start of a project and again at each milestone. A short list that gets reviewed beats a long one that gets filed." },
      { title: "Choose a response on purpose", text: "For each top risk pick avoid, transfer, mitigate or accept, and give it an owner. An accepted risk should be written down with the plan for when it happens." },
      { title: "Check assumptions where you reuse things", text: "Reused code, reused infrastructure and reused processes carry the assumptions of the place they came from. Ask what is different here." },
    ],
    example: {
      title: "Real-world examples: Ariane 5 and Knight Capital",
      text: [
        "On 4 June 1996 the first Ariane 5 rocket broke apart about 37 seconds after launch. The inquiry board traced the failure to the inertial reference software, largely reused from Ariane 4. A conversion of a large number into a 16-bit integer overflowed, because Ariane 5 flew a different trajectory than the code had been written for. The reused function had not been tested under Ariane 5 flight conditions.",
        "In 2012 the trading firm Knight Capital deployed new software to its servers, but one of eight servers did not receive it, and old code that had been left behind started running. In the first 45 minutes of trading on 1 August, its router sent more than four million orders to fill 212 customer orders, and the firm announced a loss of about $440 million. The US Securities and Exchange Commission later said the firm lacked adequate controls for deploying and testing code.",
      ],
      takeaway: "Reuse is a risk to name and test, not a way to skip risk analysis. A deployment step that depends on a person remembering is a risk worth mitigating before it is the cause of an incident.",
    },
    steps: [
      "Write a “what could go wrong” list for your project across the six categories from this lesson.",
      "For the top three risks, choose avoid, transfer, mitigate or accept, and write the owner next to each.",
      "For anything you reuse, list the assumptions that held where it came from, and check that each one still holds here.",
    ],
    references: [
      { title: "Ariane 501: Presentation of Inquiry Board report", author: "European Space Agency", year: "1996" },
      { title: "SEC Charges Knight Capital With Violations of Market Access Rule", author: "U.S. Securities and Exchange Commission", year: "2013", note: "Press release 2013-222." },
    ],
  },

  8: {
    intro: "Design effort is limited. The business context tells you where to spend it, and where buying or keeping it simple is the better call.",
    helps: [
      { title: "Spend design effort where the business competes", text: "Put your strongest people on what customers choose you for, and buy or keep simple what everyone has, such as sign-in and email sending." },
      { title: "Turn business goals into design goals", text: "“Launch in three new countries” becomes flexibility for languages and currencies. “A regulator audits us” becomes traceability. Writing it down makes the trade-offs visible." },
      { title: "Talk to people outside engineering", text: "Product owners, sales, finance and support know where money is made and where failure hurts. Ten minutes with each gives you better priorities than a week of guessing." },
    ],
    example: {
      title: "Real-world example: Netflix and the cloud",
      text: [
        "In August 2008 a major database corruption left Netflix unable to ship DVDs for three days. The company began moving to Amazon Web Services and reported in early 2016 that it had finished moving its streaming services off its own data centres. It still runs its own content delivery network, with equipment near its customers.",
        "Read through this lesson's lens, that is a build-versus-buy decision: general-purpose computing was bought, while the part closest to the viewing experience stayed in-house.",
      ],
      takeaway: "Build-or-buy is a business question first. Decide what makes the business different, then put your best effort there.",
    },
    steps: [
      "List your ten most important features and mark the ones customers choose you for.",
      "For the features everyone has, check that you are buying or keeping them simple, not rebuilding them.",
      "Ask a product owner or someone in finance which three numbers matter most, and write down how your design affects each one.",
    ],
    references: [{ title: "Completing the Netflix Cloud Migration", author: "Netflix", year: "2016" }],
  },

  9: {
    intro: "Different people need different things from the same system. A stakeholder pass at the start is the cheapest quality work you will do.",
    helps: [
      { title: "Ask what “good” means to each group", text: "Users, business owners, developers, operations and security each define it differently. A short conversation with each gives you the real list of quality needs." },
      { title: "Turn needs into qualities", text: "“It must be easy” becomes ease of use, “we must change it quickly” becomes changeability. Naming the quality is the first step to measuring it." },
      { title: "Surface conflicts early", text: "Security and usability, or speed and cost, will pull in different directions. Putting the conflict on the agenda during design is far cheaper than discovering it in production." },
    ],
    example: {
      title: "Real-world example: GOV.UK",
      text: [
        "The UK Government Digital Service built GOV.UK around a published set of design principles, and the first one is “start with user needs”. Its service manual expects teams to find out who their users are and what they need before deciding what to build.",
        "That is the stakeholder pass from this lesson applied to a very large public service: the needs come first, and the design follows from them.",
      ],
      takeaway: "Requirements that start from named people and their needs are easier to turn into qualities, and easier to defend when trade-offs arrive.",
    },
    steps: [
      "List the five groups with a stake in your system and write one sentence each about what they need from it.",
      "Translate each sentence into a quality, such as fast enough, easy to use, changeable, runnable or provable.",
      "Find one conflict between two of them and put it on the agenda of your next design discussion.",
    ],
    references: [{ title: "Government Design Principles and Service Manual", author: "UK Government Digital Service" }],
  },

  10: {
    intro: "A requirement nobody can measure cannot be tested, tracked or defended. Numbers turn opinions about quality into decisions.",
    helps: [
      { title: "Replace adjectives with numbers", text: "“Fast” becomes “95% of checkout requests complete within 800 milliseconds at peak load”. The team now knows when it is done and when it is not." },
      { title: "Make quality testable", text: "Pair each quality scenario with a test or a dashboard panel. If nobody can see the number, nobody will keep it healthy." },
      { title: "Agree what happens when you miss it", text: "A target with no consequence is a wish. Decide in advance who looks at it and what the team does when the number is missed." },
    ],
    example: {
      title: "Real-world example: service level objectives",
      text: [
        "Google's Site Reliability Engineering book describes service level objectives. For each service the team picks a measurable indicator, such as the share of requests that succeed quickly enough, and a target over a period of time, for example 99.9% over a month. The gap between the target and 100% is an error budget that can be spent on change. When the budget is used up, effort moves towards reliability.",
        "As an illustration, a checkout team might state that 99% of checkout requests finish within 800 milliseconds, measured over four weeks. These numbers are made up, but the shape is the one this lesson teaches.",
      ],
      takeaway: "A measurable target turns quality from an argument into a shared number that the team can plan around.",
    },
    steps: [
      "Take the vaguest quality in your requirements, such as “fast” or “secure”, and rewrite it as a number, a condition and a time period.",
      "Add a test or a dashboard panel that shows that number to the whole team.",
      "Agree who watches it, and what the team does when the number is missed.",
    ],
    references: [
      { title: "Site Reliability Engineering: How Google Runs Production Systems", author: "Beyer, Jones, Petoff and Murphy", year: "2016", note: "O'Reilly." },
    ],
  },
};

export const PRACTICE = { ...PRACTICE_1_10, ...PRACTICE_11_37 };
