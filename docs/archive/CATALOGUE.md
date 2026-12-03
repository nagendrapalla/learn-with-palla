# Master course catalogue

<p align="center">
  <strong>Archived reference — not used by the live site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/status-archived-64748b?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/site-not%20used-dc2626?style=flat-square" />
</p>

---

Ten tracks, 92 courses. The IDs go up to 93, because T1-02 is retired and its ID is kept (IDs are never reused). Each course has an ID, the levels it covers (B = Beginner, I = Intermediate,
A = Advanced), its status (see the vocabulary in [README.md](README.md)), and a one-sentence scope.
Prerequisites are in [PREREQUISITES.md](PREREQUISITES.md); the order of publishing is in
[PUBLISHING_ROADMAP.md](PUBLISHING_ROADMAP.md).

How to read the level column: **B** is fundamentals, terminology, setup, basic implementation and guided
exercises. **I** is practical implementation, how it works inside, integration, debugging and real use. **A** is
internals, architecture, scalability, performance, security, trade-offs, production engineering and complex
projects. "B–A" means the course has modules at all three levels.

## 🗺️ Track 1: Programming and Computer Science Fundamentals

| ID | Course | Levels | Status | Scope |
| --- | --- | --- | --- | --- |
| T1-01 | Core Java | B–A | **Published** (32 modules, 143 lessons, 26 projects) | The existing course *Complete Core Java* (`/java`): the language, the JVM, collections, streams, concurrency and virtual threads, JDBC, and Java 8 to 27 evolution. Frameworks, build tools and design patterns are excluded and belong to other courses. This course absorbed what the plan first called Advanced Java |
| T1-02 | Advanced Java | n/a | **Retired**, merged into T1-01 | Its planned scope (concurrency, the memory model, JVM internals, streams, Java version evolution) is Level 3 of T1-01, *Complete Core Java*. The ID stays so references remain valid, and is never reused |
| T1-03 | Python Programming | B–A | **Published** (34 modules, 162 lessons, 26 projects) | The existing course *Complete Python Programming*, from the first program to internals, concurrency and performance |
| T1-04 | Data Structures and Algorithms using Python | B–A | In progress (roadmap) | Structures, algorithms, complexity and problem solving, implemented in Python |
| T1-05 | JavaScript | B–I | Planned (announced on the site) | The language, the browser and the runtime, asynchronous code, and modern JavaScript |
| T1-06 | SQL Fundamentals | B–I | In progress (roadmap) | Relational thinking and standard SQL: querying, joins, aggregation, modelling, constraints and transactions |
| T1-07 | MySQL | I | In progress (roadmap) | MySQL specifically: its engines, indexing and query plans, administration basics and its differences from standard SQL |
| T1-08 | PostgreSQL | I–A | In progress (roadmap) | PostgreSQL specifically: its type system, indexing options, query planner, concurrency model and extensions |
| T1-09 | Cracking the Coding Interview for SDE Jobs | B–A | In progress (roadmap) | Prepare for software engineer interviews: a method for problems, the patterns that recur, design rounds and behavioural answers. 16 modules, 65 lessons |

## Track 2: Backend Engineering, Java Ecosystem

| ID | Course | Levels | Status | Scope |
| --- | --- | --- | --- | --- |
| T2-01 | Spring Framework | I–A | In progress (roadmap) | The container underneath Spring: dependency injection, bean lifecycle, configuration, AOP and how the framework works inside |
| T2-02 | Spring Boot | B–A | In progress (roadmap) | Building and running Spring applications with Boot: auto-configuration, web layer, configuration, testing and production features |
| T2-03 | Spring Security | I–A | In progress (roadmap) | Authentication, authorization, the filter chain, sessions and tokens, and securing a Spring application |
| T2-04 | Spring Data JPA | I | In progress (roadmap) | Repositories, queries, transactions and paging with Spring Data over JPA |
| T2-05 | Hibernate and JPA | I–A | In progress (roadmap) | The persistence model: entity mapping, the persistence context, fetching, caching and the problems they cause |
| T2-06 | Microservices using Spring Boot | I–A | In progress (roadmap) | Building a system of Spring Boot services: service boundaries, communication, configuration, resilience and deployment |
| T2-07 | Event-Driven Architecture | I–A | In progress (roadmap) | Events, messaging and streaming in practice: brokers, delivery guarantees, idempotency and event-driven services |
| T2-08 | Distributed Systems Engineering | A | In progress (roadmap) | Building and operating distributed systems in code: failure handling, replication in practice, messaging, tracing and testing under failure |

## Track 3: Software Architecture and System Design

