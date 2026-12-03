# Track B: AI for Full Stack and Backend Engineers

<p align="center">
  <strong>Archived reference — not used by the live site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/status-archived-64748b?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/site-not%20used-dc2626?style=flat-square" />
</p>

---

Prerequisites: the whole Common AI Foundation (F01 to F17), and working knowledge of one backend stack (Python,
Java with Spring Boot, or JavaScript with Node.js), HTTP APIs and a relational database.
Course: a proposed Track 9 course. Tier: Standard (11 modules plus a capstone).

This track teaches only what a backend or full stack engineer adds beyond the Foundation: how to build, secure,
test and ship AI features inside real services. It never repeats Foundation lessons. Each module names what it builds on.

Code languages: Python is the reference. Java with Spring Boot and Node.js appear where B2 names them, and every
pattern is taught language-neutrally first. Tools are listed by kind.

---

## B1. AI-powered application architecture
Builds on: F17.1, F17.2, F17.8 (adds only service-level decisions for a backend engineer).
- **Objectives.** Place AI components in a service architecture; decide synchronous, streaming or asynchronous
  interaction; decide where the model gateway lives.
- **Lessons.** Where AI capabilities sit in a product (feature, service, platform); the AI gateway service and its
  responsibilities; backend-for-frontend for AI features; sync, streaming and job-based flows compared; modular
  monolith or services for AI features; multi-tenant AI service design; failure and degradation at service level.
- **Concepts and depth.** Gateway responsibilities: authentication, quota, routing, logging, redaction. Service
  boundaries follow change and failure, not "AI versus not AI".
- **Exercises.** Choose sync versus async for five features; draw a component diagram for a multi-tenant assistant.
- **Scenario.** A product team adds an assistant to an existing order system (fictional, labelled).
- **Tools (by kind).** An API gateway or proxy; a message queue; a diagramming tool.
- **Project.** An architecture and three ADRs for adding an AI feature to a given service.
- **Interview.** Where you would put the LLM call; sync versus job; one gateway versus per-service calls.
- **Assessment.** Diagrams and ADRs marked on trade-offs against latency, cost and operational complexity.

## B2. LLM integration with Java/Spring Boot, Node.js and Python
Builds on: F08 (adds stack-specific implementation only).
- **Objectives.** Implement a provider-neutral model client in each stack: configuration, HTTP and streaming,
  timeouts, retries, structured output, and testing with a stand-in model.
- **Lessons.** The client interface (one design, three stacks); calling over HTTP with typed requests; streaming
  in Python, Spring Boot (reactive or servlet-based) and Node.js; retries and timeouts per stack; mapping
  structured output to typed objects (classes, records, schemas); dependency injection and configuration of
  providers; stand-in models for unit tests; secrets and configuration in each ecosystem.
- **Concepts and depth.** Thin provider layer; typed boundaries; back-pressure on streaming; async versus threaded
  execution models and their effect on concurrency.
- **Exercises.** Implement the same client interface in two stacks; add a provider swap by configuration only.
- **Scenario.** Migrating a service from one provider to another in a day (fictional, labelled).
- **Tools (by kind).** The stack's HTTP client and test framework; a stand-in model server.
- **Project.** A provider-neutral AI client library in one chosen stack with unit and failure-injection tests.
- **Interview.** How you design for provider swap; blocking versus reactive streaming; how you test model calls.
- **Assessment.** The library passes a shared contract test suite, including injected timeouts and malformed output.

## B3. AI API design and streaming
Builds on: F08 (streaming concepts). Adds API design for AI features.
- **Objectives.** Design public and internal APIs for AI features: contracts, streaming protocols, errors,
  idempotency, long-running operations and versioning.
- **Lessons.** Resources and operations for AI features; request design (inputs, options, limits); server-sent
  events versus WebSockets versus polling; streaming message formats and partial results; errors that clients can
  act on (retryable or not); idempotency keys and replays; long-running operations and job resources;
  pagination and size limits for AI output; versioning an API whose behaviour is probabilistic; documenting
  and testing the contract.
- **Concepts and depth.** The contract covers shape, not wording; streaming needs a terminal event and error
  signalling mid-stream; non-determinism means contract tests check structure and properties, not text.
- **Exercises.** Specify a streaming chat endpoint with mid-stream error handling; design an async document-analysis job API.
- **Scenario.** A mobile client that must resume a dropped stream (fictional, labelled).
- **Tools (by kind).** An API description format and linter; a streaming-capable HTTP framework; a load-testing tool.
- **Project.** A streaming chat API and a job-based analysis API with an API description and contract tests.
- **Interview.** SSE versus WebSockets; how you handle a stream that fails halfway; how you version a probabilistic API.
- **Assessment.** Contract tests pass against two client implementations; failure cases are specified.

## B4. Backend integration patterns
Builds on: F12, F17.8. Adds service-level patterns.
- **Objectives.** Integrate AI calls with queues, caches, databases, webhooks and rate limits without hurting the rest of the system.
- **Lessons.** Queues and workers for model calls; caching responses (exact, semantic) and its risks; rate
  limiting and quotas per user and tenant; outbox and event publication; webhooks and callbacks; bulkheads and
  isolation so one tenant cannot starve others; cost guards in the request path; transaction boundaries around
  slow, unreliable calls.
