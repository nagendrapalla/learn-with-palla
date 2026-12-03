# Track C: AI for Data Analysts

<p align="center">
  <strong>Archived reference — not used by the live site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/status-archived-64748b?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/site-not%20used-dc2626?style=flat-square" />
</p>

---

> **Superseded by the combined course.** AI for Data Analysts (T9-02) is now a job-ready path from zero to advanced and AI, with 20 modules.
> This earlier role-track outline was merged into it, and its nine modules (C1 to C9) are now taught in Modules 9, 11, 12, 15, 16, 17, 18 and 19 of
> that course. The merge table is in `docs/data-analyst-2027/outline.md`. This file is kept for the thinking behind the topics.


Prerequisites: the Common AI Foundation F01 to F08, F13, F14 and F16 (the rest of the Foundation is recommended),
SQL Fundamentals (T1-06), and basic statistics (distributions, sampling, hypothesis testing, correlation).
Course: a proposed Track 9 course. Tier: Standard (9 modules plus a capstone).

This track teaches only what an analyst adds beyond the Foundation: using AI to analyse data, building
trustworthy natural-language access to data, and above all **validating what AI produces**. It never repeats
Foundation lessons. A running theme is that an AI-generated number is a claim to check, not a result.

Code: SQL throughout, with Python for analysis where named. Tools are listed by kind.

---

## C1. AI-assisted SQL and advanced analytics
Builds on: F03 (prompting), F13 (checking). Adds analytical SQL and workflow.
- **Objectives.** Use a model to draft, explain, optimize and debug SQL, and verify every query before trusting it.
- **Lessons.** Giving a model the schema and the question; drafting queries and CTEs; window functions and
  cohort analyses with AI help; explaining and reviewing unfamiliar queries; optimizing with execution plans;
  debugging wrong results; verifying with row counts, reconciliation and known totals; keeping a library of
  verified queries; what a model gets wrong in SQL (joins that multiply rows, time-zone and null handling,
  ambiguous definitions).
- **Concepts and depth.** The model does not know the data's meaning. Fan-out joins and silent filter errors are
  the commonest errors. A query that runs is not a query that is right.
- **Exercises.** Take five AI-drafted queries with seeded errors and find them; reconcile a result against a known total.
- **Scenario.** A revenue figure that doubled because of a join (fictional, labelled).
- **Tools (by kind).** A SQL engine with execution plans; a notebook; a chat or coding assistant.
- **Project.** A verified query library for a sample warehouse, each query with a stated check.
- **Interview.** How you check an AI-written query; common join pitfalls; how you give schema context.
- **Assessment.** The learner finds every seeded error and writes a check for each.

## C2. Natural-language-to-SQL systems
Builds on: F04, F06, F13. Adds text-to-SQL system design.
- **Objectives.** Design, build and evaluate a system that answers business questions by generating SQL, safely.
- **Lessons.** The text-to-SQL pipeline (understand, retrieve schema, generate, validate, execute, explain);
  giving the model the right schema and examples (retrieval over tables, columns, descriptions and sample
  queries); handling ambiguity by asking or by stating assumptions; read-only and row-limited execution;
  validation (parsing, allow-lists, cost estimates); self-repair from errors; evaluating accuracy (execution
  match versus semantic match); handling many tables; security and permissions in generated queries.
- **Concepts and depth.** Accuracy depends on metadata quality more than on the model. Safe execution is
  enforced by the database role, never by the prompt.
- **Exercises.** Build a 40-question evaluation set with gold queries and results; compare two schema-context strategies.
- **Scenario.** The same question asked two ways returns two different numbers (fictional, labelled).
- **Tools (by kind).** A SQL engine with a restricted role; a metadata catalogue; an evaluation runner.
- **Project.** A text-to-SQL assistant over a sample warehouse with a measured accuracy report and a safety test suite.
- **Interview.** How you make text-to-SQL accurate; how you make it safe; how you handle ambiguous questions.
- **Assessment.** Accuracy on a held-out set and zero unsafe executions on an adversarial set.

## C3. AI-powered business intelligence
Builds on: C2, F06. Adds BI product and workflow design.
- **Objectives.** Add AI to BI work: assisted dashboard creation, natural-language exploration, explanations of
  changes, anomaly highlights and governed self-service.
