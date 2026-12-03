# Track D: AI for Data Engineers

<p align="center">
  <strong>Archived reference — not used by the live site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/status-archived-64748b?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/site-not%20used-dc2626?style=flat-square" />
</p>

---

Prerequisites: the Common AI Foundation F01, F02, F06, F13, F14, F15 and F17.1, F17.3, F17.7 (the rest is
recommended), plus SQL, Python, and working knowledge of batch data pipelines and a warehouse or lakehouse.
Course: a proposed Track 9 course. Tier: Standard (11 modules plus a capstone).

This track teaches only what a data engineer adds beyond the Foundation: the data platform and pipelines that
feed and serve AI applications. The Foundation explains what retrieval, embeddings and evaluation are. This
track teaches how to produce, refresh, store, govern and scale the data behind them. It never repeats Foundation lessons.

Tools are listed by kind. Concrete products are not required.

---

## D1. AI-ready data platform architecture
Builds on: F17.3, F17.7 (adds platform-level design).
- **Objectives.** Design a data platform that serves analytics and AI workloads together.
- **Lessons.** What AI adds to a data platform (unstructured data, vectors, feedback, prompts and traces as data);
  layers: ingest, store, process, serve, govern; lakehouse patterns for mixed data; the serving layer for
  retrieval and features; separating raw, curated and AI-ready zones; data products and ownership; cost and
  capacity planning; build, buy and platform teams.
- **Concepts and depth.** AI-ready means documented, permissioned, versioned and re-processable. Reprocessing
  must be cheap because models and chunking will change.
- **Exercises.** Draw the platform for a company with documents, tables and event streams; list what must be re-processable.
- **Scenario.** A company discovers its documents cannot be re-embedded because the raw files were not kept (fictional, labelled).
- **Tools (by kind).** Object storage; a lakehouse or warehouse; orchestration; a catalogue.
- **Project.** A platform architecture with zones, data-flow diagram and three ADRs.
- **Interview.** What makes a platform AI-ready; why keep raw data; how you plan for re-embedding.
- **Assessment.** The architecture meets a checklist (re-processability, permissions, lineage, cost model).

## D2. Data pipelines for AI applications
Builds on: F12 (workflow concepts), D1. Adds pipeline engineering.
- **Objectives.** Build reliable pipelines that prepare, version and deliver data for AI workloads.
- **Lessons.** Pipeline design for AI (batch, incremental, backfill); idempotent and restartable stages; schema
  and contract management between producers and AI consumers; handling messy and changing sources; dataset
  versioning for training, evaluation and retrieval; testing pipelines; orchestration and dependencies;
  monitoring freshness and volume; cost control.
- **Concepts and depth.** Contracts reduce silent breakage; backfills must not corrupt indexes; datasets are
  versioned so results are reproducible.
- **Exercises.** Make a stage idempotent; write a data contract; design a backfill that is safe for an index.
- **Scenario.** A source changes a field and the assistant starts answering from empty text (fictional, labelled).
- **Tools (by kind).** An orchestrator; a processing engine; a test framework for data; a versioning tool.
- **Project.** A pipeline with contracts, tests, incremental loads and a safe backfill.
- **Interview.** How you make pipelines idempotent; how you version data; how you prevent silent schema breaks.
- **Assessment.** Fault-injection tests (bad schema, duplicate load, partial failure) pass.

## D3. Document ingestion and processing
Builds on: F06 (chunking concepts), F09 (document understanding). Adds scalable ingestion.
- **Objectives.** Ingest and process large, varied document collections reliably.
- **Lessons.** Connectors and change detection; parsing formats (office files, PDFs, web pages, email); OCR and
  layout extraction at scale; cleaning, deduplication and near-duplicate detection; structure preservation
  (headings, tables, lists); metadata extraction; chunking at scale and chunk identity; handling failures and
  poison files; PII detection during ingestion; throughput and cost.
- **Concepts and depth.** Stable chunk and document identifiers make updates and deletes possible; parsing
  quality caps retrieval quality; ingestion must be observable per document.
- **Exercises.** Design chunk identity for updates; measure parse quality on ten messy files; add PII flags.
- **Scenario.** A scanned archive yields empty text for a third of files (fictional, labelled).
- **Tools (by kind).** Document parsers and OCR; a queue and workers; a deduplication tool; storage.
- **Project.** An ingestion service with change detection, parsing, deduplication, PII flags, per-document status and a quality report.
- **Interview.** How you handle updates and deletes; how you detect bad parsing; how you scale ingestion.
- **Assessment.** The quality report matches a hand-checked sample and failures are visible per document.

## D4. Embedding generation pipelines
Builds on: F02, F06. Adds large-scale and lifecycle engineering.
- **Objectives.** Generate, store and refresh embeddings at scale, and survive model changes.
- **Lessons.** Batch and incremental embedding; throughput, batching and rate limits; cost estimation; retries and
  partial failures; storing embeddings with model and version metadata; re-embedding strategies (full, shadow,
  dual-write); multilingual and multimodal embeddings; quality checks (drift, coverage); evaluating an embedding
  model change on your own retrieval set; self-hosted versus hosted embedding.
