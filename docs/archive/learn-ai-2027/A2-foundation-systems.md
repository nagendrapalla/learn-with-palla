# Common AI Foundation, part 2: subjects F10 to F17

<p align="center">
  <strong>Archived reference — not used by the live site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/status-archived-64748b?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/site-not%20used-dc2626?style=flat-square" />
</p>

---

Continues [A1-foundation-core.md](A1-foundation-core.md). Same rules: taught once, referred to by ID, tools by kind.

---

## F10. Agentic AI and Multi-Agent Systems
Realized by: T5-06 AI Agents and Multi-Agent Systems. Outline: [F10](courses/F10-agents-multi-agent-systems.md). Builds on: F03, F04, F05, F06, F07.

**Learning objectives**
- Define an agent precisely: a model in a loop that observes, decides, acts with tools and updates state toward a goal.
- Choose between a fixed workflow, a single agent and several agents, and justify it.
- Design planning, tool use, memory, stopping conditions and failure handling for an agent.
- Design multi-agent systems: roles, delegation, communication, shared state and conflict.

**Lessons**
1. What an agent is, and what it is not (workflow versus agent)
2. The agent loop: observe, think, act, update
3. Planning: single-step, plan-then-execute, replanning
4. Tool use inside the loop: selection, results and recovery
5. State and memory in an agent (using F04 and F05)
6. Stopping: goals, budgets, step limits and giving up
7. Failure modes: loops, drift, over-confidence, runaway cost
8. Human-in-the-loop: approval points and escalation
9. When one agent is enough, and when to split
10. Multi-agent patterns: orchestrator and workers, pipeline, debate, blackboard
11. Delegation and communication between agents; agent-to-agent protocols
12. Shared state, handoffs and context isolation between agents
13. Multi-agent failure modes: coordination overhead, error cascades, conflicting actions
14. Evaluating agents: task success, trajectory quality, cost per task

**Essential concepts and depth.** Autonomy is a dial, not a switch. More agents add coordination cost, so the
default is the simplest structure that works. Every added step multiplies failure probability. Agent-to-agent
protocols are young: see the accuracy register.

**Practical exercises.** Convert an agent design into a workflow and compare reliability; write stop conditions
for three tasks; draw a multi-agent system and mark where context must not be shared; replay a failed run and
find the first wrong step.

**Real-world scenarios.** A research assistant that loops on a failing search; a coding task split across
agents that overwrite each other's work (fictional, labelled).

**Tools (by kind).** An agent framework or a plain loop in code; a trace viewer; a sandboxed execution environment.

**Hands-on projects.** A single agent with three tools, a step budget and an approval gate; then the same task as
a two-agent system, compared on success rate and cost.

**Interview preparation.** Agent versus workflow; how you stop an agent; why multi-agent systems often do worse;
how you debug a trajectory.

**Assessment and completion.** A 30-question review; both projects marked on measured success, cost and failure
handling. Complete when a learner can pick the simplest structure for a task and show evidence it works.

---

## F11. Harness Engineering
Realized by: T5-07 Harness Engineering. Outline: [F11](courses/F11-harness-engineering.md). Builds on: F10.

**Learning objectives**
- Explain the harness as the runtime around the model: execution loop, tools, permissions, state, limits and logging.
- Design permissions, sandboxing and approval flows that let an agent act safely.
- Make runs observable, resumable and reproducible.
- Set and enforce budgets: steps, tokens, time and money.

**Lessons**
1. The model is not the product: what the harness does
2. The execution loop and its control points
3. Tool execution: validation, sandboxes, timeouts and resource limits
4. Permissions: least privilege, scopes, approvals and revocation
5. State: checkpoints, resume, idempotent steps
6. Context management inside the harness (using F04)
7. Budgets and circuit breakers
8. Logging and traces: what to record, and what not to
9. Reproducing and replaying a run
10. Failure handling: partial failures, retries and safe aborts
11. Extension points: hooks, plugins and policy checks
12. Testing a harness with scripted models

