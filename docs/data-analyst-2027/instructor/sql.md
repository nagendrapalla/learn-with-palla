# Instructor only: SQL solutions (SQL-001 to SQL-075)

<p align="center">
  <strong>Instructor solutions — never publish on the learner site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/audience-instructor-dc2626?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/solutions-private-64748b?style=flat-square" />
</p>

---

**Not for learners. Do not publish on the learner site.** PostgreSQL reference approaches. Each is run against the generated database before release and its output stored. Abbreviations: `oi` = `order_items`, `p` = `products`. Where an exercise says "state the rule", the rule is part of the answer.

**SQL-001.** `SELECT customer_id,name,city,signup_date FROM customers WHERE state=$1 ORDER BY signup_date;`
**SQL-002.** `SELECT product_id,product_name,list_price FROM products WHERE category=$1 AND list_price>$2 LIMIT 20;` Add `ORDER BY` for a stable result.
**SQL-003.** `WHERE order_date BETWEEN $1 AND $2 AND lower(status)='shipped'`. Note `BETWEEN` is inclusive; for timestamps use `>= start AND < end+1`.
**SQL-004.** `SELECT DISTINCT acquisition_channel FROM customers ORDER BY 1;` Expect variant spellings to be visible, which motivates cleaning.
**SQL-005.** `WHERE discount_code IS NULL OR upper(discount_code)='NONE'`. `= NULL` never matches.
**SQL-006.** `WHERE email ILIKE '%@example.com'`. Case differences are a data problem as well as a query problem.
**SQL-007.** `WHERE status NOT IN ('cancelled')` and `status <> 'cancelled'` give the same rows when `status` is never NULL. `NOT IN (subquery)` returns no rows if the subquery contains NULL; prefer `NOT EXISTS`.
**SQL-008.** `ORDER BY list_price DESC, product_id LIMIT 10`.
**SQL-009.** `SELECT count(*) AS orders, sum(order_total) AS revenue FROM orders;` Reconcile `revenue` to `sum(quantity*unit_price*(1-discount_pct))` over items and explain any gap (shipping, tax, discounts).
**SQL-010.** `SELECT date_trunc('month',order_date) AS month, count(*) FROM orders GROUP BY 1 ORDER BY 1;`
**SQL-011.** `SELECT p.category,p.subcategory,sum(oi.quantity*oi.unit_price) AS revenue FROM oi JOIN products p USING(product_id) GROUP BY 1,2;`
**SQL-012.** `GROUP BY customer_id HAVING count(*)>5`. `WHERE` filters rows, `HAVING` filters groups.
**SQL-013.** `count(DISTINCT customer_id)` per month. A customer ordering twice in a month counts once.
**SQL-014.** `sum(order_total) FILTER (WHERE status='delivered') AS delivered_revenue, sum(order_total) FILTER (WHERE status='cancelled') AS cancelled_revenue`.
**SQL-015.** Cause: an aggregate in `WHERE` is invalid, or a row filter is placed in `HAVING` so it runs after grouping. Move row filters to `WHERE`, group filters to `HAVING`. Verify with a CTE that computes the group, then filters.
**SQL-016.** `date_trunc('week',order_date)`; `round(sum(order_total)/count(*),2) AS aov`. Use `nullif(count(*),0)` to avoid division errors.
**SQL-017.** `CASE WHEN order_total<50 THEN 'Small' WHEN order_total<200 THEN 'Medium' ELSE 'Large' END`. State inclusive bounds.
**SQL-018.** `count(*) FILTER (WHERE payment_method='card') AS card, ...` or `sum(CASE WHEN ... THEN 1 ELSE 0 END)`. Row totals equal the month's order count.
**SQL-019.** `to_char(order_date,'Day')` with `extract(isodow ...)` for ordering; group and sort by `isodow`.
**SQL-020.** `ship_date-order_date AS days_to_ship, (ship_date<order_date) AS is_invalid`; average only `WHERE NOT is_invalid`.
**SQL-021.** `lower(trim(status)) AS status_clean`, then group.
**SQL-022.** `lower(split_part(email,'@',2)) AS domain`, group and count.
**SQL-023.** `coalesce(nullif(upper(discount_code),'NONE'),'NO CODE')`.
**SQL-024.** `SELECT DISTINCT ON (lower(trim(email))) * FROM customers ORDER BY lower(trim(email)), signup_date;` Report counts before and after.
**SQL-025.** `orders o JOIN customers c USING(customer_id)`. Orphan orders disappear in an inner join; note the count.
**SQL-026.** Join `oi` to `products`, `sum(quantity*unit_price)` by product.
**SQL-027.** Join orders, items, products; group by `date_trunc('month',o.order_date), p.category`. Total equals SQL-026's.
**SQL-028.** `FROM customers c LEFT JOIN orders o USING(customer_id) WHERE o.order_id IS NULL`.
**SQL-029.** `WHERE NOT EXISTS (SELECT 1 FROM order_items oi WHERE oi.product_id=p.product_id)`.
**SQL-030.** Cause: joining items to returns repeats each item per return row and inflates revenue. Fix: aggregate each side to the item grain first (`SELECT order_item_id, sum(refund_amount) FROM returns GROUP BY 1`), then join. Check that the revenue equals the items total.
**SQL-031.** `reps e LEFT JOIN reps m ON e.manager_id=m.rep_id`.
**SQL-032.** `FROM orders o FULL JOIN (SELECT DISTINCT order_id FROM oi) i USING(order_id)` with a side label: `CASE WHEN o.order_id IS NULL THEN 'item without order' WHEN i.order_id IS NULL THEN 'order without items' END`, filtered to non-null labels.
**SQL-033.** `FROM generate_series(min_day,max_day,'1 day') d LEFT JOIN (SELECT order_date::date day, count(*) n FROM orders GROUP BY 1) o ON o.day=d::date`, `coalesce(n,0)`.
**SQL-034.** Aggregate revenue by state and category, `rank() OVER (PARTITION BY state ORDER BY revenue DESC)`, keep rank 1 (shows ties). State the tie rule.
**SQL-035.** `WHERE order_total>(SELECT avg(order_total) FROM orders)`.
**SQL-036.** `SELECT n AS orders_placed,count(*) FROM (SELECT customer_id,count(*) n FROM orders GROUP BY 1) t GROUP BY 1 ORDER BY 1;` Bucket 3+ with `least(n,3)`.
**SQL-037.** `WHERE customer_id IN (SELECT o.customer_id FROM orders o JOIN oi USING(order_id) JOIN products p USING(product_id) WHERE p.category=$1)`.
**SQL-038.** `WHERE EXISTS (SELECT 1 FROM orders o JOIN order_items i USING(order_id) JOIN returns r USING(order_item_id) WHERE o.customer_id=c.customer_id)`.
**SQL-039.** `(SELECT order_id FROM orders o2 WHERE o2.customer_id=c.customer_id ORDER BY order_date DESC, order_id DESC LIMIT 1)` in a lateral or correlated subquery.
**SQL-040.** `WITH monthly AS (SELECT date_trunc('month',order_date) m, sum(order_total) revenue FROM orders GROUP BY 1) SELECT * FROM monthly;`
**SQL-041.** CTEs `gross`, `refunds` (each at the category grain), then `LEFT JOIN` and `gross-coalesce(refunds,0)`.
**SQL-042.** CTE per customer: `count(*)`, `sum(order_total)`, `min/max(order_date)`; final select. Total revenue must equal SQL-009.
**SQL-043.** `WITH RECURSIVE t(employee_id,manager_id,depth,path) AS (SELECT employee_id,manager_id,0,ARRAY[employee_id] FROM employees WHERE manager_id IS NULL UNION ALL SELECT e.employee_id,e.manager_id,t.depth+1,t.path||e.employee_id FROM employees e JOIN t ON e.manager_id=t.employee_id WHERE NOT e.employee_id=ANY(t.path)) SELECT ...` Loop members never reach the root; list them with an anti-join.
**SQL-044.** Rewrite each inner query as a named CTE, same logic. Prove equality with `(old EXCEPT new) UNION ALL (new EXCEPT old)` returning no rows.
**SQL-045.** `row_number() OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC) = 1` in a subquery.
**SQL-046.** `rank()` leaves gaps after ties; `dense_rank()` does not. Show both for a category with tied revenue.
**SQL-047.** `order_total / sum(order_total) OVER (PARTITION BY customer_id)`.
**SQL-048.** `sum(revenue) OVER (ORDER BY day)` on a daily CTE. The last value equals total revenue.
**SQL-049.** `avg(orders) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)`. First six days average fewer rows; state the rule or return NULL for them.
**SQL-050.** `(revenue-lag(revenue) OVER (ORDER BY month))/nullif(lag(revenue) OVER (ORDER BY month),0)`.
**SQL-051.** `lead(order_date) OVER (PARTITION BY customer_id ORDER BY order_date)-order_date`.
**SQL-052.** `ntile(10) OVER (ORDER BY revenue DESC)`, then group by decile, `sum(revenue)/sum(sum(revenue)) OVER ()`.
**SQL-053.** With `RANGE` (default) peers with equal `ORDER BY` values are summed together; use `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` with a unique tiebreaker.
**SQL-054.** The default frame ends at the current row, so `last_value` returns the current row. Add `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`.
**SQL-055.** `sum(revenue) OVER (ORDER BY revenue DESC)/sum(revenue) OVER ()` as the cumulative share; mark the first row where it reaches 0.8.
**SQL-056.** `row_number() OVER (PARTITION BY txn_id ORDER BY ingested_at DESC)=1`. Report how many rows were removed.
**SQL-057.** Counts per stage from `opportunities`, with `count/lag(count) OVER (ORDER BY stage_order)`. A stage-order table avoids sorting names alphabetically.
**SQL-058.** Join sessions to conversions by `session_id`, `count(*) FILTER (WHERE conversion_type='signup')`, etc., grouped by channel. Totals reconcile to `conversions`.
**SQL-059.** `SELECT customer_id, date_trunc('month',min(order_date)) AS cohort_month FROM orders GROUP BY 1;`
**SQL-060.** Join cohort to activity months, `month_n = (extract(year from age(m,c))*12 + extract(month from age(m,c)))::int`, count distinct customers per `cohort_month, month_n`. Month 0 equals cohort size.
**SQL-061.** Divide by the month-0 size: `customers::numeric/first_value(customers) OVER (PARTITION BY cohort_month ORDER BY month_n)`. The planted weak cohort has markedly lower values at the same `month_n`.
**SQL-062.** Define repeat as 2 or more orders; `avg((orders>=2)::int)` by channel. State the definition.
**SQL-063.** Recency (days since last order), frequency (count), monetary (sum); `ntile(5)` on each, with recency scored in reverse. Combine into a segment label.
**SQL-064.** Parameterise the as-of date; churned = last order before `as_of - 90 days`. Test with two dates.
**SQL-065.** `lag(event_time) OVER (PARTITION BY user_id ORDER BY event_time)`, flag `gap>interval '30 minutes'`, then `sum(flag) OVER (PARTITION BY user_id ORDER BY event_time)` as the session number.
**SQL-066.** Distinct active customers per week (`date_trunc('week',...)`) averaged over the month, divided by distinct customers in the month. The ratio is between 0 and 1.
**SQL-067.** `EXPLAIN SELECT ... WHERE customer_id=$1;` A `Seq Scan on orders` shows a full read; explain the row estimate and cost.
**SQL-068.** `CREATE INDEX ON orders(customer_id);` then `EXPLAIN (ANALYZE)` before and after. Result unchanged; plan becomes an index scan; record timings.
**SQL-069.** Replace `WHERE x=(SELECT max(...) FROM t WHERE t.k=outer.k)` with a window or `DISTINCT ON`. Compare plans and timings; results identical.
**SQL-070.** `WHERE date_trunc('month',order_date)=$1` cannot use an index on `order_date`; rewrite as `order_date >= $1 AND order_date < $1 + interval '1 month'`.
**SQL-071.** Filter and aggregate the large table in a subquery or CTE before joining. Check equal results; compare `EXPLAIN ANALYZE`. (The planner may already do this: say so if the plans match.)
**SQL-072.** `dense_rank() OVER (PARTITION BY category ORDER BY revenue DESC)=2`. State the tie rule (`dense_rank` returns every tied product at rank 2).
**SQL-073.** Gaps and islands: `order_day - row_number() OVER (PARTITION BY customer_id ORDER BY order_day)` is constant within a streak of consecutive days; group by it and take `count(*)`. Verify on a small hand-made sample.
**SQL-074.** Customers with category A `INTERSECT` category B, `EXCEPT` category C. Cross-check with `GROUP BY ... HAVING` and `bool_or`.
**SQL-075.** `sum(signed_amount) OVER (PARTITION BY account_id ORDER BY txn_date, txn_id)` where `signed_amount` is `CASE WHEN txn_type='credit' THEN amount ELSE -amount END`. Take the first date where the running balance is below zero. Reconcile the final balance to `accounts.balance`; explain differences (opening balance).