- **Concepts and depth.** Vectors from different models are not comparable, so version is part of the key; model
  changes are migrations, not config changes.
- **Exercises.** Plan a zero-downtime re-embedding; estimate the cost of embedding ten million chunks.
- **Scenario.** A new embedding model improves some queries and breaks others (fictional, labelled).
- **Tools (by kind).** An embedding model service; a batch processing engine; a vector store; an evaluation set.
- **Project.** An embedding pipeline with versioned storage, shadow re-embedding and an evaluation comparison report.
- **Interview.** How you change an embedding model safely; how you cost embedding; what you store with a vector.
- **Assessment.** A migration drill completes with no loss of coverage and a documented quality comparison.

## D5. Vector data infrastructure
Builds on: F06 (retrieval concepts). Adds operating vector stores at scale. Backend engineers learn the query side in B5; this module is the platform side.
- **Objectives.** Select, size and operate vector storage for large collections and many tenants.
- **Lessons.** Index families and their memory and update costs; sharding and replication; multi-tenancy
  strategies (shared index with filters, per-tenant index, hybrid); filtering and permission metadata;
  capacity planning; backup, restore and migration; consistency and freshness of updates; benchmarking recall and
  latency; monitoring; cost trade-offs; choosing between a dedicated store and an extension of a database.
- **Concepts and depth.** Tenancy choice drives cost and isolation; recall is measured against exact search;
  updates and deletes have costs that index choice changes.
- **Exercises.** Choose a tenancy model for 5,000 tenants of very different sizes; plan a restore drill.
- **Scenario.** One large tenant dominates memory and latency (fictional, labelled).
- **Tools (by kind).** A vector store; a benchmarking tool; monitoring; backup tooling.
- **Project.** A capacity and tenancy plan with a benchmark on a sample dataset and a restore drill.
- **Interview.** How you size a vector store; tenancy options; how you measure recall at scale.
- **Assessment.** Benchmark and restore results meet the stated targets.

## D6. Hybrid search infrastructure
Builds on: F06. Adds search-engine engineering.
- **Objectives.** Build search infrastructure that combines keyword, vector and metadata retrieval with reranking.
- **Lessons.** Inverted indexes and text analysis; vector search alongside them; score fusion methods; filters
  and facets; rerankers and their latency; query pipelines (rewrite, retrieve, fuse, rerank); relevance tuning
  with judgments; synonyms, languages and stemming; serving at scale; search analytics and feedback.
- **Concepts and depth.** Exact-match needs (identifiers, codes) are why keyword search stays; fusion weights are
  tuned on judged queries; reranking cost sits in the latency budget.
- **Exercises.** Build a judged query set; compare keyword, vector and fused results; tune fusion weights.
- **Scenario.** Part numbers are not found by vector search (fictional, labelled).
- **Tools (by kind).** A search engine with vector support; a reranker; a judgment-set tool.
- **Project.** A hybrid search service with a judged evaluation set and a tuning report.
- **Interview.** Why hybrid search; how you fuse scores; how you tune relevance.
- **Assessment.** The tuned configuration beats single-method baselines on the judged set.

## D7. RAG data pipelines
Builds on: D3 to D6, F06. Integrates the data stages for RAG.
- **Objectives.** Run the end-to-end data side of RAG as a managed product: ingestion to index to freshness to deletion.
- **Lessons.** The RAG data lifecycle; incremental updates and tombstones; permission propagation from source
  systems to the index; index versioning and blue-green swaps; freshness targets and monitoring; reprocessing
  after chunking or model changes; evaluation data pipelines; cost and capacity; operational runbooks.
- **Concepts and depth.** Permissions and deletions are data-pipeline problems; a freshness service-level
  objective makes quality measurable.
- **Exercises.** Write freshness and deletion objectives; design permission propagation from two sources.
- **Scenario.** A revoked employee's documents are still retrievable (fictional, labelled).
- **Tools (by kind).** An orchestrator; change-data-capture or webhooks; a vector or search index; monitoring.
- **Project.** A RAG data pipeline with incremental sync, permission propagation, deletion and freshness monitoring.
- **Interview.** How you propagate permissions; how you handle deletions; how you measure freshness.
- **Assessment.** Deletion and revocation tests pass within the stated freshness objective.

## D8. Data quality and metadata management
Builds on: F13. Adds data-side quality for AI.
- **Objectives.** Measure and manage data quality and metadata so AI systems can rely on the data.
- **Lessons.** Quality dimensions for AI (accuracy, completeness, freshness, uniqueness, consistency, validity);
  profiling and expectations; quality in unstructured data (OCR errors, duplicates, stale pages); metadata
  design and enrichment (including model-generated metadata and its checks); data catalogues; labelling and
  annotation pipelines; quality gates in pipelines; incident handling; quality score reporting.