**Essential concepts and depth.** Safety lives in the harness, not in the prompt: a prompt asks, a harness
enforces. A scripted (stand-in) model makes harness tests deterministic.

**Practical exercises.** Add a permission check to a tool call; write a circuit breaker; resume a run from a
checkpoint; reproduce a failed run from its log.

**Real-world scenarios.** An agent that runs a destructive command because nothing stopped it; a run that cannot
be resumed after a crash (fictional, labelled).

**Tools (by kind).** A sandbox or container runtime; a task queue; structured logging; a scripted model for tests.

**Hands-on project.** A minimal harness around a stand-in model: loop, tool registry, permission policy,
budget limits, checkpoints and a replay command, with tests.

**Interview preparation.** What a harness is and why it exists; how you sandbox tool execution; how you make agent
runs reproducible; where limits belong.

**Assessment and completion.** A 25-question review; the harness project marked on policy enforcement and
replay. Complete when the harness stops every scripted unsafe action and resumes a crashed run.

---

## F12. Workflow Orchestration
Realized by: T5-11 AI Workflow Orchestration. Outline: [F12](courses/F12-workflow-orchestration.md). Builds on: F03, F08, F10.

**Learning objectives**
- Model an AI process as a workflow: steps, branches, loops, parallel work and waiting.
- Choose between code-defined, graph-defined and durable-execution orchestration.
- Make long-running workflows reliable: retries, timeouts, idempotency, compensation and human steps.

**Lessons**
1. Workflow versus agent: predictable structure with model-powered steps
2. Workflow shapes: sequence, branch, fan-out and fan-in, loop
3. State and data passing between steps
4. Durable execution: surviving crashes and restarts
5. Retries, timeouts and idempotency
6. Compensation and rollback: undoing work that cannot be atomic
7. Human-in-the-loop steps and approvals
8. Event-driven triggers and scheduling
9. Concurrency, rate limits and backpressure with model APIs
10. Observability of a workflow: runs, steps and costs
11. Testing and versioning workflows

**Essential concepts and depth.** Durable workflows trade latency for reliability; idempotency is what makes a
retry safe; the same ideas as classic workflow and event-driven systems, applied to unreliable model steps.

**Practical exercises.** Draw a workflow for a claims-processing task and mark every failure point; design the
compensation for a step that sent an email; add a human approval step.

**Real-world scenarios.** A nightly document pipeline that must resume after a failure; an approval workflow that waits days (fictional, labelled).

**Tools (by kind).** A workflow engine or durable-execution library; a queue; a scheduler; tracing.

**Hands-on project.** An AI-assisted document-review workflow with parallel extraction, a human approval step,
retries and a recoverable failure, tested with injected faults.

**Interview preparation.** Workflow versus agent; how you make a step idempotent; how you resume after a crash;
how you handle a step that cannot be undone.

**Assessment and completion.** A 20-question review; the project marked on recovery from every injected fault.

---

## F13. Evaluation Engineering
Realized by: T5-08 Evaluation Engineering. Outline: [F13](courses/F13-evaluation-engineering.md). Builds on: F03, F06, F10.

**Learning objectives**
- Define success for an AI task, build a representative test set, and choose graders.
- Use rule-based checks, rubric grading, model-as-judge and human review, and know the limits of each.
- Evaluate components (retrieval, tools, prompts) and whole systems (end to end, trajectories).
- Run evaluation in development, in CI and after release, and catch regressions.

**Lessons**
1. Why AI needs evaluation, and why benchmarks are not enough
2. Success criteria and metrics for a task
3. Building a test set: coverage, difficulty, edge cases, and keeping it honest
4. Graders: exact, rule-based, rubric, model-as-judge, human
5. Model-as-judge: bias, agreement with humans, and calibration
6. Evaluating retrieval, tool use, and structured output
7. Evaluating agents: trajectories, success rate, cost
8. Statistical thinking: sample size, variance and significance in evaluation
9. Offline evaluation, online experiments and shadow runs
10. Regression testing and evaluation in CI
11. Evaluation data: leakage, drift, and versioning test sets
12. Reading results and deciding: what to change next

