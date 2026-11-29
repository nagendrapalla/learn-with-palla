# Course and lesson standards

> **The 80/20 rule.** The main goal of every course is about **80% hands-on practice and 20% theory**. A lesson has a few minutes of explanation at most, and the rest is the learner writing queries, running code, cleaning data or building something. A module that is mostly reading is rewritten, not published. Only concepts that help in the data analyst role belong in a course for now.

Every course follows one structure and one lesson format, so a learner who has finished one course knows how
to use the next, and so authoring effort goes into content instead of inventing layout. Course types differ in
*what* the lessons contain (section 3), not in the format that holds it.

This builds on what exists. The reusable lesson engine in `src/lesson-engine/` renders the Software
Architecture lessons, and the Python course uses the page kit in `src/content/python/_kit.js`. New courses use
one of these two (or extend them). They do not add a third format. How a page is written stays in each
course's own authoring notes, for example `docs/python/AUTHORING.md`.

## 1. The standard course

A course is `course > level > module > lesson`, with practice woven through and a capstone at the end. Every
course has these sixteen elements. Where an element has a home in the existing formats, it is named. Elements
may be light for a small course (for example T3-09, ADR) but are never left out silently. If one does not
apply, the course overview says so.

| # | Element | Where it lives | Standard |
| --- | --- | --- | --- |
| 1 | Course overview | Course page | What it is, who it is for, what you will build, how long, how it is organized |
| 2 | Learning objectives | Course page and each level | Can-do statements a learner could check, such as "Explain the GIL and free-threaded Python" |
| 3 | Prerequisites | Course page | Mandatory and recommended, copied from [PREREQUISITES.md](PREREQUISITES.md), naming the unit (not just "Python") |
| 4 | Beginner, Intermediate, Advanced modules | Levels in the course data | Only the levels the course covers (see its level range in the catalogue). A level has an objective and a completion list |
| 5 | Detailed lessons | Lesson pages | Short: one idea, or three to five closely related topics. Sized for one sitting |
| 6 | Practical examples | Lesson body | Real, runnable or checkable. A code example shows its real output. No invented output |
| 7 | Internal working explanations | Lesson body, and collapsed "under the hood" blocks | How it works inside, kept separate so a beginner can skip it |
| 8 | Diagrams and visual explanations | Lesson body | The visual-first approach: see section 2 |
| 9 | Real-world use cases | Lesson body, and the module review | A real case with a source, or none. Never an invented case |
| 10 | Common mistakes and best practices | Lesson body | Concrete: the wrong thing, why it fails, and the right thing |
| 11 | Hands-on exercises | Exercise blocks, practice packs | Several kinds (predict, fix, complete, build, challenge), with hints and a worked solution |
| 12 | Interview questions | A per-module interview page | Graded by level, with clear answers |
| 13 | Knowledge assessments | A per-module review, and lesson quizzes | Questions with explanations. See section 4 |
| 14 | Practical projects | A projects module, or a project per module | A goal, requirements, a starter, steps, stretch goals and a solution |
| 15 | Final capstone | Course page | One larger project that needs the whole course |
| 16 | Completion criteria | Course page | See section 4 |

### Module shape

A module has an overview page, its lessons (or its projects), a review page and an interview page. The Python
course follows this for every module and is the reference. A project module has overview, projects and
interview pages. Lesson IDs are stable and never renamed after publishing, because progress is saved against
them.

### Lesson shape

A lesson opens with a problem or story the learner recognizes, teaches the idea, shows it working, covers the
mistakes, gives practice, and ends with a short recap. The Software Architecture lessons use six sections
(introduction, core concept, how it works, why it matters, in real projects, check yourself). The Python
lessons use a topic-and-practice shape with a recap and exercises. A new course picks the closer of the two
and keeps to it. It does not invent a seventh.

## 2. Visual-first teaching

Show before telling. A concept that has a shape gets a picture first, and the words explain the picture.
Use the block types that already exist. In the lesson engine they include `diagram`, `flow`, `sequence`,
`comparison`, `matrix`, `decisionTree`, `decisionSimulator`, `caseStudy`, `adr`, `quadrant`, `checklist` and
`assessment`. The Python kit has `trace` (a step-by-step walk through code), `code` with output, `table`,
`exercise` and `pack`.

Each lesson that explains a mechanism has at least one figure that shows that mechanism, not decoration. A
figure that could be removed without losing anything is removed.

## 3. Instructional requirements by course type

The format is fixed. The content a lesson must contain depends on the kind of course.

