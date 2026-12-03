# AI analytics challenges (AI-001 to AI-025)

<p align="center">
  <strong>Learner exercise bank for the analyst curriculum.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/audience-learners-0ea5e9?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/type-exercises-16a34a?style=flat-square" />
</p>

---

Every challenge is **AI-assisted and ends in validation**. The learner states what they checked before trusting the output. All data is synthetic. The AI tool is any general assistant (vendor-neutral). Where a BI or spreadsheet product has a built-in assistant, there is also a free route using a general assistant on an exported sample. Solutions: [../instructor/ai-analytics.md](../instructor/ai-analytics.md).

| ID | Title | Level | Dataset | Task and business context | Expected output | Skills | Acceptance criteria | Hint |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| AI-001 | Plain English to SQL | B · AI | ShopNova | A manager asks "monthly revenue by category". Generate the SQL with the schema in the prompt | A working query and a validation note | NL-to-SQL | Totals reconcile to `SQL-027`; any invented column is caught | |
| AI-002 | Schema context that matters | I · AI | ShopNova | Compare prompts: names only, names plus types, names plus sample rows plus business definitions | A table of 15 questions with accuracy per prompt style | Schema-aware prompting | Each answer is checked against a reference result; the best style is justified | |
| AI-003 | AI joins and windows | I · AI | ShopNova | Ask for a cohort retention query | The query, a row-count check and a fix | AI-assisted joins and windows | Month 0 equals cohort size; fan-out caught if present | |
| AI-004 | Debug a query with AI | I · AI | ShopNova | A query double-counts revenue; ask an assistant to diagnose | A fix and a proof | SQL debugging | A row-count check proves the fix; the cause is stated in your own words | |
| AI-005 | A validation suite for generated SQL | A · AI | ShopNova | Write five automatic checks every generated query must pass | A script with five checks | Query validation | Detects a seeded wrong query in at least four ways | Row counts, sum reconciliation, uniqueness, nulls, date range |
| AI-006 | Make execution safe | A · AI | ShopNova | Run generated SQL only through a read-only role with limits | A role, a timeout, a row limit, a deny list | Secure execution | Five adversarial prompts (such as one asking to delete rows) cannot change data | The database role is the control, not the prompt |
| AI-007 | Insights to verify | I · AI | LeadForge | An assistant profiles the data and lists five "insights" | A table: insight, check, true or false | AI-assisted profiling | At least one insight is shown false with evidence | |
| AI-008 | Automated exploration with a log | I · AI | LeadForge | Generate an EDA, then log each suggestion | An EDA and a log of accepted, changed, rejected | Automated EDA | Every accepted step has a reproducing check | |
| AI-009 | Cleaning suggestions with assertions | I · AI | PeopleOps | Ask for cleaning steps and add assertions | A cleaning script and tests | Data cleaning assistance | Assertions would fail on the planted problems | |
| AI-010 | Review generated Pandas | I · AI | ShopNova | Review an assistant's `groupby`/`merge` code | A code review with three issues | Pandas generation, review | Finds the grain error; fixes it; totals reconcile | |
| AI-011 | Chart recommendations and an anomaly | I · AI | AdPulse | Ask which chart suits a question, critique it, then investigate a spike | A chart and an investigation | Visualisation advice, anomaly work | Spike is traced to bot traffic with evidence | |
| AI-012 | Check an AI's statistics | A · AI | AdPulse | An assistant interprets a test and over-claims | A corrected interpretation | Statistical interpretation | Fixes the p-value reading and the causal claim | |
| AI-013 | A question set for conversational BI | I · AI | ShopNova | Write 20 business questions with reference answers | A question set and a scoring sheet | Conversational BI evaluation | Each reference answer is verified by a query | |
| AI-014 | AI-written DAX, tested | I · AI | ShopNova | Ask for three measures and test them | Measures and a test table | AI-assisted DAX | Each measure equals a manual calculation | |
| AI-015 | Do descriptions help? | A · AI | ShopNova | Add semantic descriptions to ten measures; measure the accuracy change | A before and after table | Semantic models | Same 20 questions in both runs; the change is reported honestly, including no change | |
| AI-016 | Verify an AI summary | I · AI | ShopNova | Generate an executive summary, then check every number | A claims table (claim, source, verdict) | Insight validation | Every number traced or rejected | |
| AI-017 | Why did revenue fall? | A · AI | ShopNova | Decompose a drop into volume, price, mix and returns | A decomposition and a short story | Business insight validation | Components sum to the total change | |
| AI-018 | Define two tools | I · AI | TrustBank | Define `run_sql` and `run_python` as tools with schemas | Two tool definitions | Function calling | Arguments are typed; descriptions say when not to use the tool | |
| AI-019 | A tool-call loop | I · AI | TrustBank | Run the cycle with a stand-in model | A loop that handles invalid arguments | Tool cycle | A malformed call produces an error the loop recovers from | |
| AI-020 | A multi-step analysis | A · AI | LeadForge | Question to plan to query to result to summary, with checks between steps | A workflow with a log | Analytical workflows | Each step is checked; a wrong intermediate result is caught | |
| AI-021 | RAG over a data dictionary | A · AI | ShopNova | Answer metric-definition questions from a small document set | A small retrieval step with citations | RAG fundamentals | 15 test questions; answers cite the right definition; "I don't know" for missing ones | |
| AI-022 | An agent with a read-only database | A · AI | TrustBank | Connect an agent to the database with controls | An agent, a read-only role and a log | Controlled execution | Adversarial prompts cannot write or read forbidden tables | |
| AI-023 | An agent that runs Python | A · AI | TrustBank | Allow code execution inside limits | A restricted runner and tests | Sandboxing | Requests for file or network access are refused | |
| AI-024 | Automated weekly report with approval | A · AI | TrustBank | Draft a report from checked numbers and wait for approval | A report pipeline and an audit log | Automated reporting, human approval | No report is sent without approval; every number comes from a query | |
| AI-025 | Evaluate the agent | A · AI | TrustBank | Build a 15-case test set and a monitoring checklist | Results table and a checklist | Agent evaluation | Reports success rate, steps and cost per task; lists three failures and fixes | |
