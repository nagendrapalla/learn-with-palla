# The exercise library

**280 exercises.** Each has an ID, a title, a difficulty, a problem statement with its business context, an input dataset, an expected output, the skills
tested, acceptance criteria, and an optional hint. **Solutions are not here.** They are in `../instructor/`, in a file per technology, and are never shown to a learner before they have attempted the exercise.

| File | IDs | Count | Target in the brief |
| --- | --- | ---: | ---: |
| [excel.md](excel.md) | XL-001 to XL-040 | 40 | 40 |
| [sql.md](sql.md) | SQL-001 to SQL-075 | 75 | 75 |
| [python.md](python.md) | PY-001 to PY-050 | 50 | 50 |
| [pandas.md](pandas.md) | PD-001 to PD-030 | 30 | 30 |
| [statistics.md](statistics.md) | ST-001 to ST-030 | 30 | 30 |
| [powerbi.md](powerbi.md) | PB-001 to PB-030 | 30 | 30 |
| [ai-analytics.md](ai-analytics.md) | AI-001 to AI-025 | 25 | 25 |
| **Total** | | **280** | **280** |

The targets are minimums. The library grows as learners and instructors add exercises with the same fields.

## Columns in every table

| Column | Meaning |
| --- | --- |
| **ID** | Stable identifier. Never reused |
| **Title** | A short name |
| **Level** | `B` beginner, `I` intermediate, `A` advanced. A suffix marks the kind: **Scenario** (a business situation with a decision), **Debug** (find and fix a wrong result), **Interview** (a timed, interview-style challenge), **AI** (an AI-assisted exercise that ends in validation) |
| **Dataset** | The dataset and tables from [../datasets.md](../datasets.md) |
| **Task and business context** | The problem statement and why the business asks |
| **Expected output** | The shape of a correct result: columns, ordering, row rules. **Values come from running the reference solution on the generated data. None are written here** |
| **Skills** | What the exercise tests |
| **Acceptance criteria** | What a learner can check without help (a reconciliation, a row-count rule, a test) |
| **Hint** | Optional. Shown only after a second failed attempt |

## Rules
- A learner sees the hint after a second failed attempt, and the solution only after submitting an attempt.
- Every AI exercise ends with a **validation note**: what the learner checked before trusting the AI's output.
- Exercises tagged `Excel-365` use a function that needs Microsoft 365. Each has a fallback that works in older Excel, LibreOffice or Google Sheets.
- Where an exercise asks for a number, the acceptance criterion is "matches the reference result", and the reference is produced by the dataset generator's test harness.