| ID | Course | Levels | Status | Scope |
| --- | --- | --- | --- | --- |
| T3-01 | Software Architecture Fundamentals | B–A | **Published** (38 of 60 lessons) | The existing course *60 Days of Software Architecture*. It is the survey that the standalone courses below go deeper on |
| T3-02 | System Design | I–A | In progress (roadmap) | Taking an open problem to a design: requirements, estimation, scalability, reliability and trade-offs |
| T3-03 | High-Level Design (HLD) | I–A | In progress (roadmap) | Components, services, integrations, infrastructure and data flow for a whole system |
| T3-04 | Low-Level Design (LLD) | I–A | In progress (roadmap) | Classes, interfaces, APIs and object interactions inside a component |
| T3-05 | Design Patterns | I | In progress (roadmap) | Reusable solutions to recurring design problems, when to use each and when not to |
| T3-06 | Design Principles | B–I | In progress (roadmap) | The object-oriented design principles, with code that breaks them and code that follows them |
| T3-07 | Domain-Driven Design (DDD) | I–A | In progress (roadmap) | Modelling a business domain: language, bounded contexts, aggregates and strategic design |
| T3-08 | Distributed Systems Design | I–A | In progress (roadmap) | The design-level concepts: consistency, partitioning, replication, time, consensus and their trade-offs, independent of a language |
| T3-09 | Architecture Decision Records (ADR) | B–I | In progress (roadmap) | Recording, reviewing and maintaining architecture decisions. Small enough to be a short course |
| T3-10 | Solution Architect | I–A | In progress (roadmap) | The solution architect's job: turning one organization's business need into a complete, costed and defensible technical solution, choosing among options, fitting existing systems, and carrying it from proposal to delivery |
| T3-11 | Attribute-Driven Design (ADD) | I–A | In progress (roadmap) | Design architectures from quality attributes: scenarios, tactics, design iterations and evaluation. 7 modules, 30 lessons |
| T3-12 | Software Architecture Patterns | I–A | In progress (roadmap) | Compare the main architecture patterns: layered, hexagonal, event-driven, microkernel, pipeline and more. 7 modules, 30 lessons |
| T3-13 | Architecting Modern Applications | I–A | In progress (roadmap) | Choose between monolith, modular monolith, microservices, serverless and cloud-native architectures, with evidence. 8 modules, 35 lessons |
| T3-14 | Security Considerations for Software Architects | I–A | In progress (roadmap) | Design security into architectures: threat modelling, trust boundaries, identity, data protection and compliance. 7 modules, 30 lessons |
| T3-15 | Documenting and Reviewing Software Architectures | I–A | In progress (roadmap) | Document architectures so people can use them, and review them so problems are found early. 6 modules, 25 lessons |
| T3-16 | DevOps and Software Architecture | I–A | In progress (roadmap) | See how architecture and DevOps shape each other: deployability, observability, delivery pipelines and operability. 7 modules, 30 lessons |
| T3-17 | Soft Skills for Software Architects | B–I | In progress (roadmap) | Build the human skills architects need: communication, influence, facilitation, negotiation and leadership. 6 modules, 25 lessons |

## Track 4: Artificial Intelligence and Machine Learning

| ID | Course | Levels | Status | Scope |
| --- | --- | --- | --- | --- |
| T4-01 | Mathematics for Machine Learning | B–I | In progress (roadmap) | The linear algebra, calculus, probability and statistics that machine learning uses, taught for that use |
| T4-02 | Machine Learning | B–A | In progress (roadmap) | Classical algorithms and model development: data preparation, training, evaluation and error analysis |
| T4-03 | Artificial and Computational Intelligence | I | In progress (roadmap) | Search, planning, knowledge representation and computational-intelligence methods such as evolutionary computing |
| T4-04 | Deep Neural Networks | I–A | In progress (roadmap) | Neural architectures, training, optimization and evaluation |
| T4-05 | Natural Language Processing (NLP) | I–A | In progress (roadmap) | Processing language: text pipelines, tokenization, embeddings and language models, and the tasks built on them |
| T4-06 | Deep Reinforcement Learning | A | In progress (roadmap) | Learning from interaction: the reinforcement-learning foundations, then deep methods |
| T4-07 | Computer Vision | I–A | In progress (roadmap) | Images and video: classical methods, convolutional and transformer models, and applications |
| T4-08 | Applied AI Projects | A | In progress (roadmap) | End-to-end projects that combine the track: data, modelling, evaluation and delivery |

## Track 5: Generative AI and LLM Engineering