- **Lessons.** Where AI fits in a BI stack; assisted dashboard and chart creation; natural-language exploration
  over governed datasets; explaining metric changes ("why did this move?"); anomaly detection and alerts;
  summaries for different audiences; governance of AI features in BI (certified data, permissions, audit);
  adoption and trust; cost of AI features in BI.
- **Concepts and depth.** Governed, certified data keeps AI-generated views consistent; explanations of change
  need decomposition and not narrative alone.
- **Exercises.** Write a decomposition for "revenue fell 8%"; define which datasets are certified for AI use.
- **Scenario.** Two teams' AI-generated dashboards disagree on churn (fictional, labelled).
- **Tools (by kind).** A BI tool with natural-language and assistant features; a semantic layer (C7); a catalogue.
- **Project.** An AI-assisted dashboard for a business domain with governed metrics and an "explain this change" feature.
- **Interview.** How you stop AI dashboards from contradicting each other; how you explain a metric move.
- **Assessment.** Every figure traces to a certified metric definition, and the explanation reconciles with the data.

## C4. Conversational analytics
Builds on: C2, F04, F05. Adds multi-turn analytic dialogue.
- **Objectives.** Build analytic conversations that keep context, clarify, chain analyses and show their working.
- **Lessons.** Multi-turn questions and references ("same but by region"); keeping analytic context (filters,
  time range, metric); clarifying questions; chaining queries and calculations; returning tables, charts and
  narrative together; showing the query and assumptions; handling follow-ups that change the definition;
  personalization and permissions; evaluating conversations, not single questions.
- **Concepts and depth.** The conversation state is analytic state (filters, metric, grain), stored explicitly,
  not only as chat text. Transparency of the underlying query builds trust.
- **Exercises.** Write 15 multi-turn test dialogues with expected states; design the state record.
- **Scenario.** A follow-up silently drops a filter and changes the answer (fictional, labelled).
- **Tools (by kind).** A chat interface; a state store; a charting library; an evaluation runner.
- **Project.** A conversational analytics assistant with explicit analytic state and a multi-turn evaluation set.
- **Interview.** How you keep context across turns; how you show a user what was asked; how you test a dialogue.
- **Assessment.** Pass rate on multi-turn tests, with every answer showing its query and assumptions.

## C5. AI-assisted statistical analysis
Builds on: F13 (statistical thinking), basic statistics. Adds analysis practice.
- **Objectives.** Use AI to plan, run and interpret statistical analyses while keeping the analyst responsible
  for method and conclusions.
- **Lessons.** Choosing a method with AI help and checking the choice; exploratory analysis; hypothesis tests and
  their assumptions; effect sizes and uncertainty; experiments and A/B tests; regression and interpretation;
  time-series basics; multiple comparisons and p-hacking by prompt; reproducibility of AI-assisted analysis;
  documenting method and assumptions.
- **Concepts and depth.** A model will produce a confident, plausible analysis for the wrong test. The analyst
  checks assumptions, sample sizes and the question being answered.
- **Exercises.** Take AI-proposed analyses with flawed methods and name the flaws; redo an A/B analysis with correct uncertainty.
- **Scenario.** A "significant" result found by asking many questions of the same data (fictional, labelled).
- **Tools (by kind).** A notebook with a statistics library; a coding assistant; a version-controlled analysis template.
- **Project.** A reproducible, AI-assisted analysis of an experiment with a method note and a list of checks performed.
- **Interview.** How you stop AI from picking the wrong test; how you report uncertainty; how you avoid p-hacking.
- **Assessment.** The method note is judged on assumptions checked, uncertainty reported and reproducibility.

## C6. Automated reporting and insight generation
Builds on: F12, C3. Adds reporting pipelines.
- **Objectives.** Automate recurring reports and insight summaries with checks that keep them correct.
- **Lessons.** The reporting pipeline (data, metrics, narrative, delivery); templated narrative with generated
  commentary; numbers from queries, words from the model (never numbers from the model); automated checks
  (totals, ranges, comparison to the last period); insight ranking and noise control; audiences and tone;
  scheduling and delivery; human review points; versioning and audit of reports.
- **Concepts and depth.** The rule: every number in a report comes from a query and is inserted by code, and the
  model only writes around it. A report with an unchecked narrative is a risk.
