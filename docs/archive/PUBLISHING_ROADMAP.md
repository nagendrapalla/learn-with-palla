# Publishing roadmap

<p align="center">
  <strong>Archived reference — not used by the live site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/status-archived-64748b?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/site-not%20used-dc2626?style=flat-square" />
</p>

---

Seven phases give the order in which courses are published. A phase is an order, not a calendar: no dates
appear here. A course is published when it is ready (see the checklist in
[COURSE_STANDARDS.md](COURSE_STANDARDS.md)), and a phase is finished when its courses are Published. Courses
in a phase can publish in any order unless a prerequisite says otherwise, and the next phase can start before
a phase is finished.

Why this order: each phase uses what the earlier phases publish. Languages and databases come first, because
every later course needs a language. Design and architecture follow, because they need code to design. The AI
phases follow the engineering ones, because AI systems are built from engineering. Production comes last,
because it needs everything else.

## Status today

| Course | Phase | Status |
| --- | --- | --- |
| Python Programming (T1-03) | 1 | **Published** |
| Software Architecture Fundamentals (T3-01) | 3 (published before the phases were drawn up) | **Published**, 38 of 60 lessons |
| Core Java (T1-01) | 1 | **Published**: 32 modules, 143 lessons, 26 projects |
| JavaScript (T1-05) | 1 | Planned, announced on the site |
| Every other course | see below | Planned |

## The phases

### Phase 1: Core engineering

| Course | ID | Status |
| --- | --- | --- |
| Core Java | T1-01 | **Published** |
| Python Programming | T1-03 | **Published** |
| Spring Boot | T2-02 | Planned |
| JavaScript | T1-05 | Planned |
| SQL Fundamentals | T1-06 | Planned |

Phase gate: a learner can write programs in a first language, query a database, and build a basic web
application.

### Phase 2: Advanced engineering

| Course | ID | Status |
| --- | --- | --- |
| DSA using Python | T1-04 | Planned |
| Design Patterns | T3-05 | Planned |
| SOLID Principles | T3-06 | Planned |
| Spring Security | T2-03 | Planned |
| Spring Data JPA | T2-04 | Planned |
| *Placed here, not named in the sequence:* MySQL (T1-07), PostgreSQL (T1-08), Spring Framework (T2-01), Hibernate and JPA (T2-05) | | Planned |

Phase gate: a learner can write well-structured code, reason about complexity, and build secured, data-backed
services.

### Phase 3: Architecture and distributed systems

| Course | ID | Status |
| --- | --- | --- |
| System Design | T3-02 | Planned |
| HLD | T3-03 | Planned |
| LLD | T3-04 | Planned |
| Software Architecture | T3-01 | **Published**, still growing |
| Microservices using Spring Boot | T2-06 | Planned |
| Distributed Systems (design) | T3-08 | Planned |
| Domain-Driven Design | T3-07 | Planned |
| *Placed here, not named in the sequence:* Event-Driven Architecture (T2-07), Distributed Systems Engineering (T2-08), ADR (T3-09), Solution Architect (T3-10) | | Planned |

Phase gate: a learner can take a problem to a design at every level, and explain the trade-offs.

### Phase 4: Generative AI foundations

| Course | ID | Status |
| --- | --- | --- |
| Generative AI and LLM Fundamentals | T5-01 | Planned |
| Large Language Models | T5-02 | Planned |
| Prompt Engineering | T5-03 | In progress (Level 1 first) |
| LLM Application Engineering | T5-14 | Planned |
| RAG and Knowledge Engineering | T5-04 | Planned |

Phase gate: a learner can build an LLM application that answers from their own data.

### Phase 5: Advanced AI engineering

| Course | ID | Status |
| --- | --- | --- |
| Tool Engineering, Function Calling and MCP | T5-05 | Planned |
| AI Agents and Multi-Agent Systems | T5-06 | Planned |
| Harness Engineering | T5-07 | Planned |
| Evaluation Engineering | T5-08 | Planned |
| AI Security, Governance and Responsible AI | T5-09 | Planned |
| Context Engineering | T5-10 | Planned |
| AI Workflow Orchestration | T5-11 | Planned |
| Memory Engineering | T5-13 | Planned |
| Multimodal AI | T5-12 | Planned |
| LLMOps and AI Observability | T5-15 | Planned |
| Model Selection, Cost and Performance Optimization | T5-16 | Planned |