| ID | Course | Levels | Status | Scope |
| --- | --- | --- | --- | --- |
| T5-01 | Generative AI and LLM Fundamentals | B–I | In progress (roadmap) | The map of AI, ML, deep learning, generative AI and LLMs; how models learn; using them well; the landscape; judging claims; AI in organizations. Foundation subject F01 of the Learn AI in 2027 program. Outline: `docs/learn-ai-2027/courses/F01-genai-llm-fundamentals.md` |
| T5-02 | Large Language Models: Transformers, Tokens, Embeddings and Inference | B–A | In progress (roadmap) | How an LLM works from text to tokens to vectors to attention to output: training, inference, context, model families and hardware limits. Application building is T5-14. F02 |
| T5-03 | Prompt Engineering | B–A | In progress | Prompt design from the first prompt to engineered prompts: structured output, chains, testing and versioning, portability and safe prompts. 19 modules and 86 lessons, outline in `docs/prompt-engineering/OUTLINE.md`. Level 1 opens first. F03 |
| T5-04 | RAG and Knowledge Engineering | B–A | In progress (roadmap) | Grounding model answers in external knowledge: chunking, embeddings, retrieval, ranking, grounding, knowledge modelling, access control and evaluation. F06 |
| T5-05 | Tool Engineering, Function Calling and MCP | B–A | In progress (roadmap) | Designing tools a model uses reliably, the function-calling pattern, and the Model Context Protocol: clients, servers, primitives, authorization, evaluation and governance. F07 |
| T5-06 | AI Agents and Multi-Agent Systems | I–A | In progress (roadmap) | Building agents: the loop, tool use, planning, state, stopping, failure handling and evaluation, then multi-agent patterns, delegation, isolation and failure. T6-04 stays as the architect-level follow-on. F10 |
| T5-07 | Harness Engineering | A | In progress (roadmap) | The runtime around an agent: the execution loop, sandboxed tools, permissions, state and resume, budgets, tracing and replay, testing with scripted models. F11 |
| T5-08 | Evaluation Engineering | B–A | In progress (roadmap) | Measuring AI systems: success criteria, test sets, graders, model-as-judge, component and agent evaluation, statistics, CI gates, evaluation data and red-team evaluation. Production monitoring is T5-15. F13 |
| T5-09 | AI Security, Governance and Responsible AI | B–A | In progress (roadmap) | Threats to LLM and agent systems and their controls, privacy, fairness and transparency, governance frameworks, the structure of regulation and incident response. F14 |
| T5-10 | Context Engineering | I–A | In progress (roadmap) | Designing what goes into the model's context window in an application: anatomy, budgets, selection, ordering, compaction, tool results, isolation, long-running tasks and testing. Memory across sessions is T5-13. F04 |
| T5-11 | AI Workflow Orchestration | I–A | In progress (roadmap) | AI processes as workflows: shapes, state, durable execution, retries and idempotency, compensation, human steps, events, back-pressure and versioning. F12 |
| T5-12 | Multimodal AI | B–A | In progress (roadmap) | Images, documents, audio and video with models: pipelines versus native models, multimodal retrieval, evaluation, risks and product design. F09 |
| T5-13 | Memory Engineering | I–A | In progress (roadmap) | Memory as four policies (write, store, recall, forget): kinds of memory, storage designs, recall, contradiction and deletion, scopes and privacy, evaluation. F05 |
| T5-14 | LLM Application Engineering | I–A | In progress (roadmap) | Building dependable applications around a model: calling APIs, streaming, errors and retries, validation, fallbacks, provider portability, patterns, state and testing. F08 |
| T5-15 | LLMOps and AI Observability | I–A | In progress (roadmap) | Operating AI in production: tracing, metrics, responsible logging, online evaluation, versioning and staged release, drift, alerting, and turning failures into tests. F15 |
| T5-16 | Model Selection, Cost and Performance Optimization | B–A | In progress (roadmap) | Token management, pricing formulas and cost per task, trimming and caching, matching models to tasks by measurement, routing and cascades, latency and cost at scale. F16 |

## Track 6: AI Architecture and Engineering

