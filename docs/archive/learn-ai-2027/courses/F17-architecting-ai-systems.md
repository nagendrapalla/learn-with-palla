# F17. Architecting AI Systems (T6-01)

<p align="center">
  <strong>Archived reference — not used by the live site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/status-archived-64748b?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/site-not%20used-dc2626?style=flat-square" />
</p>

---

Foundation course 17 of 17, and the last one in the Foundation. Tier: Flagship. Levels: Intermediate and Advanced.
Size: 17 modules, 97 lessons, 9 projects and a capstone.
Prerequisites: F01 to F16 (at least F02, F03, F06, F07, F10, F13, F14, F15, F16 in full). Recommended: T3-01
Software Architecture Fundamentals.
Program: "Learn AI in 2027" (`../README.md`). Taught once here. Role tracks teach only their extra architecture
decisions (B1, C3 and C7, D1, E10).

**Relationship to Track 6.** T6-01 carries this course. T6-02 Enterprise AI Architecture, T6-03 Agentic AI
Architecture, T6-04 Multi-Agent Systems, T6-05 AI Application Design Patterns, T6-06 AI Infrastructure and
Deployment, T6-07 ADLC and T6-08 Production AI Systems stay as advanced follow-on courses for architects. This
course gives every role the general principles of all fifteen areas once. The follow-ons go deeper.

**Goal.** A learner can take a business problem to a defensible, end-to-end architecture for a production AI
system, and critique another's, judging each decision against eight quality attributes: scalability, latency,
availability, security, maintainability, cost, accuracy and operational complexity.

**Artefacts every module produces.** Architecture diagrams, component diagrams, sequence diagrams, data-flow
diagrams, deployment diagrams, architecture decision records (ADRs), a trade-off analysis, and a quality
attribute scenario (stimulus, environment, response, measure). Case studies are real, from published engineering
write-ups with sources, or fictional briefs labelled as exercises.

**Every module also has** an architecture exercise: select an approach, justify it, identify risks, and design end to end.

## 📶 Level 1: Intermediate

**Objective.** Describe, design and document an AI system's architecture.
**Completion list.** A learner can:
- Draw the component, sequence, data-flow and deployment views of an AI system
- Apply the eight quality attributes and write quality attribute scenarios
- Choose an application architecture and pattern for a product, with trade-offs
- Design retrieval and knowledge architecture for an organization
- Write ADRs that record options considered

### M1. AI system architecture fundamentals
- The layers and components of an AI system, and where the model sits
- Deterministic and probabilistic components, and what that means for design
- The eight quality attributes, with measures for AI
- Architectural styles for AI systems
- Documenting an architecture: views and diagrams
- Architecture decision records
- Quality attribute scenarios
### M2. LLM application architecture and design patterns
- The gateway and provider abstraction
- Prompt, call, validate
- Chain and router
- Assistant with state
- Batch and real-time paths
- Fallback and graceful degradation
- Guardrail layers
- A pattern-selection guide
### M3. RAG and enterprise knowledge architecture
- Knowledge-source inventory
- Ingestion topology
- Index design and multi-tenancy
- Permission-aware retrieval
- Freshness and re-indexing
- Federated versus centralized knowledge
- Quality attributes of a RAG system
### M4. Context and memory architecture
- A context service and budget policy
- Memory stores, scopes and permissions
- The compaction pipeline
- Isolation across tenants and agents
- Consistency and expiry
- Cost and latency effects
### M5. Tool integration and MCP architecture
- A tool gateway and registry
- MCP servers as integration boundaries
- Authorization and delegated identity
- Governing a tool catalogue
- Rate limiting and quotas
- Versioning tools and specifications
### M6. Intermediate projects (project module)
- Project 1: An architecture overview and three ADRs for an AI assistant
- Project 2: A pattern-selection document with sequence diagrams for four product briefs
- Project 3: An enterprise knowledge architecture with a permission model
- Project 4: A context-and-memory architecture with a data-flow diagram

## 📶 Level 2: Advanced

**Objective.** Design agentic, distributed, secure, reliable, operable and governed systems.
**Completion list.** A learner can:
- Design agent and multi-agent architectures with autonomy levels and containment
- Apply distributed and event-driven design to AI components
- Place security controls on trust boundaries
- Design for failure, recovery and resilience
- Build evaluation, observability and release into the architecture
- Choose hosting and infrastructure and plan for scale and cost
- Fit AI into an enterprise with governance

### M7. Agentic and multi-agent architecture
- Autonomy levels and where to stop
- Single versus multi-agent topology
- Orchestration and delegation
- Shared state and isolation
- Human oversight points
- Failure containment
- Cost control
### M8. AI data architecture and ingestion pipelines
- Data products for AI
- Batch versus streaming ingestion
- Document and structured-data paths
- Vector and keyword stores in the architecture
- Lineage and provenance
- Feedback data
### M9. Distributed and event-driven AI systems
- Synchronous versus asynchronous model calls
- Queues, events and back-pressure
- Idempotency and the limits of exactly-once
- Consistency of memory and indexes
- Timeouts and partial failure
- Multi-region and data location
### M10. AI security and trust-boundary architecture
- Trust boundaries in AI systems
- Identity for users, services and agents
- Data classification and flow control
- Policy enforcement points
- Secrets and keys
- Audit and non-repudiation
- Secure defaults
### M11. Reliability, resilience and failure recovery
- Failure modes of models, retrieval, tools and agents
- Timeouts, retries and circuit breakers
- Graceful degradation
- Redundancy across providers
- Recovery objectives
- Fault-injection and chaos testing
### M12. AI evaluation and quality architecture
- Evaluation as a component
- Test-set pipelines
- Release gates
- Online experiment infrastructure
- Quality attribute scenarios for accuracy
- Human review workflows
### M13. Observability and LLMOps architecture
- The telemetry pipeline and storage
- Versioning and release architecture
- Configuration and rollout
- Cost attribution
- Incident tooling
- Status of AI telemetry standards
### M14. Model hosting, deployment and infrastructure
- Build, buy or host
- Serving architectures and scaling
- Hardware and capacity planning, as concepts
- Latency and throughput targets
- Data residency and privacy constraints
- Deployment topologies
- Release engineering for models
### M15. AI scalability, performance and cost optimization
- Capacity and load models
- Caching tiers
- Batching and queueing
- Model routing at scale
- Cost-per-request budgets
- Degradation under load
### M16. Enterprise AI integration and governance
- AI platform teams versus product teams
- Integration with existing systems and data
- Operating model and ownership
- Governance and approval flow
- Vendor and portfolio management
- Adoption and change
### M17. Advanced projects and capstone (project module)
- Project 5: An agent-system architecture with sequence diagrams and a risk register
- Project 6: A security architecture with a threat-to-control table
- Project 7: A resilience design with fault-injection scenarios
- Project 8: A hosting decision record with a deployment diagram
- Project 9: An enterprise AI integration blueprint
- Capstone: An end-to-end architecture package for a case brief: all five diagram kinds, at least five ADRs with alternatives, a trade-off analysis against the eight attributes, a risk register, a cost model, an evaluation and release plan, and a presentation to non-technical stakeholders