- **Concepts and depth.** Never hold a database transaction open across a model call; semantic caching needs
  invalidation and privacy rules; backpressure protects the provider quota.
- **Exercises.** Add a queue and worker to a slow endpoint; design a per-tenant quota; list what may and may not be cached.
- **Scenario.** One heavy tenant exhausts the shared quota (fictional, labelled).
- **Tools (by kind).** A message broker; a cache; a rate limiter; a job runner.
- **Project.** A multi-tenant AI endpoint with quotas, a job queue, caching rules and an isolation test.
- **Interview.** How you stop one user from using the whole budget; when caching is wrong; how you keep transactions short.
- **Assessment.** An isolation and quota test suite passes under load.

## B5. Vector databases and PostgreSQL vector search
Builds on: F06 (embeddings, retrieval concepts), F02. Adds storage and query engineering.
- **Objectives.** Choose and operate a vector store; implement vector and hybrid search in a relational
  database; tune indexes; model data so filters and permissions work.
- **Lessons.** Dedicated vector stores versus vector support in a general database; storing embeddings beside
  relational data; approximate nearest-neighbour index families and their trade-offs (recall, memory, build
  time, update cost); filtering with metadata and permissions; hybrid queries combining full-text and vector
  search; re-embedding and migration when a model changes; capacity and backup; testing recall against a
  known-good baseline.
- **Concepts and depth.** Index choice trades recall for speed and memory; filtered search interacts with the
  index; embedding versions must be tracked with the data. Specifics of any one database are checked against its
  documentation at authoring time.
- **Exercises.** Compare index settings on recall and latency; write a filtered hybrid query; plan a re-embedding migration.
- **Scenario.** Search quality drops after an embedding model change (fictional, labelled).
- **Tools (by kind).** A relational database with vector support; a dedicated vector store; a benchmarking script.
- **Project.** A hybrid search service over a document set with permission filters and a recall benchmark.
- **Interview.** When PostgreSQL vector search is enough; recall versus latency; how you migrate embeddings.
- **Assessment.** Benchmark report with recall and latency across settings, and a tested migration plan.

## B6. AI application state and conversation management
Builds on: F04, F05 (adds persistence and service design).
- **Objectives.** Persist and manage conversations, user context and application state across requests,
  devices and failures.
- **Lessons.** The state an AI application keeps; conversation records and threading; storing messages,
  attachments and tool results; assembling context from stored state (calling the F04 assembler); concurrency
  and ordering in multi-device sessions; retention, deletion and export; branching and regeneration; privacy and
  per-tenant isolation in storage; cost of stored history.
- **Concepts and depth.** Store the facts; recompute the context. Conversations are append-mostly logs with
  derived summaries. Deletion must reach stores, caches, indexes and logs.
- **Exercises.** Design the conversation model for branching and retries; write the deletion path for one user.
- **Scenario.** A user deletes a chat but the summary still contains their data (fictional, labelled).
- **Tools (by kind).** A relational or document database; a cache; an event log.
- **Project.** A conversation service with threads, regeneration, retention rules and a verified deletion.
- **Interview.** How you store chats; how you handle two devices; how you make deletion complete.
- **Assessment.** Deletion test proves no residual data in stores, caches or indexes.

## B7. Production RAG implementation
Builds on: F06, F17.3. Adds implementation and operations only.
- **Objectives.** Implement a RAG service with permission-aware retrieval, freshness handling, caching,
  observability and an evaluation gate.
- **Lessons.** Service structure for RAG (ingest, query, admin); synchronous query path latency budget;
  permission filtering at query time; incremental ingestion and deletes; index versioning and blue-green
  re-indexing; caching and answer reuse; citations in the API; tracing a query end to end; an evaluation gate in
  CI; operating cost.
- **Concepts and depth.** Latency budget split across rewrite, retrieve, rerank and generate; stale-index and
  leaked-document failure modes; reindexing without downtime.
- **Exercises.** Write a latency budget; design a blue-green reindex; add a permission test.
- **Scenario.** A deleted document still appears in answers (fictional, labelled).
- **Tools (by kind).** A search/vector backend; a worker queue; a tracing system; an evaluation runner.
- **Project.** A production-shaped RAG service with ingest, query, deletion, permission tests and a CI quality gate.
- **Interview.** How you keep an index fresh; how you stop data leaking across users; how you gate releases.
- **Assessment.** The service passes permission, deletion and quality-gate tests.

## B8. Agent execution and orchestration implementation
Builds on: F10, F11, F12. Adds service-level implementation.
- **Objectives.** Run agents and workflows as reliable backend workloads: queues, checkpoints, concurrency,
  streaming of progress, cancellation and cost control.
- **Lessons.** Agent runs as jobs; checkpointing and resume in a database; streaming progress to clients;
  cancellation and timeouts; concurrency limits and fair scheduling; budgets per run and per tenant; idempotent
  tool execution under retries; replay from logs; multi-tenant isolation of runs.