**Essential concepts and depth.** A judge needs its own evaluation; non-determinism means repeated runs; a test
set is a product that must be maintained. Observability (F15) continues evaluation in production.

**Practical exercises.** Build a 50-case test set for a task; compare three graders on it and measure their
agreement; design a CI gate with a pass threshold.

**Real-world scenarios.** A prompt change that improves demo answers and degrades a hidden segment; a judge model that prefers longer answers (fictional, labelled).

**Tools (by kind).** An evaluation runner; a notebook; a labelling interface; version control for test sets.

**Hands-on project.** An evaluation suite for a RAG assistant: retrieval metrics, faithfulness grading, a CI gate
and a regression report.

**Interview preparation.** How you test an LLM application; judge-model pitfalls; offline versus online
evaluation; how you detect a regression.

**Assessment and completion.** A 25-question review; the suite marked on test-set quality and a measured
regression catch. Complete when the suite blocks a deliberately worsened change.

---

## F14. AI Security, Governance and Responsible AI
Realized by: T5-09 AI Security, Governance and Responsible AI. Outline: [F14](courses/F14-security-governance-responsible-ai.md). Builds on: F04, F07, F10.

**Learning objectives**
- Identify the main threat classes for LLM and agent systems and the controls against each.
- Apply trust boundaries: untrusted input, tool authority, data access, and output handling.
- Set up governance: risk assessment, policy, documentation, approval and audit.
- Address fairness, transparency, privacy, safety and accountability in design.

**Lessons**
1. Threat modelling an AI system: assets, actors, trust boundaries
2. Prompt injection, direct and indirect, and why it cannot be fully solved by prompting
3. Sensitive information disclosure and system-prompt leakage
4. Excessive agency: limiting what an agent can do
5. Insecure output handling: treating model output as untrusted
6. Data and supply-chain risks: poisoned data, models and tools
7. Guardrails and filters: input, output, and action checks; their limits
8. Secrets, identity and access for agents and tools
9. Abuse, cost attacks and denial of service
10. Red teaming: planning and running adversarial tests
11. Privacy and data protection: personal data in prompts, memory and logs
12. Fairness and bias: measuring and mitigating in an application
13. Transparency, explanation and disclosure to users
14. Governance frameworks: risk-management and management-system standards
15. Regulation: the risk-based structure of current AI law, and how requirements reach engineering work
16. Incident response for AI failures

**Essential concepts and depth.** Defence in depth with the harness (F11) enforcing; classes of risk taught from
current OWASP lists, cited by year; governance taught from the NIST AI RMF and ISO/IEC 42001 as reference
frameworks; regulation taught as structure with dated, replaceable lessons (see the accuracy register).

**Practical exercises.** Threat-model a customer-support agent; write an injection test suite; classify a system
under a risk-based scheme; draft a model-use policy page.

**Real-world scenarios.** An email-reading agent that obeys instructions hidden in a message; a hiring screen
with unmeasured bias (fictional, labelled).

**Tools (by kind).** A red-team test harness; a policy engine; a data-loss detector; a documentation template.

**Hands-on project.** A security and governance pack for one AI system: a threat model, an injection test suite
with results, a risk assessment and a policy.

**Interview preparation.** What indirect prompt injection is; how you limit an agent; what you log and what you
don't; how you would explain a risk assessment to a non-technical reviewer.

**Assessment and completion.** A 30-question review; the pack marked on threat coverage and tested mitigations.
Complete when every named threat has a control and a test.

---

## F15. LLMOps and AI Observability
Realized by: T5-15 LLMOps and AI Observability. Outline: [F15](courses/F15-llmops-observability.md). Builds on: F13, F14.

**Learning objectives**
- Instrument an AI application with traces, metrics and logs that explain a bad answer.
- Monitor quality, latency, cost, errors and safety signals in production.
- Manage the lifecycle: versioned prompts, models and data; staged release; rollback.
- Close the loop from production feedback to evaluation sets and improvements.