| ID | Course | Levels | Status | Scope |
| --- | --- | --- | --- | --- |
| T6-01 | Architecting AI Systems | I–A | In progress (roadmap) | The end-to-end architecture of an AI-powered application and where the model sits in it |
| T6-02 | Enterprise AI Architecture | A | In progress (roadmap) | AI in an organization: platforms, data, integration with existing systems, governance and cost |
| T6-03 | Agentic AI Architecture | A | In progress (roadmap) | Architectures for systems of autonomous or semi-autonomous agents and the decisions that shape them |
| T6-04 | Multi-Agent Systems | A | In progress (roadmap) | Several agents working together: coordination, communication, delegation and failure modes |
| T6-05 | AI Application Design Patterns | I–A | In progress (roadmap) | Recurring designs in AI applications and when each applies |
| T6-06 | AI Infrastructure and Deployment | I–A | In progress (roadmap) | Serving models, scaling inference, hosting choices, cost and release engineering for AI |
| T6-07 | AI Development Lifecycle (ADLC) | I–A | In progress (roadmap) | Lifecycle management of AI systems: evaluation, deployment, monitoring, governance and continuous improvement |
| T6-08 | Production AI Systems | A | In progress (roadmap) | Running AI in production: reliability, incidents, quality over time, security and operating cost |

## Track 7: Frontend and Full-Stack Development

| ID | Course | Levels | Status | Scope |
| --- | --- | --- | --- | --- |
| T7-01 | React | B–A | In progress (roadmap) | Components, state, rendering and the React ecosystem |
| T7-02 | Angular | B–A | In progress (roadmap) | The Angular framework: components, modules, services, routing and tooling |
| T7-03 | Node.js | B–A | In progress (roadmap) | JavaScript on the server: the runtime, the event loop, APIs, and building services |
| T7-04 | Full-Stack Application Development | I–A | In progress (roadmap) | A whole application from interface to data, wired together and shipped |
| T7-05 | Frontend Architecture | A | In progress (roadmap) | Structuring large frontends: state, modularity, rendering strategies and team boundaries |
| T7-06 | Frontend Performance and Optimization | I–A | In progress (roadmap) | Measuring and improving load, rendering and interaction speed |

## Track 8: Engineering Practices and Professional Development

| ID | Course | Levels | Status | Scope |
| --- | --- | --- | --- | --- |
| T8-01 | Clean Code and Refactoring | B–I | In progress (roadmap) | Writing readable code and changing existing code safely |
| T8-02 | Software Testing and Test Automation | B–A | In progress (roadmap) | Test design, test levels, automation and a test strategy |
| T8-03 | CI/CD and DevOps Fundamentals | B–I | In progress (roadmap) | Building, testing and delivering software automatically, and operating what is delivered |
| T8-04 | Cloud-Native Application Development | I–A | In progress (roadmap) | Designing and running applications for containers and managed platforms |
| T8-05 | Application Security | I–A | In progress (roadmap) | Finding and preventing vulnerabilities in application code and its deployment |
| T8-06 | Performance Engineering | I–A | In progress (roadmap) | Measuring, profiling and improving performance of running systems |
| T8-07 | Technical Leadership for Engineers | I–A | In progress (roadmap) | Leading technical work without necessarily managing people: influence, decisions, communication and mentoring |
| T8-08 | Git and GitHub for Developers | B–I | In progress (roadmap) | Use Git and GitHub with confidence: commits, branches, merging, pull requests, collaboration and recovering from mistakes. 8 modules, 30 lessons |
| T8-09 | Cloud Fundamentals | B–I | In progress (roadmap) | Learn cloud computing: compute, storage, networking, databases, identity, cost and the main service models. 7 modules, 25 lessons |
| T8-10 | Test-Driven Development | B–I | In progress (roadmap) | Learn TDD: the red-green-refactor cycle, designing through tests, and applying TDD to real code. 6 modules, 20 lessons |
| T8-11 | Software Development Life Cycle (SDLC) and Methodologies | B–I | In progress (roadmap) | Learn how software is planned, built, tested and released: SDLC phases, Agile, Scrum, Kanban and DevOps. 7 modules, 30 lessons |

## Track 9: AI Role Tracks

The Learn AI in 2027 program (`docs/learn-ai-2027/`): after the Foundation (Tracks 5 and T6-01), each learner takes
one track for their profession. A role track teaches only the additional depth for that role and cites Foundation
courses by ID. It never reproduces them.

