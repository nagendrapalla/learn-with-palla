# Master course catalogue

Eight tracks, 63 courses. The IDs go up to 64, because T1-02 is retired and its ID is kept (IDs are never reused). Each course has an ID, the levels it covers (B = Beginner, I = Intermediate,
A = Advanced), its status (see the vocabulary in [README.md](README.md)), and a one-sentence scope.
Prerequisites are in [PREREQUISITES.md](PREREQUISITES.md); the order of publishing is in
[PUBLISHING_ROADMAP.md](PUBLISHING_ROADMAP.md).

How to read the level column: **B** is fundamentals, terminology, setup, basic implementation and guided
exercises. **I** is practical implementation, how it works inside, integration, debugging and real use. **A** is
internals, architecture, scalability, performance, security, trade-offs, production engineering and complex
projects. "B–A" means the course has modules at all three levels.

## Track 1: Programming and Computer Science Fundamentals

| ID | Course | Levels | Status | Scope |
| --- | --- | --- | --- | --- |
| T1-01 | Core Java | B–A | **Published** (32 modules, 143 lessons, 26 projects) | The existing course *Complete Core Java* (`/java`): the language, the JVM, collections, streams, concurrency and virtual threads, JDBC, and Java 8 to 27 evolution. Frameworks, build tools and design patterns are excluded and belong to other courses. This course absorbed what the plan first called Advanced Java |
| T1-02 | Advanced Java | n/a | **Retired**, merged into T1-01 | Its planned scope (concurrency, the memory model, JVM internals, streams, Java version evolution) is Level 3 of T1-01, *Complete Core Java*. The ID stays so references remain valid, and is never reused |
| T1-03 | Python Programming | B–A | **Published** (34 modules, 162 lessons, 26 projects) | The existing course *Complete Python Programming*, from the first program to internals, concurrency and performance |
| T1-04 | Data Structures and Algorithms using Python | B–A | Planned | Structures, algorithms, complexity and problem solving, implemented in Python |
| T1-05 | JavaScript | B–I | Planned (announced on the site) | The language, the browser and the runtime, asynchronous code, and modern JavaScript |
| T1-06 | SQL Fundamentals | B–I | Planned | Relational thinking and standard SQL: querying, joins, aggregation, modelling, constraints and transactions |
| T1-07 | MySQL | I | Planned | MySQL specifically: its engines, indexing and query plans, administration basics and its differences from standard SQL |
| T1-08 | PostgreSQL | I–A | Planned | PostgreSQL specifically: its type system, indexing options, query planner, concurrency model and extensions |

## Track 2: Backend Engineering, Java Ecosystem

| ID | Course | Levels | Status | Scope |
| --- | --- | --- | --- | --- |
| T2-01 | Spring Framework | I–A | Planned | The container underneath Spring: dependency injection, bean lifecycle, configuration, AOP and how the framework works inside |
| T2-02 | Spring Boot | B–A | Planned | Building and running Spring applications with Boot: auto-configuration, web layer, configuration, testing and production features |
| T2-03 | Spring Security | I–A | Planned | Authentication, authorization, the filter chain, sessions and tokens, and securing a Spring application |
| T2-04 | Spring Data JPA | I | Planned | Repositories, queries, transactions and paging with Spring Data over JPA |
| T2-05 | Hibernate and JPA | I–A | Planned | The persistence model: entity mapping, the persistence context, fetching, caching and the problems they cause |
| T2-06 | Microservices using Spring Boot | I–A | Planned | Building a system of Spring Boot services: service boundaries, communication, configuration, resilience and deployment |
| T2-07 | Event-Driven Architecture | I–A | Planned | Events, messaging and streaming in practice: brokers, delivery guarantees, idempotency and event-driven services |
| T2-08 | Distributed Systems Engineering | A | Planned | Building and operating distributed systems in code: failure handling, replication in practice, messaging, tracing and testing under failure |

## Track 3: Software Architecture and System Design

