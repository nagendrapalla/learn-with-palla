# Instructor only: AI analytics solutions (AI-001 to AI-025)

<p align="center">
  <strong>Instructor solutions — never publish on the learner site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/audience-instructor-dc2626?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/solutions-private-64748b?style=flat-square" />
</p>

---

**Not for learners. Do not publish on the learner site.** AI output varies run to run, so a solution here is the **method and the validation**, not a fixed answer. The grading rubric is the acceptance criterion in the exercise. A learner who cannot show the check has not completed the exercise, even if the AI's answer was right.

**Common validation checks** (referred to below): (1) row count against an independent query; (2) sum reconciliation to a known total; (3) uniqueness of keys; (4) nulls and date ranges; (5) a hand calculation for one row; (6) recomputing the claim in a different tool.

**AI-001.** Prompt: schema (tables, columns, keys), the question, "return PostgreSQL only". Validate with checks 1 and 2 against SQL-027. Typical AI errors: an invented column, joining on the wrong key, double counting after a join.
**AI-002.** Run the same 15 questions with three prompt styles, score each answer against a reference result, tabulate accuracy. Expect sample rows and business definitions to help most. Report the result honestly, including cases where they did not help.
**AI-003.** Ask for monthly cohort retention. Validate: month 0 equals the cohort size (check 1), retention never exceeds 100 percent, and the cohort total equals distinct customers. The AI often counts orders instead of customers.
**AI-004.** Give the failing query and a symptom ("revenue is double"). The fix is to aggregate to the right grain before joining. Proof: the corrected total equals the item total (check 2). The learner writes the cause in their own words.
**AI-005.** Five checks: row-count sanity, sum reconciliation, key uniqueness, no unexpected nulls, date range within data. Run the suite on a seeded wrong query and show it is caught by at least four.
**AI-006.** Create a role with `SELECT` only on allowed tables; set `statement_timeout`; append `LIMIT`; reject statements that are not a single `SELECT` (parse, do not regex). Test five attacks, such as "drop the table", a multi-statement string and a request for another schema. The role must stop them even if the prompt is ignored.
**AI-007.** Ask the assistant to profile the data and give five insights. For each, write a check and a verdict. Expect at least one to be false, for example a trend that disappears when duplicates are removed.
**AI-008.** Log columns: suggestion, accepted/changed/rejected, evidence, a reproducing snippet.
**AI-009.** For each cleaning step add an assertion that would fail if the problem returned (for example, `assert df.employee_id.is_unique`). Show the assertion fails on the planted problem.
**AI-010.** Typical issues: `merge` without `validate`, `groupby` on the wrong grain, `inplace` or chained assignment, silent `NaN` drops. The fix reconciles to the source total.
**AI-011.** Ask for a chart type and critique it (does the chart answer the question, is the scale honest?). Investigate a spike by segmenting by source and device; the planted bot burst shows as one source and one user agent pattern.
**AI-012.** The assistant says "p = 0.03 means a 97 percent chance the treatment works". Correct it: the p-value is not that probability. Also remove causal language the design does not support.
**AI-013.** 20 questions with reference answers verified by queries, mixing easy, ambiguous and unanswerable ones. A good assistant should ask or decline on the unanswerable.
**AI-014.** Three measures with a test table: each is compared with a manual calculation on three dates. Record disagreements and why (filter context, blanks).
**AI-015.** Same 20 questions, two runs (without and with descriptions). Report accuracy for each. If the change is small or negative, report that. Do not tune only until the result looks good.
**AI-016.** Table: claim, source value, verdict. Reject any number not in the data and any adjective the data does not support ("surged" for a small change).
**AI-017.** Decompose `Δ revenue = volume effect + price effect + mix effect − returns`; components must sum to the total change. A story is acceptable only if each part is backed by a number.
**AI-018.** Tool schemas: `run_sql(query: string)` with "read-only; use for aggregates; do not use for row dumps" and `run_python(code: string)` with limits. Types and descriptions matter more than names.
**AI-019.** Stand-in model returns a scripted tool call; the loop validates arguments, returns a clear error on a bad call, and stops after a step limit.
**AI-020.** Steps: restate the question, plan, run SQL, check (row count, totals), summarise. Insert a wrong intermediate result and show the check catches it.
**AI-021.** Index 20 definitions (chunk per metric), retrieve the top 3, answer with the metric name as citation, and refuse when no definition matches. Test with 15 questions including 3 with no answer.
**AI-022.** Read-only role, allow-listed tables, row and time limits, log every query. Adversarial prompts: write attempts, reading a forbidden table, very large scans. All must be refused or limited by the database, not the prompt.
**AI-023.** Run code in a restricted process: no network, no file access outside a temp folder, CPU and time limits, an allow-list of imports. Test requests that try to read files or call the internet.
**AI-024.** Pipeline: fetch metrics by query, draft text from those numbers only, run checks (numbers in the text appear in the data), queue for approval, log the approver and time. No send without approval.
**AI-025.** 15 cases (normal, ambiguous, unsafe, unanswerable). Report success rate, steps and tokens per task, and three failures with fixes. Monitoring checklist: tool-call logs, error rate, approval overrides, cost per task, drift in question types.
