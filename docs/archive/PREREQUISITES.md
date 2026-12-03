# Prerequisites and dependencies

<p align="center">
  <strong>Archived reference — not used by the live site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/status-archived-64748b?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/site-not%20used-dc2626?style=flat-square" />
</p>

---

Two kinds of prerequisite, never mixed:

- **Mandatory:** the course's lessons use this from the first module. A learner without it will be stuck.
  Mandatory items are few, and each one is a fact about the content.
- **Recommended:** it makes the course easier or richer, but the course works without it. Recommended items
  are advice, and nothing blocks on them.

A prerequisite is either another catalogue course (written with its ID) or a **foundation**: knowledge that is
not a course. Foundations are defined at the end of this file with where they get taught, so a learner is never
told to "know X" with nowhere to learn it.

If a prerequisite is a *piece* of a course (for example "Python fundamentals"), the unit is named: Python
Level 1 means Modules 1 to 10 of T1-03.

## 🗺️ Track 1: Programming and Computer Science Fundamentals

| ID | Course | Mandatory | Recommended |
| --- | --- | --- | --- |
| T1-01 | Core Java | none | Having seen any programming language |
| T1-02 | Advanced Java | Retired: merged into T1-01. For "advanced Java", use T1-01 Levels 2 and 3 | |
| T1-03 | Python Programming | none | none |
| T1-04 | DSA using Python | Python fundamentals (T1-03 Level 1, and object-oriented Python from Level 2) | Basic school mathematics, mainly powers and logarithms |
| T1-05 | JavaScript | none | Basic HTML and CSS |
| T1-06 | SQL Fundamentals | none | none |
| T1-07 | MySQL | T1-06 | Having run a database server |
| T1-08 | PostgreSQL | T1-06 | none. MySQL is not required |
| T1-09 | Cracking the Coding Interview for SDE Jobs | Programming in one language (T1-03, T1-01 or T1-05 Level 1). Level 2 and 3 need T1-04 Level 1 | T1-04 |

## Track 2: Backend Engineering, Java Ecosystem

| ID | Course | Mandatory | Recommended |
| --- | --- | --- | --- |
| T2-01 | Spring Framework | T1-01 (Levels 1 and 2) | T1-01 Level 3 (reflection, annotations, concurrency) |
| T2-02 | Spring Boot | T1-01, foundation F-WEB | T2-01. Boot teaches the dependency injection it uses, so the framework course is not required |
| T2-03 | Spring Security | T2-02 | F-SEC; T2-01 |
| T2-04 | Spring Data JPA | T2-02, T1-06 | T2-05. The course teaches the JPA it needs, and T2-05 goes deeper |
| T2-05 | Hibernate and JPA | T1-01, T1-06 | T2-02, T1-08 or T1-07 |
| T2-06 | Microservices using Spring Boot | T2-02, foundation F-DIST | T3-01 (survey, Weeks 5 and 6) or T3-08; T2-07 |
| T2-07 | Event-Driven Architecture | T1-01 or any language, foundation F-DIST | T2-06 |
| T2-08 | Distributed Systems Engineering | T2-02, T1-01 Level 3 (concurrency), foundation F-DIST | T3-08; T2-06; T2-07 |

## Track 3: Software Architecture and System Design