| ID | Course | Levels | Status | Scope |
| --- | --- | --- | --- | --- |
| T3-01 | Software Architecture Fundamentals | B–A | **Published** (38 of 60 lessons) | The existing course *60 Days of Software Architecture*. It is the survey that the standalone courses below go deeper on |
| T3-02 | System Design | I–A | Planned | Taking an open problem to a design: requirements, estimation, scalability, reliability and trade-offs |
| T3-03 | High-Level Design (HLD) | I–A | Planned | Components, services, integrations, infrastructure and data flow for a whole system |
| T3-04 | Low-Level Design (LLD) | I–A | Planned | Classes, interfaces, APIs and object interactions inside a component |
| T3-05 | Design Patterns | I | Planned | Reusable solutions to recurring design problems, when to use each and when not to |
| T3-06 | SOLID Principles | B–I | Planned | The object-oriented design principles, with code that breaks them and code that follows them |
| T3-07 | Domain-Driven Design (DDD) | I–A | Planned | Modelling a business domain: language, bounded contexts, aggregates and strategic design |
| T3-08 | Distributed Systems Design | I–A | Planned | The design-level concepts: consistency, partitioning, replication, time, consensus and their trade-offs, independent of a language |
| T3-09 | Architecture Decision Records (ADR) | B–I | Planned | Recording, reviewing and maintaining architecture decisions. Small enough to be a short course |
| T3-10 | Solution Architect | I–A | Planned | The solution architect's job: turning one organization's business need into a complete, costed and defensible technical solution, choosing among options, fitting existing systems, and carrying it from proposal to delivery |

## Track 4: Artificial Intelligence and Machine Learning

| ID | Course | Levels | Status | Scope |
| --- | --- | --- | --- | --- |
| T4-01 | Mathematics for Machine Learning | B–I | Planned | The linear algebra, calculus, probability and statistics that machine learning uses, taught for that use |
| T4-02 | Machine Learning | B–A | Planned | Classical algorithms and model development: data preparation, training, evaluation and error analysis |
| T4-03 | Artificial and Computational Intelligence | I | Planned | Search, planning, knowledge representation and computational-intelligence methods such as evolutionary computing |
| T4-04 | Deep Neural Networks | I–A | Planned | Neural architectures, training, optimization and evaluation |
| T4-05 | Natural Language Processing (NLP) | I–A | Planned | Processing language: text pipelines, tokenization, embeddings and language models, and the tasks built on them |
| T4-06 | Deep Reinforcement Learning | A | Planned | Learning from interaction: the reinforcement-learning foundations, then deep methods |
| T4-07 | Computer Vision | I–A | Planned | Images and video: classical methods, convolutional and transformer models, and applications |
| T4-08 | Applied AI Projects | A | Planned | End-to-end projects that combine the track: data, modelling, evaluation and delivery |

## Track 5: Generative AI and LLM Engineering

| ID | Course | Levels | Status | Scope |
| --- | --- | --- | --- | --- |
| T5-01 | Generative AI Fundamentals | B | Planned | What generative models are, what they can and cannot do, and the vocabulary a practitioner needs |
| T5-02 | Large Language Models (LLMs) | B–A | Planned | Foundation models, tokens, context, inference and application integration. See the note on LLM fundamentals and AI application development below |
| T5-03 | Prompt Engineering | B–I | Planned | Writing and testing prompts, structured output, and prompting as an engineering practice |
| T5-04 | Retrieval-Augmented Generation (RAG) | I–A | Planned | Grounding model answers in external knowledge: chunking, embeddings, retrieval, ranking and evaluation |
| T5-05 | Model Context Protocol (MCP) | I–A | Planned | The protocol that standardizes how models get context and tools: clients, servers, tools, resources, lifecycle and security |
| T5-06 | AI Agent Development | I–A | Planned | Building agents: tool use, planning, memory, state, failure handling and evaluation |
| T5-07 | Agentic Harness Development | A | Planned | The runtime around an agent: the execution loop, orchestration, state, permissions, safety, observability and reliability |
| T5-08 | AI Evaluation and Observability | I–A | Planned | Measuring AI systems before and after release: test sets, graders, traces, monitoring and regressions |
| T5-09 | LLM Security and Guardrails | I–A | Planned | Threats to LLM applications and the controls against them: injection, leakage, abuse, filtering and policy |

