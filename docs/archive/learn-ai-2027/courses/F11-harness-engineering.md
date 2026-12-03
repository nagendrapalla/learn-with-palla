# F11. Harness Engineering (T5-07)

<p align="center">
  <strong>Archived reference — not used by the live site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/status-archived-64748b?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/site-not%20used-dc2626?style=flat-square" />
</p>

---

Foundation course 11 of 17. Tier: Standard. Levels: Advanced. Size: 13 modules, 62 lessons, 3 projects and a capstone.
Prerequisites: F07, F10, F08, Python. Recommended: F04, F13.
Program: "Learn AI in 2027" (`../README.md`). Taught once here, for every role. Backend service implementation is Track B (B8, B9).

**Goal.** A learner can build and operate the runtime around an agent: execution loop, tool execution, permissions,
state, limits, logging and replay, so that an agent can act safely, be observed, be resumed and be reproduced.

**Not taught here.** What an agent is and how to design one (F10), tool and protocol design (F07), threat classes in
depth (F14), workflow engines (F12).

## 📶 Level 1: Advanced

**Objective.** Build a working harness and test it deterministically.
**Completion list.** A learner can:
- Explain what the harness does that the model cannot
- Implement an execution loop with control points
- Execute tools in a sandbox with limits
- Enforce permissions and approvals in code
- Checkpoint, resume and replay a run
- Test the harness with a scripted model

### M1. The model is not the product
- What a harness is and what it owns
- Why safety belongs to the harness and not the prompt
- A tour of a harness: loop, tools, permissions, state, limits, logs
- Build, adapt or adopt a harness
### M2. The execution loop
- The loop and its control points
- Turn structure: model call, tool calls, results
- Concurrency inside a turn
- Cancellation and interruption
- Streaming to a user interface
### M3. Tool execution and sandboxing
- Validating tool requests in the harness
- Timeouts, output limits and resource limits
- Sandboxes: processes, containers and restricted environments
- Network, file and credential access
- Dangerous tools: shells, browsers, code execution
- Safe defaults
### M4. Permissions and approvals
- Least privilege for agents
- Allow, ask and deny policies
- Approval flows and their user experience
- Scoped, time-limited grants
- Revocation
- Policy as data
### M5. State, checkpoints and resume
- What a run's state contains
- Checkpointing at safe points
- Resuming after a crash
- Idempotent steps and duplicate side effects
- Long-running and interrupted work
### M6. Context inside the harness
- Assembling context each turn (F04)
- Compaction and summarization policy
- Tool-result handling
- Sub-agent context
- Context budgets
### M7. Budgets and circuit breakers
- Steps, tokens, time and cost limits
- Per-run, per-user and per-tenant budgets
- Circuit breakers for failing tools and providers
- Safe aborts
- Reporting budget use
### M8. Logging, traces and replay
- What to record and what not to
- Structured traces of a run
- Redaction and retention
- Replaying a run from its log
- Reproducibility with recorded model outputs
- Debugging with traces
### M9. Failure handling
- Tool failures and partial failures
- Model failures and fallbacks
- Retrying safely
- Escalating to a human
- Post-failure cleanup
### M10. Extensibility
- Hooks around tool calls and turns
- Plugins and extension points
- Policy checks as hooks
- Skills and reusable instructions
- Configuration layers: user, project, organization
### M11. Testing a harness
- Scripted and stand-in models
- Testing permissions: every unsafe action must be stopped
- Testing resume and replay
- Fault injection
- Regression suites for harness behaviour
### M12. Harness safety and security
- Prompt injection and the harness
- Secrets and credentials
- Supply chain: tools, plugins and servers
- Audit trails
- Reviewing a harness against a threat model (F14)
### M13. Advanced projects and capstone (project module)
- Project 1: A permission policy engine with allow, ask and deny rules and tests
- Project 2: A checkpoint-and-resume implementation with a crash test
- Project 3: A replay tool that reproduces a failed run from its log
- Capstone: A minimal harness around a stand-in model: loop, tool registry, sandboxed execution, permissions, budgets, checkpoints, tracing and a full test suite