| ID | Course | Mandatory | Recommended |
| --- | --- | --- | --- |
| T3-01 | Software Architecture Fundamentals | none | Experience on at least one real software project |
| T3-02 | System Design | Programming fundamentals in any language, foundation F-WEB | T3-01; T1-06 |
| T3-03 | HLD | Programming fundamentals, software design fundamentals (F-DESIGN) | T3-02 |
| T3-04 | LLD | Programming fundamentals, F-OOP, F-DESIGN | T3-05, T3-06 |
| T3-05 | Design Patterns | F-OOP | T3-06 |
| T3-06 | Design Principles | F-OOP | none |
| T3-07 | DDD | F-OOP | T3-01 (Week 3), T3-04 |
| T3-08 | Distributed Systems Design | F-WEB, programming fundamentals | T3-01 (Weeks 5 and 6); T3-02 |
| T3-09 | ADR | none | T3-01 (Day 12) |
| T3-10 | Solution Architect | Working experience building software in any language, F-WEB, F-DIST | T3-01 (Weeks 2, 5 and 6), T3-02, T3-03, T3-09, T8-04, T8-05 |
| T3-11 | Attribute-Driven Design (ADD) | T3-01 or working experience designing software | T3-09, T3-12 |
| T3-12 | Software Architecture Patterns | T3-01 (survey) or equivalent architecture knowledge | T3-05, T3-06 |
| T3-13 | Architecting Modern Applications | T3-01 or equivalent | T3-12, T2-06, T8-04 |
| T3-14 | Security Considerations for Software Architects | T3-01 or working experience; F-WEB | T8-05, F-SEC |
| T3-15 | Documenting and Reviewing Software Architectures | T3-01 or equivalent | T3-09 |
| T3-16 | DevOps and Software Architecture | T3-01 or equivalent, T8-03 basics | T8-04 |
| T3-17 | Soft Skills for Software Architects | Working experience as an engineer | T3-01, T8-07 |

## Track 4: Artificial Intelligence and Machine Learning

| ID | Course | Mandatory | Recommended |
| --- | --- | --- | --- |
| T4-01 | Mathematics for Machine Learning | School algebra | Python, to run the examples |
| T4-02 | Machine Learning | Python (T1-03 Level 1 and 2), F-MATH (statistics, linear algebra, probability) | T4-01 teaches F-MATH, so take it first if F-MATH is weak |
| T4-03 | Artificial and Computational Intelligence | Programming fundamentals, F-MATH (probability basics) | T1-04 (search and graph algorithms) |
| T4-04 | Deep Neural Networks | T4-02, F-MATH (calculus and linear algebra) | T4-01 |
| T4-05 | NLP | Python, foundational ML concepts (T4-02 Level 1) | T4-04 |
| T4-06 | Deep Reinforcement Learning | T4-04, F-MATH (probability), foundation F-RL | T4-02. RL fundamentals are taught inside this course |
| T4-07 | Computer Vision | T4-04 | T4-01 |
| T4-08 | Applied AI Projects | T4-02 | T4-04, T4-05, T4-07 as the chosen projects require |

## Track 5: Generative AI and LLM Engineering

| ID | Course | Mandatory | Recommended |
| --- | --- | --- | --- |
| T5-01 | Generative AI and LLM Fundamentals | none | Programming exposure |
| T5-02 | Large Language Models | none for Levels 1 and 2 (school algebra); basic Python for Level 3 | T5-01; T4-05 |
| T5-03 | Prompt Engineering | none for Levels 1 and 2 (except the Python in Modules 8 and 11); T1-03 Level 1 (Python basics) for Level 3 | T5-01 |
| T5-04 | RAG and Knowledge Engineering | T5-02, T5-03 Levels 1 and 2, Python | T5-10 |
| T5-05 | Tool Engineering, Function Calling and MCP | T5-03 Levels 1 and 2, Python and JSON | T5-10 |
| T5-06 | AI Agents and Multi-Agent Systems | T5-03, T5-10, T5-05, T5-14, Python | T5-13, T5-04 |
| T5-07 | Harness Engineering | T5-05, T5-06, T5-14, Python | T5-10, T5-08 |
| T5-08 | Evaluation Engineering | T5-03 Levels 1 and 2, Python | T5-04 or T5-06 to have something to evaluate |
| T5-09 | AI Security, Governance and Responsible AI | T5-03 Levels 1 and 2, T5-05 | F-SEC; T5-06, T5-07 |
| T5-10 | Context Engineering | T5-02, T5-03 Levels 1 and 2, Python | T5-04 |
| T5-11 | AI Workflow Orchestration | T5-03 (chains), T5-14, Python | T5-06 |
| T5-12 | Multimodal AI | T5-01, T5-02, T5-03 Levels 1 and 2, Python | none |
| T5-13 | Memory Engineering | T5-10, Python | T5-04 |
| T5-14 | LLM Application Engineering | T5-02, T5-03 Levels 1 and 2, Python | T5-05 |
| T5-15 | LLMOps and AI Observability | T5-14, T5-08, Python | T5-06, T5-09 |
| T5-16 | Model Selection, Cost and Performance Optimization | T5-02, T5-03 Levels 1 and 2, Python | T5-08 |

