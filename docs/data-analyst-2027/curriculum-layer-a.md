# Layer A: core data analyst skills (Modules 01 to 07)

<p align="center">
  <strong>Part of the 2027 data analyst curriculum plan.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/plan-analyst%202027-16a34a?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/mix-80%25%20practice-0ea5e9?style=flat-square" />
</p>

---

Weeks 1 to 17, 255 hours. Every module has the ten required parts: objectives, minimal theory, demonstrations, guided exercises, independent
challenges, business scenarios, AI-assisted exercises, mini-project, assessment and deliverables. Exercise IDs (such as `SQL-014`) are in
[exercises/](exercises/); solutions are in [instructor/](instructor/). Lessons are 45 to 60 minutes unless marked as a project session.

AI use in Layer A is deliberate and small: from the first module the learner checks their own work with an assistant, but **learns the skill first**.
The deeper AI techniques come in Layers B and C.

---

## 📦 Module 01: Data Analytics Fundamentals
Week 1, 15 hours. Practice: 10 scenario problems (BA-01 to BA-10, listed below, outside the exercise library).

**Learning objectives.** Turn a business question into a plan; define metrics and a KPI tree; recognise data types and data-quality problems; describe the analytics lifecycle in one page.

**Minimal theory (about 1.5 hours in total).** The lifecycle (question, data, clean, analyse, communicate, act); KPIs versus metrics, dimensions versus measures; data types; the five common data-quality problems. Each is taught in 10 minutes or less, right before a task.

**Lessons**
1. *From question to metric.* Demo: turn "Why is revenue flat?" into metrics and a plan on ShopNova. Exercises BA-01 to BA-03.
2. *KPIs, dimensions and measures.* Build a KPI tree on paper, then check each metric against a table. BA-04 to BA-05.
3. *Data types and data quality.* Spot problems in a messy sample (ShopNova CSV). BA-06 to BA-07.
4. *Case studies.* Read three one-page cases (retail, bank, clinic), then redo the plan for each. BA-08 to BA-10.
5. *Project session.* KPI tree and measurement plan for an online shop (mini-project).

**Scenario problems (BA)**
BA-01 Reframe "sales are down" as three testable questions · BA-02 Choose one north-star metric for a subscription app and defend it · BA-03 Find the metric that would mislead (vanity metric) in a given report · BA-04 Build a KPI tree for ShopNova revenue · BA-05 Separate dimensions from measures in a table of 20 fields · BA-06 Label the data type of every column in a sample · BA-07 List the data-quality problems in a messy extract and rank them by risk · BA-08 Plan an analysis for a bank's rising delinquency (TrustBank) · BA-09 Plan an analysis for long clinic waits (CityCare) · BA-10 Plan an analysis for stalled deals (LeadForge).

**Business scenarios.** A founder asks why revenue is flat; a branch manager asks which customers to call; a clinic director asks why patients wait.
**AI-assisted exercise.** Ask an assistant to propose a KPI tree for the same question, then mark where it invented a metric the data cannot support. Output: a one-paragraph critique.
**Mini-project.** *KPI tree for an online shop*: a KPI tree, the data each metric needs, and the first three questions to ask the data.
**Assessment.** A 60-minute practical: given a vague business question and a data dictionary, write the plan and spot four data-quality risks. Pass mark 70 percent.
**Deliverables.** The KPI tree, a one-page analysis plan, a data-quality risk list.

---

## 📦 Module 02: Excel and Spreadsheet Analytics
Weeks 2 to 3, 30 hours. Practice: **40 Excel exercises** (XL-001 to XL-040).

**Learning objectives.** Work fluently with formulas and lookups; clean data with functions and Power Query; summarise with PivotTables; build an interactive dashboard and a business report.

**Minimal theory.** Relative and absolute references; how a PivotTable groups data; what Power Query records. Each under 10 minutes.

**Lessons**
1. *Tables, types and formatting.* XL-001 to XL-004.
2. *Core formulas: maths and logic (IF, IFS, SUMIFS, COUNTIFS).* XL-005 to XL-010.
3. *Statistical, text and date functions.* XL-011 to XL-016.
4. *Lookups (XLOOKUP and INDEX/MATCH, with a VLOOKUP fallback).* XL-017 to XL-021.
5. *Data cleaning, including Power Query.* XL-022 to XL-028.
6. *PivotTables and pivot charts.* XL-029 to XL-033.
7. *Interactive dashboards (slicers, charts, layout).* XL-034 to XL-037.
8. *Business reporting and review.* XL-038 to XL-040 and the project session.

**Business scenarios.** Month-end sales report; cleaning an export from a legacy system; a manager's one-page weekly dashboard.
**AI-assisted exercises.** Describe a formula in words and ask an assistant to write it, then test it on three edge rows; ask an assistant to explain a colleague's 200-character nested formula and verify the explanation. (Free route: any general assistant on a pasted sample.)
**Mini-project.** *Sales performance workbook with a dashboard* on the SalesDrive workbooks: a cleaned data sheet, PivotTables, a dashboard with slicers, and a note on what changed.
**Assessment.** A 90-minute practical on an unseen workbook: clean it, answer five questions with formulas and a PivotTable, and build a three-chart dashboard. Pass mark 70 percent.
**Deliverables.** The workbook, a cleaning log, a one-page "how to read this dashboard".

