# AI for Data Analysts: course outline

<p align="center">
  <strong>Part of the 2027 data analyst curriculum plan.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/plan-analyst%202027-16a34a?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/mix-80%25%20practice-0ea5e9?style=flat-square" />
</p>

---

This is the full outline in one piece. On the site it is split into courses by module, with duplicates removed and two courses added (Advanced Analytics, Domain Analytics); see the README at the repository root for the current route (`src/data/courses/analytics-foundations.json`, `sql-for-data-analysts.json` and so on; Module 4, Python, is the Python for AI course). The single `ai-for-data-analysts` course is hidden.
It merges the six-month job-ready program in this folder with the earlier AI for Data Analysts role-track outline. Duplicate topics were merged into one place:

| Earlier role-track topic | Now taught in |
| --- | --- |
| C1 AI-assisted SQL and advanced analytics | Module 15 (AI SQL) and Module 9 (advanced SQL, non-AI) |
| C2 Natural-language-to-SQL systems | Module 15 |
| C3 AI-powered business intelligence | Module 17 |
| C4 Conversational analytics | Module 17 |
| C5 AI-assisted statistical analysis | Module 16 (with the non-AI statistics in Module 7) |
| C6 Automated reporting and insight generation | Module 18 |
| C7 Business metric and semantic layer design | Module 11 (non-AI), used by Module 17 |
| C8 Data storytelling with AI | Module 12 (non-AI) and one AI lesson in Module 14 |
| C9 Validation of AI-generated analytical results | Module 19, with a validation step in every AI module |

Layer B of the program (generative AI fundamentals and prompt engineering) is taught once, in Modules 13 and 14, and is not repeated in the later AI modules.

## 📶 Level 1: Beginner analyst foundations

**Objective.** Think like an analyst and work confidently with spreadsheets, SQL and Python.

**Completion list.** A learner can:
- Turn a business question into metrics and a plan
- Clean and summarise data in Excel
- Write SQL to filter, aggregate and join data
- Write Python to automate simple data tasks
- Spot data-quality problems and log how you fixed them

### Module 1. Data Analytics Fundamentals

Business questions, metrics, KPIs and data quality, learned through short case studies.

- From a business question to a plan: the analytics lifecycle
- Business problems and analytical thinking
- KPIs, metrics, dimensions and measures
- Building a KPI tree
- Data types and data quality
- Case studies: retail, bank and clinic
- **Project: KPI tree and measurement plan for an online shop**

### Module 2. Excel and Spreadsheet Analytics

Formulas, lookups, cleaning, PivotTables and an interactive dashboard, with 40 exercises.

- Tables, data types and formatting
- Formulas: maths and logic
- Statistical, text and date functions
- Lookups: XLOOKUP, INDEX and MATCH
- Cleaning data with functions and Power Query
- PivotTables and pivot charts
- Interactive dashboards with slicers
- Business reporting and reconciliation
- **Project: Sales performance workbook with a dashboard**

### Module 3. SQL Foundations

Query a database in PostgreSQL: filtering, aggregation, CASE, dates, strings and joins, with 34 exercises.

- SELECT, WHERE, ORDER BY and LIMIT
- Aggregates, GROUP BY and HAVING
- CASE, date and string functions
- NULLs and cleaning data with SQL
- Joins: inner, left, full and self
- Join traps: fan-out and double counting
- **Project: Customer and revenue report for an online shop**

### Module 4. Python Foundations

Python for analysts: data structures, functions, files, errors and APIs, with 50 exercises.

- Variables, types and strings
- Conditions and loops
- Lists, dictionaries, tuples and sets
- Functions and comprehensions
- Files, CSV and JSON
- Errors, validation and logging
- Calling an API
- Jupyter, NumPy basics and debugging
- **Project: A script that cleans and summarises a CSV file**

## 📶 Level 2: Intermediate analyst toolkit

**Objective.** Analyse data with analytical SQL, Pandas, statistics and Power BI.

**Completion list.** A learner can:
- Use subqueries, CTEs and window functions to answer analytical questions
- Clean, explore and visualise data with Pandas
- Choose and interpret statistical tests and run an A/B test
- Model data and build an interactive Power BI report with DAX
- Apply row-level security to a report

