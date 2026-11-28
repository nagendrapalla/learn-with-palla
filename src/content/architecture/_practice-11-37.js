// "In real projects" for Days 11 to 37 (Days 1 to 10 are in _practice.js).
// Same shape: where the lesson helps on a real project, one documented case or piece of background,
// and three things to try. Each case is a documented event or publication written in our own words,
// with its source under "Further reading". Where a source gives no figure, none is used here.

export const PRACTICE_11_37 = {
  11: {
    intro: "Every real design is a set of trade-offs made under constraints. Writing them down early turns later surprises into choices people already agreed to.",
    helps: [
      { title: "Name the constraints before the options", text: "Budget, team skills, deadline, regulation and existing systems decide which options are available at all. Listing them first shows why one option wins." },
      { title: "Show what you gave up", text: "When you present a choice, say which quality you traded away, for example consistency for availability. Stakeholders then accept a known cost instead of finding it later." },
      { title: "Revisit when constraints change", text: "A choice that was right for three developers may be wrong for thirty. Note the assumptions behind it so the team knows when to reopen it." },
    ],
    example: {
      title: "Real-world example: Amazon's Dynamo",
      text: [
        "In a 2007 paper, Amazon described Dynamo, a key-value store built for services such as the shopping cart. The engineers made an explicit trade-off: when parts of the system fail, the store keeps accepting writes, and different copies of the same data may briefly disagree. The application then reconciles them. They preferred that a customer occasionally sees an older cart to a customer being unable to add an item.",
      ],
      takeaway: "The paper states plainly what was given up and why. That is the habit this lesson teaches: a trade-off you can explain is a decision, and one you cannot is an accident.",
    },
    steps: [
      "List the constraints on your project: time, money, skills, rules and existing systems.",
      "For your next big choice, write one sentence: we gain X, we give up Y, because Z.",
      "Add the one assumption that, if it changed, would make you revisit the choice.",
    ],
    references: [{ title: "Dynamo: Amazon's Highly Available Key-value Store", author: "DeCandia et al.", year: "2007", note: "ACM SOSP." }],
  },

  12: {
    intro: "Teams lose the reasons behind decisions as people move on. A short record written at the time is the cheapest fix.",
    helps: [
      { title: "Onboard people faster", text: "A new developer can read why the system looks the way it does, instead of guessing or interrupting the one person who remembers." },
      { title: "Stop re-arguing settled decisions", text: "When the options and the reasons are on one page, the discussion starts from what was already weighed. You can still change the decision, but deliberately." },
      { title: "Make reversals visible", text: "When a decision is replaced, mark the old record as superseded and link the new one. The history then shows how the thinking developed." },
    ],
    example: {
      title: "Real-world example: Michael Nygard's decision records",
      text: [
        "In November 2011 Michael Nygard published a short post called “Documenting Architecture Decisions”. His point was that projects lose the reasons for their decisions over time, and that a very short record for each decision is enough: a title, a status, the context, the decision and the consequences. He suggested keeping them with the code, in version control.",
        "The format spread widely because it is cheap to write. Many teams now keep these records as small text files next to their source code.",
      ],
      takeaway: "Short, numbered and stored with the code means people actually write them. A heavy template that nobody fills in records nothing.",
    },
    steps: [
      "Pick one decision your team made in the last month and write its record in ten minutes: context, decision, options, consequences.",
      "Store it next to the code, for example in a docs/adr folder, so it moves with the project.",
      "Agree a rule: any decision that is hard to undo (the Day 1 test) gets a record.",
    ],
    references: [{ title: "Documenting Architecture Decisions", author: "Michael Nygard", year: "2011", note: "Cognitect blog." }],
  },

  13: {
    intro: "Most architecture diagrams fail because they try to show everything to everyone. Choosing the level for the reader fixes that.",
    helps: [
      { title: "Fit the diagram to the reader", text: "A manager needs the system in its surroundings. A new developer needs the containers. Someone changing one service needs its components. Draw each, instead of one diagram for all." },
      { title: "Speed up onboarding", text: "Two pages, the context and the containers, give a newcomer the shape of the system on day one." },
      { title: "Start design reviews at the right level", text: "Open with the context diagram so everyone shares the same picture, then zoom into the part under discussion." },
    ],
    example: {
      title: "Real-world example: the C4 model",
      text: [
        "Software architect Simon Brown created the C4 model as a simple way to draw architecture at different levels of detail: context, containers, components and code. He often compares it to a map. You zoom in and out and choose the level your reader needs, rather than drawing one picture with every detail. The model is widely taught and used, and its website publishes the notation and examples.",
      ],
      takeaway: "A diagram that serves every audience usually serves none. Pick the reader first, then the level.",
    },
    steps: [
      "Draw a context diagram of your system in 15 minutes: the system, its users and the other systems it talks to.",
      "Draw the containers inside it. Label every arrow with what flows and how.",
      "Ask a newcomer to explain the diagrams back to you, and fix whatever they misread.",
    ],
    references: [{ title: "The C4 model for visualising software architecture", author: "Simon Brown", note: "c4model.com." }],
  },

  14: {
    intro: "Systems tend to take the shape of the organisation that builds them. Seeing that link lets you use it on purpose.",
    helps: [
      { title: "Explain odd boundaries", text: "Many strange seams in a system exist because two teams once owned the parts. Knowing that stops people blaming the design for what is really an org-chart decision." },
      { title: "Plan reorganisations with architecture in mind", text: "Moving people changes which parts can change quickly. Check what a team reshuffle will do to the code before it happens." },
      { title: "Shape teams to the architecture you want", text: "If you want independent services, give each one a team that can build and run it. This is sometimes called the inverse Conway manoeuvre." },
    ],
    example: {
      title: "Real-world example: Conway's paper and Windows Vista",
      text: [
        "In 1968 Melvin Conway wrote that organisations which design systems produce designs that copy their own communication structures. The idea became known as Conway's law.",
        "In 2008 researchers from Microsoft Research and the University of Maryland studied Windows Vista. They found that measures drawn from the organisation, such as how many people worked on a component and how the teams were arranged, were effective predictors of which components would have failures after release.",
      ],
      takeaway: "How people are organised affects the quality and shape of what they build. Treat team structure as part of the design.",
    },
    steps: [
      "Draw your team boundaries on top of your system diagram. Mark where they do not line up.",
      "Find one component that two teams must change together, and note how often that causes delays.",
      "Decide, for that component, whether to move the code, move the people, or clarify who owns it.",
    ],
    references: [
      { title: "How Do Committees Invent?", author: "Melvin E. Conway", year: "1968", note: "Datamation." },
      { title: "The Influence of Organizational Structure on Software Quality: An Empirical Case Study", author: "Nagappan, Murphy and Basili", year: "2008", note: "ICSE." },
    ],
  },

  15: {
    intro: "Misunderstandings between business and code usually start with words. One shared vocabulary removes a whole class of mistakes.",
    helps: [
      { title: "Stop translation errors", text: "When the code says one thing and the business says another, someone translates in their head, and sooner or later translates wrongly. Matching the names removes the step." },
      { title: "Shorten requirement conversations", text: "A glossary agreed with the business means “what do you mean by that?” is asked once, not in every meeting." },
      { title: "Make the code readable to the business", text: "When class and method names use the business's words, a domain expert can read a test and say whether it is right." },
    ],
    example: {
      title: "Background: where “ubiquitous language” comes from",
      text: [
        "Eric Evans introduced the term in his 2003 book Domain-Driven Design. His rule is that developers and domain experts build one shared vocabulary together and use it everywhere: in conversation, in documents and in the code. If the word changes, the code changes with it.",
        "For example, if the business says “consignment” and the code says “shipment”, every conversation carries a hidden translation, and each translation is a place for a mistake.",
      ],
      takeaway: "Pick the business's word, use it in the code, and when the understanding changes, change the word everywhere.",
    },
    steps: [
      "Build a glossary of ten important terms with someone from the business, in their words.",
      "Rename one class, field or table in your code so it matches the glossary.",
      "Agree a rule: when a word is unclear, update the glossary first, then the code.",
    ],
    references: [{ title: "Domain-Driven Design: Tackling Complexity in the Heart of Software", author: "Eric Evans", year: "2003", note: "Addison-Wesley." }],
  },

  16: {
    intro: "The same word often means different things in different parts of a business. Boundaries make each meaning safe to use.",
    helps: [
      { title: "Stop one word meaning two things", text: "“Customer” means one thing to sales and another to support. Give each area its own model, instead of one shared object that satisfies nobody." },
      { title: "Give teams clear ownership", text: "A boundary around a business area tells you which team owns its data and its rules, and who to ask about them." },
      { title: "Translate at the border", text: "Where two areas must talk, put the translation in one place. The rest of each model stays clean." },
    ],
    example: {
      title: "Real-world example: Uber's domains",
      text: [
        "In 2020 Uber described its Domain-Oriented Microservice Architecture. By then the company ran around 2,200 critical microservices. Rather than letting every service call every other, Uber grouped related services into domains. Each domain has a gateway, a single front door, so other teams depend on the domain's interface and not on its internal services.",
        "Uber's reason was change: individual services come and go quickly, and putting a boundary around a business area lets them change inside without breaking everyone who uses the area.",
      ],
      takeaway: "A boundary around a business area, with one front door, lets the inside change freely. That is the idea behind bounded contexts.",
    },
    steps: [
      "Pick a word that people in two departments use differently, such as customer, order or product. Write down each meaning.",
      "Draw a line between the two areas and mark where information crosses it.",
      "Decide which team owns the data and the rules for each meaning.",
    ],
    references: [{ title: "Introducing Domain-Oriented Microservice Architecture", author: "Uber Engineering", year: "2020" }],
  },

  17: {
    intro: "You cannot build everything with your best people. Sorting your business into core, supporting and generic parts says where effort pays.",
    helps: [
      { title: "Staff the core with your strongest people", text: "The core is what makes the business different. It deserves the best engineers and the most design care." },
      { title: "Buy or reuse the generic parts", text: "Sign-in, payments and notifications are the same for most companies. Using a product or a shared platform frees time for the core." },
      { title: "Defend what you chose not to build", text: "A written core, supporting and generic split gives you an answer when someone asks why you are not rebuilding a payment screen." },
    ],
    example: {
      title: "Real-world example: GOV.UK Notify and GOV.UK Pay",
      text: [
        "The UK Government Digital Service built GOV.UK Notify, which sends text messages, emails and letters, and GOV.UK Pay, which takes online payments, as shared platforms for government services. Instead of each service team building its own, they reuse these. By 2018 GDS reported that common platforms like these were used by more than 200 government services.",
      ],
      takeaway: "Sending a message and taking a payment are needed everywhere and differ little. Solving them once lets each team spend its time on what is specific to its own service.",
    },
    steps: [
      "List the main parts of your business and label each one core, supporting or generic.",
      "For each generic part, check whether a product or shared platform could replace what you built or planned.",
      "Name your core part and who your strongest engineers are working on right now.",
    ],
    references: [{ title: "Using common platforms (Government as a Platform)", author: "UK Government Digital Service", note: "GOV.UK Service Manual." }],
  },

  18: {
    intro: "The fastest way to find what people in a business disagree about is to put everyone in front of one wall and a pile of sticky notes.",
    helps: [
      { title: "Find misunderstandings in hours", text: "When people from different departments place what happens in order, gaps and disagreements show up as questions on the wall, before they become code." },
      { title: "See who knows what", text: "The people who stop and say “I do not know what happens here” are as useful as the ones who do." },
      { title: "Draw boundaries from the map", text: "Clusters of events and the words around them suggest where the contexts and the team boundaries should be." },
    ],
    example: {
      title: "Background: where EventStorming comes from",
      text: [
        "Alberto Brandolini created EventStorming and began writing about it around 2013. It later became a book, Introducing EventStorming. In a workshop, people from the business and from development stand around a very long strip of paper on a wall. They write what happens in the business as events in the past tense, on orange sticky notes, and arrange them in time order. Questions and disagreements are marked on the wall and followed up.",
      ],
      takeaway: "The method works because everyone can see the same picture and add to it. Misunderstandings are cheap on paper and expensive in code.",
    },
    steps: [
      "Book two hours with people from the business and from development, and get a long roll of paper and sticky notes.",
      "Ask everyone to write events in the past tense, such as “order placed”, and put them in time order.",
      "Mark each disagreement or question, and pick one boundary you would draw from what you see.",
    ],
    references: [{ title: "Introducing EventStorming", author: "Alberto Brandolini", note: "Leanpub." }],
  },

  19: {
    intro: "Deciding what needs an identity and what is just a value is a small modelling choice that prevents a lot of bugs.",
    helps: [
      { title: "Decide what needs an identity", text: "A customer is the same customer after changing address. A date is just a date. Treating values as values makes them simpler and safer to share." },
      { title: "Protect rules in one place", text: "An aggregate guards a rule that spans several objects, such as an order total. All changes go through its root, so the rule cannot be bypassed." },
      { title: "Keep transactions small", text: "Changing one aggregate per transaction keeps locks short and failures contained." },
    ],
    example: {
      title: "Real-world example: a number without a unit",
      text: [
        "NASA's Mars Climate Orbiter was lost in 1999 after software on the ground produced thruster data in pound-force seconds while the spacecraft software expected newton-seconds. The numbers carried no unit, so nothing stopped them being mixed.",
        "A value object is the usual guard. Martin Fowler's “Money” pattern, in his 2002 book Patterns of Enterprise Application Architecture, bundles an amount with its currency, so you cannot add euros to dollars by accident. The same idea works for units of measure.",
      ],
      takeaway: "When two things must not be mixed, make the type refuse to mix them. A bare number invites the mistake.",
    },
    steps: [
      "List five objects in your domain and mark each one as having an identity or being a value.",
      "Find one bare number or string that carries meaning, such as an amount, a unit or an email, and wrap it in a value type.",
      "For your biggest aggregate, write the rule it protects and check that one transaction changes only that aggregate.",
    ],
    references: [
      { title: "Mars Climate Orbiter Mishap Investigation Board, Phase I Report", author: "NASA", year: "1999" },
      { title: "Patterns of Enterprise Application Architecture", author: "Martin Fowler", year: "2002", note: "Addison-Wesley." },
    ],
  },

  20: {
    intro: "Systems that overwrite data forget how they got here. Recording what happened keeps the answer to “why is it like this?”",
    helps: [
      { title: "Explain how you got here", text: "When something looks wrong, a trail of what happened and when lets you find the cause instead of guessing." },
      { title: "Let other teams react", text: "Publishing “order placed” lets billing, shipping and email each act on it without the order code knowing about them." },
      { title: "Debug and audit with history", text: "Support and auditors can see the sequence, not just the end state." },
    ],
    example: {
      title: "Real-world example: the accountant's ledger",
      text: [
        "Accountants have kept records this way for centuries. Double-entry bookkeeping, set out in print by Luca Pacioli in 1494, records each transaction as entries that are not erased. A mistake is fixed by adding a correcting entry, so the whole history stays visible. A bank statement works the same way.",
        "Domain events bring that habit into software: record what happened, and treat the current state as what those records add up to.",
      ],
      takeaway: "Adding a correction beats erasing a mistake, because the history is part of the answer.",
    },
    steps: [
      "List five things that happen in your system, written as past-tense events, such as “payment received”.",
      "Find one place where you overwrite data and lose the history. Record what changed, when and why.",
      "For each event, name who else would care to know it happened.",
    ],
    references: [{ title: "Summa de arithmetica, geometria, proportioni et proportionalita", author: "Luca Pacioli", year: "1494", note: "Contains an early printed description of double-entry bookkeeping." }],
  },

  21: {
    intro: "If you cannot test a business rule without a database and a web server, the rule is tangled up with things that change for other reasons.",
    helps: [
      { title: "Test business rules in milliseconds", text: "With the core separated, rules run in plain tests with no database, no network and no UI. That makes the checks fast enough to run on every change." },
      { title: "Swap technology without a rewrite", text: "Changing a database, a payment provider or a UI framework means writing a new adapter, not touching the rules." },
      { title: "Delay technology decisions", text: "You can build and test the core before deciding on the database, which is useful when you do not yet know the load." },
    ],
    example: {
      title: "Background: where ports and adapters come from",
      text: [
        "Alistair Cockburn described the hexagonal architecture, also called ports and adapters, in 2005. He started from a common problem: business logic leaked into the user interface and into database code, so applications were hard to test without a user or a database. His answer is to keep the application core independent and let the outside world, such as screens, databases and test scripts, connect to it through ports, with an adapter for each.",
      ],
      takeaway: "The same core can be driven by a person, a test or another program, because the core only knows its ports.",
    },
    steps: [
      "Pick one business rule and check whether you can test it without a database or a running server.",
      "If not, define an interface (a port) for what the rule needs from outside, such as a store for orders.",
      "Write a simple in-memory version of that interface and a test that uses it.",
    ],
    references: [{ title: "Hexagonal architecture", author: "Alistair Cockburn", year: "2005" }],
  },

  22: {
    intro: "SOLID is useful when it makes change cheaper, and harmful when it is applied to code that never changes.",
    helps: [
      { title: "Keep reviews about the cost of change", text: "Ask whether a design makes the likely next change easier, instead of arguing about which letter a class breaks." },
      { title: "Find the right moment to abstract", text: "Wait until a second case appears before adding an interface. Early abstractions guess wrong about what will vary." },
      { title: "Avoid over-applying the principles", text: "Code that will not change does not need a plug-in point. The principles are for the parts that move." },
    ],
    example: {
      title: "Background: where SOLID comes from",
      text: [
        "Robert C. Martin collected these principles in a 2000 paper, “Design Principles and Design Patterns”. The SOLID acronym was suggested later, around 2004, by Michael Feathers. The principles grew out of years of watching code become hard to change.",
        "They are guides for reducing the cost of change, and were never meant as laws. Their value is in the discussion they start.",
      ],
      takeaway: "Use a principle when you can name the change it makes cheaper. If you cannot, leave the code simple.",
    },
    steps: [
      "Pick the class that changes most often and list the different reasons it changes.",
      "Look for a long chain of conditions on a type. Ask whether each case could be its own small class.",
      "Before adding an abstraction, write one sentence on the change it will make easier.",
    ],
    references: [{ title: "Design Principles and Design Patterns", author: "Robert C. Martin", year: "2000" }],
  },

  23: {
    intro: "Coupling is what your code, and your build, depends on. The dependencies you never chose directly are the ones that surprise you.",
    helps: [
      { title: "Predict the blast radius of a change", text: "Counting what a change touches shows how coupled the parts are before you commit to the change." },
      { title: "Keep things that change together in one place", text: "If two modules always change together, they are really one module, or the boundary between them is wrong." },
      { title: "Treat outside dependencies as risks", text: "Pin versions, keep a mirror of what your build needs, and know which tiny packages everything rests on." },
    ],
    example: {
      title: "Real-world example: left-pad",
      text: [
        "In March 2016 a developer removed all his packages from the npm registry during a dispute. One of them was left-pad, a tiny package of about 11 lines that pads text on the left. Many projects, including popular tools such as Babel and React, depended on it, mostly indirectly through other packages, and their builds broke until npm restored the package.",
      ],
      takeaway: "A small, forgotten dependency can couple thousands of projects together. Coupling includes what you depend on without having chosen it.",
    },
    steps: [
      "Look at your last five changes and count how many files or modules each one touched.",
      "Find two modules that change together almost every time, and decide whether to merge them or fix the boundary.",
      "List the outside dependencies your build cannot work without, and decide how to pin or mirror each one.",
    ],
    references: [
      { title: "kik, left-pad, and npm", author: "npm", year: "2016", note: "npm blog." },
      { title: "Structured Design", author: "Stevens, Myers and Constantine", year: "1974", note: "IBM Systems Journal. Introduced coupling and cohesion." },
    ],
  },

  24: {
    intro: "A test you have never seen fail may not test anything. Writing it first is how you find out.",
    helps: [
      { title: "Know quickly when something breaks", text: "A fast suite that covers the behaviour you care about tells you within minutes whether a change broke something." },
      { title: "Design for testability", text: "Code written to be tested tends to have smaller pieces and clearer inputs and outputs." },
      { title: "Refactor with confidence", text: "With tests you trust, you can clean up code without fearing that you changed its behaviour." },
    ],
    example: {
      title: "Real-world example: four industrial teams",
      text: [
        "A study published in 2008 by researchers from Microsoft, IBM and North Carolina State University looked at four industrial teams that used test-driven development and compared them with similar teams that did not. The TDD teams reported noticeably lower defect rates, in return for 15 to 35 percent more initial development time.",
        "These were case studies of four teams, not a controlled experiment, so treat the numbers as an indication of the trade-off, not a promise.",
      ],
      takeaway: "TDD moves cost forward: more effort at the start, fewer problems later. Whether that pays depends on how expensive your defects are.",
    },
    steps: [
      "On your next bug, write a failing test first, watch it fail for the right reason, then fix it and watch it pass.",
      "For one small new function, do a full red, green, refactor cycle.",
      "Look through your tests for one you have never seen fail. Break the code on purpose to check it can.",
    ],
    references: [{ title: "Realizing quality improvement through test driven development: results and experiences of four industrial teams", author: "Nagappan, Maximilien, Bhat and Williams", year: "2008", note: "Empirical Software Engineering 13." }],
  },

  25: {
    intro: "Each side can pass all its tests and still fail when they meet. Contract tests check the meeting point itself.",
    helps: [
      { title: "Catch integration breaks without a full environment", text: "A contract test checks that two services agree on a request and a response without starting both of them together." },
      { title: "Change an API safely", text: "You can see which consumers rely on which fields before you remove or rename one." },
      { title: "Reduce slow, flaky end-to-end tests", text: "Contract tests cover most of what end-to-end tests were catching, in seconds, with fewer false alarms." },
    ],
    example: {
      title: "Real-world example: Mars Climate Orbiter",
      text: [
        "In 1999 NASA's Mars Climate Orbiter was lost. The investigation board found that thruster data produced on the ground was in pound-force seconds, while the interface specification and the navigation software expected newton-seconds. The mismatch was between what one part produced and what the other expected.",
        "The board also found that the checking process did not confirm that the software and its testing followed the interface specification, and that anomalies in the data had been noticed but not resolved.",
      ],
      takeaway: "Testing each part separately does not test the agreement between them. Check the contract itself, and act on the first sign that it is not being followed.",
    },
    steps: [
      "List the pairs of services that call each other and pick the most fragile pair.",
      "Write what the consumer expects as example requests and responses, and run them against the provider in your pipeline.",
      "Agree a rule: a provider cannot be released if a consumer's contract fails.",
    ],
    references: [{ title: "Mars Climate Orbiter Mishap Investigation Board, Phase I Report", author: "NASA", year: "1999" }],
  },

  26: {
    intro: "Improving code in small, tested steps keeps the product shippable. Large rewrites rarely do.",
    helps: [
      { title: "Improve code without stopping delivery", text: "Each small step leaves the system working, so you can clean up while still shipping features." },
      { title: "Keep the tests green", text: "Run the tests after every step. A failure points at the last step, not at a week of changes." },
      { title: "Replace the big rewrite with small steps", text: "Rewrites throw away the fixes old code has collected. Many small, safe changes reach the same place with less risk." },
    ],
    example: {
      title: "Real-world example: the Netscape rewrite",
      text: [
        "In April 2000 Joel Spolsky wrote that Netscape's decision to rewrite its browser from scratch was the single worst strategic mistake a software company can make. Netscape 4 had shipped almost three years earlier, and the rewrite became Netscape 6. His argument was that old code holds hard-won fixes, and throwing it away throws those lessons away.",
        "Others disagree. The Mozilla project, which grew out of the rewrite, later succeeded. So read it as a warning about the cost and risk of rewrites, not an absolute rule.",
      ],
      takeaway: "Small, safe steps keep you shipping while you improve. A rewrite should be a deliberate bet, not the default.",
    },
    steps: [
      "Pick the smallest messy function and write a test that pins down what it does today.",
      "Make one named change, such as renaming or extracting a function, run the tests and commit.",
      "Keep behaviour changes and refactoring in separate commits so each is easy to review.",
    ],
    references: [{ title: "Things You Should Never Do, Part I", author: "Joel Spolsky", year: "2000", note: "Joel on Software." }],
  },

  27: {
    intro: "Patterns are a shared vocabulary for solutions that keep coming back. They help most after you can describe the problem.",
    helps: [
      { title: "Talk about designs in fewer words", text: "Saying “this is a strategy” or “wrap it in an adapter” carries a lot of design in a few words, for people who know the names." },
      { title: "Recognise the problem first", text: "A long chain of conditions on a type is a hint of a recurring problem. The pattern is one known way to solve it." },
      { title: "Avoid pattern-heavy over-engineering", text: "A pattern you do not need is extra code. Add one when the problem shows up, not before." },
    ],
    example: {
      title: "Background: where design patterns come from",
      text: [
        "The 1994 book Design Patterns by Erich Gamma, Richard Helm, Ralph Johnson and John Vlissides described 23 patterns for object-oriented software. The authors took the idea from the architect Christopher Alexander, whose 1977 book A Pattern Language described recurring solutions in buildings and towns, each together with the problem it solves.",
        "The point of a pattern is the pairing: a named problem in a context, and a proven way to solve it. It is not a template to copy.",
      ],
      takeaway: "Learn the problems the patterns solve. The names then help you talk, and the problem tells you when to use them.",
    },
    steps: [
      "Find a place in your code with a long if or switch on a type, and describe the problem it solves in one sentence.",
      "Name two patterns already present in your code, such as a factory or an adapter, and note them in your docs.",
      "Before adding a pattern, write the problem it solves. If you cannot, do not add it.",
    ],
    references: [
      { title: "Design Patterns: Elements of Reusable Object-Oriented Software", author: "Gamma, Helm, Johnson and Vlissides", year: "1994", note: "Addison-Wesley." },
      { title: "A Pattern Language", author: "Christopher Alexander et al.", year: "1977", note: "Oxford University Press." },
    ],
  },

  28: {
    intro: "You can get most of the benefits of separate services, such as clear boundaries and independent ownership, without the network between them.",
    helps: [
      { title: "Get boundaries without a network", text: "Modules with clear interfaces separate responsibilities in code, so calls stay fast, simple and easy to debug." },
      { title: "Keep the option to split later", text: "A module with a clean boundary is much easier to move into its own service if a real need appears." },
      { title: "Run fewer moving parts", text: "One deployment means one pipeline, one place to look at logs and no distributed failures to handle." },
    ],
    example: {
      title: "Real-world example: Shopify",
      text: [
        "Shopify's large Ruby on Rails application was becoming hard to work in. In 2019 its engineers described choosing a modular monolith over splitting into microservices: they reorganised the code into components, each covering a commerce area such as orders or checkout, with strictly enforced boundaries, while everything still deploys as one application. They also built a tool called Packwerk to check those boundaries.",
      ],
      takeaway: "The benefits come from the boundaries, not from the network. Enforcing them with a tool keeps them from eroding.",
    },
    steps: [
      "Draw the modules of your monolith and the arrows between them. Note arrows that should not exist.",
      "Pick one boundary and enforce it, for example with a lint rule or a check that fails the build on a forbidden import.",
      "Make each module talk to the others through a small, public interface.",
    ],
    references: [{ title: "Deconstructing the Monolith: Designing Software that Maximizes Developer Productivity", author: "Shopify Engineering", year: "2019" }],
  },

  29: {
    intro: "Every service adds a network call that can be slow or fail. Count that cost before you split.",
    helps: [
      { title: "Count the cost of every hop", text: "Each remote call adds delay and a way to fail. Counting the calls behind one user action shows how much you are paying." },
      { title: "Split for a reason", text: "Independent teams, different release rhythms or different scaling needs justify a split. “It is more modern” does not." },
      { title: "Plan for failure of calls", text: "Set timeouts, decide on retries and know what the caller does when the other service is down." },
    ],
    example: {
      title: "Real-world example: Amazon Prime Video",
      text: [
        "In March 2023 the Prime Video team described a service that monitors the quality of video streams. It had been built as many small distributed parts using AWS Step Functions and Lambda. It hit scaling limits and high cost, mainly from many state transitions and from passing video frames between the parts through Amazon S3.",
        "The team merged the parts into a single process and reported cutting infrastructure cost for that service by over 90 percent. They described it as a fit for that service, not a rule for every service.",
      ],
      takeaway: "Splitting has a price, and for some workloads the price is high. Choose the structure that fits the workload, and be willing to change it.",
    },
    steps: [
      "For each remote call on your busiest request path, write what happens when it is slow or down.",
      "Count how many services one important user action needs.",
      "For each service, ask whether it has its own team, release rhythm or scaling need. If none, consider merging it.",
    ],
    references: [{ title: "Scaling up the Prime Video audio/video monitoring service and reducing costs by 90%", author: "Prime Video Tech", year: "2023" }],
  },

  30: {
    intro: "When one thing happens and many parts care, announcing it scales better than calling everyone.",
    helps: [
      { title: "Add listeners without changing the sender", text: "A new team can react to “order placed” without anyone changing the order code." },
      { title: "Smooth out spikes", text: "A queue or log absorbs bursts, and consumers catch up at their own pace." },
      { title: "Rebuild state by replay", text: "If a consumer is wrong or new, it can read the history again and rebuild." },
    ],
    example: {
      title: "Real-world example: Kafka at LinkedIn",
      text: [
        "Kafka was created at LinkedIn to move large streams of activity and operational data between systems, and was open-sourced in 2011. Instead of each system calling every other system, producers write what happened to a log and any number of consumers read it at their own pace. It is now widely used as the backbone for event-driven systems.",
      ],
      takeaway: "Putting a log between producers and consumers decouples them in time and in knowledge. The price is that you must handle late and repeated events.",
    },
    steps: [
      "Find a place where service A calls B, C and D only to tell them something happened.",
      "Rewrite that call as an event with a clear name, such as OrderPlaced, and decide who owns its format.",
      "Decide what each consumer does if the event arrives twice or late.",
    ],
    references: [{ title: "The Log: What every software engineer should know about real-time data's unifying abstraction", author: "Jay Kreps", year: "2013", note: "LinkedIn Engineering." }],
  },

  31: {
    intro: "Saving data and reading it often have different needs. Separating the two lets each be simple.",
    helps: [
      { title: "Tune reads and writes separately", text: "A screen can have a read model shaped exactly for it, while the write side stays focused on rules." },
      { title: "Get an audit trail", text: "Storing events gives you the full history of how the state came to be." },
      { title: "Add or fix read models by replay", text: "A new report is built by replaying events, without touching the write side." },
    ],
    example: {
      title: "Real-world example: the LMAX architecture",
      text: [
        "LMAX, a London trading venue, described its architecture in 2011. A single-threaded business logic processor keeps its state in memory and derives that state from a stream of input events. Martin Fowler's write-up reported that it could handle 6 million orders per second on one thread. Because every input event is stored, the current state can be rebuilt by replaying events, and a replica can take over from the same stream.",
      ],
      takeaway: "Events are a record you can replay. Most systems do not need LMAX's extremes, but they gain the same benefit of rebuilding state from what happened.",
    },
    steps: [
      "Find a screen or report that needs data in a very different shape from how you store it.",
      "Build one read model for it, fed from changes on the write side, and compare the complexity with what you had.",
      "Decide whether you need the full history of events, or only the separate read model.",
    ],
    references: [{ title: "The LMAX Architecture", author: "Martin Fowler", year: "2011" }],
  },

  32: {
    intro: "Serverless changes what you pay for: work done, not servers kept ready. Whether that is cheaper depends on the shape of your traffic.",
    helps: [
      { title: "Match cost to use", text: "Spiky or rare work is cheap when you pay per run. A server that sits idle most of the day is not." },
      { title: "Plan for cold starts", text: "A function that has not run for a while takes longer on its first call. Check that user-facing paths can live with it." },
      { title: "Know the limits", text: "Time limits, memory limits and the way functions share nothing shape what fits. Check them before you commit." },
    ],
    example: {
      title: "Real-world example: how Lambda is billed",
      text: [
        "AWS Lambda billed the duration of a function in 100 millisecond steps until December 2020, so a 5 millisecond run was billed as 100. Since then AWS has billed by the millisecond. Customers pay for requests and for execution time, not for idle servers.",
        "That makes short and bursty work cheap. Heavy work that runs steadily all day can end up costing more than a server that is always busy, so the numbers are worth checking.",
      ],
      takeaway: "Pay-per-run rewards uneven traffic. Estimate your load pattern and price both options before choosing.",
    },
    steps: [
      "Describe your traffic shape: spiky, steady or rare, and how much work each request does.",
      "Price a serverless option and a plain server option with your real numbers, using the provider's calculator.",
      "Measure the first-call delay of a function on a user-facing path before you commit.",
    ],
    references: [{ title: "New for AWS Lambda: 1ms Billing Granularity Adds Cost Savings", author: "Amazon Web Services", year: "2020" }],
  },

  33: {
    intro: "A database is a tool for particular questions. Choosing one without listing those questions is how teams end up with the wrong one.",
    helps: [
      { title: "Start from the questions", text: "List the reads and writes your application does most, and how often. The shape of those queries tells you which databases fit." },
      { title: "Know the access pattern before the schema", text: "Whether you read by key, by range, with joins, by search or by similarity changes which engine is a good match." },
      { title: "Be careful with one database per need", text: "Each new database is something to run, back up and learn. Add one only when an existing one clearly cannot do the job." },
    ],
    example: {
      title: "Real-world example: Discord's message store",
      text: [
        "Discord stores its chat messages in Cassandra. By early 2022 it ran 177 Cassandra nodes holding trillions of messages, and found the cluster hard to operate, with hot partitions and pauses that affected latency. It moved to ScyllaDB, a database compatible with Cassandra, and later ran the message store on 72 nodes with lower latency.",
      ],
      takeaway: "The questions Discord asked stayed the same: fetch recent messages for a channel at huge scale. What changed was the engine that answered them best. Re-check the choice as load grows.",
    },
    steps: [
      "List the ten most important reads and writes in your system and how often each happens.",
      "Mark the shape of each: by key, by range, join, search or similarity.",
      "Check whether one database covers most of them, and justify any extra database in one sentence.",
    ],
    references: [{ title: "How Discord Stores Trillions of Messages", author: "Discord Engineering", year: "2023" }],
  },

  34: {
    intro: "When the link between your data copies breaks, something has to give. Deciding what, per feature and in advance, is the practical skill.",
    helps: [
      { title: "Choose per feature", text: "A balance used for a transfer must be correct. A “people also viewed” list can be a little stale. Decide each separately." },
      { title: "Design the degraded mode", text: "Decide what the user sees when you refuse, such as “try again in a moment”, instead of letting an error page decide." },
      { title: "Test a broken link on purpose", text: "Cut the connection in a test environment and watch what each feature does." },
    ],
    example: {
      title: "Real-world example: from CAP to Spanner",
      text: [
        "Eric Brewer presented the CAP idea in a talk in 2000, and Seth Gilbert and Nancy Lynch proved a formal version in 2002. Google's Spanner is often discussed in this context. Google describes it as a globally distributed database that gives strong consistency for its transactions while being highly available in practice, and Brewer, by then at Google, wrote in 2017 that this is consistent with CAP.",
      ],
      takeaway: "CAP describes what happens during a partition. Real systems reduce how often partitions bite, and still have to decide what to do when one happens.",
    },
    steps: [
      "For each key feature, write what it should do if the link between regions breaks: refuse, or answer from a copy.",
      "Write down the decision and the user-facing message for the cases that refuse.",
      "Try it in a test environment by cutting the link, and compare the result with what you wrote.",
    ],
    references: [
      { title: "Spanner, TrueTime and the CAP Theorem", author: "Eric Brewer", year: "2017", note: "Google Research." },
      { title: "Brewer's conjecture and the feasibility of consistent, available, partition-tolerant web services", author: "Gilbert and Lynch", year: "2002", note: "ACM SIGACT News." },
    ],
  },

  35: {
    intro: "A cache makes a system fast and makes it wrong in a new way. The practical work is deciding who refreshes the copy and how old it may get.",
    helps: [
      { title: "Decide freshness on purpose", text: "For each cached value, write how old it may be and who is responsible for refreshing it." },
      { title: "Refresh on change, and expire as a backstop", text: "Delete the copy when the data changes, and give it a time limit in case a delete is missed." },
      { title: "Plan for an empty cache", text: "After a restart every request goes to the database at once. Know how much load that is and whether it survives." },
    ],
    example: {
      title: "Real-world example: memcache at Facebook",
      text: [
        "In a 2013 paper, Facebook engineers described using memcache as a look-aside cache in front of their databases. When data changes, the web server updates the database and then sends the cache a delete, instead of writing the new value into it. The paper gives idempotence as one reason: a delete can safely be repeated. The cache is treated as disposable and not as the source of truth.",
      ],
      takeaway: "Deleting on change, and treating the cache as something you can lose, keeps the design simple. The database stays the one true copy.",
    },
    steps: [
      "Pick your most expensive read and measure how long it takes and how often it happens.",
      "Write down who refreshes its cached copy and how old the copy may become.",
      "Estimate what hits the database if the cache is empty, and whether the database can take it.",
    ],
    references: [{ title: "Scaling Memcache at Facebook", author: "Nishtala et al.", year: "2013", note: "USENIX NSDI." }],
  },

  36: {
    intro: "Saving data and sending a message are two steps, and a crash can fall between them. The outbox closes that gap.",
    helps: [
      { title: "Avoid lost and phantom messages", text: "Saving the message with the data means you never have data without a message, or a message about data that was never saved." },
      { title: "Make receivers safe against repeats", text: "The outbox delivers at least once, so receivers must cope with the same message twice." },
      { title: "Run the relay like any service", text: "The process that sends stored messages needs monitoring, so you notice if it falls behind." },
    ],
    example: {
      title: "Background: the transactional outbox in practice",
      text: [
        "The transactional outbox is documented in Chris Richardson's catalogue of microservice patterns: write the message to an outbox table in the same database transaction as the data, and let a separate process publish it. Debezium, an open-source change data capture tool, includes an “outbox event router” for exactly this. It reads the outbox table from the database's change log and publishes the events, for example to Kafka.",
      ],
      takeaway: "The pattern is well enough known to have tool support. The effort is in making receivers handle duplicates and in watching the relay.",
    },
    steps: [
      "Find places in your code that save data and then send a message in a separate step.",
      "For each one, ask what happens if the process crashes between the two steps.",
      "Decide whether to use an outbox or to accept an occasional loss, and make sure receivers can handle duplicates.",
    ],
    references: [
      { title: "Pattern: Transactional outbox", author: "Chris Richardson", note: "microservices.io." },
      { title: "Outbox Event Router", author: "Debezium", note: "Debezium documentation." },
    ],
  },

  37: {
    intro: "When one business action spans several services, each with its own database, someone has to decide what undoing means. A saga makes that explicit.",
    helps: [
      { title: "Define an undo for every step", text: "Writing the compensating action next to each step shows quickly which steps cannot be undone and need a redesign." },
      { title: "Choose a coordinator or events", text: "A coordinator keeps the flow in one place. Events spread it out. Pick on purpose, and know which one you chose." },
      { title: "Show honest statuses", text: "Until the saga finishes, show “pending” instead of “confirmed”, so customers do not hear yes and then no." },
    ],
    example: {
      title: "Real-world example: from a 1987 paper to workflow engines",
      text: [
        "The saga idea comes from a 1987 paper by Hector Garcia-Molina and Kenneth Salem, written for long-running transactions in databases: split the work into steps, each with a compensating step that undoes it.",
        "Today the same idea coordinates actions across services. Workflow engines such as Cadence, built at Uber and open-sourced in 2017, and Temporal, a fork started by two of Cadence's creators, let teams write multi-step flows with retries and compensation handled for them.",
      ],
      takeaway: "The pattern is old and the tooling is now mature. The design work that remains is yours: what each step's undo is, and what the customer sees in between.",
    },
    steps: [
      "Pick your longest action that spans several services, and list its steps with the undo for each.",
      "Look for steps with no undo, and redesign or move them to the end of the flow.",
      "Decide what the customer sees while the action is still pending.",
    ],
    references: [
      { title: "Sagas", author: "Hector Garcia-Molina and Kenneth Salem", year: "1987", note: "ACM SIGMOD." },
      { title: "Conducting Better Business with Uber's Open Source Orchestration Tool, Cadence", author: "Uber Engineering" },
    ],
  },
};
