# Instructor only: Power BI solutions (PB-001 to PB-030)

<p align="center">
  <strong>Instructor solutions — never publish on the learner site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/audience-instructor-dc2626?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/solutions-private-64748b?style=flat-square" />
</p>

---

**Not for learners. Do not publish on the learner site.** Reference approaches and DAX. **Verify menu names, features and licence limits against the Power BI version used.** Each is run and its output stored before release. Table names: `Orders`, `OrderItems`, `Products`, `Customers`, `Dates`.

**PB-001.** Get Data > Text/CSV, Excel workbook, PostgreSQL database. Compare each query's row count with its source.
**PB-002.** Use Home > Use First Row as Headers, Transform > Data Type, Remove Rows > Remove Errors (after counting them with Keep Errors). The applied steps list is the audit trail.
**PB-003.** Home > Merge Queries, Orders to Customers on `customer_id`, Left Outer; expand only the needed columns. Row count is unchanged for a many-to-one lookup.
**PB-004.** Select identifier columns > Unpivot Other Columns. Split a combined column by delimiter. Add a custom column with `Text.Start`.
**PB-005.** Remove unused columns at the start; add `RangeStart`/`RangeEnd` style date parameters or a filter step. Right-click a step > View Native Query to see whether it folds.
**PB-006.** One-to-many from dimension to fact (`Customers[customer_id]` to `Orders[customer_id]`); single-direction filters. Avoid bi-directional unless justified.
**PB-007.** Split a flat table into one fact (keys and measures) and dimensions (descriptive columns, unique keys), then relate them.
**PB-008.** `Dates = CALENDAR(DATE(2023,1,1), DATE(2025,12,31))` plus `Year = YEAR([Date])`, `Month = FORMAT([Date],"mmm")`, `MonthNo = MONTH([Date])`. Mark as date table; relate to `Orders[order_date]`.
**PB-009.** Two active paths create ambiguity. Make one relationship inactive, and use `USERELATIONSHIP` in a measure when the second path is needed.
**PB-010.** Hide key columns; format currency; Sort by Column (`Month` by `MonthNo`); group measures in display folders.
**PB-011.** `Revenue = SUMX(OrderItems, OrderItems[quantity]*OrderItems[unit_price])`; `Orders = DISTINCTCOUNT(Orders[order_id])`; `Customers = DISTINCTCOUNT(Orders[customer_id])`. Compare with SQL results.
**PB-012.** `AOV = DIVIDE([Revenue],[Orders])`; `Margin % = DIVIDE([Revenue]-[Cost],[Revenue])`. `DIVIDE` returns blank instead of an error.
**PB-013.** `Revenue Electronics = CALCULATE([Revenue], Products[category]="Electronics")`.
**PB-014.** A calculated column is computed per row at refresh (row context); a measure is computed at query time in the filter context. A ratio column summed over rows gives the wrong total; the measure gives the right ratio.
**PB-015.** `Share = DIVIDE([Revenue], CALCULATE([Revenue], REMOVEFILTERS(Products[category])))`.
**PB-016.** Cause: a measure that multiplies columns from different grains evaluated at the total level. Use an iterator: `SUMX(OrderItems, OrderItems[quantity]*RELATED(Products[unit_cost]))` so it evaluates row by row, then totals.
**PB-017.** `Revenue YTD = TOTALYTD([Revenue], Dates[Date])`.
**PB-018.** `Revenue LY = CALCULATE([Revenue], SAMEPERIODLASTYEAR(Dates[Date]))`; `YoY % = DIVIDE([Revenue]-[Revenue LY],[Revenue LY])`.
**PB-019.** `Revenue R3M = CALCULATE([Revenue], DATESINPERIOD(Dates[Date], MAX(Dates[Date]), -3, MONTH))`.
**PB-020.** A partial current month compares a few days with a full month last year. Show only complete periods: filter to months before the latest full month, or add a flag `Is Complete Month` and use it.
**PB-021.** Match questions to visuals: trend, line; ranking, sorted bar; composition of few parts, stacked bar or donut with at most 5 slices; relationship, scatter; detail, table.
**PB-022.** View > Sync slicers; choose pages and visible state. A selection on one page applies to the others.
**PB-023.** Add a hierarchy (Department > Doctor), a report-page tooltip, and bookmarks for two views. Test drill mode on a chart.
**PB-024.** Add a drill-through page with a field in the Drill-through well; add a back button. Right-click a department to open the detail.
**PB-025.** Conditional formatting by rules; KPI card with target; check contrast and add alt text. Use icons or text as well as colour.
**PB-026.** Modeling > Manage Roles: `[region] = "West"`. Test with View as.
**PB-027.** A `Security` table maps user emails to regions. Role filter: `Security[email] = USERPRINCIPALNAME()`, related to the region dimension. Test with three emails and confirm no rows leak (including for a user missing from the table).
**PB-028.** Publish to a workspace; set a scheduled refresh (needs a gateway for on-premises sources). **State which steps need a paid licence** and which do not.
**PB-029.** Performance Analyzer shows the slowest visual; reduce cardinality (remove high-cardinality columns, summarise), simplify the measure, reduce visuals per page. Record before and after times.
**PB-030.** Open with the question, the answer, then the three numbers that support it; show the definition of each metric if asked; end with a recommendation and a caveat. Rehearse a 5-minute version.
