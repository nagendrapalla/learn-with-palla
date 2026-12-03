# F04. Context Engineering (T5-10)

<p align="center">
  <strong>Archived reference — not used by the live site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/status-archived-64748b?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/site-not%20used-dc2626?style=flat-square" />
</p>

---

Foundation course 4 of 17. Tier: Standard. Levels: Intermediate and Advanced. Size: 12 modules, 56 lessons, 5 projects and a capstone.
Prerequisites: F02, F03 (Levels 1 and 2). Basic Python for the code modules. Recommended: F06.
Program: "Learn AI in 2027" (`../README.md`). Taught once here, for every role.

**Goal.** A learner can design everything that enters a model's context window for a task: what to include, in
what order, at what detail, with what budget, and kept apart from what must not mix.

**Not taught here.** Writing a single prompt (F03), memory across sessions (F05), the retrieval machinery (F06),
the agent loop (F10). This course owns the **assembly** of context, and uses those courses as inputs.

## 📶 Level 1: Intermediate

**Objective.** Treat context as a designed artefact, and build and budget it.
**Completion list.** A learner can:
- Break any context into parts and say what each part is for
- Allocate a token budget across the parts and justify it
- Select and order content using relevance, recency, authority and cost
- Compact a long history or a large tool output without losing what matters
- Test a context design against a measured result

### M1. Context as a designed artefact
- From prompts to context: what changes when an application builds the input
- Why the context is the only thing a model sees
- Context as a limited, costly resource
- The context failure catalogue: too much, too little, stale, conflicting, poisoned
- A first design: one task, one context

### M2. The anatomy of a context
- The system layer: role, rules, policies
- The task layer: the request and its parameters
- The evidence layer: retrieved documents, data, tool results
- The history layer: earlier turns and decisions
- The scratch layer: working notes and plans
- Drawing a context map for a real task

### M3. Budgets
- Counting what you send: tokens by part
- Setting a budget: how much for each part
- What to cut first, second and never
- Variable budgets: tasks that need more evidence than history
- Budgets and cost: the money link
- Enforcing a budget in code

### M4. Selecting content
- Relevance: how to decide what belongs
- Recency and authority: when newer or official content wins
- Diversity: avoiding five copies of one fact
- Cost-aware selection: value per token
- Conflicting sources: what the model should be told
- Selection rules you can test

### M5. Ordering and formatting
- Position effects: what is observed and how to test for them
- Labelled sections and delimiters
- Formatting evidence: quotes, tables, identifiers
- Putting instructions where they are followed
- Format cost: when structure helps and when it wastes tokens

### M6. Intermediate projects (project module)
- Project 1: A context map and budget table for a question-answering assistant
- Project 2: A context assembler that selects, orders and budgets, with before-and-after measurements
- Project 3: An ablation study: remove each part and measure the effect

## 📶 Level 2: Advanced

**Objective.** Engineer context for long-running, tool-using and multi-user systems.
**Completion list.** A learner can:
- Compact histories and tool outputs with known failure modes understood
- Isolate context across users, tenants and sub-agents
- Detect and handle stale, poisoned and conflicting context
- Cost and speed up context with caching and structure
- Debug a failing context from a trace

### M7. Compaction and summarization
- Why compaction is lossy, and what is lost
- Truncation, rolling windows and summaries compared
- Hierarchical summaries
- What to keep verbatim: decisions, constraints, identifiers
- Checking a summary against the original
- Compaction triggers and cost

### M8. Tool results as context
- Large outputs: trimming, paging and returning handles
- Structured results a model can use
- Errors as context
- Result caching and reuse
- Deciding what a tool result should look like

### M9. Isolation and trust in context
- Separating users, tenants and tasks
- Instructions versus data: keeping untrusted text from acting as instructions
- Context for sub-agents: what to share and what to withhold
- Leakage paths: logs, caches, memory, summaries
- A context isolation policy

### M10. Long-running tasks and agents
- Context across many steps
- Working notes and plans that survive compaction
- Handoffs between agents and sessions
- Context checkpoints and resume
- Drift: when the context stops matching the task
- Cost and latency over a long run

### M11. Testing, debugging and operating contexts
- Measuring a context design: metrics and test sets
- Reading a trace to find the context bug
- Stale and poisoned context: detection and recovery
- Context regression tests
- Caching and prefix reuse: designing for it
- Context at scale: cost, latency and monitoring

### M12. Advanced projects and capstone (project module)
- Project 4: A compaction pipeline with measured loss and a keep-verbatim rule set
- Project 5: A context isolation policy for a multi-tenant assistant, with leakage tests
- Capstone: A context service for a long-running assistant (assemble, budget, compact, isolate, test) with a measured improvement report
