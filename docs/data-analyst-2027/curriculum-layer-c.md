# Layer C: AI applications for data analysts (Modules 10 to 13)

<p align="center">
  <strong>Part of the 2027 data analyst curriculum plan.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/plan-analyst%202027-16a34a?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/mix-80%25%20practice-0ea5e9?style=flat-square" />
</p>

---

Weeks 19 to 22, 60 hours. Practice: **25 AI analytics challenges** (AI-001 to AI-025), plus the AI-assisted exercises already inside Modules 02 to 07.

Layer C teaches **only the practical analyst applications** and reuses Layer B. It does not re-teach prompting, tokens, hallucination or security basics.
Where the platform's *AI for Data Analysts* track (T9-02) already covers an idea in depth, this layer is the hands-on, job-focused version, and the
mapping is stated so the two never drift apart.

**The one rule of Layer C: validate.** Every challenge ends with a validation step. A learner does not use an AI-produced query, number, chart or insight until they
have reconciled it, recomputed it, tested it or compared it with an independent method.

---

## 📦 Module 10: AI-Powered SQL Analytics
Week 19, 15 hours. Challenges AI-001 to AI-006. Builds on Module 03. Maps to T9-02 modules C1 and C2.

**Learning objectives.** Generate SQL from natural language with schema awareness; use AI for joins and window functions; debug SQL with AI; get optimization suggestions and check them; validate queries; run SQL securely.

**Minimal theory.** What a schema-aware prompt contains (tables, columns, keys, sample rows, business definitions); why a read-only database role, not a prompt, is what makes execution safe.

**Lessons**
1. *Natural-language-to-SQL with the schema in context.* AI-001, AI-002.
2. *AI-assisted joins and window functions.* AI-003.
3. *Debugging and optimization with AI.* AI-004.
4. *Validating generated SQL (row counts, reconciliation, invariants).* AI-005.
5. *Secure execution: read-only roles, row limits, allow-lists.* AI-006 and the project session.

**Business scenarios.** A manager asks a question in plain English; a junior analyst inherits a 300-line query.
**AI-assisted exercises.** All of them. Typical: give the assistant the ShopNova schema and ask for monthly revenue by category, then find the double-counted join it produced.
**Mini-project.** *A safe text-to-SQL assistant* (ShopNova): a prompt with schema context, a validation function (parse, allow-list, row limit), a read-only role, and a 20-question test set with measured accuracy and zero unsafe executions.
**Assessment.** A 90-minute practical: five questions answered with AI, each with a validation note, and one seeded wrong query to catch. Pass mark 70 percent.
**Deliverables.** The assistant (a script or notebook), its test set and accuracy table, a security note.

## 📦 Module 11: AI-Powered Python Analytics
Week 20, 15 hours. Challenges AI-007 to AI-012. Builds on Module 04. Maps to T9-02 modules C1 and C5.

**Learning objectives.** Profile and explore data with AI help; get cleaning suggestions and apply them safely; generate and review Pandas code; get visualization recommendations; investigate anomalies; check statistical interpretations; validate code.

**Minimal theory.** The usual ways AI-written Pandas goes wrong (wrong grain, silent type coercion, double counting after a merge); why every cleaning step needs an assertion.

**Lessons**
1. *AI-assisted profiling and exploration.* AI-007, AI-008.
2. *Cleaning assistance with assertions.* AI-009.
3. *Pandas code generation and review.* AI-010.
4. *Visualization recommendations and anomaly investigation.* AI-011.
5. *Statistical interpretation checks; code validation.* AI-012 and the project session.

**Business scenarios.** A new dataset arrives with no documentation; a KPI jumps and nobody knows why.
**AI-assisted exercises.** All. Typical: let an assistant profile LeadForge, then prove which of its five "insights" are real by recomputing them.
**Mini-project.** *AI-assisted EDA with a validation log* (LeadForge): an exploration notebook where each AI suggestion is logged as accepted, changed or rejected with the evidence.
**Assessment.** A 2-hour practical: an AI-assisted analysis on an unseen dataset, with a validation log. Pass mark 70 percent.
**Deliverables.** The notebook, the validation log, a one-page summary with the insights that survived.