| ID | Course | Levels | Status | Scope |
| --- | --- | --- | --- | --- |
| T9-01 | AI for Full Stack and Backend Engineers | I–A | In progress (roadmap) | Model clients in Python, Spring Boot and Node.js, AI APIs and streaming, backend integration patterns, vector and hybrid search in PostgreSQL, conversation state, production RAG, agent execution, secure tools, testing and release, and coding agents. 11 modules and a capstone |
| T9-02 | AI for Data Analysts | B–A | In progress (roadmap) | A job-ready path from zero: Excel, SQL, Python and Pandas, statistics, Power BI, advanced SQL, modern data stack, metrics and semantic layers, storytelling, then AI: generative AI and prompting fundamentals, AI-powered SQL, Python and BI, automated reporting and agents, validating AI results, and a portfolio with a capstone. 20 modules, 148 lessons and 280 practice exercises. Outline: `docs/data-analyst-2027/` |
| T9-03 | AI for Data Engineers | I–A | In progress (roadmap) | AI-ready data platforms, pipelines, document ingestion, embedding pipelines, vector and hybrid search infrastructure, RAG data pipelines, data quality, governance and lineage, streaming, and scale. 11 modules and a capstone |
| T9-04 | AI for Data Scientists | I–A | In progress (roadmap) | Mathematics and statistics for AI, classical ML, features and model selection, deep learning, NLP and transformers, fine-tuning, parameter-efficient methods, evaluation, generative models, MLOps, explainability and fairness. 11 modules and a capstone |

## Track 10: Language Frameworks

Frameworks for the languages on the site that Track 2 (Java and Spring) and Track 7 (JavaScript front end and Node.js) do not already cover.

| ID | Course | Levels | Status | Scope |
| --- | --- | --- | --- | --- |
| T10-01 | Django | B–A | In progress (roadmap) | Build web applications with Django: models, views, templates, forms, the admin, REST APIs and deployment. 10 modules, 40 lessons |
| T10-02 | FastAPI | B–A | In progress (roadmap) | Build fast Python APIs with FastAPI: type hints, validation, async, dependency injection, databases and testing. 10 modules, 40 lessons |
| T10-03 | Flask | B–I | In progress (roadmap) | Build web applications and APIs with Flask: routing, templates, extensions, testing and deployment. 7 modules, 25 lessons |
| T10-04 | Express.js | B–I | In progress (roadmap) | Build web servers and APIs with Express: routing, middleware, validation, authentication and testing. 7 modules, 25 lessons |
| T10-05 | NestJS | I–A | In progress (roadmap) | Build structured back ends with NestJS and TypeScript: modules, providers, controllers, pipes, guards and testing. 7 modules, 30 lessons |
| T10-06 | Next.js | I–A | In progress (roadmap) | Build full-stack React applications with Next.js: routing, rendering strategies, data fetching, APIs and deployment. 7 modules, 30 lessons |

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
| LLM course (T5-02) | How LLMs work: tokens, embeddings, attention, training, inference, context, model families | Building applications (T5-14), prompting in depth (T5-03), retrieval (T5-04), tool protocols (T5-05), agents (T5-06) |
| LLM Application Engineering (T5-14) | Calling models, streaming, errors, validation, fallbacks, provider portability, application patterns, testing | How models work (T5-02), prompt design (T5-03), backend service patterns (Track 9, B) |
| Prompt Engineering (T5-03) | Designing, testing and versioning prompts; structured output and fixed prompt chains; portability across models; system prompts | Model internals and API mechanics (T5-02), retrieval (T5-04), agent loops (T5-06), assembling context for a whole application (T5-10), token counting, cost and model choice (T5-16), evaluation methods in depth (T5-08), LLM security in depth (T5-09) |
| Context Engineering (T5-10) | What an application puts in the context window and how it is assembled, ranked, remembered, compacted and kept apart across agents | Writing and testing a single prompt (T5-03), the retrieval machinery (T5-04), the agent loop (T5-06) and the runtime (T5-07) |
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
| Context Engineering, Context Management | T5-10 (the prompt-side parts, such as the context budget, are in T5-03 Module 10) |
| Token Management, Token Economics, Model Selection, LLM Cost | T5-16 |
| Python Programming, Complete Python Programming | T1-03 |
| Software Architecture, Software Architecture Fundamentals, 60 Days of Software Architecture | T3-01 |
| Distributed Systems (in a learning path) | T3-08 when it means design, T2-08 when it means building. Each path says which |

**AI Application Development.** The publishing sequence lists it next to LLM Fundamentals. It is its own course, T5-14 LLM Application Engineering, so that T5-02 stays about how models work and T5-14 about building applications on them.

## Adding a course or a track

Add a row with the next free ID, the level range, status Planned and a one-sentence scope. Then:

1. Add its prerequisites to [PREREQUISITES.md](PREREQUISITES.md), split into mandatory and recommended.
2. State what it owns and does not own in the table above if it sits near an existing course.
3. Place it in a phase in [PUBLISHING_ROADMAP.md](PUBLISHING_ROADMAP.md), or list it as unplaced.
4. Add it to a learning path only if it belongs on that path.

A new technology that fits an existing course becomes a module of that course first. It becomes its own course
only when its scope no longer fits the owner without crowding it.
