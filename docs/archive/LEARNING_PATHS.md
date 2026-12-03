# Recommended learning paths

<p align="center">
  <strong>Archived reference — not used by the live site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/status-archived-64748b?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/site-not%20used-dc2626?style=flat-square" />
</p>

---

A path is an order through the catalogue for one goal. It is advice, not a gate: the mandatory prerequisites in
[PREREQUISITES.md](PREREQUISITES.md) are what actually block a course. A learner can enter a path at any step
whose prerequisites they already meet.

Each step shows the course, its ID and its status. Steps that are Planned are part of the plan only; today a
learner can follow only the Published parts.

## Path A: Backend engineer to software architect

Goal: build backend systems in the Java ecosystem, then design them.

| Step | Course | ID | Status |
| --- | --- | --- | --- |
| 1 | Core Java | T1-01, Level 1 | **Published** |
| 2 | Advanced Java | T1-01, Levels 2 and 3 | **Published** |
| 3 | Spring Boot | T2-02 | Planned |
| 4 | Microservices using Spring Boot | T2-06 | Planned |
| 5 | Design Patterns | T3-05 | Planned |
| 6 | SOLID Principles | T3-06 | Planned |
| 7 | System Design | T3-02 | Planned |
| 8 | High-Level Design | T3-03 | Planned |
| 9 | Low-Level Design | T3-04 | Planned |
| 10 | Software Architecture | T3-01 | **Published** |
| 11 | Distributed Systems | T3-08 (design) | Planned |

Notes:

- Software Architecture (T3-01) is already open and has no mandatory prerequisite, so it can be started early
  as a survey. In this path it comes late because the standalone design courses go deeper on its topics and
  it reads best after hands-on backend work.
- SOLID before Design Patterns is also fine in the other order. SOLID is the smaller course, and it gives the
  reasons that make patterns make sense.
- "Distributed Systems" at the end means the design course (T3-08). A learner who wants the build-and-operate
  side takes T2-08 as well, and it fits after step 4.
- Optional side steps: Spring Security (T2-03), Spring Data JPA (T2-04), Hibernate and JPA (T2-05), Event-Driven
  Architecture (T2-07), Domain-Driven Design (T3-07), ADR (T3-09).
- Solution Architect (T3-10) is the natural last step for an engineer who wants the customer-facing side of
  architecture: it uses everything on this path and adds options, cost, integration and stakeholder work.

## Path B: Python developer to AI engineer

Goal: from Python to building LLM applications and agents, with the machine-learning background to understand
the models.

| Step | Course | ID | Status |
| --- | --- | --- | --- |
| 1 | Python Programming | T1-03 | **Published** |
| 2 | Data Structures and Algorithms using Python | T1-04 | Planned |
| 3 | Mathematics for Machine Learning | T4-01 | Planned |
| 4 | Machine Learning | T4-02 | Planned |
| 5 | Deep Neural Networks | T4-04 | Planned |
| 6 | NLP | T4-05 | Planned |
| 7 | Large Language Models | T5-02 | Planned |
| 8 | Prompt Engineering | T5-03 | Planned |
| 9 | RAG | T5-04 | Planned |
| 10 | MCP | T5-05 | Planned |
| 11 | AI Agent Development | T5-06 | Planned |
| 12 | Agentic Harness Development | T5-07 | Planned |

Notes:

- Steps 3 to 6 are the machine-learning foundation. A learner whose goal is only to build on LLM APIs can
  enter at step 7 after step 1, because the LLM course (T5-02) requires programming, not machine learning.
  This is the shortcut, and it is stated so the long path does not look mandatory.
- Context Engineering (T5-10) is an optional step after step 11. It teaches how an application assembles and manages
  what goes into the model's context, which agents and harnesses depend on.
- Python Level 3 (T1-03 Modules 25 to 27, concurrency and asynchronous code) is useful before steps 9 to 12,
  since agent runtimes are concurrent and I/O-bound.

## Path C: Senior engineer to AI architect

Goal: bring an architecture background to AI systems.

| Step | Course | ID | Status |
| --- | --- | --- | --- |
| 1 | Software Architecture | T3-01 | **Published** |
| 2 | System Design | T3-02 | Planned |
| 3 | High-Level Design | T3-03 | Planned |
| 4 | Low-Level Design | T3-04 | Planned |
| 5 | Distributed Systems | T3-08 (design) | Planned |
| 6 | Generative AI Fundamentals | T5-01 | Planned |
| 7 | LLM Engineering | T5-02 | Planned |
| 8 | RAG | T5-04 | Planned |
| 9 | Agentic AI (agents) | T5-06 | Planned |
| 10 | Architecting AI Systems | T6-01 | Planned |
| 11 | Enterprise AI Architecture | T6-02 | Planned |
| 12 | ADLC | T6-07 | Planned |
| 13 | Production AI Systems | T6-08 | Planned |

