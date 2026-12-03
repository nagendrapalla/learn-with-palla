# F05. Memory Engineering (T5-13)

<p align="center">
  <strong>Archived reference — not used by the live site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/status-archived-64748b?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/site-not%20used-dc2626?style=flat-square" />
</p>

---

Foundation course 5 of 17. Tier: Standard. Levels: Intermediate and Advanced. Size: 10 modules, 49 lessons, 4 projects and a capstone.
Prerequisites: F04 (Context Engineering), F06 (RAG) recommended. Basic Python for the code modules.
Program: "Learn AI in 2027" (`../README.md`). Taught once here, for every role. Backend implementation of
conversation persistence is Track B (B6).

**Goal.** A learner can design an AI system's memory as four policies (write, store, recall, forget): what is
remembered, how it is kept, when it comes back, and when it is removed, with privacy, cost and correctness under control.

**Not taught here.** Context assembly for a single request (F04), the retrieval machinery (F06), the agent loop
(F10), storage engineering for conversations in a backend service (B6).

## 📶 Level 1: Intermediate

**Objective.** Understand kinds of memory and design a working memory layer.
**Completion list.** A learner can:
- Distinguish working, session, long-term, episodic, semantic and procedural memory
- Decide what deserves to be remembered and write the rule for it
- Choose a storage design for a kind of memory
- Design recall that returns the right items at the right time
- Handle updates and contradictions

### M1. Kinds of memory
- Why a model has no memory by itself
- Working memory and the context window
- Session memory: what lasts through a conversation
- Long-term memory: what lasts between sessions
- Episodic, semantic and procedural memory, with examples
- Memory is four policies: write, store, recall, forget

### M2. Writing memories
- What deserves to be remembered
- Extracting memories from conversations and events
- Scoring importance and confidence
- Writing in a form that recalls well
- Provenance: where a memory came from
- Writing too much: the cost of remembering everything

### M3. Storing memory
- Plain records and structured profiles
- Summaries as memory
- Vector stores for semantic recall
- Graphs for relationships
- Choosing among them for a task
- Versioning memory entries

### M4. Recall
- When to recall: every turn, on demand, or triggered
- Recall queries: what to search with
- Ranking recalled items: relevance, recency, importance
- How many items, and in what form
- Recall that the model can use: formatting for the context
- Recall failure modes

### M5. Updating and forgetting
- Contradictions: new facts that replace old ones
- Merging and deduplicating memories
- Decay and expiry
- User-requested deletion: "forget this"
- Deletion across derived copies: summaries, indexes, caches
- Keeping an audit trail without keeping the data

### M6. Intermediate projects (project module)
- Project 1: The four policies for a tutoring assistant, written and justified
- Project 2: A memory layer with write, recall and forget, and a test set
- Project 3: A contradiction-handling rule set with tests

## 📶 Level 2: Advanced

**Objective.** Run memory for many users and agents, safely and affordably.
**Completion list.** A learner can:
- Scope memory per user, team, task and agent, with permissions
- Protect memory against privacy leaks and poisoning
- Evaluate memory quality with tests
- Operate memory: cost, scale and migration

### M7. Scopes, privacy and permissions
- Memory scopes: user, team, organization, task, agent
- Who may read and write each scope
- Personal data in memory: consent, purpose and minimization
- Memory in multi-tenant systems
- Memory and legal duties: access, correction, erasure
- A memory privacy review

### M8. Memory for agents and assistants
- State versus memory in an agent
- Learning from experience: storing what worked
- Procedural memory: reusable skills and instructions
- Shared memory between agents
- Reflection: turning history into lessons, and its risks
- Memory in long-running personal assistants

### M9. Evaluating and operating memory
- Evaluating recall: did the right thing come back
- Evaluating writes: did the right thing get stored
- Detecting stale and wrong memories
- Poisoning: malicious or mistaken memories, and defences
- Cost and growth: keeping the store bounded
- Migrating memory when models, embeddings or schemas change
- Observability for memory

### M10. Advanced projects and capstone (project module)
- Project 4: A scoped, permissioned memory service with a privacy test suite
- Capstone: A memory layer for a personal assistant, with all four policies, evaluation, deletion drills and a cost report