---

## 📦 Module 03: SQL and Database Analytics
Weeks 4 to 7, 60 hours. Practice: **75 SQL exercises** (SQL-001 to SQL-075).

**Learning objectives.** Write correct analytical queries in PostgreSQL: filtering, aggregation, joins, subqueries, CTEs, window functions and date/string work; run cohort and retention analyses; read an execution plan and make a slow query faster.

**Minimal theory.** The logical order of a query (FROM to SELECT); what a join does to row counts; what a window frame is. Each under 10 minutes.

**Lessons**
1. *SELECT, WHERE, ORDER BY, LIMIT.* SQL-001 to SQL-008.
2. *Aggregates, GROUP BY, HAVING.* SQL-009 to SQL-016.
3. *CASE, date and string functions.* SQL-017 to SQL-024.
4. *Joins (inner, left, full, self, anti).* SQL-025 to SQL-034.
5. *Subqueries and CTEs.* SQL-035 to SQL-044.
6. *Window functions (ranking, running totals, lag and lead).* SQL-045 to SQL-056.
7. *Analytical SQL: funnels, cohorts, retention.* SQL-057 to SQL-066.
8. *Execution plans, optimization basics and interview-style challenges.* SQL-067 to SQL-075.

**Business scenarios.** Top customers and products; month-over-month growth; customers who ordered once and never again; a slow dashboard query.
**AI-assisted exercises.** Ask an assistant to explain a long query step by step; ask it to find the bug in a query that double-counts revenue and prove the fix with a row-count check. (More in Module 10.)
**Mini-project.** *Cohort and retention analysis* on ShopNova: a monthly cohort table, a retention curve, the weak cohort identified, and a recommendation.
**Assessment.** A 90-minute practical on an unseen schema: ten queries of rising difficulty including one window function and one cohort. Pass mark 70 percent.
**Deliverables.** A commented `.sql` file, the cohort result table, a one-page finding.

---

## 📦 Module 04: Python for Data Analytics
Weeks 8 to 11, 60 hours. Practice: **50 Python exercises** (PY-001 to PY-050) and **30 Pandas exercises** (PD-001 to PD-030).

**Learning objectives.** Write clear Python for data tasks; use Jupyter; load, clean, transform and explore data with NumPy and Pandas; visualize with Matplotlib and Seaborn; read and write CSV, Excel, JSON and call a simple API.

**Minimal theory.** Variables and types; how a Pandas DataFrame is indexed; how `groupby` splits and combines. Each under 10 minutes. Developers skip week 8 (placement test).

**Lessons**
Week 8: Python fundamentals
1. *Variables, types, strings.* PY-001 to PY-008.
2. *Conditions and loops.* PY-009 to PY-016.
3. *Lists, dictionaries, tuples, sets.* PY-017 to PY-026.
4. *Functions and comprehensions.* PY-027 to PY-034.

Week 9: working with data in Python
5. *Files, CSV, JSON, errors, and calling an API.* PY-035 to PY-042.
6. *Jupyter, NumPy basics, debugging.* PY-043 to PY-050.

Weeks 10 to 11: Pandas
7. *Load, inspect, select, filter.* PD-001 to PD-009.
8. *Clean: nulls, duplicates, types, strings, dates.* PD-010 to PD-016.
9. *GroupBy, merge, reshape.* PD-017 to PD-024.
10. *EDA and visualization.* PD-025 to PD-030.
11. *Project session.*

**Business scenarios.** A messy HR export to clean; a weekly KPI notebook; combining two systems' data.
**AI-assisted exercises.** Ask an assistant to write a Pandas cleaning step, then write a test (an assertion) that would catch a wrong result; review an assistant's `groupby` for the classic double-counting mistake. (More in Module 11.)
**Mini-project.** *Cleaning and EDA of a messy HR dataset* (PeopleOps): a reproducible notebook, a cleaning log, five charts and a two-page summary.
**Assessment.** A 2-hour practical notebook on an unseen dataset: clean, explore, answer five questions, and chart three findings. Pass mark 70 percent.
**Deliverables.** The notebook (runs top to bottom), the cleaning log, the summary.

---

## 📦 Module 05: Statistics and Analytical Reasoning
Weeks 12 to 13, 30 hours. Practice: **30 statistics problems** (ST-001 to ST-030).

**Learning objectives.** Summarise and describe data; reason about probability and distributions; sample and build confidence intervals; run and interpret hypothesis tests, correlation and simple regression; design, run and report an A/B test.

**Minimal theory.** Only what a task needs: the idea of a sampling distribution, what a p-value means and does not mean, what a confidence interval says. Each under 10 minutes, then a Python or spreadsheet exercise.

