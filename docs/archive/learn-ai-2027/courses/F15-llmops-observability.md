# F15. LLMOps and AI Observability (T5-15)

<p align="center">
  <strong>Archived reference — not used by the live site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/status-archived-64748b?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/site-not%20used-dc2626?style=flat-square" />
</p>

---

Foundation course 15 of 17. Tier: Standard. Levels: Intermediate and Advanced. Size: 13 modules, 55 lessons, 5 projects and a capstone.
Prerequisites: F08, F13, basic Python. Recommended: F10, F14.
Program: "Learn AI in 2027" (`../README.md`). Taught once here, for every role. CI/CD of AI services is Track B (B10);
platform operations for data is Track D (D11); model MLOps is Track E (E10).

**Accuracy note.** Telemetry conventions for generative AI are still being standardized. The course teaches what
to capture, and keeps attribute and tool names behind an adapter and in dated lessons (see `../README.md`).

**Goal.** A learner can instrument an AI application so a bad answer can be explained, monitor quality, cost,
latency and safety in production, release changes safely, and turn production failures into tests.

**Not taught here.** Evaluation methods (F13), architecture of observability platforms at enterprise scale (F17),
classic application monitoring in general.

## 📶 Level 1: Intermediate

**Objective.** Make one AI application observable and releasable.
**Completion list.** A learner can:
- Explain what is different about operating AI systems
- Trace a request through model calls, retrievals and tools
- Choose and track the metrics that matter
- Log responsibly with sampling, redaction and retention
- Version prompts, models and indexes and release changes in stages

### M1. What is different about operating AI
- Non-determinism, silent degradation and external model changes
- Quality as an operational signal
- The operating loop: observe, evaluate, improve, release
- Roles and responsibilities
### M2. Tracing
- A trace of an AI request
- Spans for model calls, retrievals, tools and validation
- Capturing tokens, latency and cost per span
- Correlating traces with users, versions and tenants
- Reading a trace to find the slow or wrong step
- Instrumentation approaches and adapters
### M3. Metrics
- Latency: time to first token and total
- Cost per request and per user
- Error, retry and fallback rates
- Quality proxies: feedback, rule checks, sampled grading
- Safety signals: refusals, flags, policy hits
- Dashboards that answer questions
### M4. Logging responsibly
- What to log and what never to log
- Sampling strategies
- Redaction of personal data
- Retention and deletion
- Access to logs
### M5. Online evaluation and feedback
- Explicit feedback: ratings, edits, reports
- Implicit signals: retries, abandonment, copy
- Sampled grading of live traffic
- Closing the loop into test sets
- Bias in feedback
### M6. Versioning and release
- What to version: prompts, models, indexes, configurations, tools
- Release as a bundle
- Staged rollout: shadow, canary, percentage
- A/B experiments for AI changes
- Rollback across all parts
### M7. Intermediate projects (project module)
- Project 1: Add tracing to a RAG assistant and find the slowest step
- Project 2: A cost and quality dashboard with two alerts
- Project 3: A staged-release plan for a prompt change, with a rollback drill

## 📶 Level 2: Advanced

**Objective.** Run AI operations at scale and keep improving.
**Completion list.** A learner can:
- Detect drift and degradation from several causes
- Run alerting and on-call for AI incidents
- Turn production failures into regression tests systematically
- Choose observability tooling and standards sensibly

### M8. Drift and degradation
- Data drift, prompt drift, model-update drift
- Provider model changes and deprecations
- Detecting quality decline with sampled evaluation
- Seasonal and segment effects
- Responding to drift
### M9. Alerts, dashboards and on-call
- Alerting on AI signals without noise
- Service levels for AI features
- On-call runbooks for AI incidents
- Incident triage using traces
- Post-incident learning
### M10. From production failures to tests
- Capturing failing cases safely
- Labelling and adding them to test sets
- Prioritizing failures by impact
- Regression gates fed by production
- Measuring the loop's effect
### M11. Cost operations
- Attributing cost to features, tenants and users
- Cost anomalies and budgets
- Savings levers seen from operations (details in F16)
- Forecasting
### M12. Standards and tooling
- Observability standards for generative AI: what is standardized and what is experimental
- Vendor-neutral instrumentation
- Evaluating observability platforms by requirements
- Self-hosted versus hosted trade-offs
- Data privacy in observability tools
### M13. Advanced projects and capstone (project module)
- Project 4: A drift detector with a seeded model-update test
- Project 5: A failure-to-test pipeline with a measured effect
- Capstone: An observability and release setup for an AI service: traces, quality and cost dashboards, alerts, a staged release and a failure-to-test loop demonstrated end to end
