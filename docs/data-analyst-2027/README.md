# 2027 AI-First Data Analyst: a six-month, practice-driven curriculum

Status: **proposal for the author's review.** Curriculum only: no site code, no datasets built yet. When accepted, it
becomes a catalogue course (see "How it fits the platform") and the dataset generator and reference solutions are built
so every expected output is produced by a real run.

**Philosophy: learn by doing, read less, practise more. About 80% hands-on practice and 20% theory.** Students spend most of their time writing queries, cleaning
data, building dashboards, running projects and using AI tools. Theory appears only when a task needs it.

| File | Contents |
| --- | --- |
| [README.md](README.md) | This file: objectives, time budget, 24-week plan, learner paths, tools, assessment, how it fits the platform |
| [datasets.md](datasets.md) | The eight business datasets: source, schema, column descriptions, business context, built-in data problems, expected analytical outcomes |
| [curriculum-layer-a.md](curriculum-layer-a.md) | Layer A, core analyst skills: Modules 01 to 07 |
| [curriculum-layer-b.md](curriculum-layer-b.md) | Layer B, common AI foundations (taught once): Modules 08 and 09 |
| [curriculum-layer-c.md](curriculum-layer-c.md) | Layer C, AI applications for analysts: Modules 10 to 13 |
| [curriculum-job-prep.md](curriculum-job-prep.md) | Module 14 (portfolio and job preparation) and the capstone |
| [exercises/](exercises/) | The exercise library: 280 exercises with the fields the brief requires (learner-facing, no solutions) |
| [instructor/](instructor/) | Solutions and explanations for every exercise. **Instructor only**: never published on the learner site |