## Track 6: AI Architecture and Engineering

| ID | Course | Levels | Status | Scope |
| --- | --- | --- | --- | --- |
| T6-01 | Architecting AI Systems | I–A | Planned | The end-to-end architecture of an AI-powered application and where the model sits in it |
| T6-02 | Enterprise AI Architecture | A | Planned | AI in an organization: platforms, data, integration with existing systems, governance and cost |
| T6-03 | Agentic AI Architecture | A | Planned | Architectures for systems of autonomous or semi-autonomous agents and the decisions that shape them |
| T6-04 | Multi-Agent Systems | A | Planned | Several agents working together: coordination, communication, delegation and failure modes |
| T6-05 | AI Application Design Patterns | I–A | Planned | Recurring designs in AI applications and when each applies |
| T6-06 | AI Infrastructure and Deployment | I–A | Planned | Serving models, scaling inference, hosting choices, cost and release engineering for AI |
| T6-07 | AI Development Lifecycle (ADLC) | I–A | Planned | Lifecycle management of AI systems: evaluation, deployment, monitoring, governance and continuous improvement |
| T6-08 | Production AI Systems | A | Planned | Running AI in production: reliability, incidents, quality over time, security and operating cost |

## Track 7: Frontend and Full-Stack Development

| ID | Course | Levels | Status | Scope |
| --- | --- | --- | --- | --- |
| T7-01 | React | B–A | Planned | Components, state, rendering and the React ecosystem |
| T7-02 | Angular | B–A | Planned | The Angular framework: components, modules, services, routing and tooling |
| T7-03 | Node.js | B–A | Planned | JavaScript on the server: the runtime, the event loop, APIs, and building services |
| T7-04 | Full-Stack Application Development | I–A | Planned | A whole application from interface to data, wired together and shipped |
| T7-05 | Frontend Architecture | A | Planned | Structuring large frontends: state, modularity, rendering strategies and team boundaries |
| T7-06 | Frontend Performance and Optimization | I–A | Planned | Measuring and improving load, rendering and interaction speed |

## Track 8: Engineering Practices and Professional Development

| ID | Course | Levels | Status | Scope |
| --- | --- | --- | --- | --- |
| T8-01 | Clean Code and Refactoring | B–I | Planned | Writing readable code and changing existing code safely |
| T8-02 | Software Testing and Test Automation | B–A | Planned | Test design, test levels, automation and a test strategy |
| T8-03 | CI/CD and DevOps Fundamentals | B–I | Planned | Building, testing and delivering software automatically, and operating what is delivered |
| T8-04 | Cloud-Native Application Development | I–A | Planned | Designing and running applications for containers and managed platforms |
| T8-05 | Application Security | I–A | Planned | Finding and preventing vulnerabilities in application code and its deployment |
| T8-06 | Performance Engineering | I–A | Planned | Measuring, profiling and improving performance of running systems |
| T8-07 | Technical Leadership for Engineers | I–A | Planned | Leading technical work without necessarily managing people: influence, decisions, communication and mentoring |

## Keeping similar courses apart

Several courses sit close together. Each has one job, and a lesson that does another course's job is moved
to that course (or replaced with a link to it).

