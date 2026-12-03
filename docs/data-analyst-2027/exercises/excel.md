# Excel exercises (XL-001 to XL-040)

<p align="center">
  <strong>Learner exercise bank for the analyst curriculum.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/audience-learners-0ea5e9?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/type-exercises-16a34a?style=flat-square" />
</p>

---

Datasets: SalesDrive and ShopNova workbooks (messy, as spreadsheets are), PeopleOps extract. See [README.md](README.md) for the column meanings. Solutions: [../instructor/excel.md](../instructor/excel.md).

| ID | Title | Level | Dataset | Task and business context | Expected output | Skills | Acceptance criteria | Hint |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| XL-001 | Turn raw rows into a Table | B | SalesDrive `deals` sheet | The sales ops lead keeps a flat list that nobody can sort safely. Convert it into a proper Excel Table | A Table named `tblDeals`, headers frozen, one header row, no blank rows or columns | Tables, naming | Table name is `tblDeals`; formulas can use structured references; no merged cells remain | The shortcut for "Format as Table" |
| XL-002 | Fix text that looks like numbers and dates | B | SalesDrive `deals` | Deal values and dates arrived as text, so sums and sorting are wrong. Convert them | `deal_value` numeric, `created_date` and `closed_date` real dates, an unchanged row count | Data types | `SUM` of the column equals the sum of the cleaned values; sorting by date is chronological; row count is unchanged | Text-to-columns or `VALUE`/`DATEVALUE` |
| XL-003 | Format a report for a reader | B | ShopNova orders extract | A manager prints the report. Make it readable | Currency formats, dates as `dd-mmm-yyyy`, negative numbers in red, a title and units | Formatting | No `####`; one format per column; a note names the currency | Custom number formats |
| XL-004 | Find the top deals | B | SalesDrive | Which 10 won deals were largest in the West region? | A filtered, sorted list of 10 rows | Sort, filter | Only `status = won` and the region; sorted descending; exactly 10 rows | Custom sort with two levels |
| XL-005 | Calculate net deal value | B | SalesDrive | Finance wants value after discount | New column `net_value = deal_value × (1 − discount_pct)` | Calculated columns | A spot check of three rows matches a calculator; formula uses structured references | `discount_pct` may be stored as 0 to 100 |
| XL-006 | Classify deal size | B | SalesDrive | Reps report Small, Medium and Large deals | Column `size` with three labels | `IF` | Thresholds live in cells, not inside the formula | Put thresholds on a settings sheet |
| XL-007 | Commission tiers with IFS | I · Excel-365 | SalesDrive | Commission rates depend on deal size bands | Column `commission_rate` using four bands | `IFS`, ranges | Band edges are inclusive as specified; fallback with nested `IF` produces identical results | `IFS` needs a final `TRUE` case |
| XL-008 | Risky deals flag | B | SalesDrive | Flag lost deals with a discount above a limit | Column `risk_flag` of TRUE/FALSE | `AND`, `OR` | The limit is an input cell; count of flags matches a filtered count | |
| XL-009 | Revenue by region and product | I | SalesDrive | The regional head wants a matrix of won revenue | Region × product-line table | `SUMIFS` | Grand total equals total won revenue; cell formulas copy across without edits | Mixed references |
| XL-010 | Win count and average deal by rep | I | SalesDrive | Ranking reps fairly | Per-rep wins, average won value | `COUNTIFS`, `AVERAGEIFS` | Sum of wins equals total wins; no `#DIV/0!` for reps with no wins | Wrap with `IFERROR` only after understanding the error |
| XL-011 | Summarise deal values | B | SalesDrive | What does a typical deal look like? | min, max, mean, median, standard deviation | Statistical functions | All five values match the Data Analysis summary | |
| XL-012 | Flag outliers with quartiles | I | SalesDrive | Unusually large deals distort averages | Column `is_outlier` using the IQR rule | `QUARTILE.INC`, logic | Outlier count equals the rule applied by hand to the sorted list | 1.5 × IQR beyond Q1/Q3 |
| XL-013 | Clean names with text functions | B | ShopNova `customers` | Names have stray spaces and mixed case | Column `clean_name` in proper case | `TRIM`, `PROPER`, `CLEAN` | No leading or trailing spaces; no double spaces; row count unchanged | |
| XL-014 | Build display names | I · Excel-365 | PeopleOps | Reports need "Last, First" | Column `display_name` | `TEXTJOIN`, `LEFT`, `FIND` (fallback: Text to Columns) | Fallback gives the same result as the 365 formula | `TEXTSPLIT` is 365 only |
| XL-015 | Deal cycle time | B | SalesDrive | How long do deals take to close? | Column `cycle_days` and an average | Date arithmetic | Negative cycles are listed separately, not silently averaged | The dataset has `closed_date` earlier than `created_date` in some rows |
| XL-016 | Quarter and week labels | I | SalesDrive | Reports group by fiscal quarter | Columns `quarter` ("2025-Q2") and `week` | `TEXT`, `ROUNDUP`, `MONTH` | Every row falls into exactly one quarter; boundary dates are correct | Check 31 March and 1 April |
| XL-017 | Add rep names with VLOOKUP | B | SalesDrive `deals`, `reps` | Deals only hold a rep id | Column `rep_name` | `VLOOKUP` exact match | No `#N/A`; row count unchanged | The fourth argument must be FALSE |
| XL-018 | Lookup with XLOOKUP and a default | I · Excel-365 | SalesDrive | Some territory ids are missing | Column `region` with "Unassigned" when not found | `XLOOKUP` (fallback: `IFERROR` + `INDEX/MATCH`) | Both versions produce identical values | |
| XL-019 | Two-way lookup | I | SalesDrive `quotas` | Find quota for a rep and a quarter | A cell that returns the quota given two selections | `INDEX`, `MATCH` | Works for every rep/quarter pair; error message for an invalid pair | |
| XL-020 | Approximate-match bands | A | SalesDrive | Look up a tier from sorted thresholds | Column `tier` | Approximate `MATCH`/`VLOOKUP` | Values at the exact threshold go to the higher tier; the table is sorted ascending | |
| XL-021 | Why does this lookup fail? | I · Debug | ShopNova, SalesDrive | A lookup returns `#N/A` for ids that visibly exist | A corrected lookup and a one-line cause | Trailing spaces, text vs number keys | Zero `#N/A` left; the fix changes the key, not the lookup | `LEN` to compare |
| XL-022 | Remove duplicates safely | B | ShopNova `customers` | Duplicate customers inflate counts | A deduplicated sheet and a removal log | Remove Duplicates, logging | The log gives the before and after counts; the original sheet is untouched | Compare on a cleaned email, not the raw one |
| XL-023 | Standardise statuses | B | ShopNova `orders` | "shipped", "Shipped" and "SHIPPED" appear | One value per status | `LOWER`/`PROPER`, Find and Replace | Pivot of statuses shows no near-duplicates | |
| XL-024 | Split addresses | I | ShopNova | Addresses sit in one column | Columns street, city, state | Text to Columns, Flash Fill | Row count unchanged; a sample of 20 rows is correct | |
| XL-025 | Deal with blanks and errors | I | SalesDrive | Blanks and errors break totals | Cleaned columns with documented rules | `IFERROR`, `ISBLANK`, defaults | A "decisions" note states what each rule assumes | Do not fill blanks with 0 without thinking |
| XL-026 | Import and shape a CSV in Power Query | I | ShopNova `orders.csv` | Replace manual cleaning with a repeatable query | A query that sets types, removes blank rows and loads to a Table | Power Query | Refreshing after the file changes gives updated rows | |
| XL-027 | Unpivot monthly columns | I | SalesDrive monthly workbook | Targets are in 12 columns, one per month | A long table with columns rep, month, target | Unpivot | 12 rows per rep; no lost values | Unpivot other columns |
| XL-028 | Combine a folder of monthly files | A | SalesDrive monthly files | Twelve monthly files must become one table | One query that appends all files and adds a `source_file` column | Power Query folder connector | Adding a 13th file and refreshing works with no query edits | |
| XL-029 | First PivotTable | B | ShopNova items | Revenue by category | PivotTable with revenue by category, sorted | PivotTable | Grand total equals the source total | |
| XL-030 | Percent of row total | I | SalesDrive | Share of each product within a region | Pivot of region × product with percent of row | Show Values As | Each row sums to 100 percent | |
| XL-031 | Group dates and show growth | I | ShopNova | Month-over-month change | Pivot by month with percent difference from the previous month | Date grouping, Show Values As | First month shows no change; values match a manual check | |
| XL-032 | Pivot chart with a top 5 | I | ShopNova | Show the top five categories | A pivot chart limited to five | Pivot charts, value filters | Changing the date filter updates the chart | |
| XL-033 | The pivot shows counts, not sums | I · Debug | SalesDrive | A pivot counts deals instead of summing value | A corrected pivot and the cause | Data types, field settings | Totals equal `SUM`; no blank-as-text cells remain | Look for text in the value column |
| XL-034 | Add slicers and a timeline | I | SalesDrive | Let a manager filter several pivots at once | Two pivots connected to one slicer and one timeline | Slicers, report connections | One click filters both pivots | |
| XL-035 | KPI cards from a pivot | I | SalesDrive | Show revenue, win rate and average deal at the top | Three KPI cells that respond to slicers | `GETPIVOTDATA`, formulas | KPIs change with slicers and match the pivot | |
| XL-036 | Revenue versus target chart | I | SalesDrive | Compare revenue with quota | A combo chart with a target line | Combo charts | Axes are labelled; the target is a line | |
| XL-037 | One-page interactive dashboard | A | SalesDrive | Assemble three charts, three KPIs and two slicers | A single printable page | Dashboard layout | Fits one page; no chart without a title; every number traces to a pivot | |
| XL-038 | Month-end sales report | I · Scenario | SalesDrive | The VP needs a report and a three-sentence commentary | A workbook with a summary sheet and commentary | Reporting | Every number in the commentary appears in the workbook | |
| XL-039 | Reconcile the report to the source | A · Scenario | SalesDrive + `deals` CSV | Finance says your total differs from the database | A reconciliation sheet explaining each difference | Reconciliation | Differences sum to the gap; each is explained | Start with row counts |
| XL-040 | Live spreadsheet case | A · Interview | SalesDrive messy sheet | In 20 minutes: clean it, build a pivot and answer three questions | A clean sheet, one pivot and three written answers | Speed and clarity | Three correct answers; steps are repeatable | |