## Track 6: AI Architecture and Engineering

| ID | Course | Mandatory | Recommended |
| --- | --- | --- | --- |
| T6-01 | Architecting AI Systems | T3-01 or equivalent architecture knowledge, T5-02 (AI and LLM fundamentals) | T3-02, T5-04 |
| T6-02 | Enterprise AI Architecture | T6-01 | T3-03 |
| T6-03 | Agentic AI Architecture | T6-01, T5-06 | T5-07 |
| T6-04 | Multi-Agent Systems | T5-06 | T6-03 |
| T6-05 | AI Application Design Patterns | T5-02, T3-05 or any design experience | T5-04, T5-06 |
| T6-06 | AI Infrastructure and Deployment | T5-02, F-CLOUD basics | T8-03, T8-04 |
| T6-07 | ADLC | An understanding of AI application development (T5-02 and at least one of T5-04 or T5-06) and of production engineering (F-PROD) | T5-08, T6-01 |
| T6-08 | Production AI Systems | T6-07 | T5-08, T8-06 |

## Track 7: Frontend and Full-Stack Development

| ID | Course | Mandatory | Recommended |
| --- | --- | --- | --- |
| T7-01 | React | T1-05 | Basic HTML and CSS |
| T7-02 | Angular | T1-05 | Basic HTML and CSS; TypeScript basics, taught in the course |
| T7-03 | Node.js | T1-05 | F-WEB |
| T7-04 | Full-Stack Application Development | T1-05, one of T7-01 or T7-02, T7-03 or a backend course, T1-06 | T3-02 |
| T7-05 | Frontend Architecture | One of T7-01 or T7-02 | T3-01 |
| T7-06 | Frontend Performance and Optimization | T1-05, F-WEB | One of T7-01 or T7-02 |

## Track 8: Engineering Practices and Professional Development

| ID | Course | Mandatory | Recommended |
| --- | --- | --- | --- |
| T8-01 | Clean Code and Refactoring | Programming fundamentals in any language | F-OOP |
| T8-02 | Software Testing and Test Automation | Programming fundamentals | T8-01 |
| T8-03 | CI/CD and DevOps Fundamentals | Programming fundamentals | F-WEB |
| T8-04 | Cloud-Native Application Development | T8-03 or equivalent, F-WEB | T3-01 |
| T8-05 | Application Security | F-WEB, programming fundamentals | T8-02 |
| T8-06 | Performance Engineering | Programming fundamentals | T1-06 or T7-06 as the target system needs |
| T8-07 | Technical Leadership for Engineers | Working experience as an engineer | T3-01 |
| T8-08 | Git and GitHub for Developers | none | none |
| T8-09 | Cloud Fundamentals | none | F-WEB |
| T8-10 | Test-Driven Development | Programming fundamentals in any language | T8-02 |
| T8-11 | Software Development Life Cycle (SDLC) and Methodologies | none | none |

## Track 9: AI Role Tracks

Every Track 9 course requires the Foundation courses named here, in full. The Foundation is T5-01 to T5-16 (T5-03
Levels 1 and 2 are enough for the roles that do not need its Level 3) and T6-01.

