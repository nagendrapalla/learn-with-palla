# Instructor only: Excel solutions (XL-001 to XL-040)

<p align="center">
  <strong>Instructor solutions — never publish on the learner site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/audience-instructor-dc2626?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/solutions-private-64748b?style=flat-square" />
</p>

---

**Not for learners. Do not publish on the learner site.** Each entry gives the approach, the key formula or step, why it works and the common mistake. These are reference approaches. Before release, each is run on the generated workbooks and the reference results are stored with the exercise.
Column names such as `[deal_value]` are structured references to a Table. Formulas marked 365 need Microsoft 365, with the fallback given.

**XL-001.** Select the range, Insert > Table, name it `tblDeals` in Table Design. Unmerge any merged cells and delete blank rows first. *Why:* a Table expands with the data and makes formulas readable. *Mistake:* leaving a totals row inside the data.
**XL-002.** Numbers: `=VALUE(TRIM(SUBSTITUTE([@deal_value_text],",","")))`, or Text to Columns with the right type. Dates: `=DATEVALUE([@created_text])` or Text to Columns > Date (state the source order, for example DMY). Convert formulas to values after checking. *Mistake:* day and month swapped for ambiguous dates; check with a date past the 12th.
**XL-003.** Format > Number > Currency; custom date `dd-mmm-yyyy`; custom number format `#,##0;[Red]-#,##0`. Add a title cell and a note naming the currency. *Mistake:* using spaces to align text.
**XL-004.** Filter `status = won` and `region = West`, then Sort by `deal_value` descending, and take the first ten rows. *Why:* filter first, then sort. *Mistake:* sorting the visible column only and breaking row alignment (a Table prevents this).
**XL-005.** `=[@deal_value]*(1-[@discount_pct]/100)` if percent is 0 to 100, or without `/100` if it is stored as a fraction. Check the range first with `MAX`. *Mistake:* applying the discount twice.
**XL-006.** `=IF([@deal_value]>=Settings!$B$2,"Large",IF([@deal_value]>=Settings!$B$1,"Medium","Small"))`. Thresholds live on a Settings sheet. *Mistake:* hard-coded numbers inside the formula.
**XL-007.** 365: `=IFS([@deal_value]>=Settings!B4, Settings!C4, [@deal_value]>=Settings!B3, Settings!C3, [@deal_value]>=Settings!B2, Settings!C2, TRUE, Settings!C1)`. Fallback: nested `IF` in the same order, highest band first. *Mistake:* bands in the wrong order, so the first test always wins.
**XL-008.** `=AND([@status]="lost",[@discount_pct]>Settings!$B$6)`. Verify the count with a `COUNTIFS`. *Mistake:* using `OR` when both conditions must hold.
**XL-009.** `=SUMIFS(tblDeals[net_value],tblDeals[region],$A2,tblDeals[product_line],B$1,tblDeals[status],"won")`. Check that the grand total equals `SUMIFS` over `won` only. *Mistake:* missing `$` anchors, so the formula does not copy.
**XL-010.** Wins: `=COUNTIFS(tblDeals[rep_id],$A2,tblDeals[status],"won")`. Average: `=IFERROR(AVERAGEIFS(tblDeals[net_value],tblDeals[rep_id],$A2,tblDeals[status],"won"),0)` or `NA()` if zero would mislead. *Mistake:* hiding all errors with `IFERROR` before finding out why they occur.
**XL-011.** `=MIN()`, `=MAX()`, `=AVERAGE()`, `=MEDIAN()`, `=STDEV.S()`. Cross-check with Data Analysis > Descriptive Statistics. *Note:* `STDEV.S` is the sample statistic.
**XL-012.** `Q1=QUARTILE.INC(range,1)`, `Q3=QUARTILE.INC(range,3)`, `IQR=Q3-Q1`; flag `=OR([@v]<Q1-1.5*IQR,[@v]>Q3+1.5*IQR)`. *Why:* a rule, not eyeballing. *Mistake:* removing outliers without asking whether they are real.
**XL-013.** `=PROPER(TRIM(CLEAN([@name])))`. *Note:* `TRIM` collapses internal double spaces; `CLEAN` removes non-printing characters. Non-breaking spaces need `SUBSTITUTE(x,CHAR(160)," ")`.
**XL-014.** 365: `=TEXTJOIN(", ",TRUE,[@last],[@first])`. Fallback: Text to Columns on a space or comma, then `=[@last]&", "&[@first]`. Both versions should produce identical text.
**XL-015.** `=[@closed_date]-[@created_date]`. Report rows where it is negative in a separate list: `=IF(x<0,"check",x)`. Average only valid cycles: `=AVERAGEIFS(cycle,cycle,">=0")`. *Why:* the dataset plants closed-before-created rows.
**XL-016.** Quarter: `=YEAR([@d])&"-Q"&ROUNDUP(MONTH([@d])/3,0)`. Week: `=ISOWEEKNUM([@d])` (or `WEEKNUM`). *Check:* 31 March gives Q1 and 1 April gives Q2. State the fiscal-year rule if it differs from the calendar year.
**XL-017.** `=VLOOKUP([@rep_id],tblReps,2,FALSE)`. *Mistake:* omitting `FALSE`, which gives approximate matches. The key must be the first column of the range.
**XL-018.** 365: `=XLOOKUP([@territory_id],tblTerr[id],tblTerr[region],"Unassigned")`. Fallback: `=IFERROR(INDEX(tblTerr[region],MATCH([@territory_id],tblTerr[id],0)),"Unassigned")`.
**XL-019.** `=INDEX(quota_table, MATCH(rep, rep_col, 0), MATCH(qtr, qtr_row, 0))`; wrap with `IFERROR(...,"No such rep/quarter")`.
**XL-020.** Sorted ascending thresholds table: `=VLOOKUP([@deal_value],tiers,2,TRUE)` or `=INDEX(names,MATCH(v,thresholds,1))`. A value equal to a threshold returns that threshold's tier. *Mistake:* an unsorted table.
**XL-021.** Compare `LEN`, then fix the key: `=TRIM([@id])` on text keys, or `=VALUE()` when one side is text and the other a number. *Cause:* trailing spaces or text numbers. Fix the data once, not every lookup.
**XL-022.** Copy to a new sheet, add a cleaned key column `=LOWER(TRIM([@email]))`, Remove Duplicates on that column, record before and after counts in a log. *Mistake:* deduplicating on the raw email.
**XL-023.** `=PROPER(TRIM([@status]))` or Find and Replace. Verify with a PivotTable listing statuses. *Mistake:* case-insensitive Replace missing variants with spaces.
**XL-024.** Text to Columns with a delimiter, or Flash Fill (Ctrl+E) from a typed example. Check 20 rows. *Note:* Flash Fill is a pattern guess, so verify.
**XL-025.** `=IF(ISBLANK([@x]),"",[@x])`; use `IFERROR` only after identifying each error type. Document: blank discount = no discount; blank value = excluded and counted. *Mistake:* filling blanks with 0.
**XL-026.** Data > From Text/CSV > Transform: set types, Remove Rows > Remove Blank Rows, Close & Load To > Table. Replace the file and Refresh. *Why:* the steps are replayed on refresh.
**XL-027.** Select the identifier columns, Transform > Unpivot Other Columns. Rename Attribute and Value to `month` and `target`. *Check:* rows = reps × 12.
**XL-028.** Data > Get Data > From File > From Folder, Combine & Transform, add a column from `Source.Name`. A 13th file appears after Refresh. *Mistake:* hard-coding file names.
**XL-029.** Insert > PivotTable, rows = category, values = Sum of line revenue. Grand total must equal `SUM` of the source.
**XL-030.** Value Field Settings > Show Values As > % of Row Total. Each row should show 100 percent in total.
**XL-031.** Group dates by Months and Years; Show Values As > % Difference From (previous). The first period has no comparator.
**XL-032.** Insert > PivotChart; Row Labels > Value Filters > Top 10 > set 5 by Sum of revenue.
**XL-033.** Cause: the value column contains text (so it counts). Convert to numbers, refresh, and change the field setting to Sum.
**XL-034.** Insert > Slicer (and Timeline) > Report Connections, tick every pivot. One click filters both.
**XL-035.** `=GETPIVOTDATA("Sum of net_value",$A$3)` for revenue; win rate = wins/total deals from a second pivot; average deal = revenue/wins. KPIs follow the slicers because the pivots do.
**XL-036.** Insert > Combo chart: revenue as columns, quota as a line. Label both axes and the units.
**XL-037.** Lay out on one printable page: KPIs at the top, charts below, slicers on the side; hide gridlines; set the print area. *Check:* every number traces to a pivot.
**XL-038.** Summary sheet from pivots plus three commentary sentences, each citing a number that exists on the sheet. *Mistake:* commentary stating a number that is not in the workbook.
**XL-039.** Compare row counts, then totals, then categories of difference (duplicates, filters, dates, status). Show a bridge: source total, adjustments, workbook total. The adjustments sum to the gap.
**XL-040.** In order: unmerge and delete blanks, fix types, remove totals rows, build the pivot, answer each question with a check. Spend two minutes planning aloud. Interviewers look for order and checking, not speed alone.
