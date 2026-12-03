# Common versus role-specific mapping, and capstones

<p align="center">
  <strong>Archived reference — not used by the live site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/status-archived-64748b?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/site-not%20used-dc2626?style=flat-square" />
</p>

---

## 1. Foundation subjects and the catalogue courses that carry them

One subject, one course. Each course has a detailed outline in `courses/` (F03's is
`docs/prompt-engineering/OUTLINE.md`). Sizes are counted from the outlines.

| ID | Foundation subject | Catalogue course | State | Modules / lessons | Outline |
| --- | --- | --- | --- | --- | --- |
| F01 | AI, ML, deep learning, GenAI and LLM fundamentals | T5-01 Generative AI and LLM Fundamentals | Planned | 10 / 46 | [F01](courses/F01-genai-llm-fundamentals.md) |
| F02 | Transformers, attention, tokens, embeddings, inference | T5-02 Large Language Models | Planned | 12 / 64 | [F02](courses/F02-llms-transformers-tokens-inference.md) |
| F03 | Prompt Engineering | T5-03 Prompt Engineering | In progress | 19 / 86 | [outline](../prompt-engineering/OUTLINE.md) |
| F04 | Context Engineering | T5-10 Context Engineering | Planned | 12 / 56 | [F04](courses/F04-context-engineering.md) |
| F05 | Memory Engineering | T5-13 Memory Engineering (new) | Planned | 10 / 49 | [F05](courses/F05-memory-engineering.md) |
| F06 | RAG and Knowledge Engineering | T5-04 RAG and Knowledge Engineering | Planned | 16 / 79 | [F06](courses/F06-rag-knowledge-engineering.md) |
| F07 | Tool Engineering, Function Calling and MCP | T5-05 Tool Engineering, Function Calling and MCP | Planned | 15 / 71 | [F07](courses/F07-tools-function-calling-mcp.md) |
| F08 | LLM Application Engineering | T5-14 LLM Application Engineering (new) | Planned | 13 / 63 | [F08](courses/F08-llm-application-engineering.md) |
| F09 | Multimodal AI | T5-12 Multimodal AI (new) | Planned | 14 / 61 | [F09](courses/F09-multimodal-ai.md) |
| F10 | Agentic AI and Multi-Agent Systems | T5-06 AI Agents and Multi-Agent Systems | Planned | 17 / 74 | [F10](courses/F10-agents-multi-agent-systems.md) |
| F11 | Harness Engineering | T5-07 Harness Engineering | Planned | 13 / 62 | [F11](courses/F11-harness-engineering.md) |
| F12 | Workflow Orchestration | T5-11 AI Workflow Orchestration (new) | Planned | 13 / 52 | [F12](courses/F12-workflow-orchestration.md) |
| F13 | Evaluation Engineering | T5-08 Evaluation Engineering | Planned | 17 / 72 | [F13](courses/F13-evaluation-engineering.md) |
| F14 | AI Security, Governance and Responsible AI | T5-09 AI Security, Governance and Responsible AI | Planned | 19 / 87 | [F14](courses/F14-security-governance-responsible-ai.md) |
| F15 | LLMOps and AI Observability | T5-15 LLMOps and AI Observability (new) | Planned | 13 / 55 | [F15](courses/F15-llmops-observability.md) |
| F16 | Model Selection, Cost and Performance Optimization | T5-16 Model Selection, Cost and Performance Optimization (new) | Planned | 19 / 81 | [F16](courses/F16-model-selection-cost-performance.md) |
| F17 | Architecting AI Systems | T6-01 Architecting AI Systems | Planned | 17 / 97 | [F17](courses/F17-architecting-ai-systems.md) |

Total for the Foundation: **249 modules and about 1,155 lessons.**

### What changed from the first proposal

- F16 is its own course. Token management, token economics and model choice were first planned as modules 18
  to 20 of the Prompt Engineering course. They moved here so every role takes them once. Prompt Engineering went
  from 22 modules and 103 lessons to 19 modules and 86 lessons.
