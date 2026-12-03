# F07. Tool Engineering, Function Calling and MCP (T5-05)

<p align="center">
  <strong>Archived reference — not used by the live site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/status-archived-64748b?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/site-not%20used-dc2626?style=flat-square" />
</p>

---

Foundation course 7 of 17. Tier: Standard. Levels: Beginner to Advanced. Size: 15 modules, 71 lessons, 5 projects and a capstone.
Prerequisites: F03 Levels 1 and 2, basic Python (and HTTP/JSON). Recommended: F04.
Program: "Learn AI in 2027" (`../README.md`). Taught once here, for every role. Backend security implementation: Track B (B9).

**Goal.** A learner can design tools a model uses reliably, implement function calling safely, explain and use the
Model Context Protocol, and evaluate tool use.

**Accuracy note.** MCP and agent-to-agent protocols are versioned, evolving open standards. Protocol concepts
are stable and taught first. Version-specific behaviour is isolated in short lessons that state the version they
were checked against (see the accuracy register in `../README.md`).

**Not taught here.** The agent loop (F10), the harness that runs tools (F11), securing tools in a backend (B9),
threat classes in depth (F14).

## 📶 Level 1: Beginner

**Objective.** Give a model one tool, correctly.
**Completion list.** A learner can:
- Explain why models need tools and what function calling is
- Describe the request-execute-return cycle and who does what
- Write a tool definition a model uses correctly
- Return results and errors a model can act on

### M1. Why models need tools
- What a model cannot do alone: current data, actions, exact computation
- Reading, acting and computing tools
- Tools versus retrieval versus code execution
- The shape of a tool-using exchange
### M2. The function-calling pattern
- The model requests; the application executes
- Declaring tools to a model
- Parsing a tool request and validating it
- Returning the result and continuing
- Parallel and sequential tool calls
- A complete loop in Python with a stand-in model
### M3. Designing a tool
- One purpose per tool
- Names and descriptions a model understands
- Parameters: types, enums, defaults and limits
- Examples in descriptions
- Common design mistakes
- Testing a tool description by what the model does with it
### M4. Results and errors
- Result shape: what to return and how much
- Errors a model can recover from
- Partial results and pagination
- Sensitive data in results
- Idempotency and retries
### M5. Beginner projects (project module)
- Project 1: A weather-and-calendar assistant with two tools
- Project 2: Rewrite five poor tool descriptions and measure the difference
- Project 3: A calculator tool with strict validation and clear errors

## 📶 Level 2: Intermediate

**Objective.** Run many tools safely, and use MCP.
**Completion list.** A learner can:
- Select among many tools and keep tool sets small and clear
- Execute tools with validation, limits and timeouts
- Explain MCP's architecture and primitives
- Build and test a simple MCP server and client
- Explain MCP authorization and trust

### M6. Many tools
- Tool-set size and its effect on accuracy
- Grouping, namespacing and loading tools on demand
- Routing to a tool subset
- Tool choice instructions
- Detecting wrong-tool calls
### M7. Safe execution
- Validating arguments in code, not in the prompt
- Limits: time, size, rate and cost
- Idempotency, retries and side effects
- Sandboxes for risky tools
- Approval for high-impact actions
- Logging tool calls
### M8. MCP concepts and architecture
- The problem MCP solves: many models, many tools
- Hosts, clients and servers
- Transports and the connection lifecycle
- Capabilities and negotiation
- Specification versions and what changes between them
- How MCP relates to plain function calling
### M9. MCP primitives
- Tools: exposing actions
- Resources: exposing data
- Prompts: exposing reusable instructions
- Client features: sampling, roots and elicitation, as concepts
- Choosing which primitive to use
- Extensions and what is still experimental
### M10. Building MCP servers and clients
- A minimal server in Python
- Designing a server's tools and resources
- Testing a server without a model
- A client that connects, lists and calls
- Packaging, versioning and documenting a server
- Debugging a session
### M11. MCP authorization and trust
- Who is calling, and with what rights
- Authorization flows in the specification, as concepts
- Scopes and least privilege
- Trusting third-party servers
- Tool poisoning and malicious descriptions
- Reviewing a server before using it
### M12. Other protocols
- Agent-to-agent protocols and how they differ from tool protocols
- When you need each
- Interoperability and its limits
- A short guide to reading a specification

## 📶 Level 3: Advanced

**Objective.** Evaluate, govern and scale a tool ecosystem.
**Completion list.** A learner can:
- Measure tool-selection and tool-use accuracy
- Govern a catalogue of tools across a team
- Design tool layers for an organization

### M13. Evaluating tool use
- What to measure: selection, arguments, outcome
- Building a tool-use test set
- Grading tool trajectories
- Regression tests when tools or models change
- Cost and latency of tool use
### M14. Tool ecosystems and governance
- A tool registry and gateway
- Ownership, review and deprecation
- Versioning tools without breaking users
- Quotas, audit and chargeback
- Security review checklist for a tool
- Internal and third-party servers
### M15. Advanced projects and capstone (project module)
- Project 4: An MCP server with three tools and a resource, with a tool-selection test set
- Project 5: A tool registry design with versioning and review rules
- Capstone: A tool layer for an assistant: designed tools, a server, validation, authorization, an evaluation set and a governance note