**Lessons**
1. What is different about operating AI systems
2. Tracing a request: model calls, retrievals, tools, tokens
3. Metrics that matter: quality proxies, latency, cost, error and refusal rates
4. Logging responsibly: sampling, redaction and retention
5. Online evaluation and feedback collection
6. Drift and degradation: data drift, model updates, prompt drift
7. Versioning and release: prompts, models, indexes, configs
8. Canary, shadow and A/B releases for AI changes
9. Alerts, dashboards and on-call for AI incidents
10. Turning production failures into regression tests
11. Observability standards for generative AI: what is standardized and what is experimental

**Essential concepts and depth.** A trace is the primary debugging tool. Telemetry conventions for generative AI
are still under development (see the accuracy register), so lessons teach what to capture and keep names behind an adapter.

**Practical exercises.** Add tracing to a RAG app and find a slow step; define an alert for quality drift;
turn five production failures into test cases.

**Real-world scenarios.** A silent quality drop after a provider updated a model; a cost spike from one tenant (fictional, labelled).

**Tools (by kind).** A tracing backend and instrumentation library; a metrics and dashboard system; an evaluation runner.

**Hands-on project.** An observability setup for an AI service: traces, a cost and quality dashboard, two alerts,
and a failure-to-test workflow demonstrated end to end.

**Interview preparation.** What you monitor in an LLM app; how you detect drift; how you release a prompt change
safely; what you log and redact.

**Assessment and completion.** A 25-question review; the setup marked on whether it explains a seeded failure.

---

## F16. Model Selection, Cost and Performance Optimization
Realized by: T5-16 Model Selection, Cost and Performance Optimization. Outline: [F16](courses/F16-model-selection-cost-performance.md). Builds on: F02, F13.

**Learning objectives**
- Count, budget and reduce tokens, and cost out a task and a feature from a pricing formula.
- Choose the right model per task by measuring quality, cost, latency and constraints on your own test set.
- Route work across models, with cascades and fallbacks, and re-check choices as models change.
- Reduce latency and cost with caching, batching, shorter prompts, smaller models and output control.

**Lessons.** The course's modules (see the outline): where tokens go; counting and measuring; how pricing works; trimming; controlling output; model tiers; matching tasks to models; the model-selection test; caching and batching; history and context cost; budgets in code; routing and cascades; latency; throughput and serving concepts; cost at scale; keeping choices current.

**Essential concepts and depth.** Prices and model rankings are never taught as facts: lessons teach the formula
and the measurement method with labelled example numbers. Model choice is an evaluation result (F13), not a
reputation.

**Practical exercises.** Cost a feature from a price table the learner fills in; run one test set across several
models and chart cost against quality; design a two-step cascade and measure its savings.

**Real-world scenarios.** A feature priced per user that loses money at the 90th-percentile user; a task moved to
a smaller model with no measurable loss (fictional, labelled).

**Tools (by kind).** Token counters; a price table; an evaluation runner; a cost dashboard.

**Hands-on projects.** Token budget manager; cost report for a feature; model router with fallback; latency analysis (from the course).

**Interview preparation.** How you pick a model; how you cut LLM costs without hurting quality; how you handle a
price or model change; cascade design.

**Assessment and completion.** The course's module reviews, projects and capstone. Complete when a learner shows a chosen
model per task with measured evidence and a monthly cost estimate with its assumptions stated.

---

## F17. Architecting AI Systems
Realized by: T6-01 Architecting AI Systems. Outline: [F17](courses/F17-architecting-ai-systems.md). Builds on: all of F01 to F16. Closes the Foundation. T6-02 to T6-08 are optional follow-ons for architects.

**Purpose.** Teach learners to design complete, production-ready AI systems, not to wire individual tools or
models together. A learner finishes able to take a business problem to a defensible end-to-end architecture,
and to critique someone else's.

**Quality attributes used throughout.** Scalability, latency, availability, security, maintainability, cost,
accuracy and operational complexity. Every architecture decision in this subject is judged against these eight
and the trade-offs between them are written down.

**Artefacts every module produces.** Architecture diagrams, component diagrams, sequence diagrams, data-flow
diagrams, deployment diagrams, architecture decision records (ADRs), a trade-off analysis, and at least one
quality attribute scenario (stimulus, environment, response, measure). Enterprise case studies use published
engineering write-ups with their sources, or fictional briefs that are labelled as exercises.