| Course type | Must include |
| --- | --- |
| **Programming** (Java, Python, JavaScript, DSA) | Code examples with real execution output, coding exercises, debugging exercises, practical projects. Output is copied from a real run |
| **Framework** (Spring, Boot, Security, Data JPA, Hibernate, React, Angular, Node.js) | The application's architecture, the request lifecycle, configuration, dependency injection (where the framework has it), integrations, and implementation exercises |
| **Solution architecture** (Solution Architect) | A case brief for every module, solution options compared in a trade-off matrix, architecture views and diagrams, requirements and constraints analysis, cost and risk estimates, integration and migration plans, a written solution document with its decision records, and a stakeholder presentation exercise. The capstone is a complete solution proposal for a case brief |
| **System Design** (System Design, Distributed Systems Design) | Architecture diagrams, scalability scenarios, capacity estimation, bottleneck analysis, and design exercises with a worked answer |
| **HLD and LLD** | Component diagrams, sequence diagrams, class diagrams, API contracts, and design challenges |
| **Machine Learning** (Mathematics, ML, Computational Intelligence) | Mathematical explanations, datasets, algorithms, model training, evaluation, and experiments the learner can run |
| **Deep Learning** (DNN, Computer Vision, Deep RL) | Neural-network visualizations, forward and backward propagation, optimization, training workflows, and experiments |
| **NLP** | Text processing, tokenization, embeddings, language models, and practical NLP pipelines |
| **Generative AI** (Generative AI, LLMs, Prompt Engineering) | Prompt examples, model behaviour, tokenization, context windows, inference, and evaluation |
| **RAG** | Retrieval pipelines, chunking, embeddings, vector databases, ranking, grounding, and evaluation |
| **MCP** | Client-server architecture, tools, resources, prompts, the protocol lifecycle, security, and integration exercises |
| **Agentic AI** (Agents, Harness, Multi-Agent) | Agent workflows, tool use, state management, planning, memory, failure handling, and evaluation |
| **AI Architecture** (Track 6) | Reference architectures, deployment patterns, security, observability, scalability, cost, and governance |
| **Engineering practices** (Track 8) | Before-and-after code or configuration, checklists, a realistic scenario, and an exercise on a small real codebase |

### Rules that apply to every course type

- **Real output only.** Output, numbers and results shown in a lesson come from a real run, or from a cited
  source. Anything that cannot be verified is dropped.
- **Sources for facts.** A statement about a real system, product, protocol or event cites a primary source
  (specification, documentation, release notes). This matters most in Tracks 5 and 6, where products and
  protocols change quickly. State the version a lesson was checked against.
- **No dates in lessons.** A lesson stays true when read later. "In recent versions" plus a named version
  replaces a calendar date.
- **One home per topic.** If another course owns a topic ([CATALOGUE.md](CATALOGUE.md)), link to it.
- **Own words.** Content is written fresh and not copied from a source.

### Platform gaps to check before a course starts

Before authoring a course, check that the blocks it needs exist. Gaps are recorded here so they are decided on
purpose, and they are not worked around in a single lesson.

| Need | Courses | State today |
| --- | --- | --- |
| Mathematical notation (equations) | Track 4, parts of Track 5 | No equation rendering exists. The code base has no maths-typesetting library. Decide the approach before T4-01 is written |
| Class, entity-relationship and neural-network diagrams as dedicated blocks | T3-04, T2-05, T4-04 | The `diagram`, `flow` and `sequence` blocks exist. Check whether they express these shapes, or whether a new figure type is needed |
| Datasets and starter projects | Tracks 4 and 5 | Downloadable practice packs exist (`pack` block). Check size limits before shipping data |
| Practice that runs somewhere other than the learner's computer | Spring, Node.js, AI tracks | The Python course practices on the learner's own computer. Each framework course says how its examples are run |

Closing a gap is a separate piece of engineering work and is not part of the writing of a course.

## 4. Assessments and completion

**Assessments** come in three sizes: a short quiz inside a lesson, a module review, and a project. Every
question has an explanation of the correct answer and of the likely wrong ones. Question order and option
order are shuffled in a fixed way per lesson, so the right answer is not always in the same place.

**Completion** has two layers.

*Per level.* Each level has an objective and a list of can-do outcomes (the `completion` list in the course
data; the Python Advanced level has ten, such as "Diagnose performance bottlenecks"). A level is complete when
a learner can do every item on its list. The list is written first, and the modules are written to deliver it.

*Per course.* A course is complete when:

1. every required lesson in every level it covers is complete;
2. the module reviews have been attempted, with the explanations read;
3. the final capstone is built to its stated requirements;
4. the can-do list of each level is true of the learner.

Progress (completed lessons, the last lesson opened, quiz answers) is saved only in the learner's browser.
There are no accounts, so there is no certificate, no server-side record and no cross-device history. The
completion criteria above are for the learner to check themselves. If accounts are ever added, completion data
gets its own design and this section is updated with it.

## 5. Consistency and review checklist

A course is ready to publish when all of these are true:

- [ ] The catalogue row, prerequisites and path entries are up to date, and the status is changed in the same
      pull request that makes the course live.
- [ ] Each of the sixteen elements is present, or the overview says why not.
- [ ] Lesson IDs and URLs are final, because progress is saved against them.
- [ ] Every code example, output and number was produced by a real run, with the versions noted.
- [ ] Every outside fact has a source in the lesson's references.
- [ ] No lesson re-teaches a topic another course owns.
- [ ] Automated checks pass: the build, the site check and, for the Python course, the lesson verifier. A new
      course adds its own verification if its examples can be executed (see `scripts/verify-python.mjs`).
- [ ] `npm run render-check` passes: every kind of page of the course opens in a browser without an error. (`--all` opens every page.)
- [ ] The course's social cards exist (`npm run seo:assets`), and the build's SEO audit has no problems.