- **Concepts and depth.** Model-generated metadata needs validation; bad data cost compounds in retrieval and
  training; quality gates must block, not just warn, for high-impact datasets.
- **Exercises.** Define expectations for a corpus; build a gate; sample-check model-generated metadata.
- **Scenario.** Stale policy pages dominate retrieval (fictional, labelled).
- **Tools (by kind).** A data-quality framework; a catalogue; a labelling tool; dashboards.
- **Project.** A quality framework for a mixed corpus with gates, a catalogue and a quality report.
- **Interview.** How you measure quality for unstructured data; how you validate generated metadata.
- **Assessment.** Gates stop seeded bad data and the report matches a manual audit.

## D9. Data governance and lineage for AI
Builds on: F14 (governance concepts), D8. Adds engineering of governance.
- **Objectives.** Implement lineage, access control, retention and compliance for data used by AI.
- **Lessons.** Lineage from source to answer (documents, chunks, embeddings, prompts, outputs); access control
  models and propagation; classification and sensitive-data handling; retention, deletion and the right to
  erasure across derived data (chunks, vectors, caches, memory, logs, training sets); consent and purpose limits;
  audit trails; dataset and model documentation; cross-border and residency constraints; evidence for audits.
- **Concepts and depth.** Derived data must be traceable to its source or deletion is impossible; governance is a
  property of the pipeline, not a document.
- **Exercises.** Trace one answer back to its sources; design an erasure that reaches every derived copy.
- **Scenario.** A deletion request cannot be completed because embeddings are not linked to documents (fictional, labelled).
- **Tools (by kind).** A lineage tool; an access policy engine; a catalogue; audit logging.
- **Project.** A lineage and erasure implementation for an AI data pipeline, with an audit report.
- **Interview.** How you honour a deletion request across derived data; how you show where an answer came from.
- **Assessment.** An erasure drill removes the data everywhere and the audit trail proves it.

## ⏱️ D10. Streaming and real-time AI data pipelines
Builds on: F17.8, F12. Adds streaming engineering.
- **Objectives.** Build streaming pipelines for real-time AI features: fresh retrieval, event-driven agents, live features and monitoring.
- **Lessons.** Streaming fundamentals (events, ordering, time, state, exactly-once claims); change data capture
  into indexes; real-time embedding and index updates; streaming enrichment with model calls (cost and
  back-pressure); event-driven triggers for agents and workflows; windowing and aggregation for monitoring
  signals; late and out-of-order data; stream-table joins; testing and replay.
- **Concepts and depth.** Model calls are slow and costly, so stream design must decouple and batch; replayable
  logs make recovery and re-processing possible.
- **Exercises.** Design a stream that updates an index within a freshness target; handle out-of-order updates.
- **Scenario.** A burst of events overwhelms a model quota (fictional, labelled).
- **Tools (by kind).** An event log or broker; a stream processor; a vector or search index; monitoring.
- **Project.** A streaming pipeline that keeps a search index fresh and triggers an AI workflow, with a replay test.
- **Interview.** How you handle back-pressure from a model API; how you keep an index fresh in real time.
- **Assessment.** The pipeline meets freshness under burst load and recovers by replay.

## D11. Scalable AI data infrastructure
Builds on: D1 to D10, F17.14. Adds scale, cost and reliability.
- **Objectives.** Scale the platform in volume, tenants and cost, and keep it reliable and affordable.
- **Lessons.** Scaling storage, processing and serving; partitioning and compaction; cost models for storage,
  compute, embedding and search; tiering and archiving; multi-region and residency; reliability (backups,
  disaster recovery, runbooks); capacity planning; performance testing; observability of the data platform; FinOps
  for AI data workloads; platform evolution and migration.
- **Concepts and depth.** The biggest AI data costs are repeated embedding, oversized indexes and
  over-retention; scaling plans need tested recovery.
- **Exercises.** Build a cost model at 10x data; plan a disaster-recovery test; find the three biggest cost levers.
- **Scenario.** Costs triple after adding a new source (fictional, labelled).
- **Tools (by kind).** Cost and usage reporting; load generators; backup and DR tooling; dashboards.
- **Project.** A scale and cost plan with load tests, a DR drill and a cost dashboard.
- **Interview.** How you control AI data costs; how you plan for 10x; how you test recovery.
- **Assessment.** Load and recovery results meet targets and the cost model reconciles with measured usage.

---

## Track D capstone
**The data platform behind an AI product.** For a company with documents, tables and event streams: design the
platform (D1); build ingestion with quality gates and metadata (D3, D8); generate and refresh versioned
embeddings (D4); run vector and hybrid search with tenancy and permissions (D5, D6); operate the RAG data
pipeline with freshness and deletion objectives (D7); implement lineage and verified erasure (D9); add a
streaming path for fresh updates (D10); and deliver a scale, cost and recovery plan (D11). Completion: a
hidden test suite covers deletion, permission revocation, re-embedding migration and recovery from injected
faults, and the cost model matches measured usage.