### Module 5. Analytical SQL

Subqueries, CTEs and window functions for real analysis, with 22 exercises.

- Subqueries
- CTEs and refactoring nested queries
- Window functions: ranking
- Window functions: running totals, moving averages, LAG and LEAD
- Window frames and their traps
- Deduplication and Pareto analysis
- Recursive queries and hierarchies
- **Project: Customer lifetime value and ranking report**

### Module 6. Data Analysis with Pandas

Load, clean, transform, explore and visualise data with NumPy, Pandas, Matplotlib and Seaborn, with 30 exercises.

- Loading and inspecting data
- Selecting, filtering and sorting
- Cleaning: nulls, duplicates, types, strings and dates
- Outliers and validation checks
- GroupBy, aggregation and pivots
- Merging, concatenating and reshaping
- Exploratory data analysis
- Visualization with Matplotlib and Seaborn
- **Project: Cleaning and EDA of a messy HR dataset**

### Module 7. Statistics and Analytical Reasoning

Descriptive and inferential statistics, tests, regression and A/B testing, with 30 problems.

- Descriptive statistics and distributions
- Probability and Bayes' rule
- Sampling and confidence intervals
- Hypothesis testing: t-tests and chi-square
- Correlation and regression
- Interpreting results and avoiding common mistakes
- A/B testing: design, power and analysis
- **Project: A/B test report**

### Module 8. Power BI and Business Intelligence

Power Query, data models, DAX, time intelligence, interactive reports and row-level security, with 30 exercises.

- Loading and shaping data with Power Query
- Data modelling: star schema and relationships
- DAX: measures and calculated columns
- Filter context and CALCULATE
- Time intelligence
- Interactive reports: slicers, drill-through and tooltips
- Row-level security
- Publishing, refresh and performance
- **Project: Executive dashboard with row-level security**

## 📶 Level 3: Advanced analytics practice

**Objective.** Run cohort and retention analyses, tune queries, work with a modern data stack, define trusted metrics and tell a convincing story.

**Completion list.** A learner can:
- Build funnel, cohort and retention analyses
- Read an execution plan and speed up a query
- Explain how a modern analytics stack fits together and build a small ELT with dbt
- Define metrics and a semantic layer that people and tools use the same way
- Present findings with honest uncertainty and a clear recommendation

### Module 9. Advanced SQL: Funnels, Cohorts and Performance

Funnels, cohorts, retention, execution plans and interview-style SQL, with 19 exercises.

- Funnels and conversion analysis
- Cohorts and retention
- Repeat purchase, RFM and churn
- Sessionisation and active users
- Reading execution plans
- Indexes and query optimisation
- Interview-style SQL challenges
- **Project: Cohort and retention analysis**

### Module 10. Modern Data Analytics

Warehouses, lakehouses, ELT, data modelling, dbt and data governance.

- Warehouses, data lakes and lakehouses; OLTP versus OLAP
- Dimensional modelling
- ETL versus ELT and data pipelines
- dbt fundamentals: models, tests and documentation
- Cloud analytics fundamentals
- Data governance and quality
- **Project: A small ELT with dbt**

### Module 11. Business Metrics and Semantic Layers

Define metrics once so that people and tools get the same answer.

- Why metric definitions matter
- Defining a metric: grain, filters, time and owner
- Dimensions, hierarchies and relationships
- A metric catalogue and certification
- Exposing a semantic layer to BI and SQL
- Testing and versioning metric definitions
- **Project: A semantic layer for a business domain**

### Module 12. Data Storytelling and Stakeholder Communication

Turn analysis into a clear, honest story that leads to a decision.

- Audience and decision first
- The structure of a data story
- Choosing charts and avoiding misleading visuals
- Presenting uncertainty and limits honestly
- Writing an executive summary
- Presenting and handling questions
- **Project: A decision memo with charts**

## 📶 Level 4: AI for Data Analysts

**Objective.** Use AI for SQL, Python, BI and reporting, build a small controlled analytics agent, validate every AI-produced result, and prepare for the job.

**Completion list.** A learner can:
- Explain what language models can and cannot do with data
- Write, test and version prompts for analyst tasks
- Generate and review SQL and Python with AI, and check the results
- Use conversational BI and AI summaries on top of a semantic model
- Build a small analytics agent with read-only tools and human approval
- Validate AI-generated numbers, queries and insights before anyone relies on them
- Present a portfolio and perform in analyst interviews