Phase gate: a learner can build, evaluate and secure an agent that uses tools.

### Phase 6: AI and machine learning specialization

| Course | ID | Status |
| --- | --- | --- |
| Mathematics for Machine Learning | T4-01 | Planned |
| Machine Learning | T4-02 | Planned |
| Artificial and Computational Intelligence | T4-03 | Planned |
| Deep Neural Networks | T4-04 | Planned |
| NLP | T4-05 | Planned |
| Deep Reinforcement Learning | T4-06 | Planned |
| Computer Vision | T4-07 | Planned |
| *Placed here, not named in the sequence:* Applied AI Projects (T4-08), last in the phase | | Planned |

Phase gate: a learner can train, evaluate and explain models, and knows what the foundation models are built on.
The Track 4 equation-rendering gap in [COURSE_STANDARDS.md](COURSE_STANDARDS.md) is settled before T4-01 starts.

### Phase 7: AI architecture and production

| Course | ID | Status |
| --- | --- | --- |
| Architecting AI Systems | T6-01 | Planned |
| Enterprise AI Architecture | T6-02 | Planned |
| Agentic AI Architecture | T6-03 | Planned |
| Multi-Agent Systems | T6-04 | Planned |
| AI Infrastructure and Deployment | T6-06 | Planned |
| ADLC | T6-07 | Planned |
| Production AI Systems | T6-08 | Planned |
| *Placed here, not named in the sequence:* AI Application Design Patterns (T6-05) | | Planned |

Phase gate: a learner can design, deploy and run an AI system in production.

### Phase 8: Full-stack and engineering practices (proposed)

The supplied sequence has seven phases, and it does not place most of Track 7 or any of Track 8. This eighth
phase holds them so that every catalogue course has a home. It is a proposal: it can be reordered, and no
course in it blocks another phase.

| Course | ID | Status |
| --- | --- | --- |
| React | T7-01 | Planned |
| Angular | T7-02 | Planned |
| Node.js | T7-03 | Planned |
| Full-Stack Application Development | T7-04 | Planned |
| Frontend Architecture | T7-05 | Planned |
| Frontend Performance and Optimization | T7-06 | Planned |
| Clean Code and Refactoring | T8-01 | Planned |
| Software Testing and Test Automation | T8-02 | Planned |
| CI/CD and DevOps Fundamentals | T8-03 | Planned |
| Cloud-Native Application Development | T8-04 | Planned |
| Application Security | T8-05 | Planned |
| Performance Engineering | T8-06 | Planned |
| Technical Leadership for Engineers | T8-07 | Planned |

Track 8 courses have few prerequisites (mostly "can program"), so they can be pulled forward into earlier
phases if there is demand. Path D (frontend to full-stack) depends on the Track 7 courses here, so that path
is only fully followable once they are Published.

### Phase 9: AI role tracks

| Course | ID | Status |
| --- | --- | --- |
| AI for Full Stack and Backend Engineers | T9-01 | In progress (roadmap) |
| AI for Data Analysts | T9-02 | In progress (roadmap) |
| AI for Data Engineers | T9-03 | In progress (roadmap) |
| AI for Data Scientists | T9-04 | In progress (roadmap) |

Phase gate: a learner who has finished the Foundation can finish one track's capstone for their role. The four
tracks publish one at a time. The recommended first is T9-01.

### Phase 10: Extended catalogue

Courses added after the first phase plan. Each follows the phase of the course it extends, and the order below is a suggestion.