- F04 and F05 are two courses (Context Engineering and Memory Engineering), not one.
- F08 is its own course (T5-14), not "part two" of the LLM course.
- F13 and F15 are two courses. Evaluation (T5-08) and operations (T5-15) are now separate.
- T5-09 absorbed Responsible AI and Governance, so no separate governance course is needed.
- F17 is carried by T6-01 alone. T6-02 to T6-08 are follow-ons for architects, not part of the Foundation.

## 2. Architecting AI Systems (F17): the fifteen areas

All fifteen areas are modules of one course, T6-01 (modules M1 to M5 and M7 to M16 in its outline; M6 and M17 are
project modules). Each area also has a deeper follow-on in Track 6 for architects who want more.

| Area | Module in F17 | Deeper follow-on |
| --- | --- | --- |
| F17.1 AI system architecture fundamentals | M1 | T6-01 itself |
| F17.2 LLM application architecture and design patterns | M2 | T6-05 AI Application Design Patterns |
| F17.3 RAG and enterprise knowledge architecture | M3 | T6-02 Enterprise AI Architecture |
| F17.4 Agentic and multi-agent architecture | M7 | T6-03, T6-04 |
| F17.5 Context and memory architecture | M4 | T5-10, T5-13 (course content) |
| F17.6 Tool integration and MCP architecture | M5 | T5-05 (course content) |
| F17.7 AI data architecture and ingestion pipelines | M8 | Track D |
| F17.8 Distributed and event-driven AI systems | M9 | T2-07, T3-08 |
| F17.9 AI security and trust-boundary architecture | M10 | T5-09 (course content) |
| F17.10 Reliability, resilience and failure recovery | M11 | T6-08 Production AI Systems |
| F17.11 AI evaluation and quality architecture | M12 | T5-08 (course content), T6-07 ADLC |
| F17.12 Observability and LLMOps architecture | M13 | T5-15 (course content), T6-07 |
| F17.13 Model hosting, deployment and infrastructure | M14 | T6-06 AI Infrastructure and Deployment |
| F17.14 AI scalability, performance and cost optimization | M15 | T6-06, T6-08, builds on F16 |
| F17.15 Enterprise AI integration and governance | M16 | T6-02 |

Every module produces the same artefacts (the five diagram kinds, ADRs, a trade-off analysis against eight quality
attributes, a quality attribute scenario).

## 3. Common topic versus role-specific depth

Each row is a topic that more than one track touches. "Foundation" is where it is taught once. A role cell
states only the additional depth, with the module that teaches it. A dash means the role does not go deeper.

| Topic | Foundation (taught once) | Backend (B) | Analyst (C) | Data engineer (D) | Data scientist (E) |
| --- | --- | --- | --- | --- | --- |
| Tokens, embeddings, attention | F02: concepts, intuition, measurement | - | - | D4: embeddings at scale and lifecycle | E5: implement and train transformers |
| Prompting | F03: full | B2: typed outputs and prompts in code | C1: prompting for SQL | - | E6: when to tune instead of prompt |
| Context and memory | F04, F05: design | B6: persistence and conversation service | C4: analytic state in dialogue | - | - |
| RAG | F06: pipeline, quality, evaluation | B7: production service, permissions, gates | C2: schema retrieval for text-to-SQL | D3 to D7: ingestion, vector and hybrid infrastructure, data pipelines | E3: embeddings as features |
| Tools and MCP | F07: design and protocol | B9: delegated identity, authorization, sandboxing | C2: safe query execution role | - | - |
| LLM application engineering | F08: patterns, errors, streaming concepts | B2, B3, B4: stacks, APIs, integration patterns | - | - | - |
| Agents and orchestration | F10, F11, F12 | B8: runs as durable jobs | C6: reporting workflows | D10: event-driven triggers | - |
| Evaluation | F13: test sets, graders, CI | B10: CI gates and release | C9: validating analytical results | D8: data quality | E8: statistical and experimental depth |
| Security and governance | F14 | B9: implementation | C3: governed BI | D9: lineage and erasure | E11: bias, fairness, explanation |
| LLMOps and observability | F15 | B10: deployment | - | D11: platform operations | E10: model MLOps |
| Cost and model choice | F16 | B4: quotas and guards | - | D4, D11: embedding and platform cost | E6, E7: tuning cost |
| Multimodal | F09 | - | - | D3: document and OCR at scale | E9: generative families |
| Architecture | F17 | B1: service-level decisions | C3, C7: BI and semantic layer | D1: data platform | E10: serving architecture |
| SQL and analytics | - (outside the Foundation) | - | C1 to C9 | D2 | E1 to E3 for the modelling side |
| Statistics and maths | F01, F13 (statistical thinking) | - | C5: applied analysis | - | E1, E8: full treatment |