Notes:

- "Agentic AI" in the sequence is two things in the catalogue: building agents (T5-06) and architecting them
  (T6-03). T5-06 is the step on this path. T6-03 follows step 10 as an optional extension.
- Solution Architect (T3-10) fits after step 5 for an engineer moving toward a solution or pre-sales role.
  Its AI-specific counterpart on this path is Enterprise AI Architecture (step 11).
- Steps 2 to 4 can be skipped by an engineer who already designs systems. The path is explicit about them
  because the plan lists them.

## Path D: Frontend to full-stack engineer

Goal: from the browser to a whole application.

| Step | Course | ID | Status |
| --- | --- | --- | --- |
| 1 | JavaScript | T1-05 | Planned (announced) |
| 2 | React or Angular | T7-01 or T7-02 | Planned |
| 3 | Node.js | T7-03 | Planned |
| 4 | Backend integration | Module group inside T7-04 | Planned |
| 5 | Full-Stack Application Development | T7-04 | Planned |
| 6 | Frontend Architecture | T7-05 | Planned |
| 7 | Performance Engineering | T8-06, and T7-06 for the frontend side | Planned |

Notes:

- "Backend integration" is not a separate course. It is the part of T7-04 that connects the interface to a
  backend, and an optional SQL step (T1-06) comes before it for learners who have not used a database.
- "Performance Engineering" is T8-06. Because this path is frontend-led, T7-06 (frontend performance) is the
  first performance course taken, and T8-06 follows.

## Path E: Learn AI in 2027

Goal: from zero to building AI systems professionally, in your own role. Full detail: `docs/learn-ai-2027/`.

| Step | Course | ID | Status |
| --- | --- | --- | --- |
| 1 | Generative AI and LLM Fundamentals | T5-01 | In progress (roadmap) |
| 2 | Large Language Models | T5-02 | In progress (roadmap) |
| 3 | Prompt Engineering | T5-03 | In progress |
| 4 | Context Engineering | T5-10 | In progress (roadmap) |
| 5 | Memory Engineering | T5-13 | In progress (roadmap) |
| 6 | RAG and Knowledge Engineering | T5-04 | In progress (roadmap) |
| 7 | Tool Engineering, Function Calling and MCP | T5-05 | In progress (roadmap) |
| 8 | LLM Application Engineering | T5-14 | In progress (roadmap) |
| 9 | Multimodal AI | T5-12 | In progress (roadmap) |
| 10 | AI Agents and Multi-Agent Systems | T5-06 | In progress (roadmap) |
| 11 | Harness Engineering | T5-07 | In progress (roadmap) |
| 12 | AI Workflow Orchestration | T5-11 | In progress (roadmap) |
| 13 | Evaluation Engineering | T5-08 | In progress (roadmap) |
| 14 | AI Security, Governance and Responsible AI | T5-09 | In progress (roadmap) |
| 15 | LLMOps and AI Observability | T5-15 | In progress (roadmap) |
| 16 | Model Selection, Cost and Performance Optimization | T5-16 | In progress (roadmap) |
| 17 | Architecting AI Systems | T6-01 | In progress (roadmap) |
| 18 | One role track: backend, analyst, data engineer or data scientist | T9-01 to T9-04 | In progress (roadmap) |

Notes:

- **Fast path** for a learner in a hurry: steps 1, 2, 3, 4, 6, 7, 13 and 14, then the role track. Step 17 is strongly
  recommended before any capstone.
- Steps 1 to 17 are the Common AI Foundation, taken once. Step 18 is the only step that differs by role, and a
  learner who finishes one track can take another and skips the modules whose skills they already have.

## Cross-path courses

Some courses serve several paths. They are not on a path of their own:

| Course | Useful on |
| --- | --- |
| Software Architecture (T3-01, Published) | A and C, and a good survey for any engineer |
| Python Programming (T1-03, Published) | B, and a base for T1-04 and Track 4 |
| Track 8 (practices) | Every path. Clean Code and Testing are good at any stage |
| ADR (T3-09) | A and C |
| Solution Architect (T3-10) | A and C, as an optional step |

## Paths on the site

The Courses page shows learning paths (`src/data/paths.json`): ordered routes through courses that are on the
site now, with "Open" or "Soon" next to each step and a "Choose your role" step where a learner picks one course.
They are shorter than the paths in this document because they can only use courses that exist on the site.
`npm run catalogue -- --check` fails if a path names a course that is not in `src/data/catalogue.json`, or lists a
course twice. When a planned course gets a catalogue entry, add it to the paths where it belongs.

## Adding a path

A new path needs a goal sentence, an ordered list of catalogue IDs with statuses, and one note per place where
the path deviates from the catalogue (a shortcut, an optional step, or a step that names two courses). A path
may only contain courses that exist in the catalogue.