| ID | Course | Mandatory | Recommended |
| --- | --- | --- | --- |
| T9-01 | AI for Full Stack and Backend Engineers | The whole Foundation (T5-01 to T5-16 and T6-01), one backend stack (Python, Java with Spring Boot, or JavaScript with Node.js), HTTP APIs and a relational database | T2-02, T7-03 |
| T9-02 | AI for Data Analysts | none for Levels 1 to 3 (it starts from zero). Level 4 needs Levels 1 and 2 of this course | T5-01 and T5-03 for more depth on the AI foundations that Modules 13 and 14 teach in a short form; T1-06 SQL Fundamentals is not required |
| T9-03 | AI for Data Engineers | T5-01, T5-02, T5-04, T5-08, T5-09, T5-15, T6-01 (Modules 1, 3 and 8), SQL, Python, working knowledge of batch data pipelines | The rest of the Foundation |
| T9-04 | AI for Data Scientists | T5-01, T5-02, T5-03, T5-08, T5-09, T5-16, T1-03 Levels 1 and 2, school mathematics | T4-01, T4-02; the rest of the Foundation |

## Track 10: Language Frameworks

| ID | Course | Mandatory | Recommended |
| --- | --- | --- | --- |
| T10-01 | Django | T1-03 Levels 1 and 2, F-WEB | T1-06 SQL Fundamentals |
| T10-02 | FastAPI | T1-03 Levels 1 and 2, F-WEB | T1-06 |
| T10-03 | Flask | T1-03 Levels 1 and 2, F-WEB | T1-06 |
| T10-04 | Express.js | T1-05 JavaScript, F-WEB | T7-03 Node.js |
| T10-05 | NestJS | T1-05 JavaScript, TypeScript basics, F-WEB | T7-03 Node.js |
| T10-06 | Next.js | T7-01 React, T1-05 | T7-03 |

## Foundations: knowledge that is not a course

A foundation is taught inside the first course that needs it, as a short primer module, or is listed as outside
background. The course that carries the primer owns it, so it is written once.

| Foundation | What it means | Where it is taught |
| --- | --- | --- |
| F-WEB | How the web works: HTTP requests and responses, status codes, clients and servers, JSON | Primer module in T2-02, T3-02 and T7-03. The full topic is not a standalone course |
| F-OOP | Object-oriented fundamentals: classes, objects, encapsulation, inheritance, polymorphism, interfaces | Taught in T1-01 and in T1-03 (Module 12). Any language is enough |
| F-DESIGN | Software design fundamentals: modularity, coupling, cohesion, abstraction | Primer in T3-03; developed in T3-06 and T3-01 |
| F-DIST | Distributed systems basics: networks fail, services call services, latency, partial failure | Taught by T3-01 (Weeks 5 and 6). A primer in T2-06 covers the minimum for that course |
| F-MATH | Statistics, linear algebra, probability, and calculus where the course needs it | Taught by T4-01. Learners who already know it can skip T4-01 |
| F-RL | Reinforcement-learning fundamentals: states, actions, rewards, policies, value functions | First module of T4-06. Not a separate course |
| F-EMBED | Embeddings and vector search concepts | First module of T5-04, with the foundations of T5-02 |
| F-SEC | Basic security awareness: authentication versus authorization, secrets, common attack classes | Primer in T2-03 and T5-09; deepened by T8-05 |
| F-CLOUD | Cloud basics: compute, storage, networking, managed services | Primer in T6-06; deepened by T8-04 |
| F-PROD | Production engineering: deploying, monitoring, incidents, operating cost | Primer in T6-07; deepened by T8-06 and T6-08 |

## 📏 Dependency rules

1. **No cycles.** A course's mandatory prerequisites all come from earlier in its path or from an earlier
   phase. If two courses seem to need each other, one of them is carrying content that belongs to a primer.
2. **Mandatory means mandatory.** Do not list something as mandatory unless the first module needs it. Move
   everything else to recommended.
3. **A primer is better than a prerequisite** when the missing knowledge is small (a few lessons). A
   prerequisite course is for knowledge that takes a course to learn.
4. **Prerequisites are by skill, not by course.** A learner who already has the skill can skip the course. The
   course page should say what skill it assumes, not only which course teaches it.
5. **Name the unit.** "T1-03 Level 1" is a prerequisite a learner can check. "Python" is not.
