# Learn AI in 2027: a multi-role learning program

<p align="center">
  <strong>Archived reference — not used by the live site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/status-archived-64748b?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/site-not%20used-dc2626?style=flat-square" />
</p>

---

Status: **proposal for the author's review.** Nothing here is built or published. It is a curriculum only: no
site code, components or schemas. When accepted, it is realized as catalogue courses (see "How the program uses
the catalogue" below), and `docs/curriculum/` is updated in the same change.

The program has two parts. Every learner takes the **Common AI Foundation** once. Then each learner takes **one
role track** for their profession. A role track never repeats a foundation lesson. It names the foundation
subject it builds on and teaches only the extra depth, tools and projects that role needs.

| File | Contents |
| --- | --- |
| [README.md](README.md) (this file) | Overview, outcomes, rules, accuracy register, how it maps to the catalogue, learning sequence |
| [courses/](courses/) | **A detailed course outline for each Foundation subject** (F01 to F17, except F03, whose outline is `docs/prompt-engineering/OUTLINE.md`): levels, modules, lessons, projects and a capstone |
| [A1-foundation-core.md](A1-foundation-core.md) | Common AI Foundation, subjects F01 to F09: the models, the working skills and the building blocks |
| [A2-foundation-systems.md](A2-foundation-systems.md) | Common AI Foundation, subjects F10 to F17: agents, harness, evaluation, security, operations, cost, multimodal and **Architecting AI Systems** |
| [B-fullstack-backend.md](B-fullstack-backend.md) | AI for Full Stack and Backend Engineers |
| [C-data-analyst.md](C-data-analyst.md) | AI for Data Analysts |
| [D-data-engineer.md](D-data-engineer.md) | AI for Data Engineers |
| [E-data-scientist.md](E-data-scientist.md) | AI for Data Scientists |
| [MAPPING.md](MAPPING.md) | Common topic versus role-specific depth, and the capstone projects |

## 🧭 1. Program overview and learning outcomes

**Who it is for.** Software engineers, analysts, data engineers and data scientists who want to build with AI
systems professionally, from a first prompt to a production system, without depending on one vendor or framework.

**By the end of the Common AI Foundation a learner can:**

1. Explain how modern models work (tokens, embeddings, attention, inference) well enough to predict their behaviour and limits.
2. Write, test and version prompts, and manage the context, memory and tokens an application sends to a model.
3. Ground a model in knowledge (RAG), give it tools (function calling, MCP), and combine these in agentic and multi-agent designs.
4. Run and constrain an agent with a harness and orchestrate multi-step workflows reliably.
5. Evaluate an AI system with a test set, graders and regression checks, and secure it against the main threats.
6. Operate it: observability, cost control, model selection, deployment and governance.
7. **Architect a complete, production-ready AI system**: draw it, choose between options with stated trade-offs, record the decisions, name the risks, and defend the result against scalability, latency, availability, security, maintainability, cost, accuracy and operational-complexity goals.

**By the end of a role track a learner can** build and run the artefacts of their profession with AI:
a backend engineer ships a production AI service; an analyst delivers validated conversational analytics; a data
engineer runs the data platform behind AI applications; a data scientist trains, adapts, evaluates and deploys
models. Each track ends in a capstone (see MAPPING.md).

## 📏 2. The rules that keep it from repeating itself

1. **Teach once.** A concept belongs to exactly one place. Common concepts live in the Foundation. A role track
   that needs one writes "Builds on F07 RAG and Knowledge Engineering" and does not re-teach it.
2. **Additional depth only.** Where a topic is shared at a different depth, the role track states the extra
   depth. For example, the Foundation teaches what an embedding is and when to use one. The data engineer's track
   teaches how to generate and refresh millions of them in a pipeline.
3. **Logical order.** The Foundation goes from models, to working with models, to building blocks, to systems, to
   operations, to architecture. A role track assumes the whole Foundation.
4. **Practical.** Every module ends in exercises and a project. Projects are original.
5. **Vendor-neutral.** Lessons teach the idea first, then name the kinds of tools that implement it. Where a
   named product, protocol or specification is the subject, it is taught as one implementation of a pattern.
6. **Original.** Explanations, examples, diagrams and projects are written fresh. Sources are cited for facts
   about real systems, standards and events, and cases are real (with a source) or clearly labelled as fictional
   exercises.

## 📦 3. What every module specifies

Learning objectives, lesson breakdown, essential concepts and technical depth, practical exercises, real-world
scenarios, recommended tools (by kind), hands-on projects, interview preparation, and assessment and completion
criteria. Foundation subjects use the full set. Role modules use the same set, written compactly.

## 4. Technical accuracy register (checked against public sources)

Fast-changing items are listed with their status so lessons can distinguish a standard from a proposal. A lesson
that uses one re-checks it against the primary source at authoring time, states the version it was checked
against, and keeps it in its own short lesson so it can be replaced alone. The statuses below come from a
public-source check made while this outline was written. Several sources were press or blog posts, so each entry
says what to confirm in the primary source. They will go stale, which is why the check is repeated per lesson.

| Item | Status as checked | Treat it as | Confirm at the primary source |
| --- | --- | --- | --- |
| Model Context Protocol (MCP) | An open protocol with a dated, versioned specification and a formal enhancement-proposal process. Governed through the Agentic AI Foundation, a directed fund under the Linux Foundation, after a donation in December 2025. Recent revisions were reported to move toward a stateless core, stronger authorization, and a formal extensions framework, and one revision was reported as dated 2026-07-28 | Open standard, still evolving. Teach the stable concepts (client, server, tools, resources, prompts, authorization, lifecycle) and isolate version-specific behaviour | The specification changelog and governance pages at modelcontextprotocol.io. [Governance (GitHub blog)](https://github.blog/open-source/mcp-joins-the-linux-foundation-what-this-means-for-developers-building-the-next-era-of-ai-tools-and-agents/), [MCP blog](https://blog.modelcontextprotocol.io/posts/2025-12-09-mcp-joins-agentic-ai-foundation/) |
| Agent2Agent (A2A) protocol | A Linux Foundation project. Version 1.0, its first stable specification, was reported as released in March 2026, with signed agent cards, multi-tenancy and version negotiation. Reported as joining the Agentic AI Foundation | Standardized for agent-to-agent communication, young. Compare it with MCP (agent to tool) and say which problem each solves | The specification and repository at the A2A project. [Linux Foundation release](https://www.linuxfoundation.org/press/a2a-protocol-surpasses-150-organizations-lands-in-major-cloud-platforms-and-sees-enterprise-production-use-in-first-year), [AAIF note](https://aaif.io/blog/a2a-joins-aaif?hsLang=en) |
| OpenTelemetry GenAI semantic conventions | Listed as **Development** status, not Stable, in the official specification. Reported as moved to a dedicated repository in June 2026 | Proposed and experimental. Teach the tracing ideas (spans for model calls, tool calls, token usage) and treat attribute names as unstable | The status banner on each page of the [GenAI conventions](https://opentelemetry.io/docs/specs/semconv/gen-ai/) |
| OWASP risk lists | The Top 10 for LLM Applications 2025 lists prompt injection first. A 2026 revision was reported. A separate Top 10 for Agentic Applications was released in December 2025 | Established reference lists, revised yearly. Teach the risks as classes, cite the current list by year | The OWASP GenAI Security Project site. [Agentic Top 10 announcement](https://genai.owasp.org/2025/12/09/owasp-genai-security-project-releases-top-10-risks-and-mitigations-for-agentic-ai-security/) |
| EU AI Act timing | The Act's high-risk obligations were scheduled from August 2026 (stand-alone uses) and August 2027 (embedded in regulated products). A "digital omnibus" proposed delaying them, and sources reported a provisional agreement moving them to December 2027 and August 2028. Whether it was formally adopted was not confirmed | Law in motion. Teach the risk-based structure, not dates. Dates go in a dated, replaceable lesson. General-purpose AI obligations were **not** verified here | The Official Journal and the Commission's AI Act pages. [Timeline summary](https://fpf.org/blog/the-ai-act-implementation-timeline-what-changes-under-the-ai-omnibus) |
| NIST AI Risk Management Framework and ISO/IEC 42001 | The AI RMF is voluntary guidance with four functions (Govern, Map, Measure, Manage) and a Generative AI Profile (NIST AI 600-1, July 2024). ISO/IEC 42001 is an auditable AI management-system standard. NIST published a crosswalk between them | Stable reference frameworks. Teach how a governance process uses both | NIST AI RMF pages and ISO's catalogue entry. [NIST crosswalk](https://airc.nist.gov/docs/NIST_AI_RMF_to_ISO_IEC_42001_Crosswalk.pdf) |
| Provider features (structured-output modes, prompt caching, batch pricing, tool calling, reasoning controls) | Differ by provider and change often | Vendor-specific. Teach the pattern, then a short "provider features" lesson per area with a checked-against note | The provider's own documentation, at authoring time |
| Model names, prices, benchmarks, context sizes | Change constantly | Never written into a lesson. Teach the method (measure on your own task), with labelled example numbers | Not applicable |

## 🗺️ 5. How the program uses the catalogue

The program is a **layer on top of the catalogue**: an ordered set of courses plus four role tracks. To keep
"teach once" simple, **each Foundation subject is exactly one catalogue course** (a one-to-one map, listed in
MAPPING.md and built out in `courses/`). Seventeen subjects, seventeen courses.

- **Ten Foundation courses already had a catalogue course** (T5-01 to T5-10). Their scopes were widened or
  tightened to match the subjects, for example T5-05 became Tool Engineering, Function Calling and MCP, and T5-08
  split so that evaluation stays there and observability moved out.
- **Six Foundation courses are new:** T5-11 AI Workflow Orchestration, T5-12 Multimodal AI, T5-13 Memory
  Engineering, T5-14 LLM Application Engineering, T5-15 LLMOps and AI Observability and T5-16 Model Selection,
  Cost and Performance Optimization. T5-14 used to be "part two" of the LLM course. T5-16 holds the token,
  cost and model-choice modules that were first planned inside the Prompt Engineering course.
- **Architecting AI Systems** is T6-01, widened to the fifteen areas. T6-02 to T6-08 stay as advanced follow-on
  courses for architects, so the Foundation needs one Track 6 course, not eight.
- **Prompt Engineering** (T5-03, 19 modules) is the full realization of F03 and is unchanged in purpose. It is
  narrower than first planned because token management, cost and model choice are F16.
- **Role tracks** become four new courses in a new Track 9, "AI role tracks", each at the Standard tier. Where a
  role needs classical machine learning or SQL, it links to the existing Track 4 and Track 1 courses.
- The catalogue documents include the Foundation courses (T5-01 to T5-16, T6-01), Track 9 (T9-01 to T9-04) and the
  program as Path E in `LEARNING_PATHS.md`. All twenty-one courses are on the site as "Coming soon" with their full
  roadmap (`status: "soon"`), and the outline data is in `src/data/courses/`.

**Size, honestly.** The sixteen new outlines plus Prompt Engineering add up to about 1,150 lessons and 250
modules. That is roughly seven times the Python course, and no learner takes all of it in one sitting. The
program works as a curriculum **library** with the fast path in Section 6 as the way in. The author may decide to
shrink some courses to the Core tier (about 25 to 40 lessons) before any are written. The outlines are
written so a level, or a module, can be dropped without breaking the rest.

## 6. Recommended learning sequence

1. **Stage 0, prerequisites (by role).** Backend: programming in Python, Java or JavaScript and basic web/HTTP
   (T2-02's F-WEB). Analyst: SQL Fundamentals (T1-06) and basic statistics. Data engineer: SQL and Python.
   Data scientist: Python (T1-03 Levels 1 and 2) and school mathematics. Role prerequisites are listed at the top
   of each track.
2. **Stage 1, models (F01, F02).** Understand what the system is before building on it.
3. **Stage 2, working with a model (F03, F04, F05).** Prompts, context, memory and tokens.
4. **Stage 3, building blocks (F06, F07, F08, F09).** Knowledge (RAG), tools and MCP, LLM application
   engineering, and multimodal inputs.
5. **Stage 4, systems (F10, F11, F12).** Agents and multi-agent systems, the harness, and workflow orchestration.
6. **Stage 5, trust and operation (F13, F14, F15, F16).** Evaluation, security and responsible AI, LLMOps and
   observability, and model selection, cost and performance.
7. **Stage 6, architecture (F17).** Architecting AI Systems closes the Foundation, because it uses all of it.
   Its ideas are previewed from Stage 3 on, in short "architecture notes".
8. **Stage 7, the role track** (B, C, D or E), ending in its capstone.
9. **Optional:** a second role track. A learner who has done one track and the Foundation can take another and
   skips every module whose prerequisite skill they already have.

A learner in a hurry can take a **fast path**: F01, F02, F03, F04, F06, F07, F13, F14, then the role track. F17 is
strongly recommended before any capstone.

## 7. Open decisions for the author

1. Accept the one-subject-one-course structure (Section 5), with the six new Track 5 courses and the new Track 9.
2. Accept the size (about 1,150 Foundation lessons) or trim some courses to a Core tier before writing. This is the main decision, because it sets the writing effort.
   Architecting AI Systems is one course (T6-01) with T6-02 to T6-08 as follow-ons for architects. Say if you would rather split it differently.
3. Whether the role tracks are four separate courses or one course with four branches. Separate courses are
   recommended: they can be published one at a time.
4. The first release. The recommended order is the Foundation's Stage 1 to 3 (with the Prompt Engineering course
   already outlined) and then the Backend track, then the others as content is ready.
5. The language of the code in role tracks: Python everywhere, with Java/Spring Boot and Node.js added in track B
   where the track names them.
