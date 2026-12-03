# Layer B: common AI foundations (Modules 08 and 09)

<p align="center">
  <strong>Part of the 2027 data analyst curriculum plan.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/plan-analyst%202027-16a34a?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/mix-80%25%20practice-0ea5e9?style=flat-square" />
</p>

---

Week 18, 15 hours. **Taught once.** Nothing in Layers A or C re-teaches these ideas. They refer to them by module name.
This layer is a hands-on, time-boxed route through courses the platform already plans, so learners on this program take them in a form shaped for analysts.

| Module | Platform course it draws on | What the learner does here |
| --- | --- | --- |
| 08 Generative AI and LLM Fundamentals | Generative AI and LLM Fundamentals (T5-01, Levels 1 and 2); tokens and context in Large Language Models (T5-02, Levels 1 and 2) | Builds a working model of what an LLM is, then runs experiments on tokens, context and hallucination |
| 09 Prompt Engineering and AI-Assisted Workflows | Prompt Engineering (T5-03, Levels 1 and 2) | Writes, tests and versions prompts for analyst tasks |

Practice: 10 prompting labs (PL-01 to PL-10, listed in Module 09).

---

## 📦 Module 08: Generative AI and LLM Fundamentals
Days 1 to 2 of week 18, 6 hours.

**Learning objectives.** Place AI, ML, deep learning, generative AI and LLMs on one map; explain tokens, context windows, training, inference and fine-tuning at a conceptual level; explain why models hallucinate; describe multimodal AI; apply basic AI security, privacy and responsible-use rules to analytics work.

**Minimal theory (under 1.5 hours).** Each idea is shown by an experiment first.

**Hands-on lessons**
1. *The map and what a model is.* Classify ten analyst tasks as rule, SQL, classical ML or generative AI.
2. *Tokens and context.* Count tokens for the same question in a table, in CSV and in prose. See how a long schema fills a context window and what gets cut.
3. *Training, inference, fine-tuning, transformers (concept only).* One diagram, one analogy, one quiz. No mathematics.
4. *Hallucination, limits, multimodal.* Collect five real hallucinations from a data task and classify them (invented column, wrong join, confident wrong number).
5. *Security, privacy, responsible use.* Write a one-page "what I will never paste into an AI tool" policy for an analyst.

**Business scenarios.** A manager asks "can we just ask the AI?"; an analyst pastes customer data into a public tool.
**AI-assisted exercises.** Repeat one question five times and compare the answers (non-determinism); ask a model for a statistic it cannot know and record the confident answer.
**Mini-project.** *An analyst's guide to AI limits*: a one-page guide with five experiments, evidence for each, and a safe-use checklist.
**Assessment.** A 30-minute quiz plus one experiment write-up. Pass mark 70 percent.
**Deliverables.** The one-page guide and the safe-use checklist.

---

## 📦 Module 09: Prompt Engineering and AI-Assisted Workflows
Days 3 to 5 of week 18, 9 hours. Practice: **10 prompting labs**.

**Learning objectives.** Write prompts with a task, context, constraints and format; use zero-shot and few-shot prompting, roles and structured output; break work into steps; manage context; test and evaluate prompts; keep a human in the loop and validate AI output; use AI to raise productivity without lowering quality.

**Minimal theory.** The anatomy of a good prompt in one page; one page on structured output and validation. Everything else is practice.

**Hands-on lessons**
1. *Clear prompts: task, context, constraints, format.* PL-01, PL-02.
2. *Zero-shot, few-shot and role prompts.* PL-03, PL-04.
3. *Structured output (tables, JSON) and validating it.* PL-05, PL-06.
4. *Multi-step prompting and task decomposition; context management.* PL-07, PL-08.
5. *Testing prompts and human-in-the-loop validation.* PL-09, PL-10.

**Prompting labs (PL)**
PL-01 Rewrite a vague request ("analyse this data") into a precise prompt · PL-02 Give a prompt the missing business context and compare the answers · PL-03 Use two examples to fix an output format · PL-04 Compare a role prompt with a plain prompt and judge whether the role helped · PL-05 Get a model to return a table with fixed columns · PL-06 Get valid JSON, then write a check that rejects invalid JSON · PL-07 Split "analyse customer churn" into five prompts and chain them · PL-08 Keep a long schema inside a context budget by sending only what the question needs · PL-09 Build a 15-case test set for one prompt and score it · PL-10 Add a human approval step to a prompt-based workflow and log the decisions.

**Business scenarios.** Turning a stakeholder email into an analysis plan; summarising a 40-page report; drafting the weekly KPI commentary.
**AI-assisted exercises.** Every lab is AI-assisted by design. Each ends with a **validation note**: what the learner checked before trusting the output.
**Mini-project.** *Prompt pack for analysts*: six tested prompts (plan an analysis, explain a query, summarise a dataset, draft a chart caption, review a conclusion, write stakeholder commentary), a test set for each, and a results table.
**Assessment.** A 60-minute practical: improve three weak prompts against a test set and report the measured change. Pass mark 70 percent.
**Deliverables.** The prompt pack with test sets and a one-page "how I validate AI output".