- **Exercises.** Design the check list for a weekly sales report; build a number-insertion template.
- **Scenario.** A report states a trend the data does not show (fictional, labelled).
- **Tools (by kind).** A scheduler; a templating system; a SQL engine; a delivery channel.
- **Project.** An automated weekly report with generated commentary, automated numeric checks and a review step.
- **Interview.** How you stop a report from containing invented numbers; how you rank insights.
- **Assessment.** The checks catch seeded wrong numbers and unsupported claims.

## 🧱 C7. Business metric and semantic layer design
Builds on: F06 (knowledge engineering), C2. Adds metric modelling.
- **Objectives.** Define metrics and a semantic layer that humans and AI use identically.
- **Lessons.** Why metric definitions matter more with AI; defining metrics (grain, filters, time, ownership);
  dimensions, hierarchies and relationships; a metric catalogue with descriptions written for models;
  certification and change control; exposing the layer to text-to-SQL and BI; handling synonyms and business
  vocabulary; testing metric definitions; versioning and deprecation.
- **Concepts and depth.** One definition, many consumers. The semantic layer is the main lever on text-to-SQL
  accuracy and consistency.
- **Exercises.** Write definitions for ten metrics with edge cases; add synonyms and test that questions resolve.
- **Scenario.** "Active customer" means three things in three teams (fictional, labelled).
- **Tools (by kind).** A semantic layer or metrics store; a catalogue; a testing framework for metrics.
- **Project.** A semantic layer for a business domain with documented metrics, tests and a text-to-SQL accuracy comparison with and without it.
- **Interview.** Why a semantic layer improves AI analytics; how you govern metric changes.
- **Assessment.** Measured accuracy improvement and passing metric tests.

## C8. Data storytelling with AI
Builds on: F03, C5. Adds communication.
- **Objectives.** Turn analysis into a clear, honest story for a decision-maker, with AI as a drafting and
  critique aid.
- **Lessons.** Audience and decision first; structure of a data story; choosing charts; drafting narrative with a
  model and editing it; critique prompts (find the weakest claim); honest framing of uncertainty and limits;
  avoiding misleading visuals; tailoring one analysis for several audiences; presenting and handling questions.
- **Concepts and depth.** AI speeds drafting but flatters weak conclusions; the analyst owns the claim and states
  its limits.
- **Exercises.** Rewrite an AI-drafted summary to remove overclaiming; produce two versions for two audiences.
- **Scenario.** An executive decision rests on a chart with a truncated axis (fictional, labelled).
- **Tools (by kind).** A charting tool; a writing assistant; a slide or document tool.
- **Project.** A decision memo with charts for a business question, with a "claims and evidence" table.
- **Interview.** How you present uncertainty; how you use AI without overclaiming.
- **Assessment.** Every claim maps to evidence and carries a stated limit.

## C9. Validation of AI-generated analytical results
Builds on: F13, C1 to C6. The track's central module.
- **Objectives.** Systematically validate AI-generated queries, analyses and narratives before they are used.
- **Lessons.** A validation framework (definition, data, method, arithmetic, narrative); reconciliation to
  trusted totals; sanity ranges and invariants; independent recomputation; comparing two methods; sampling and
  spot checks; detecting plausible-but-wrong output; validation test sets for recurring questions; documenting
  validation; escalation and sign-off; building validation into pipelines (C2, C6).
- **Concepts and depth.** Validation cost must be proportionate to decision impact. Independent recomputation
  and invariant checks catch errors that reviewing the output does not.
- **Exercises.** Validate five AI-produced analyses with seeded errors; write invariants for a revenue dataset.
- **Scenario.** A forecast that looks smooth and is built on a duplicated month (fictional, labelled).
- **Tools (by kind).** A test framework for data; reconciliation queries; a notebook; a validation log.
- **Project.** A validation suite and sign-off template for an AI analytics workflow, with measured detection of seeded errors.
- **Interview.** How you trust an AI-generated number; what checks you automate; when you escalate.
- **Assessment.** The suite detects the seeded errors and the template is complete.

---

## Track C capstone
**A governed, validated AI analytics product.** For one business domain: define the metrics and semantic layer
(C7); build a text-to-SQL assistant with conversational state (C2, C4) and safe execution; add an
AI-assisted dashboard and an automated weekly report with numeric checks (C3, C6); produce a decision memo from
an analysis (C5, C8); and deliver a validation suite with sign-off (C9). Completion: the product answers a hidden
question set accurately, no report contains an unchecked number, and the validation suite catches seeded errors.