## 📦 Module 12: AI-Powered Business Intelligence
Week 21, 15 hours. Challenges AI-013 to AI-017. Builds on Module 06. Maps to T9-02 modules C3, C4 and C7.

**Learning objectives.** Use conversational BI; get AI help with DAX and check it; ask business questions in natural language over a semantic model; produce AI summaries and insights; build a semantic model that makes AI answers consistent; validate every business insight.

**Minimal theory.** Why a governed semantic model is the lever on AI accuracy; why "why did this move?" needs a decomposition, not a story.
**Tool note.** Copilot-style features inside BI tools are paid and change quickly. **Verify** at authoring. Each challenge has a free route: export the model's measure definitions and sample data and use a general assistant.

**Lessons**
1. *Conversational BI and natural-language questions.* AI-013.
2. *AI-assisted DAX with tests.* AI-014.
3. *Semantic models and measure descriptions.* AI-015.
4. *AI-generated summaries and automated insights.* AI-016.
5. *Validating business insights.* AI-017 and the project session.

**Business scenarios.** "Why did revenue fall in March?"; two dashboards that disagree.
**AI-assisted exercises.** All. Typical: write the semantic description of ten measures, then measure whether the assistant answers 20 questions more accurately with the descriptions than without.
**Mini-project.** *Conversational BI over a semantic model* (ShopNova): a documented measure set, a question set, an accuracy comparison with and without descriptions, and a validation note for each insight.
**Assessment.** A 90-minute practical: improve a semantic model and show the effect on 15 questions. Pass mark 70 percent.
**Deliverables.** The semantic model documentation, the question set and results, an insight-validation checklist.

## 📦 Module 13: AI Agents for Data Analytics
Week 22, 15 hours. Challenges AI-018 to AI-025. Builds on Modules 03, 04 and 09. Maps to T9-02 modules C6 and C9, and the introductory lessons of AI Agents (T5-06).

**Keep it introductory and practical.** This is not an AI engineering course. A learner builds one small, controlled agent and learns to evaluate and constrain it.

**Learning objectives.** Explain what an agent is (a model in a loop with tools); use function calling; build a multi-step analytical workflow; apply RAG at a fundamentals level (retrieve definitions and documents, then answer with citations); connect an agent to a database and to Python safely; automate a report; add human approval; evaluate and monitor an agent; control execution.

**Minimal theory.** The agent loop in one diagram; the tool-call cycle; why retrieval needs a test; why approval and limits are the safety, not the prompt.

**Lessons**
1. *Agents, tools and function calling.* AI-018, AI-019.
2. *A multi-step analytical workflow.* AI-020.
3. *RAG fundamentals for analysts (metric definitions, data dictionary).* AI-021.
4. *Connecting an agent to a database and to Python, with controls.* AI-022, AI-023.
5. *Automated reporting with human approval.* AI-024.
6. *Evaluating and monitoring an agent.* AI-025 and the project session.

**Business scenarios.** A Monday-morning KPI report assembled automatically; a manager asks a data question at any hour.
**AI-assisted exercises.** All. Typical: give an agent a read-only SQL tool and a Python tool, then try to make it break its limits and fix what you find.
**Mini-project.** *A reporting agent with an approval step* (TrustBank): the agent reads data through a read-only tool, drafts a weekly report with checked numbers, and waits for a person's approval, with a 15-case evaluation and a log of every tool call.
**Assessment.** A 90-minute practical: harden a given agent against three seeded problems (an unsafe query, an invented number, a skipped approval). Pass mark 70 percent.
**Deliverables.** The agent, its evaluation set and results, a controls and monitoring note.
