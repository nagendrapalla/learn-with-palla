# SQL exercises (SQL-001 to SQL-075)

<p align="center">
  <strong>Learner exercise bank for the analyst curriculum.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/audience-learners-0ea5e9?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/type-exercises-16a34a?style=flat-square" />
</p>

---

PostgreSQL. Datasets: ShopNova unless named, plus TrustBank, LeadForge, CityCare, PeopleOps and AdPulse. Columns are in [../datasets.md](../datasets.md). Solutions: [../instructor/sql.md](../instructor/sql.md).
"Reconcile" means: check the result against an independent query or a known total.

| ID | Title | Level | Dataset | Task and business context | Expected output | Skills | Acceptance criteria | Hint |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SQL-001 | Customers in one state | B | ShopNova `customers` | Marketing wants a mailing list for one state | `customer_id, name, city, signup_date`, oldest signups first | SELECT, WHERE, ORDER BY | Only the requested state; ordered by `signup_date` ascending | |
| SQL-002 | Premium products | B | `products` | List products above a price in one category, 20 rows | `product_id, product_name, list_price` | WHERE, AND, LIMIT | All rows meet both conditions; at most 20 rows | |
| SQL-003 | Orders in a date range | B | `orders` | Shipped orders placed in one quarter | `order_id, order_date, order_total` | BETWEEN, status filter | Boundary dates are included; status is `shipped` | Watch case in `status` |
| SQL-004 | Distinct channels | B | `customers` | Which acquisition channels exist? | One column of distinct values | DISTINCT | No duplicates; includes any misspelt variants (note them) | |
| SQL-005 | Missing discount codes | B | `orders` | Orders without a discount code | `order_id, discount_code` | NULL handling | Both `NULL` and the text `NONE` are treated as "no code" | `IS NULL` differs from `= 'NONE'` |
| SQL-006 | Email domain filter | B | `customers` | Customers with a given email domain | `customer_id, email` | LIKE / ILIKE | Matches regardless of case | |
| SQL-007 | Statuses with IN and NOT IN | B | `orders` | Orders that are not cancelled | `order_id, status` | IN, NOT IN | Result is the same with `NOT IN` and with `<>` for non-null columns; explain a NULL trap | |
| SQL-008 | Ten most expensive products | B | `products` | Top 10 by list price | `product_name, list_price` descending | ORDER BY, LIMIT | Exactly 10 rows; ties broken by `product_id` | |
| SQL-009 | Revenue and order count | B | `orders` | Headline numbers for a weekly meeting | One row: `orders`, `revenue` | COUNT, SUM | Revenue equals the sum of `order_total` | |
| SQL-010 | Orders per month | B | `orders` | Monthly trend | `month, orders` | GROUP BY | One row per month; no gaps explained | |
| SQL-011 | Revenue by category and subcategory | B | `order_items`, `products` | Product team's revenue breakdown | `category, subcategory, revenue` | Two-column GROUP BY | Sum of rows equals total item revenue | |
| SQL-012 | Frequent buyers | I | `orders` | Customers with more than five orders | `customer_id, orders` | HAVING | Every row has `orders > 5` | |
| SQL-013 | Unique customers per month | B | `orders` | Monthly active customers | `month, customers` | COUNT(DISTINCT) | Counts differ from order counts where customers repeat | |
| SQL-014 | Delivered versus cancelled revenue | I | `orders` | Compare revenue by outcome in one row | `delivered_revenue, cancelled_revenue` | Conditional aggregation (`FILTER` or `CASE`) | Values equal two separate queries | |
| SQL-015 | Why is this total wrong? | I · Debug | `orders` | A report filters averages in `WHERE` when it needs `HAVING` | A corrected query and the cause | WHERE versus HAVING | Corrected result matches a CTE-based check | |
| SQL-016 | Weekly KPI table | I · Scenario | `orders` | Weekly orders, revenue and average order value | `week, orders, revenue, aov` | DATE_TRUNC, aggregates | `aov = revenue / orders` per row; no division error | |
| SQL-017 | Label orders by size | B | `orders` | Segment orders as Small, Medium, Large | `order_id, size` | CASE | Boundaries are inclusive as specified; every order has a label | |
| SQL-018 | Payment methods as columns | I | `orders` | One row per month, one column per payment method | `month, card, upi, ...` | CASE pivot | Row totals equal the monthly order count | |
| SQL-019 | Busiest weekday | I | `orders` | Which day of the week has the most orders? | `weekday, orders` | EXTRACT, DATE_TRUNC | Seven rows; days named, not numbered | |
| SQL-020 | Shipping delays and bad dates | I | `orders` | Days from order to ship, and flag impossible rows | `order_id, days_to_ship, is_invalid` | Date arithmetic | Rows with `ship_date < order_date` are flagged, not averaged | |
| SQL-021 | Clean status labels | B | `orders` | Report orders by clean status | `status_clean, orders` | LOWER, TRIM | No near-duplicate statuses remain | |
| SQL-022 | Customers by email domain | I | `customers` | Top email domains | `domain, customers` | SPLIT_PART, GROUP BY | Domains are lower-cased | |
| SQL-023 | Normalise discount codes | I | `orders` | Treat NULL and NONE as one value | `discount_code_clean, orders` | COALESCE, NULLIF | One "no discount" group | |
| SQL-024 | Deduplicate customers | I · Scenario | `customers` | Build a clean customer view | A view `customers_clean` keeping the earliest signup per normalised email | ROW_NUMBER or DISTINCT ON | One row per normalised email; count before and after reported | |
| SQL-025 | Orders with customer names | B | `orders`, `customers` | Order list for support | `order_id, name, order_total` | INNER JOIN | Row count equals the orders that have a customer | |
| SQL-026 | Revenue by product | B | `order_items`, `products` | Best-sellers | `product_name, revenue` | JOIN, SUM | Sum equals total item revenue | |
| SQL-027 | Monthly revenue by category | I | `orders`, `order_items`, `products` | Category managers' report | `month, category, revenue` | Three-table join | Totals reconcile to `SQL-026` | |
| SQL-028 | Customers who never ordered | I | `customers`, `orders` | Win-back list | `customer_id, name` | LEFT JOIN, NULL test | No customer in the list has an order | |
| SQL-029 | Products never ordered | I | `products`, `order_items` | Dead stock candidates | `product_id, product_name` | NOT EXISTS | Same result with a left join anti-pattern | |
| SQL-030 | Revenue doubled after a join | I · Debug | `order_items`, `returns` | Joining items to returns multiplies rows | A corrected revenue and the cause | Join fan-out | Corrected total equals the items total; explanation names the grain | Aggregate before joining |
| SQL-031 | Reps and their managers | I | LeadForge `reps` | Org list | `rep, manager` | Self join | Reps with no manager still appear | |
| SQL-032 | Orphans in both directions | I | `orders`, `order_items` | Find orders with no items and items with no order | A two-sided list with a side label | FULL JOIN | Counts reconcile to anti-joins | |
| SQL-033 | Days with zero orders | A | `orders` | Show every day, including empty ones | `day, orders` | `generate_series`, LEFT JOIN | One row per calendar day in range | |
| SQL-034 | Top category per state | A · Interview | `orders`, `products`, `customers` | Which category sells most in each state, with ties handled | `state, category, revenue` | Aggregation plus ranking | Ties listed or broken by a stated rule | |
| SQL-035 | Orders above average | I | `orders` | Orders larger than the average order | `order_id, order_total` | Scalar subquery | Every row exceeds the average | |
| SQL-036 | Orders-per-customer distribution | I | `orders` | How many customers placed 1, 2, 3+ orders? | `orders_placed, customers` | Subquery in FROM | Customer counts sum to customers with orders | |
| SQL-037 | Buyers of a category | I | `orders`, `order_items`, `products` | Customers who bought from one category | `customer_id` | IN subquery | Distinct customers only | |
| SQL-038 | Customers with a return | I | `customers`, `orders`, `returns` | Quality team follow-up | `customer_id, name` | EXISTS (correlated) | Same as a join with DISTINCT | |
| SQL-039 | Most recent order per customer | A | `orders` | Latest order date and total per customer | `customer_id, order_id, order_date` | Correlated subquery | One row per customer | |
| SQL-040 | Monthly growth, step one | I | `orders` | Prepare monthly revenue for growth analysis | A CTE `monthly` and a final select | CTE basics | Output equals an inline version | |
| SQL-041 | Net revenue by category | I | `order_items`, `returns`, `products` | Revenue less refunds | `category, gross, refunds, net` | Multiple CTEs | `net = gross − refunds`; no fan-out | |
| SQL-042 | Customer lifetime value table | A | `orders` | Per customer: orders, revenue, first and last order | `customer_id, orders, revenue, first_order, last_order` | CTE chain | Sum of revenue equals total revenue | |
| SQL-043 | Org chart depth | A | PeopleOps `employees` | Depth of each employee below the CEO, with loop protection | `employee_id, depth` | Recursive CTE | Terminates on the seeded management loop; loop members are flagged | |
| SQL-044 | Refactor nested queries | A | `orders` | A four-level nested query must become CTEs | A CTE version with identical results | Readability, refactoring | `EXCEPT` both ways returns no rows | |
| SQL-045 | Latest order per customer | I | `orders` | Same as SQL-039, with a window | `customer_id, order_id` | ROW_NUMBER | Matches SQL-039 | |
| SQL-046 | Top three products per category | I | `order_items`, `products` | Compare rank behaviours | Top 3 with RANK and with DENSE_RANK | RANK, DENSE_RANK | Ties produce different counts; explain why | |
| SQL-047 | Share of customer total | I | `orders` | Each order's share of the customer's total | `order_id, customer_id, share` | SUM OVER PARTITION | Shares per customer sum to 1 | |
| SQL-048 | Cumulative daily revenue | I | `orders` | Running total | `day, revenue, running_revenue` | SUM OVER ORDER BY | Last value equals total revenue | |
| SQL-049 | Seven-day moving average | I | `orders` | Smooth daily orders | `day, orders, ma7` | Window frames | First six days handled as specified | |
| SQL-050 | Month-over-month change | I | `orders` | Growth percentage | `month, revenue, pct_change` | LAG | First month is NULL; no division error | |
| SQL-051 | Days until next order | I | `orders` | Repeat-purchase timing | `customer_id, order_date, days_to_next` | LEAD | Last order per customer is NULL | |
| SQL-052 | Customer deciles | A | `orders` | Revenue share of the top decile | `decile, customers, revenue, share` | NTILE | Ten groups of near-equal size | |
| SQL-053 | Rows versus range frames | A · Debug | `orders` | A running total double-counts days with ties | Corrected frame and cause | Frame clause | Matches a manual cumulative sum | |
| SQL-054 | The LAST_VALUE trap | A · Debug | `orders` | `LAST_VALUE` returns the current row | A corrected query | Default window frame | Returns the true last value | |
| SQL-055 | Pareto of products | A | `order_items` | Which products make 80 percent of revenue? | `product, revenue, cumulative_share` | Window percent, cumulative | The 80 percent cut is shown; shares reach 1 | |
| SQL-056 | Remove duplicate transactions | A | TrustBank `transactions` | Duplicate `txn_id` from retries | A clean set keeping the latest | ROW_NUMBER dedupe | `txn_id` unique; count removed reported | |
| SQL-057 | Lead funnel | I | LeadForge | Leads to opportunities to won | `stage, count, conversion_from_previous` | Funnel logic | Counts decrease down the funnel | |
| SQL-058 | Channel funnel | I | AdPulse | Sessions to signup to subscribe by channel | `channel, sessions, signups, subscribers` | Joins, conditional counts | Totals reconcile to `conversions` | |
| SQL-059 | Cohort assignment | A | `orders` | First-order month per customer | `customer_id, cohort_month` | MIN, DATE_TRUNC | One row per customer | |
| SQL-060 | Cohort retention table | A · Scenario | `orders` | Customers active by months since first order | `cohort_month, month_n, customers` | Cohort SQL | Month 0 equals cohort size | |
| SQL-061 | Retention rates and the weak cohort | A · Scenario | `orders` | Convert to percentages and name the worst cohort | A rate table and one sentence | Cohort rates | Month 0 is 100 percent; the planted weak cohort is found | |
| SQL-062 | Repeat rate by channel | A | `customers`, `orders` | Which channel brings repeat buyers? | `channel, customers, repeat_rate` | Aggregation, definitions | The definition of "repeat" is stated | |
| SQL-063 | RFM scoring | A | `orders` | Recency, frequency, monetary scores | `customer_id, r, f, m, segment` | NTILE, scoring | Scores are 1 to 5; every customer scored | |
| SQL-064 | Churned customers as of a date | A | `orders` | No order in 90 days as of a parameter date | `customer_id, last_order` | Parameters, anti-patterns | Changing the date changes the list correctly | |
| SQL-065 | Sessionisation | A | AdPulse `web_sessions` | Group events into 30-minute sessions | `user_id, session_number` | LAG, gap detection | A gap over 30 minutes starts a new session | |
| SQL-066 | Weekly and monthly actives | A · Scenario | `orders` | Stickiness: weekly active over monthly active | `month, wau_avg, mau, ratio` | Distinct counts, windows | Ratio is between 0 and 1 | |
| SQL-067 | Read an execution plan | I · Interview | `orders` | Find the sequential scan on a large table | The plan node, and one sentence why | EXPLAIN | Names the node and the cost driver | |
| SQL-068 | Add an index and prove it | I · Interview | `orders` | Speed up a filter by customer | Plans and timings before and after | Indexes, EXPLAIN ANALYZE | Same result; plan changes to an index scan | |
| SQL-069 | Correlated subquery to window | A · Interview | `orders` | Rewrite a slow correlated subquery | A faster version and a plan comparison | Rewrites | Identical results; fewer scans | |
| SQL-070 | Non-sargable filter | A · Interview | `orders` | A date filter wraps the column in a function | A range filter that can use the index | Sargability | Same rows; index used | |
| SQL-071 | Reduce rows early | A · Interview | `order_items`, `orders` | Filter before joining large tables | A rewrite with a plan comparison | Join order, filtering | Identical results | |
| SQL-072 | Second highest per group | A · Interview | `order_items`, `products` | Second best product per category | `category, product` | Ranking | Ties handled by a stated rule | |
| SQL-073 | Consecutive-day streaks | A · Interview | `orders` | Longest run of consecutive days with orders per customer | `customer_id, streak_days` | Gaps and islands | Verified on a hand-made sample | |
| SQL-074 | Bought A and B but not C | A · Interview | `order_items`, `products` | Customers who bought two categories and not a third | `customer_id` | Set logic | Matches an `EXCEPT`/`INTERSECT` version | |
| SQL-075 | Running balance and overdrafts | A · Interview | TrustBank `transactions` | Running balance per account; list accounts that went negative | `account_id, first_negative_date` | Windows, sign handling | Credits and debits signed correctly; reconciles to `accounts.balance` | |