- **Concepts and depth.** A run is a durable record; a crash must not repeat side effects; client and run
  lifecycles are decoupled.
- **Exercises.** Make a tool idempotent under retries; implement cancel-and-cleanup; design a run table.
- **Scenario.** A deployment restarts workers mid-run (fictional, labelled).
- **Tools (by kind).** A job queue or durable-execution engine; a database; an event stream.
- **Project.** An agent-run service with checkpoints, cancellation, progress streaming and crash-recovery tests.
- **Interview.** How you resume a crashed agent run; how you stop duplicate side effects; how you cancel.
- **Assessment.** Crash-recovery and cancellation tests pass with no duplicated side effects.

## B9. Secure tool integration
Builds on: F07, F14, F17.6, F17.9. Adds backend implementation of authorization and sandboxing.
- **Objectives.** Expose internal systems to agents safely: delegated identity, scoped authorization, input
  validation, sandboxing, audit and approval.
- **Lessons.** Mapping a user's rights to an agent's tool authority; token exchange and short-lived credentials;
  scopes per tool and per tenant; validating tool arguments server-side; sandboxed execution; approval flows for
  high-impact actions; secrets handling; audit logs and tamper evidence; securing an MCP server end to end.
- **Concepts and depth.** The agent never gets more authority than the requesting user; validation happens at
  the tool, not in the prompt; every action is attributable.
- **Exercises.** Design the scopes for a finance assistant; write argument validation for a risky tool; add an approval step.
- **Scenario.** An injected instruction tries to export a table through a reporting tool (fictional, labelled).
- **Tools (by kind).** An identity provider; a secrets manager; a sandbox runtime; a policy engine.
- **Project.** A secured tool server with delegated identity, scopes, validation, approval and audit, plus an injection test suite.
- **Interview.** How you give an agent database access safely; how you audit tool calls; how you secure MCP.
- **Assessment.** The injection suite cannot cause an unauthorized action, and every call is in the audit log.

## B10. AI application testing and deployment
Builds on: F13, F15 (adds engineering workflows).
- **Objectives.** Test AI services at every level and deploy them with safe releases.
- **Lessons.** The test pyramid for AI services; unit tests with stand-in models; contract tests; recorded-response
  tests and their limits; evaluation in CI with thresholds; load and soak tests including cost; failure-injection
  tests; configuration and prompt versioning in deployment; canary releases and rollback for prompts and models;
  secrets and environments; deployment of long-running agent workers.
- **Concepts and depth.** Deterministic tests for deterministic code, evaluation for probabilistic behaviour;
  rollback must cover prompts, indexes and models together.
- **Exercises.** Add an evaluation gate to a pipeline; design a canary for a prompt change; write a failure-injection test.
- **Scenario.** A prompt change passes unit tests and breaks a customer segment (fictional, labelled).
- **Tools (by kind).** A CI system; a container platform; a load-testing tool; a feature-flag system.
- **Project.** A CI/CD pipeline for an AI service with tests, an evaluation gate, a canary and a rollback drill.
- **Interview.** How you test an LLM service; how you roll back a bad prompt; what runs in CI.
- **Assessment.** The pipeline blocks a deliberately worse change and rolls back a bad canary.

## B11. AI coding agents and software engineering workflows
Builds on: F10, F11, F14 (adds engineering practice with coding agents).
- **Objectives.** Use and govern coding agents in a team: give them the right context, constrain what they can
  do, review their changes, and keep quality and security.
- **Lessons.** What coding agents do well and badly; giving an agent project context (conventions, commands,
  tests); task sizing and decomposition; sandboxes, permissions and secrets; reviewing agent-written changes;
  tests as the contract; CI guardrails for agent changes; dependency and supply-chain risks; measuring
  productivity and quality honestly; team policy and attribution; using agents for migration, testing and
  documentation.
- **Concepts and depth.** The review and the test suite are the safety net; small, verifiable tasks beat large
  open ones; security of code and of the agent's access are separate concerns.
- **Exercises.** Write a project guidance file for an agent; review an agent change against a checklist; set up
  a CI rule that rejects changes without tests.
- **Scenario.** An agent adds a dependency with a known vulnerability (fictional, labelled).
- **Tools (by kind).** A coding agent of the learner's choice; version control and code review; CI; a security scanner.
- **Project.** An agent-assisted change workflow on a real repository: guidance, sandbox, task decomposition,
  review checklist and CI guardrails, with a measured comparison against manual work.
- **Interview.** How you use coding agents safely; how you review their output; what policy you would set for a team.
- **Assessment.** The workflow catches seeded defects and unsafe changes; the measurement states its limits.

---

## Track B capstone
**Ship an AI feature into a real service.** Build a multi-tenant assistant service with: streaming and job APIs
(B3), a provider-neutral client (B2), permission-aware production RAG (B5, B7), conversation state with verified
deletion (B6), an agent that uses secured tools (B8, B9), quotas and isolation (B4), a CI/CD pipeline with an
evaluation gate and a rollback drill (B10), and an architecture package with ADRs (B1, F17). Completion: the
service passes a hidden test set covering permission leaks, injection, crash recovery and cost limits, and the
learner defends the architecture.