**Note on the source brief.** The brief this was written from ends mid-sentence in its dataset requirements ("Include realistic
data quality problems. Provide expected analytical…"). This curriculum treats the missing end as "expected analytical
outcomes" for each project and includes them in `datasets.md`. If the brief had further sections, they are not covered.

## 1. Objectives and who it is for

Prepare learners to be **job-ready AI-augmented data analysts** in six months.

| Learner | What they skip or speed up |
| --- | --- |
| Complete beginner or fresh graduate | Nothing. They take the full path |
| Non-technical professional | Same path. Module 04 (Python) is paced slowly, and the Python warm-up in week 1 is mandatory |
| Software developer | Skips Python fundamentals (Module 04, week 1), takes the SQL placement test, and goes deeper on Modules 07 and 13 |
| Experienced analyst upgrading | Takes the placement tests (below), skips modules they pass, and spends the saved time on Layer C and the capstone |

Everyone reaches the same outcomes, listed in section 6. A **placement test** (45 minutes, practical) for Excel, SQL and Python
decides which weeks a learner may compress. A learner who passes all three starts at Module 05.

## 2. Time budget

**24 weeks × 12 to 15 hours = 288 to 360 hours.** The plan below is written for 15 hours a week (360 hours). At 12 hours a week,
the independent challenges in each module move to the following week, so the content stays the same and the pace stretches.

The required learning mix, applied to 360 hours:

| Activity | Share | Hours | How it shows up |
| --- | ---: | ---: | --- |
| Hands-on exercises and coding challenges | 40% | 144 | The exercise library (280 exercises, about 30 minutes each on average) |
| Real-world projects | 25% | 90 | Mini-projects in every module, three portfolio projects and the capstone |
| AI-assisted practical exercises | 15% | 54 | AI-assisted exercises in every module and all of Layer C |
| Concepts and theory | 10% | 36 | Short explanations, at most 10 minutes before a task. Together with the assessment and review hours below (10%), this is the 20% that is not hands-on |
| Assessments, revision and reviews | 10% | 36 | Module assessments, spaced revision, project reviews, mock interviews |

Every module states its own hours and keeps the same mix. **Rule: no lesson starts with more than 10 minutes of explanation.**

## 3. The lesson format (default 45 to 60 minutes)

1. **Understand (5 min).** One concept, one picture, one sentence on why an analyst needs it.
2. **See it (5 min).** One worked example on a business dataset.
3. **Do it (25 min).** Guided exercises on the same dataset.
4. **Check with AI (10 min).** The learner asks an AI assistant to review or improve their own solution, then decides what to keep. The assistant never writes the first attempt.
5. **Challenge (15 min).** An independent exercise with acceptance criteria and a hidden solution.

A project session (2 to 4 hours) does not follow this split. It has a brief, a deadline inside the session and a short review.

**Rules for every exercise**
- Solutions are hidden until the learner submits an attempt or asks for a hint three times. They live only in `instructor/`.
- Every exercise has acceptance criteria a learner can check without a person (a result shape, a reconciliation, a test).
- AI-assisted exercises always end with **validation**: the learner proves the AI's output is right (reconcile, recompute, test) before using it.

## 4. The three layers and the 24-week plan

| Layer | Modules | Weeks |
| --- | --- | --- |
| A. Core analyst skills | 01 Fundamentals, 02 Excel, 03 SQL, 04 Python, 05 Statistics, 06 Power BI, 07 Modern data analytics | 1 to 17 |
| B. Common AI foundations (taught once) | 08 Generative AI and LLM fundamentals, 09 Prompt engineering and AI-assisted workflows | 18 |
| C. AI applications for analysts | 10 AI-powered SQL, 11 AI-powered Python, 12 AI-powered BI, 13 AI agents for analytics | 19 to 22 |
| Job readiness | 14 Portfolio and job preparation, with the capstone | 23 to 24 |

| Weeks | Module | Hours | Practice target | Mini-project (dataset) |
| --- | --- | ---: | --- | --- |
| 1 | 01 Data Analytics Fundamentals | 15 | 10 scenario problems | KPI tree for an online shop (ShopNova) |
| 2 to 3 | 02 Excel and Spreadsheet Analytics | 30 | **40 Excel exercises** | Sales performance workbook with a dashboard (SalesDrive) |
| 4 to 7 | 03 SQL and Database Analytics | 60 | **75 SQL exercises** | Cohort and retention analysis (ShopNova) |
| 8 to 11 | 04 Python for Data Analytics | 60 | **50 Python + 30 Pandas exercises** | Cleaning and EDA of a messy HR dataset (PeopleOps) |
| 12 to 13 | 05 Statistics and Analytical Reasoning | 30 | **30 statistics problems** | A/B test report (AdPulse) |
| 14 to 16 | 06 Power BI and Business Intelligence | 45 | **30 Power BI exercises** | Executive dashboard with row-level security (CityCare) |
| 17 | 07 Modern Data Analytics | 15 | 10 modelling exercises | A small ELT with dbt on a warehouse (MoveFast) |
| 18 | 08 and 09 AI foundations | 15 | 10 prompting labs | Prompt pack for analysts, with a test set |
| 19 | 10 AI-Powered SQL Analytics | 15 | AI analytics challenges (part of 25) | Text-to-SQL assistant with a safety test |
| 20 | 11 AI-Powered Python Analytics | 15 | AI analytics challenges | AI-assisted EDA with validation log (LeadForge) |
| 21 | 12 AI-Powered Business Intelligence | 15 | AI analytics challenges | Conversational BI over a semantic model (ShopNova) |
| 22 | 13 AI Agents for Data Analytics | 15 | AI analytics challenges | Reporting agent with approval step (TrustBank) |
| 23 to 24 | 14 Portfolio and Job Preparation | 30 | 3 mock interviews | **Capstone** and a public portfolio |

Totals: 360 hours, 280 library exercises (40 Excel, 75 SQL, 50 Python, 30 Pandas, 30 statistics, 30 Power BI and 25 AI analytics), plus 10 scenario problems
in Module 01, 10 modelling exercises in Module 07 and 10 prompting labs in Module 09 that sit outside the library, 14 mini-projects, 3 portfolio projects and 1 capstone.
The exercise counts equal the minimum targets in the brief (the table in `exercises/README.md`).

**Weekly rhythm** (15 hours): two 3-hour live or guided sessions, three 2-hour practice blocks, one 2-hour project block, and 1 hour of review
and a quiz. Revision is spaced: a short quiz at the start of each week covers the weeks before it.

## 5. Tools and what to check before authoring

Tools are free or have a free route, so cost never blocks a learner. Fast-changing facts are marked **verify**, and a lesson states the version it was checked against.

| Area | Tool | Free route | Notes |
| --- | --- | --- | --- |
| Spreadsheets | Excel (Microsoft 365) | LibreOffice Calc or Google Sheets for most exercises | Dynamic-array functions (such as XLOOKUP, FILTER, LET) and Power Query need Microsoft 365 or a recent Excel. Exercises tagged `Excel-365` have a lookup-function fallback. **Verify** Power Query features on Mac against current Microsoft documentation |
| SQL | PostgreSQL | Free, local install or a container | Exercises are written for PostgreSQL. SQLite and DuckDB are accepted for the beginner exercises |
| Python | Python, Jupyter, NumPy, Pandas, Matplotlib, Seaborn | Free | **Verify** the Pandas version and behaviour changes at authoring (the library changes defaults between major versions) |
| BI | Power BI Desktop | Free download | **Power BI Desktop runs on Windows.** Mac and Linux learners use a Windows machine, a virtual machine, or the browser service with its limits. **Verify** this and the features available without a paid licence (row-level security publishing, Copilot features) |
| Data modelling | dbt Core with a Postgres or DuckDB adapter | Free | **Verify** adapter and command names at authoring |
| AI assistants | Any capable chat assistant | Free tiers vary | The curriculum is vendor-neutral. A lesson never depends on one product. Copilot-style features inside BI and spreadsheet tools are paid, so each has a free-route exercise using a general assistant on a pasted schema or sample |
| Version control | Git and GitHub | Free | |

**Privacy rule:** AI exercises use only the synthetic datasets. Learners are taught never to paste real customer or company data into an AI tool.

## 6. Outcomes, assessment and the job-ready standard

After 24 weeks a learner can:
1. Turn a business question into metrics, a plan and a delivered answer.
2. Clean and transform messy data in Excel, SQL and Python, and say what they did.
3. Write analytical SQL (joins, CTEs, window functions, cohorts) and read an execution plan.
4. Explore data in Python with Pandas and visualize it clearly.
5. Choose and interpret statistical tests, and run and report an A/B test.
6. Model data and build an interactive, secure Power BI dashboard with DAX.
7. Explain how a modern analytics stack fits together and build a small ELT.
8. Use AI assistants for SQL, Python and BI, and **validate** every AI-produced result.
9. Build a small, controlled analytics agent with human approval.
10. Present a portfolio, document projects and perform in analyst interviews.

**Assessment**
- **Module assessment** (every module): a 90-minute practical test on an unseen dataset, scored against acceptance criteria (60 percent), plus a short oral or written explanation of the choices (40 percent). Pass mark 70 percent.
- **Exercises:** auto-checked where possible (result tables, reconciliations, tests), otherwise reviewed against the criteria.
- **Projects:** a rubric with five lines: correct, clear, validated, documented, useful to the business.
- **Job-ready standard:** pass every module assessment, complete all three portfolio projects, complete the capstone with a review, and pass two of three mock interviews.

## 7. How it fits the platform

- **Layer B is not new content.** Module 08 (Module 13 on the site) is a hands-on path through the Foundation's Generative AI and LLM Fundamentals (T5-01) and the
  tokens and context parts of T5-02. Module 09 uses Levels 1 and 2 of Prompt Engineering (T5-03). A learner on this program takes them
  once, in a time-boxed form (one week), and the rest of the program refers to them by name and never re-teaches them. This follows the
  Learn AI in 2027 rule "teach once".
- **Layer C overlaps the role track AI for Data Analysts (T9-02).** T9-02 is the analyst's *additional* depth after the full Foundation. This
  program is a **job-ready pathway** for people who start from zero, so it teaches the core skills (Layer A) first and uses a lighter AI
  foundation. Layer C reuses T9-02's modules instead of duplicating them: Module 10 maps to C1 and C2, Module 11 to C1 and C5,
  Module 12 to C3, C4 and C7, Module 13 to C6 and C9 plus the introductory agent lessons of T5-06. The exercises here are written for this
  program, and T9-02 can adopt them later.
- **Catalogue and site:** this program **is** the course AI for Data Analysts (T9-02). It replaces the earlier role-track outline, whose nine modules were merged
  into it with duplicates removed (the merge table is in [outline.md](outline.md)). The course page on the site shows the merged outline in four levels:
  Beginner (Modules 1 to 4), Intermediate (5 to 8), Advanced (9 to 12) and AI (13 to 20). The 14 numbered modules in this folder map onto it as follows.

| Program module (this folder) | Course module(s) on the site |
| --- | --- |
| 01 Fundamentals | 1 |
| 02 Excel | 2 |
| 03 SQL | 3 (foundations), 5 (analytical), 9 (advanced) |
| 04 Python | 4 (Python), 6 (Pandas) |
| 05 Statistics | 7 |
| 06 Power BI | 8 |
| 07 Modern data analytics | 10, with metrics and semantic layers in 11 |
| 08 and 09 AI foundations | 13 and 14 |
| 10 AI SQL | 15 |
| 11 AI Python | 16 |
| 12 AI BI | 17 |
| 13 AI agents | 18, with validation as its own Module 19 |
| 14 Portfolio and job prep | 20, with storytelling in Module 12 |

## 8. Authoring checklist (before any lesson is written)

- [ ] The dataset generator exists, is seeded, and injects the data problems listed in `datasets.md`.
- [ ] A reference solution exists for every exercise and runs against the generated data. **Expected outputs come from these runs, never from a guess.**
- [ ] Each exercise's acceptance criteria are checked by a script where possible.
- [ ] Tool versions and the facts marked **verify** are checked against primary sources.
- [ ] AI-assisted exercises name no product as the best, and have a free route.
- [ ] Solutions are stored apart from learner-facing files and are excluded from the published site.
