# F10. Agentic AI and Multi-Agent Systems (T5-06)

<p align="center">
  <strong>Archived reference — not used by the live site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/status-archived-64748b?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/site-not%20used-dc2626?style=flat-square" />
</p>

---

Foundation course 10 of 17. Tier: Flagship-lite. Levels: Intermediate and Advanced. Size: 17 modules, 74 lessons, 5 projects and a capstone.
Prerequisites: F03, F04, F07 (tools), F08, basic Python. Recommended: F05, F06.
Program: "Learn AI in 2027" (`../README.md`). Taught once here, for every role. T6-04 Multi-Agent Systems remains
as an advanced architect-level follow-on; the Foundation covers multi-agent systems at the level every role needs.
Service-level execution of agents is Track B (B8).

**Goal.** A learner can design, build, evaluate and constrain agents, choose the simplest structure that works
(workflow, single agent or several agents), and explain and prevent the main failure modes.

**Accuracy note.** Agent frameworks change fast. The course teaches the loop and patterns in plain code first,
and treats any framework or protocol as one implementation (see `../README.md`, accuracy register).

**Not taught here.** The runtime that executes agents safely (F11), fixed multi-step workflows (F12), tool design
and protocols (F07), evaluation methods in depth (F13).

## 📶 Level 1: Intermediate

**Objective.** Build and evaluate a single agent.
**Completion list.** A learner can:
- Define an agent precisely and tell it apart from a workflow
- Build the agent loop in plain code with tools, state and stop conditions
- Plan, replan and recover from tool errors
- Add human approval where it is needed
- Evaluate an agent on task success, trajectory and cost

### M1. What an agent is
- A model in a loop: observe, decide, act, update
- Agent versus workflow versus chatbot
- Autonomy as a dial
- What agents are good at, and where they are not worth it
- The cost of each added step
### M2. The agent loop
- A minimal loop in Python with a stand-in model
- Messages, tool calls and observations
- Termination: done, stuck and over budget
- Parallel tool calls inside a loop
- Reading a run as a trajectory
### M3. Tool use in the loop
- Choosing a tool at each step
- Reading results and deciding the next step
- Recovering from tool errors
- Tool-set design for agents (F07)
- Too many tools, too few tools
### M4. Planning
- Act-as-you-go versus plan-then-execute
- Plans as data: steps, dependencies, status
- Replanning when reality differs
- Decomposing a goal into sub-goals
- Planning and cost
### M5. State and memory in an agent
- What an agent must carry between steps
- Working state versus long-term memory (F05)
- Context across many steps (F04)
- Checkpoints and resume
### M6. Stopping and budgets
- Step, token, time and money limits
- Detecting loops and stalls
- Giving up gracefully
- What to return when stopping early
### M7. Failure modes
- Looping and drifting
- Over-confidence and premature finish
- Wrong tool, wrong arguments
- Compounding errors
- Cost blow-ups
- A failure catalogue with examples
### M8. Human in the loop
- Where humans add the most safety per minute
- Approval gates and escalation
- Asking clarifying questions
- Reviewing and correcting a trajectory
### M9. Evaluating agents
- Task success and partial credit
- Trajectory quality: unnecessary steps, wrong turns
- Cost and time per task
- Building an agent test set
- Repeated runs and variance
- Debugging by replaying a run
### M10. Intermediate projects (project module)
- Project 1: A research agent with three tools, a step budget and an approval gate
- Project 2: The same task as a fixed workflow, compared on success and cost
- Project 3: An agent trajectory review: find the first wrong step in five failed runs

## 📶 Level 2: Advanced

**Objective.** Design multi-agent systems and agents for real products.
**Completion list.** A learner can:
- Decide when one agent is enough and when to split
- Apply the main multi-agent patterns and say what each costs
- Design delegation, communication, shared state and isolation between agents
- Evaluate a multi-agent system and diagnose its failures
- Describe how agents appear in coding, research, support and data products

### M11. Multi-agent systems: when and why
- Reasons to split: context size, specialization, parallelism, separation of duty
- Reasons not to: coordination cost and error cascades
- The default: the simplest structure that works
- Measuring whether splitting helped
### M12. Multi-agent patterns
- Orchestrator and workers
- Pipeline and hand-off chains
- Debate and critique
- Blackboard and shared workspace
- Hierarchical teams
- Choosing a pattern
### M13. Delegation and communication
- Writing a task for another agent
- Returning results: summaries and artefacts
- Message formats between agents
- Agent-to-agent protocols and when they matter (F07)
- Trust between agents
### M14. Shared state and isolation
- What agents should share and what they should not
- Shared workspaces and conflicts
- Context isolation for sub-agents (F04)
- Permissions per agent (F11)
- Consistency and ordering
### M15. Multi-agent failure and evaluation
- Coordination failures and deadlock
- Error cascades and verification
- Cost multiplication
- Evaluating a team: outcome, handoffs, cost
- Debugging a multi-agent run
### M16. Agents in products
- Coding agents: what works and the review burden
- Research and analysis agents
- Customer-support agents and escalation
- Data and operations agents
- Choosing the first agent to build
### M17. Advanced projects and capstone (project module)
- Project 4: An orchestrator-and-workers system compared with a single agent on cost and success
- Project 5: A multi-agent failure analysis with fixes
- Capstone: An agent system for one real task: structure chosen and justified, evaluation set, budget and approval design, and a measured result
