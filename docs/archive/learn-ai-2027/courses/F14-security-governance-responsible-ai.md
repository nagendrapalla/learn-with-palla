# F14. AI Security, Governance and Responsible AI (T5-09)

<p align="center">
  <strong>Archived reference — not used by the live site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/status-archived-64748b?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/site-not%20used-dc2626?style=flat-square" />
</p>

---

Foundation course 14 of 17. Tier: Standard. Levels: Beginner to Advanced. Size: 19 modules, 87 lessons, 8 projects and a capstone.
Prerequisites: F03 Levels 1 and 2, F07 (tools). Recommended: F10, F11.
Program: "Learn AI in 2027" (`../README.md`). Taught once here, for every role. Backend implementation is Track B (B9);
data governance and lineage is Track D (D9); bias measurement for models is Track E (E11).

**Accuracy note.** Threat lists, standards and regulation change. The course teaches threat **classes** and the
structure of governance frameworks. It cites the current OWASP lists by year, and keeps dated regulatory facts in
short, replaceable lessons that state the date they were checked (see `../README.md`, accuracy register).

**Goal.** A learner can threat-model an AI system, apply controls against the main threat classes, set up
governance (risk assessment, policy, documentation, approval, audit), and address fairness, privacy and
transparency in design.

**Not taught here.** General application security (T8-05), the harness that enforces policy (F11), evaluation
mechanics (F13), legal advice (the course teaches structure, not legal conclusions).

## 📶 Level 1: Beginner

**Objective.** Recognize the main threats to LLM applications and apply basic defences.
**Completion list.** A learner can:
- Draw a trust-boundary diagram for an AI system
- Explain direct and indirect prompt injection and why prompting alone cannot prevent it
- Prevent sensitive-data disclosure in prompts, outputs and logs
- Limit what an agent can do (excessive agency)
- Treat model output as untrusted input

### M1. Threat modelling an AI system
- Assets, actors and trust boundaries
- What is different about AI threat models
- Drawing a data-flow diagram with boundaries
- Listing threats by class
- Prioritizing by impact and likelihood
### M2. Prompt injection
- Direct injection
- Indirect injection through documents, web pages and tools
- What injection can achieve
- Why instructions in a prompt cannot fully stop it
- Layered defences: structure, privilege, validation and human checks
- Testing for injection
### M3. Sensitive information disclosure
- What can leak: prompts, memory, documents, personal data
- System-prompt leakage and what it implies
- Leakage through logs, caches and summaries
- Data minimization in prompts
- Output filtering and its limits
### M4. Excessive agency
- Agents with too much authority
- Least privilege for tools and data
- Human approval for impactful actions
- Rate and scope limits
- Designing for the failure of the model's judgement
### M5. Insecure output handling
- Model output as untrusted input
- Rendering, execution and injection into downstream systems
- Validation, escaping and sandboxing
- Links, code and markup in outputs
- Safe handling checklist
### M6. Beginner projects (project module)
- Project 1: A threat model for a support assistant, with a data-flow diagram
- Project 2: An injection test set with results
- Project 3: A privacy review of one assistant's prompts, memory and logs

## 📶 Level 2: Intermediate

**Objective.** Build layered defences and cover privacy, fairness and transparency.
**Completion list.** A learner can:
- Assess data and supply-chain risks for models, tools and data
- Design guardrails for inputs, outputs and actions, and state their limits
- Manage identity, secrets and access for agents
- Run a red-team exercise
- Apply privacy, fairness and transparency practices in design

### M7. Data and supply-chain risks
- Poisoned training and retrieval data
- Model and dependency provenance
- Third-party tools, servers and plugins
- Model and data licences
- Reviewing a component before use
### M8. Guardrails
- Input, output and action guardrails
- Classifiers, rules and model-based checks
- Policy engines
- False positives and false negatives
- Guardrails and user experience
- Testing guardrails
### M9. Identity, secrets and access for agents
- Whose authority does an agent use
- Delegated and scoped credentials
- Secrets handling
- Audit of agent actions
- Tenant isolation
### M10. Abuse and cost attacks
- Denial of service and cost exhaustion
- Scraping and extraction of models and data
- Abuse monitoring
- Rate limiting and quotas
- Incident signals
### M11. Red teaming
- Goals and scope of a red team
- Attack techniques, by class
- Running an exercise
- Recording and reproducing findings
- Turning findings into fixes and tests
- Automated red teaming and its limits
### M12. Privacy and data protection
- Personal data in prompts, memory, logs and training
- Purpose limitation and minimization
- Consent and user rights
- Retention and deletion
- Privacy by design
- Privacy impact assessment
### M13. Fairness and bias
- Where bias comes from in AI applications
- Measuring disparity across groups
- Mitigation options in applications
- Trade-offs and decisions with stakeholders
- Documenting findings
### M14. Transparency and explanation
- Telling users they are dealing with AI
- Explaining outputs and their limits
- Documentation: system and model cards
- User control and recourse
- Content provenance
### M15. Intermediate projects (project module)
- Project 4: A guardrail design with test results and stated limits
- Project 5: A red-team report on a sample assistant
- Project 6: A fairness assessment for a small decision-support feature

## 📶 Level 3: Advanced

**Objective.** Run AI governance and respond to incidents.
**Completion list.** A learner can:
- Use risk-management and management-system frameworks to structure governance
- Explain the risk-based structure of current AI regulation and how it reaches engineering work
- Respond to and learn from an AI incident

### M16. Governance frameworks
- Why governance, and who owns it
- Risk management frameworks for AI, as a structure
- Management-system standards for AI, as a structure
- Inventories, risk tiers and approval flows
- Policies and standards that engineers can follow
- Evidence and audit
### M17. Regulation: structure, not dates
- The risk-based approach to regulating AI
- Obligations by role: provider, deployer, user
- Documentation and transparency duties, in outline
- Sector rules that meet AI
- Keeping up: tracking change (with a dated, replaceable status lesson)
- Turning a requirement into an engineering task
### M18. Incident response for AI
- What an AI incident is
- Detection and triage
- Containment: switching off features, models and tools
- Communication and disclosure
- Post-incident review
- Building incident learning into evaluation
### M19. Advanced projects and capstone (project module)
- Project 7: A model-use policy and an approval flow for new AI use cases
- Project 8: An incident-response runbook with a tabletop exercise
- Capstone: A security and governance pack for one AI system: threat model, tested mitigations, risk assessment, policy, documentation, and an incident plan
