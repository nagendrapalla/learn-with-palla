# F12. Workflow Orchestration (T5-11)

<p align="center">
  <strong>Archived reference — not used by the live site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/status-archived-64748b?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/site-not%20used-dc2626?style=flat-square" />
</p>

---

Foundation course 12 of 17. Tier: Standard. Levels: Intermediate and Advanced. Size: 13 modules, 52 lessons, 5 projects and a capstone.
Prerequisites: F03 (chains), F08, Python. Recommended: F10.
Program: "Learn AI in 2027" (`../README.md`). Taught once here, for every role. Service-level implementation is Track B (B4, B8);
event streaming for data is Track D (D10).

**Goal.** A learner can model an AI process as a workflow, build it so it survives crashes and unreliable steps,
include human steps, and operate and evolve it.

**Not taught here.** Open-ended agents (F10), the agent runtime (F11), distributed-systems theory in general (T3-08, T2-07).

## 📶 Level 1: Intermediate

**Objective.** Build a reliable multi-step AI workflow.
**Completion list.** A learner can:
- Choose between a workflow and an agent for a task
- Model a process with sequence, branches, loops and parallel work
- Pass state between steps cleanly
- Make steps idempotent and add retries and timeouts
- Add a human approval step

### M1. Workflow or agent
- Predictable structure with model-powered steps
- When a workflow beats an agent, and the reverse
- Hybrid designs
- A decision guide
### M2. Workflow shapes
- Sequence and chain
- Branch and route
- Fan-out and fan-in
- Loops with limits
- Waiting and joining
- Drawing a workflow
### M3. State and data passing
- What each step reads and writes
- Typed handoffs between steps
- Large payloads: references instead of copies
- Keeping state small and inspectable
### M4. Retries, timeouts and idempotency
- Why every step needs a failure plan
- Retries with backoff
- Timeouts per step
- Idempotency keys and safe retries
- Poison inputs and dead letters
### M5. Human steps
- Approvals and reviews as workflow steps
- Waiting for people: hours and days
- Escalation and timeouts for humans
- Presenting work for review
### M6. Intermediate projects (project module)
- Project 1: A document-review workflow with parallel extraction and a human approval
- Project 2: A fault-injection suite for a workflow
- Project 3: A workflow-versus-agent comparison on one task

## 📶 Level 2: Advanced

**Objective.** Run workflows durably, at scale and over time.
**Completion list.** A learner can:
- Explain durable execution and choose an approach
- Compensate for steps that cannot be undone
- Handle concurrency, rate limits and back-pressure with model APIs
- Observe, test, version and migrate workflows

### M7. Durable execution
- Surviving crashes and restarts
- Event-sourced and checkpoint-based designs
- Determinism requirements and pitfalls
- Long-running workflows: days and weeks
- Choosing an approach
### M8. Compensation and rollback
- Steps that cannot be undone
- Sagas and compensating actions
- Partial failure design
- Testing compensation
### M9. Events, triggers and scheduling
- Event-driven workflows
- Schedules and cron-like triggers
- Webhooks and callbacks
- Deduplicating triggers
- Backfills and replays
### M10. Concurrency, rate limits and back-pressure
- Model-API rate limits and quotas
- Concurrency control and fair scheduling
- Queues and back-pressure
- Cost control in fan-out workflows
- Priorities
### M11. Observability, testing and versioning
- Runs, steps and costs in a trace
- Testing workflows with stand-in models
- Versioning a workflow while runs are in flight
- Migrating long-running workflows
- Debugging a stuck run
### M12. Orchestration approaches compared
- Code-defined workflows
- Graph and visual workflows
- Durable-execution engines
- Queue-and-worker designs
- Choosing by requirements
### M13. Advanced projects and capstone (project module)
- Project 4: A durable workflow with a crash-recovery test
- Project 5: A saga with compensation for a multi-system operation
- Capstone: An AI-assisted business process (intake, extraction, review, action) built as a durable workflow with human steps, observability and a fault-injection report
