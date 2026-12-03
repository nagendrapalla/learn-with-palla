# Power BI exercises (PB-001 to PB-030)

<p align="center">
  <strong>Learner exercise bank for the analyst curriculum.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/audience-learners-0ea5e9?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/type-exercises-16a34a?style=flat-square" />
</p>

---

Datasets: CityCare, ShopNova, SalesDrive, MoveFast, AdPulse. **Tool note:** Power BI Desktop runs on Windows (see the README). Exercises PB-026 to PB-028 use features that depend on the licence or the online service. **Verify** at authoring. Solutions: [../instructor/powerbi.md](../instructor/powerbi.md).

| ID | Title | Level | Dataset | Task and business context | Expected output | Skills | Acceptance criteria | Hint |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| PB-001 | Connect to three kinds of source | B | ShopNova CSV, SalesDrive workbook, PostgreSQL | Load orders from a file, a workbook and a database | Three queries in Power Query | Connectors | Row counts match the sources | |
| PB-002 | Types, headers and errors | B | SalesDrive | Fix headers and data types and remove error rows | A clean query with applied steps | Power Query steps | Applied steps are readable; errors counted and logged | |
| PB-003 | Merge to look up | I | `orders`, `customers` | Add customer attributes to orders | A merged query | Merge queries | Join kind is justified; row count unchanged for a many-to-one merge | |
| PB-004 | Unpivot and split | I | SalesDrive targets | Months are columns; names hold two values | A tidy table | Unpivot, split column, custom column | One row per rep per month | |
| PB-005 | Keep the load light | I | ShopNova | Reduce the data loaded | Removed columns and a parameter for a date range | Parameters, folding | A note on whether the step folds to the source | |
| PB-006 | Relationships | B | ShopNova | Connect orders, items, products, customers | A diagram with one-to-many relationships | Relationships, cardinality | No unintended many-to-many; filter direction justified | |
| PB-007 | Make it a star | B | A flat sales file | Split one wide table into facts and dimensions | A star schema | Dimensional modelling | One fact table; dimensions have unique keys | |
| PB-008 | A date table | I | ShopNova | Create a proper calendar | A marked date table | `CALENDAR`, date table | Continuous dates; all date columns relate to it | |
| PB-009 | Ambiguous relationships | I · Debug | MoveFast | A report double-counts because of two active paths | A fixed model and the cause | Active versus inactive relationships | Totals match the source; the model has one active path | |
| PB-010 | Make the model friendly | I | ShopNova | Hide keys, set formats, sort months correctly | A tidy field list | Model hygiene | Months sort chronologically; keys hidden | |
| PB-011 | First measures | B | ShopNova | Revenue, orders and customers | Three measures | `SUM`, `COUNTROWS`, `DISTINCTCOUNT` | Values match SQL results | |
| PB-012 | Safe ratios | B | ShopNova | Average order value and margin percent | Two measures | `DIVIDE` | No errors on empty selections | |
| PB-013 | CALCULATE with a filter | I | ShopNova | Revenue for one category | A measure and a card | `CALCULATE` | Responds to slicers as expected | |
| PB-014 | Row context versus filter context | I | ShopNova | When to use a calculated column and when a measure | A worked comparison | Contexts | Explains why a column total is wrong for a ratio | |
| PB-015 | Percent of total | I | ShopNova | Each category's share | A measure | `ALL`, `REMOVEFILTERS` | Shares sum to 100 percent at the total level | |
| PB-016 | The total is wrong | A · Debug | ShopNova | A measure's grand total does not equal the sum of rows | A corrected measure | Iterators (`SUMX`), `RELATED` | Total equals the sum of rows | |
| PB-017 | Year to date | I | ShopNova | YTD revenue | A measure | `TOTALYTD`/`DATESYTD` | Resets each year | |
| PB-018 | Year over year | I | ShopNova | Compare with the same period last year | A measure and growth percent | `SAMEPERIODLASTYEAR` | First year shows blank growth | |
| PB-019 | Rolling three months | I | ShopNova | A smooth trend | A measure | `DATESINPERIOD` | Matches a hand-computed rolling sum for one month | |
| PB-020 | Time-intelligence pitfalls | A · Debug | ShopNova | A partial month makes growth look like a crash | A fix and an explanation | Incomplete periods, missing dates | Partial periods are excluded or labelled | |
| PB-021 | Choose the right visual | B | CityCare | Five questions, five charts | Five visuals and one sentence each | Visual selection | Each chart suits the question; no pie with many slices | |
| PB-022 | Slicers and sync | I | CityCare | One slicer controls several pages | Synced slicers | Slicers, sync | Selections persist across pages | |
| PB-023 | Drill-down, tooltips, bookmarks | I | CityCare | Let a manager explore | A hierarchy, a tooltip page, two bookmarks | Interactivity | Drill works; bookmarks restore the view | |
| PB-024 | Drill-through to a detail page | I | CityCare | From a department to its appointments | A drill-through page | Drill-through | Context passes correctly; a back button exists | |
| PB-025 | Highlight and accessibility | I | CityCare | Conditional formatting, KPI cards and accessible design | A formatted page | Conditional formatting, accessibility | Contrast passes; alt text added; colour is not the only signal | |
| PB-026 | Static row-level security | I | SalesDrive | Regional managers see only their region | Two roles | RLS roles | "View as" shows only the allowed region | |
| PB-027 | Dynamic row-level security | A | SalesDrive | One role for everyone, driven by a security table | A dynamic role | `USERPRINCIPALNAME`, security table | Tested as three users; no rows leak | |
| PB-028 | Publish and refresh | I | CityCare | Publish a report and plan a refresh | A published report and refresh settings | Service basics | Needs a workspace; states what a free account can and cannot do | |
| PB-029 | Make it fast | A | MoveFast | A page takes ten seconds to load | A faster report and a before/after timing | Performance Analyzer, cardinality | The slowest visual is identified and improved | |
| PB-030 | Five-minute executive walkthrough | A · Interview | CityCare | Present the dashboard and defend the metrics | A spoken script and a one-page story | Storytelling | Each number is traced to a definition; ends with a recommendation | |
