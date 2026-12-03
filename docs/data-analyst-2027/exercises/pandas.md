# Pandas exercises (PD-001 to PD-030)

<p align="center">
  <strong>Learner exercise bank for the analyst curriculum.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/audience-learners-0ea5e9?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/type-exercises-16a34a?style=flat-square" />
</p>

---

Datasets: ShopNova, PeopleOps, LeadForge, TrustBank (CSV). **Check the Pandas version at authoring**: some defaults and warnings change between major versions. Solutions: [../instructor/pandas.md](../instructor/pandas.md).

| ID | Title | Level | Dataset | Task and business context | Expected output | Skills | Acceptance criteria | Hint |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| PD-001 | Load and inspect | B | ShopNova `orders.csv` | First look at a new file | A DataFrame with parsed dates and a short profile | `read_csv`, `dtype`, `parse_dates`, `info`, `describe` | Dates are datetimes; row count matches the file | |
| PD-002 | Missing values report | B | `customers.csv` | Which columns have gaps? | A table of missing counts and percent | `isna`, `sum` | Percentages sum correctly; sorted by size | |
| PD-003 | Select rows and columns | B | `orders` | Pull a subset for a manager | A sub-frame | `loc`, `iloc` | Column order as requested; index handled | |
| PD-004 | Filter with conditions | B | `orders` | Shipped orders above a value | A filtered frame | Boolean masks, `query` | Both methods give the same rows | |
| PD-005 | Sort and top N | B | `order_items` | Ten highest line values | A 10-row frame | `sort_values`, `nlargest` | Ties handled by a stated rule | |
| PD-006 | Add calculated columns | B | `order_items` | Line revenue and margin | New columns | `assign` | Spot checks match; no chained-assignment warning | |
| PD-007 | Counts and uniques | B | `customers` | Customers per channel and distinct states | Two small tables | `value_counts`, `nunique` | Counts equal the row count | |
| PD-008 | Tidy column names | B | Messy export | Make column names consistent | `snake_case` names | `rename`, `str` methods | No spaces or capitals remain | |
| PD-009 | The chained assignment warning | B · Debug | `orders` | An update silently does nothing | A correct update and the cause | `loc`, copies and views | The change is visible in the DataFrame | |
| PD-010 | Decide what to do with nulls | B | `orders` | `fillna`, `dropna` or leave? | A choice per column with a reason | Missing-data decisions | A written justification for each; no blanket fill | |
| PD-011 | Duplicates with rules | I | `customers` | Duplicate customers by normalised email | A deduplicated frame and a log | `duplicated`, `drop_duplicates` | Keep rule is stated; counts before and after reported | |
| PD-012 | Prices stored as text | I | `orders.csv` | Currency symbols and commas | A numeric column | `to_numeric(errors="coerce")` | Coerced failures are counted and listed | |
| PD-013 | Standardise labels | I | `orders` | Mixed-case statuses | One label per status | `str.strip`, `str.lower`, `replace` | No near-duplicates remain | |
| PD-014 | Mixed date formats | I | PeopleOps `employees.csv` | Dates arrive in three formats | A datetime column and a list of failures | `to_datetime`, formats | Unparseable dates are flagged, not dropped | |
| PD-015 | Outliers with a rule | I | `salaries` | Find and handle extreme pay values | A flag column and a decision note | IQR, flags | Treatment is documented; original kept | Annual versus monthly salaries are mixed |
| PD-016 | Integrity checks | I | `orders`, `customers` | Every order should have a customer | A report of violations | Assertions, `isin` | Violations listed; an `assert` fails on bad data | |
| PD-017 | Group and aggregate | I | `order_items`, `products` | Revenue by category | A grouped table | `groupby`, `agg` | Total equals the sum of items | |
| PD-018 | Named aggregation | I | `orders` | Orders, revenue and mean value per customer | One row per customer | Named aggregation | Column names are readable | |
| PD-019 | Merge doubled my rows | I · Debug | `order_items`, `returns` | Revenue doubled after a merge | A corrected merge and cause | `merge(validate=...)` | `validate` raises on the bad merge; total reconciles | |
| PD-020 | Find the unmatched | I | `orders`, `customers` | Orders with no customer | A list | `merge(indicator=True)` | Count equals an anti-join | |
| PD-021 | Combine monthly files | I | Twelve CSVs | One table with a source column | A single DataFrame | `concat`, `glob` | Rows equal the sum of files; schema differences handled | |
| PD-022 | Pivot revenue | I | `orders`, `products` | Month by category matrix | A pivot table | `pivot_table` | Margins reconcile to totals | |
| PD-023 | Wide to long | I | Monthly targets | Months in columns | A long table | `melt` | One row per rep per month | |
| PD-024 | Window-style calculations | A | `orders` | Rank, running total and rolling mean | New columns | `transform`, `rank`, `cumsum`, `rolling` | Matches the SQL versions (SQL-048, SQL-049) | |
| PD-025 | Summaries and distributions | B | `orders` | Describe order values and plot a histogram | Table and chart | `describe`, histograms | Axes labelled; bins justified | |
| PD-026 | A sorted bar chart | I | `order_items` | Revenue by category | A labelled chart | Seaborn/Matplotlib | Sorted bars; title; units; readable labels | |
| PD-027 | Time series by resampling | I | `orders` | Revenue by week | A line chart | `resample`, plotting | Weekly totals reconcile to the daily sum | |
| PD-028 | Correlation, carefully | I | AdPulse `daily_spend` | Spend versus conversions | A heatmap and an interpretation | `corr`, heatmaps | Notes that correlation is not causation and names a confounder | |
| PD-029 | Attrition EDA | A · Scenario | PeopleOps | Where is attrition concentrated? | A notebook with three charts and findings | EDA | The planted department/tenure finding is surfaced and supported | |
| PD-030 | Clean and analyse in 30 minutes | A · Interview | Messy sales CSV | A timed case | A runnable notebook with three answers | Speed, structure | Restart-and-run works; each answer has its check | |