**Overlap check between tracks.** B and D both touch retrieval, and the split is: B7 is the service and its
permission and release behaviour; D3 to D7 is the data, indexes and freshness behind it. D and E both touch
embeddings: D4 is producing and refreshing them in a pipeline; E5 is how embedding and attention layers are
built and trained. B10 and E10 both deploy: B10 is service code and its pipeline; E10 is model artefacts, serving
optimization and drift. C and D both touch metadata: C7 is business metrics for consumers; D8 is data quality and
technical metadata.

## 4. Capstone projects

| Track | Capstone | What it proves |
| --- | --- | --- |
| Foundation (F17.C) | An end-to-end architecture package for a case brief: diagrams of all five kinds, at least five ADRs, trade-off analysis against the eight quality attributes, risk register, cost model, evaluation and release plan, a stakeholder presentation | The learner can design and defend a production AI system |
| B: Backend | Ship a multi-tenant assistant service with streaming and job APIs, permission-aware RAG, secured tools and agents, quotas, a CI/CD pipeline with an evaluation gate, and a rollback drill | The learner can build, secure, test and release an AI feature in a real service |
| C: Analyst | A governed, validated AI analytics product: semantic layer, text-to-SQL with conversational state, an AI-assisted dashboard, an automated report with numeric checks, a decision memo and a validation suite | The learner can deliver AI analytics that can be trusted |
| D: Data engineer | The data platform behind an AI product: ingestion with quality gates, versioned embeddings, vector and hybrid search with tenancy, a RAG data pipeline with freshness and deletion objectives, lineage and erasure, streaming updates, and a scale and cost plan | The learner can run the data foundation of an AI product |
| E: Data scientist | Develop, adapt, evaluate and deploy a model: an evidence-based approach decision, a leakage-free pipeline, training or adaptation including a parameter-efficient variant, a rigorous evaluation, a bias audit and model card, and a deployment drill | The learner can take a model from question to monitored production |

## 5. Catalogue changes

**Applied:** T5-01 to T5-10 rescoped and renamed to match the subjects, T5-11 to T5-16 added, Track 9 (T9-01 to
T9-04) added, the program added as Path E, prerequisites and roadmap phases updated (Phase 4 has 5 courses, Phase 5
has 11, Phase 9 has 4), the count raised from 64 to **74** active courses. Every course in this program is on the
site as "Coming soon" with its full roadmap (`src/data/catalogue.json` and `src/data/courses/`). The outline data
was generated from the outline documents in this folder, so when a course's plan changes, change its data and its
document together.

## 6. Open questions this proposal does not settle

- Track C needs SQL Fundamentals (T1-06) and basic statistics. Track D needs SQL and pipeline experience. If the
  author wants those taught inside the program, they become prerequisite modules and not new courses.
- Every Foundation course now has an outline. They are lesson-title level. A course's lessons still need their
  own objectives, exercises and references when it is written, as Prompt Engineering will get.