### Module 13. Generative AI and LLM Fundamentals

What language models are, why they hallucinate, and how to use them safely. Taught once here and in the Foundation courses, and not repeated later.

- The map: AI, ML, deep learning and generative AI
- Tokens and context windows
- Training, inference and fine-tuning (concepts)
- Hallucinations and limits in data work
- Multimodal AI
- AI security, privacy and responsible use for analysts
- **Project: An analyst's guide to AI limits**

### Module 14. Prompt Engineering and AI-Assisted Workflows

Write, test and validate prompts for analyst tasks. Taught once here and in the Foundation courses.

- Clear prompts: task, context, constraints and format
- Zero-shot, few-shot and role prompts
- Structured output and validating it
- Multi-step prompts and task decomposition
- Context management
- Testing prompts and keeping a human in the loop
- Drafting and critiquing a data story with AI
- **Project: A prompt pack for analysts**

### Module 15. AI-Powered SQL Analytics

Natural-language-to-SQL, schema-aware prompts, AI debugging and optimisation, validation and secure execution.

- Natural-language-to-SQL with the schema in context
- Schema-aware prompts: tables, sample rows and business definitions
- AI-assisted joins, CTEs and window functions
- Debugging, explaining and optimising queries with AI
- Validating generated SQL: row counts, reconciliation and invariants
- Handling ambiguous questions and self-repair
- Evaluating a text-to-SQL assistant
- Secure execution: read-only roles, limits and allow-lists
- A library of verified queries
- **Project: A safe text-to-SQL assistant**

### Module 16. AI-Powered Python and Statistical Analysis

AI-assisted profiling, cleaning, Pandas code, charts, anomalies and statistics, always with checks.

- AI-assisted data profiling and exploration
- Cleaning assistance with assertions
- Pandas code generation and review
- Visualization recommendations
- Anomaly investigation
- AI-assisted statistics: choosing a method and checking assumptions
- Interpreting results without over-claiming
- Reproducibility and documenting AI-assisted analysis
- Code validation
- **Project: AI-assisted EDA with a validation log**

### Module 17. AI-Powered BI and Conversational Analytics

Conversational BI, AI-assisted DAX, multi-turn analytic dialogue and AI summaries over a governed semantic model.

- Conversational BI and natural-language business questions
- AI-assisted DAX with tests
- Semantic models and measure descriptions for AI
- Multi-turn analytic dialogue and analytic state
- AI-generated dashboards and summaries
- Automated insights: explaining why a metric moved
- Governing AI features in BI
- Personalisation and permissions
- Validating business insights
- **Project: Conversational BI over a semantic model**

### Module 18. Automated Reporting and AI Agents for Analytics

Automated reports with checked numbers, then a small, controlled analytics agent with human approval.

- The reporting pipeline: numbers from queries, words from the model
- Automated checks and insight ranking
- Agents, tools and function calling
- A multi-step analytical workflow
- RAG fundamentals: retrieving definitions and documents
- Connecting an agent to a database and to Python, with controls
- Human approval workflows
- Evaluating and monitoring an agent
- Security and controlled execution
- **Project: A reporting agent with an approval step**

### Module 19. Validating AI-Generated Analysis

A systematic way to check AI-produced queries, numbers and insights before they are used.

- A validation framework: definition, data, method, arithmetic and narrative
- Reconciling to trusted totals
- Invariants and sanity ranges
- Independent recomputation and comparing two methods
- Sampling and spot checks
- Detecting plausible-but-wrong output
- Validation test sets for recurring questions
- Documentation, escalation and sign-off
- **Project: A validation suite and sign-off template**

### Module 20. Portfolio, Job Preparation and Capstone

Publish your work, prepare for interviews, and finish with an end-to-end analytics engagement.

- Git and GitHub for analysts
- Project documentation
- Resume and ATS preparation
- SQL and Python interviews
- Statistics and Power BI interviews
- Business case studies and analytical storytelling
- Mock interviews
- The capstone: an end-to-end analytics engagement
- **Capstone: an end-to-end analytics engagement**