**Separation rule.** This subject teaches general AI architecture principles once. Role tracks teach only the
additional architecture decisions and implementation of their profession (for example B1, D1, E10) and never
repeat the lessons here.

### The fifteen areas

The fifteen areas are modules M1 to M5 and M7 to M16 of the course T6-01 (see `courses/F17-architecting-ai-systems.md`). The IDs in brackets after each area name the course that goes deeper on it, if a learner wants more.

Each area is a module with: objectives, lessons, concepts, an architecture exercise (select an approach, justify
it, identify risks, design end to end), a scenario, tools by kind, a project, interview preparation and an
assessment.

**F17.1 AI system architecture fundamentals.** (T6-01)
Objectives: describe the layers and components of an AI system and where the model sits; apply quality attributes
to AI. Lessons: anatomy of an AI system; deterministic versus probabilistic components; quality attributes for AI
(eight, with measures); architectural styles for AI; documenting an architecture (views, ADRs). Exercise: draw
the component diagram of a given assistant and list the quality attributes it most depends on. Project: an
architecture overview and three ADRs for a chosen system.

**F17.2 LLM application architecture and design patterns.** (T6-01, T6-05)
Objectives: choose among application patterns and justify the choice. Lessons: gateway and provider abstraction;
prompt-and-validate; chain and router; assistant with state; batch and real-time; fallback and degrade;
guardrail layers; pattern selection guide. Exercise: pick patterns for four product briefs and write the
trade-offs. Project: a pattern-selection document for a product with sequence diagrams of the main flow.

**F17.3 RAG and enterprise knowledge architecture.** (T5-04, T6-02)
Objectives: design retrieval systems that serve an organization: many sources, permissions, freshness, scale.
Lessons: knowledge-source inventory; ingestion topology; index design and multi-tenancy; permission-aware
retrieval; freshness and re-indexing; federated versus centralized knowledge; quality attributes of a RAG system.
Exercise: choose centralized or federated retrieval for a company with five data silos. Project: an enterprise
knowledge architecture with a data-flow diagram and a permission model.

**F17.4 Agentic system and multi-agent architecture.** (T6-03, T6-04)
Objectives: design agent systems with explicit boundaries, autonomy levels and failure containment. Lessons:
autonomy levels and where to stop; single versus multi-agent topology; orchestration and delegation; shared state
and isolation; human oversight points; failure containment; cost control. Exercise: choose a topology for a
claims-handling system and justify it. Project: an agent-system architecture with sequence diagrams and a risk register.

**F17.5 Context and memory architecture.** (T5-10)
Objectives: design context assembly and memory as system components. Lessons: context service and budget policy;
memory stores, scopes and permissions; compaction pipeline; isolation across tenants and agents; consistency and
expiry; cost and latency effects. Exercise: place the context assembler and memory store in a system and justify
the data flows. Project: a context and memory architecture with a data-flow diagram.

**F17.6 Tool integration and MCP architecture.** (T5-05)
Objectives: design tool layers and protocol use with a clear trust model. Lessons: tool gateway and registry;
MCP servers as integration boundaries; authorization and delegated identity; tool catalogue governance; rate
limiting and quota; versioning tools and specifications. Exercise: design the tool layer for an enterprise
assistant and mark every trust boundary. Project: a tool-integration architecture with a sequence diagram of an authorized call.

**F17.7 AI data architecture and ingestion pipelines.** (T6-02; implementation depth in track D)
Objectives: design the data side of an AI system: sources, ingestion, quality, storage and serving. Lessons:
data products for AI; batch versus streaming ingestion; document and structured data paths; vector and keyword
stores in the architecture; lineage and provenance; feedback data. Exercise: design the ingestion path for
mixed sources. Project: a data-architecture view with a data-flow diagram.