| Course | ID | Status | Fits after |
| --- | --- | --- | --- |
| Git and GitHub for Developers | T8-08 | In progress (roadmap) | Any course: Git is useful from the first project |
| Cracking the Coding Interview for SDE Jobs | T1-09 | In progress (roadmap) | T1-04 DSA using Python |
| Django | T10-01 | In progress (roadmap) | T1-03 Python |
| FastAPI | T10-02 | In progress (roadmap) | T1-03 Python |
| Flask | T10-03 | In progress (roadmap) | T1-03 Python |
| Express.js | T10-04 | In progress (roadmap) | T1-05 JavaScript |
| NestJS | T10-05 | In progress (roadmap) | T10-04 Express.js |
| Next.js | T10-06 | In progress (roadmap) | T7-01 React |
| Cloud Fundamentals | T8-09 | In progress (roadmap) | Phase 2 |
| Test-Driven Development | T8-10 | In progress (roadmap) | T8-02 Testing |
| Software Development Life Cycle (SDLC) and Methodologies | T8-11 | In progress (roadmap) | Phase 2 |
| Software Architecture Patterns | T3-12 | In progress (roadmap) | T3-01 |
| Architecting Modern Applications | T3-13 | In progress (roadmap) | T3-12 |
| Attribute-Driven Design (ADD) | T3-11 | In progress (roadmap) | T3-09 |
| Security Considerations for Software Architects | T3-14 | In progress (roadmap) | T3-01 |
| Documenting and Reviewing Software Architectures | T3-15 | In progress (roadmap) | T3-09 |
| DevOps and Software Architecture | T3-16 | In progress (roadmap) | T8-03 |
| Soft Skills for Software Architects | T3-17 | In progress (roadmap) | T3-10 |

Phase gate: each course in this phase is Published only after its prerequisites in the table above exist.

## Check: every catalogue course has exactly one phase

All 92 active catalogue courses appear in exactly one phase (T1-02 is retired and is in none): Phase 1 has 5, Phase 2 has 9, Phase 3 has 11,
Phase 4 has 5, Phase 5 has 11, Phase 6 has 8, Phase 7 has 8, Phase 8 has 13, Phase 9 has 4 and Phase 10 has 18. Phase 4 lists five items and five courses.
Update these counts when a course is added.

## Open decisions

These need an answer from the author. Each has a recommendation so work is not blocked.

| # | Decision | Recommendation |
| --- | --- | --- |
| 1 | **Java: one course or two.** *Resolved:* it shipped as one course, *Complete Core Java*, with three levels, as Python did. It is T1-01 and keeps the slug `java` | Nothing further. Advanced Java was merged into it (decision 10) |
| 2 | **Java ecosystem order.** Boot is in Phase 1 and the Framework course in Phase 2 | Keep it. Boot teaches the dependency injection it uses, so the Framework course is depth, not a prerequisite |
| 3 | **LLM course: one course or two.** T5-02 has a fundamentals part and an application-development part | One course with two clearly separate levels, unless it grows past what a learner finishes in one go. Split then, and register the second as T5-10 |
| 4 | **Distributed systems: design or engineering.** The sequence names "Distributed Systems" once | Treat the sequence entry as T3-08 (design) and add T2-08 (engineering) after Microservices. If one course is wanted, merge T2-08 into T3-08 and keep the Java-specific labs as a module |
| 5 | **Language of the design courses.** Design Patterns, SOLID and LLD need one language for their code | Java for the examples, because they serve Path A, with a short note per pattern on how it looks in Python. Decide before T3-05 starts |
| 6 | **Phase 8.** The proposal above | Accept as a catch-all. Move individual courses earlier when they are needed |
| 7 | **Equation rendering for Track 4** | Decide the approach before T4-01. This is an engineering task and sits outside the courses |
| 8 | **Python extensions.** Frameworks (Django, Flask, FastAPI) and data libraries are not in this catalogue | Add them as Track 1 or Track 7 courses only when wanted. The Python outline already excludes them on purpose |
| 9 | **Solution Architect: vendor neutrality.** The course touches cloud hosting and cost | Teach the method vendor-neutrally, with examples from named providers each checked against that provider's documentation. Do not tie the course to one provider |
| 10 | **What Advanced Java is now.** *Resolved by the author:* merge it into T1-01. Level 3 of *Complete Core Java* already covers concurrency, the memory model, JVM internals and Java 8 to 27 evolution | T1-02 is retired and its ID kept. The prerequisites that named it now point at T1-01 Level 3. A future course on what T1-01 leaves out (build tools, packaging, profiling the JVM in production) would get a new ID |

## Moving a course forward

1. Status goes from Planned to In progress when the first lesson is written. Add the course's entry to the
   course data, not to the live list.
2. Status goes to Published when the checklist in [COURSE_STANDARDS.md](COURSE_STANDARDS.md) is complete. In one
   pull request: set the course live in `src/data/catalogue.json`, update this folder, generate the social
   cards, and let the build and site checks pass.
3. The Python course followed this path: it was built level by level, kept out of the live list until the whole
   course was finished and verified, then switched on in a single change.