**Lessons**
1. *Descriptive statistics and shape.* ST-001 to ST-005.
2. *Probability and distributions.* ST-006 to ST-010.
3. *Sampling and confidence intervals.* ST-011 to ST-016.
4. *Hypothesis testing.* ST-017 to ST-022.
5. *Correlation and regression.* ST-023 to ST-026.
6. *A/B testing: design, analysis, pitfalls.* ST-027 to ST-030.

**Business scenarios.** "Is the new checkout better?"; "Is the pay gap real?"; "How many users do we need to test?"
**AI-assisted exercises.** Ask an assistant to pick a test for a described problem, then check its assumptions and its reading of the p-value; ask it to write the interpretation for a stakeholder and fix any over-claiming.
**Mini-project.** *A/B test report* (AdPulse): checks for sample-ratio mismatch and bots, the right test, an effect size with an interval, and a recommendation.
**Assessment.** A 90-minute practical with ten problems and one short report. Pass mark 70 percent.
**Deliverables.** The A/B report (notebook and one page), a statistics cheat-sheet in the learner's own words.

---

## 📦 Module 06: Power BI and Business Intelligence
Weeks 14 to 16, 45 hours. Practice: **30 Power BI exercises** (PB-001 to PB-030).

**Learning objectives.** Load and shape data with Power Query; model a star schema; write DAX measures including time intelligence; build interactive reports with drill-through and filtering; apply row-level security; tell a business story.

**Minimal theory.** Star versus snowflake; filter context in one picture; measure versus calculated column. Each under 10 minutes.
**Tool note.** Power BI Desktop runs on Windows. Learners without Windows use a virtual machine, a Windows machine in a lab or the browser service where it can do the task (see README, section 5). **Verify** at authoring.

**Lessons**
1. *Load and shape with Power Query.* PB-001 to PB-005.
2. *Data modelling: star schema, relationships.* PB-006 to PB-010.
3. *DAX: measures and calculated columns.* PB-011 to PB-016.
4. *Time intelligence.* PB-017 to PB-020.
5. *Visuals, interactivity, drill-through.* PB-021 to PB-025.
6. *Row-level security, publishing, storytelling.* PB-026 to PB-030.
7. *Project session.*

**Business scenarios.** An executive wants one page; a regional manager may only see their region; the CFO wants year-over-year.
**AI-assisted exercises.** Ask an assistant to draft a DAX measure, then test it against a manual calculation; ask it to suggest a chart for a question and critique the suggestion. (More in Module 12.)
**Mini-project.** *Executive dashboard with row-level security* (CityCare): a modelled report with three pages, time intelligence and role-based access, plus a one-page story.
**Assessment.** A 2-hour practical: model, measures, three visuals and a role, from raw tables. Pass mark 70 percent.
**Deliverables.** The `.pbix` (or equivalent) file, a short data dictionary, a one-page story.

---

## 📦 Module 07: Modern Data Analytics
Week 17, 15 hours. Practice: 10 modelling exercises (DM-01 to DM-10, listed below).

**Learning objectives.** Explain warehouses, data lakes and lakehouses, OLTP versus OLAP, ETL versus ELT; design a simple dimensional model; build a small ELT with dbt; describe data governance and quality checks.

**Minimal theory.** One page per idea, each followed by a task. Cloud analytics is taught as concepts plus a free-tier hands-on with a local engine, so no paid cloud account is needed.

**Lessons**
1. *Warehouses, lakes, lakehouses; OLTP versus OLAP.* DM-01 to DM-03.
2. *Dimensional modelling and data modelling.* DM-04 to DM-06.
3. *ETL versus ELT and pipelines.* DM-07.
4. *dbt fundamentals: models, tests, documentation.* DM-08 to DM-09.
5. *Governance and data quality.* DM-10 and the project session.

**Modelling exercises (DM)**
DM-01 Classify ten systems as OLTP or OLAP · DM-02 Draw where a data lake and a warehouse fit in a company's stack · DM-03 Choose lake, warehouse or lakehouse for three cases and justify · DM-04 Design a star schema for MoveFast shipments · DM-05 Identify grain, facts and dimensions for TrustBank transactions · DM-06 Fix a snowflaked design that slows queries · DM-07 Turn a manual spreadsheet process into an ELT plan · DM-08 Write a dbt staging model for one table · DM-09 Add two dbt tests that catch a planted problem · DM-10 Write a data-quality checklist for a pipeline.

**Business scenarios.** Analysts waste time cleaning the same data repeatedly; two reports disagree on revenue.
**AI-assisted exercises.** Ask an assistant to propose a dimensional model for a described process and review it for the wrong grain; ask it to draft dbt tests and check that each would really fail on bad data.
**Mini-project.** *A small ELT with dbt* (MoveFast): staging models, one fact and two dimensions, tests and documentation.
**Assessment.** A 60-minute practical: model a process, write two models and two tests. Pass mark 70 percent.
**Deliverables.** The dbt project, a model diagram, a data-quality checklist.