| Course | Owns | Does not own |
| --- | --- | --- |
| System Design (T3-02) | Decomposing a problem, requirements, scalability, reliability, trade-offs | Component-by-component detail (HLD) and class-level design (LLD) |
| HLD (T3-03) | Components, services, integrations, infrastructure, data flow | Class and method design |
| LLD (T3-04) | Classes, interfaces, APIs, object interactions, implementation-level design | System-wide infrastructure |
| SOLID (T3-06) | The object-oriented design principles | The catalogue of patterns |
| Design Patterns (T3-05) | Reusable solutions to recurring design problems | The principles that motivate them (SOLID) |
| Machine Learning (T4-02) | Classical algorithms and model development | Neural architectures |
| Deep Neural Networks (T4-04) | Neural architectures, training, optimization, evaluation | Classical algorithms |
| NLP (T4-05) | Language processing techniques and applications | Using foundation models in applications (LLMs) |
| LLM course (T5-02) | Foundation models, inference, prompting basics, application integration | Retrieval (RAG), tool protocols (MCP), agents |
| RAG (T5-04) | Grounding responses in external knowledge | Model internals, agent loops |
| MCP (T5-05) | Standardized context and tool integration | Agent planning and orchestration |
| AI Agent Development (T5-06) | Autonomous or semi-autonomous workflows with tools and decisions | The runtime that executes them (harness) |
| Agentic Harness Development (T5-07) | Runtime, orchestration, execution loop, state, permissions, safety, observability, reliability | Prompting and agent design |
| Architecting AI Systems (T6-01) | End-to-end architecture of AI-powered applications | The lifecycle process (ADLC) |
| ADLC (T6-07) | Lifecycle, evaluation, deployment, monitoring, governance, continuous improvement | The architecture itself |
| Solution Architect (T3-10) | One solution for one business problem: options and selection, requirements and constraints, integration with what already exists, cost, risk, migration, solution documents and stakeholder communication | The internal structure of a product's code (T3-01), the general method of decomposing a problem (T3-02), component-level detail (T3-03) and class design (T3-04) |
| Distributed Systems Design (T3-08) | Concepts and design trade-offs, language-independent | Building and operating them in the Java ecosystem |
| Distributed Systems Engineering (T2-08) | Implementing, testing and running them in the Java ecosystem | The conceptual design framework |

### The overlap rule for architecture

*60 Days of Software Architecture* already touches several of the Track 3 topics. It is a survey: short lessons that
build judgment across the field. The standalone Track 3 courses are depth: they go further on one topic and
assume the survey is optional. Where the two meet, the standalone course links to the survey lesson instead of
re-teaching it, and the survey keeps its lessons. Examples that exist today:

| Topic | Where the survey touches it today |
| --- | --- |
| Domain-driven design | Week 3 (Days 15 to 21) |
| SOLID, refactoring, testing | Week 4 (Days 22 to 26) |
| Patterns, services, event-driven design, CQRS, serverless | Week 5 (Days 27 to 32) |
| Data, consistency, caching, sagas, data as a product | Week 6 (Days 33 to 38) |
| Architecture decision records | Day 12 and the ADR blocks used across lessons |
| Business goals and stakeholders (the front half of a solution architect's work) | Week 2 (Days 8 to 14). T3-10 builds on these lessons and does not repeat them |

### Names the plan uses for the same thing

| Names | One course |
| --- | --- |
| LLM Fundamentals, LLM Engineering, Large Language Models | T5-02 |
| Python Programming, Complete Python Programming | T1-03 |
| Software Architecture, Software Architecture Fundamentals, 60 Days of Software Architecture | T3-01 |
| Distributed Systems (in a learning path) | T3-08 when it means design, T2-08 when it means building. Each path says which |

**AI Application Development.** The publishing sequence lists it next to LLM Fundamentals. The catalogue has
no separate course for it, because "application integration" is part of what the LLM course owns. T5-02 is
therefore written in two parts: part one is the fundamentals (models, tokens, context, inference), part two is
building applications on them (API use, structured output, streaming, errors, cost). Whether the two parts
publish as one course or two is an open decision in [PUBLISHING_ROADMAP.md](PUBLISHING_ROADMAP.md).

## Adding a course or a track

Add a row with the next free ID, the level range, status Planned and a one-sentence scope. Then:

1. Add its prerequisites to [PREREQUISITES.md](PREREQUISITES.md), split into mandatory and recommended.
2. State what it owns and does not own in the table above if it sits near an existing course.
3. Place it in a phase in [PUBLISHING_ROADMAP.md](PUBLISHING_ROADMAP.md), or list it as unplaced.
4. Add it to a learning path only if it belongs on that path.

A new technology that fits an existing course becomes a module of that course first. It becomes its own course
only when its scope no longer fits the owner without crowding it.