**F17.8 Distributed and event-driven AI systems.** (T6-01, links T2-07 and T3-08)
Objectives: apply distributed-systems reasoning to AI components. Lessons: synchronous versus asynchronous model
calls; queues, events and back-pressure; idempotency and exactly-once myths; consistency of memory and indexes;
timeouts and partial failure; multi-region and data location. Exercise: redesign a synchronous pipeline as an
event-driven one and list what gets harder. Project: an event-driven architecture with a sequence diagram of a failure.

**F17.9 AI security and trust-boundary architecture.** (T5-09, T6-01)
Objectives: place security controls in the architecture. Lessons: trust boundaries in AI systems; identity for
users, services and agents; data classification and flow control; policy enforcement points; secrets and keys;
audit and non-repudiation; secure defaults. Exercise: mark trust boundaries on a given system and propose
controls. Project: a security architecture with a threat-to-control table.

**F17.10 Reliability, resilience and failure recovery.** (T6-08)
Objectives: design for the failure modes of unreliable components. Lessons: failure modes of models, retrieval,
tools and agents; timeouts, retries, circuit breakers; graceful degradation; redundancy across providers;
recovery objectives; chaos and fault-injection tests. Exercise: write availability targets and a degradation plan
for a customer-facing assistant. Project: a resilience design with fault-injection scenarios.

**F17.11 AI evaluation and quality architecture.** (T5-08, T6-07)
Objectives: build evaluation into the system's design. Lessons: evaluation as a component; test-set pipelines;
release gates; online experiment infrastructure; quality attribute scenarios for accuracy; human review
workflows. Exercise: design the release gate for a model or prompt change. Project: a quality architecture with
the gate and feedback loop drawn.

**F17.12 Observability and LLMOps architecture.** (T6-07, T6-08)
Objectives: design telemetry, lifecycle management and feedback loops. Lessons: telemetry pipeline and storage;
versioning and release architecture; configuration and rollout; cost attribution; incident tooling; standards
status for AI telemetry. Exercise: design cost attribution per tenant. Project: an observability and release
architecture with a deployment diagram.

**F17.13 Model hosting, deployment and infrastructure.** (T6-06)
Objectives: choose among hosted APIs, self-hosted models and hybrids. Lessons: build, buy or host; serving
architectures and scaling; hardware and capacity planning (concepts); latency and throughput targets; data
residency and privacy constraints; deployment topologies; release engineering for models. Exercise: choose a
hosting option for three different constraints and justify with the eight attributes. Project: a hosting
decision record and deployment diagram.

**F17.14 AI scalability, performance and cost optimization.** (T6-06, T6-08, builds on F16)
Objectives: design for growth in users, data and cost. Lessons: capacity and load models; caching tiers;
batching and queueing; model routing at scale; cost per request budgets; degradation under load. Exercise:
produce a load and cost model for a feature at ten times its traffic. Project: a scalability and cost plan with
quality attribute scenarios.

**F17.15 Enterprise AI integration and governance.** (T6-02)
Objectives: fit AI into an organization: platforms, existing systems and accountability. Lessons: AI platform
versus product teams; integration with existing systems and data; operating model and ownership; governance and
approval flow; vendor and portfolio management; adoption and change. Exercise: design the governance flow for
approving a new AI use case. Project: an enterprise AI integration blueprint.

**Foundation capstone (F17.C).** An end-to-end architecture package for a case brief: context and goals,
quality attribute scenarios, component, sequence, data-flow and deployment diagrams, at least five ADRs with
alternatives considered, a trade-off analysis against the eight attributes, a risk register, a cost model, an
evaluation and release plan, and a short presentation to non-technical stakeholders.

**Interview preparation for F17.** Walk through the architecture of an AI assistant you would build; how you
decide between a workflow and an agent; where you put security controls; how you design for model failure; how
you estimate and control cost; how you defend a trade-off.

**Assessment and completion for F17.** Each module's artefacts are marked with a rubric: correctness of the
diagrams, quality of the ADR alternatives, whether trade-offs name the eight attributes, whether risks have
mitigations, and whether the design survives a failure scenario. The Foundation is complete when the capstone
package meets every rubric line and the learner can defend two decisions under questioning.
