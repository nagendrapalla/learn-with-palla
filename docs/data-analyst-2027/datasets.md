# Datasets

<p align="center">
  <strong>Part of the 2027 data analyst curriculum plan.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/plan-analyst%202027-16a34a?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/mix-80%25%20practice-0ea5e9?style=flat-square" />
</p>

---

Eight business datasets, one for each domain in the brief. Learners work on realistic data, with the problems real data has, and every
dataset hides a few **planted findings** so that an analysis has something real to discover and a result can be checked.

## How the data is made

- **Source.** All eight are **synthetic**, produced by a seeded generator (a fixed random seed per dataset, so every learner gets identical data and every
  expected output is reproducible). Synthetic data is used so that nothing contains real people or companies, so any AI tool can be used on it
  safely, and so that planted findings and data problems are exact and documented.
- **Row counts** are stated as targets. They are large enough for realistic queries and small enough for a laptop.
- **Formats.** Each dataset ships as a PostgreSQL dump, CSV files and (for ShopNova, SalesDrive, HR and CityCare) Excel workbooks with the formatting problems spreadsheets have.
- **Optional real-data supplements.** For learners who want public data as well, the course lists well-known public sets (for example a public
  online-retail transaction set, a public Brazilian e-commerce set, and Microsoft's Northwind and AdventureWorks sample databases). **Verify each
  dataset's current availability and licence before linking or redistributing it.** The graded exercises use only the synthetic sets.
- **Privacy.** The healthcare and HR sets contain no real person. Ages are bands, names are generated, and no field resembles a real identifier.

**Planted data problems** are listed per dataset. They are the same kinds of problems analysts meet: duplicates, mixed formats, wrong types, missing
values, impossible values, orphan keys, inconsistent labels, units and time zones. A data-cleaning log is a required deliverable whenever a dataset is used.

---

## D1. ShopNova (retail and e-commerce)
**Business context.** An online shop selling home and lifestyle products across several states, three years of trading. Questions: what drives revenue, who are the best customers, how well do customers come back, what is returned, and which channels are worth their cost.
**Used in:** Modules 01, 02, 03, 04, 12 and the cohort-retention project.

| Table | Rows (target) | Columns |
| --- | ---: | --- |
| `customers` | 20,000 | `customer_id` (key), `name`, `email`, `city`, `state`, `signup_date`, `acquisition_channel` (organic, paid search, social, email, referral), `segment` (consumer, small business) |
| `products` | 1,200 | `product_id` (key), `product_name`, `category`, `subcategory`, `brand`, `unit_cost`, `list_price` |
| `orders` | 120,000 | `order_id` (key), `customer_id`, `order_date`, `ship_date`, `status` (placed, shipped, delivered, cancelled), `payment_method`, `shipping_city`, `discount_code`, `order_total` |
| `order_items` | 300,000 | `order_item_id` (key), `order_id`, `product_id`, `quantity`, `unit_price`, `discount_pct` |
| `returns` | 12,000 | `return_id` (key), `order_item_id`, `return_date`, `reason`, `refund_amount` |

**Built-in data problems:** duplicate customers (same email, different case or spacing); `ship_date` earlier than `order_date`; status values in mixed case; `discount_code` null in
some rows and the text `NONE` in others; a few negative quantities; orphan `order_items` with no matching order; prices stored as text with currency symbols in the CSV extract; returns that arrive months after the order.
**Planted findings:** one acquisition channel brings the most customers but the weakest repeat rate; a cohort that signed up in one month retains far worse than its neighbours; one category has a high revenue share and a high return rate; a discount code is overused by a small group of customers; revenue is seasonal with a clear peak.
**Expected analytical outcomes:** a KPI tree; a top-customers and top-products analysis; a monthly cohort retention table that exposes the weak cohort; a returns analysis by category and reason; a channel comparison of customers, revenue and repeat rate; a cleaned dataset with a cleaning log.

## D2. TrustBank (banking and finance)
**Business context.** A retail bank with branches in several regions. Questions: account and transaction behaviour, flagged transactions, loan performance and customer value.
**Used in:** Modules 01, 03, 04, 10, 13.

| Table | Rows (target) | Columns |
| --- | ---: | --- |
| `branches` | 60 | `branch_id` (key), `city`, `region` |
| `customers` | 15,000 | `customer_id` (key), `name`, `birth_year`, `city`, `segment` (mass, affluent, business), `kyc_status`, `joined_date` |
| `accounts` | 22,000 | `account_id` (key), `customer_id`, `account_type` (savings, current, deposit), `opened_date`, `branch_id`, `status`, `balance` |
| `transactions` | 600,000 | `txn_id` (key), `account_id`, `txn_date`, `txn_type` (debit, credit), `amount`, `channel` (card, transfer, cash, online), `merchant_category`, `is_flagged` |
| `loans` | 6,000 | `loan_id` (key), `customer_id`, `product`, `principal`, `interest_rate`, `start_date`, `term_months`, `status`, `days_past_due` |

**Built-in data problems:** `amount` stored as text with thousands separators in the CSV; duplicate `txn_id` from retried writes; mixed sign conventions for debits; transactions on closed accounts; a time-zone shift on one channel; missing `merchant_category` for cash.
**Planted findings:** a small share of accounts produces most flagged transactions; one region has a markedly higher delinquency rate; the busiest weekday for card spend is not the one most people guess; one loan product has the worst past-due rate.
**Expected analytical outcomes:** a transaction summary by channel and month; a delinquency report by product and region; a flagged-transaction analysis; a customer value segmentation; a reconciliation of balances to transactions.

## D3. LeadForge (customer relationship management)
**Business context.** A B2B software company with a sales team. Questions: lead sources, conversion, pipeline health, rep activity and win rates.
**Used in:** Modules 01, 03, 06, 10, 11.

| Table | Rows (target) | Columns |
| --- | ---: | --- |
| `reps` | 80 | `rep_id` (key), `name`, `team`, `hire_date`, `manager_id` |
| `leads` | 40,000 | `lead_id` (key), `created_date`, `source`, `owner_rep_id`, `status`, `country`, `company_size`, `converted_account_id` |
| `accounts` | 9,000 | `account_id` (key), `account_name`, `industry`, `region`, `created_date` |
| `opportunities` | 14,000 | `opp_id` (key), `account_id`, `owner_rep_id`, `stage`, `amount`, `created_date`, `close_date`, `is_won` |
| `activities` | 150,000 | `activity_id` (key), `opp_id`, `lead_id`, `activity_type` (call, email, meeting, demo), `activity_date`, `rep_id`, `outcome` |

**Built-in data problems:** duplicate accounts with name variants ("Acme Inc", "ACME, Inc."); stage values with typos; `close_date` before `created_date`; null `amount`; test records; leads owned by reps who left.
**Planted findings:** one lead source converts well and is under-invested; deals stall in one stage; a team has high activity but a low win rate; a seasonal dip in new leads.
**Expected analytical outcomes:** a funnel with stage conversion; a win-rate analysis by source, team and company size; a stalled-deal list; a rep activity versus outcome comparison.

## D4. CityCare (healthcare operations)
**Business context.** A multi-department outpatient clinic network. Questions: waiting times, no-shows, doctor utilisation and billing. **No real patient data.**
**Used in:** Modules 01, 03, 06, 11.

| Table | Rows (target) | Columns |
| --- | ---: | --- |
| `departments` | 12 | `department_id` (key), `name`, `floor` |
| `doctors` | 150 | `doctor_id` (key), `name`, `department_id`, `specialty`, `joined_date` |
| `patients` | 25,000 | `patient_id` (key), `age_band`, `gender`, `postal_zone`, `insurance_type`, `registered_date` |
| `appointments` | 180,000 | `appointment_id` (key), `patient_id`, `doctor_id`, `department_id`, `scheduled_at`, `checkin_at`, `start_at`, `end_at`, `status` (completed, no-show, cancelled), `appointment_type` |
| `billing` | 150,000 | `bill_id` (key), `appointment_id`, `billed_amount`, `insurance_paid`, `patient_paid`, `status` |

**Built-in data problems:** missing `checkin_at`; overlapping appointments for one doctor; no-show coded as several different strings; negative waiting times caused by a time-zone offset on one clinic; outlier durations; duplicate bills.
**Planted findings:** waiting time is much longer on one weekday and in one department; no-show rate is highest for one appointment type and one time slot; one insurance type has a high unpaid balance.
**Expected analytical outcomes:** a wait-time and utilisation dashboard; a no-show analysis; a billing and collections summary; a data-quality scorecard.

## D5. PeopleOps (human resources)
**Business context.** A 3,000-person company with several departments and locations. Questions: headcount, attrition, pay equity, performance and engagement. **No real employees.**
**Used in:** Modules 01, 02, 04, 05, 11.

| Table | Rows (target) | Columns |
| --- | ---: | --- |
| `departments` | 14 | `department_id` (key), `department_name`, `cost_centre` |
| `employees` | 3,400 | `employee_id` (key), `name`, `gender`, `birth_year`, `hire_date`, `termination_date`, `department_id`, `job_title`, `manager_id`, `location`, `employment_type` |
| `salaries` | 9,000 | `employee_id`, `effective_date`, `base_salary`, `currency` |
| `performance` | 8,000 | `employee_id`, `review_year`, `rating` (1 to 5), `promotion_flag` |
| `engagement_survey` | 6,000 | `employee_id`, `survey_date`, `score` (0 to 100) |

**Built-in data problems:** mixed date formats in the CSV; salary stored as monthly for some rows and annual for others; job title variants; terminated staff without a `termination_date`; rehired employees duplicated; a management loop; currency mixed in one location.
**Planted findings:** attrition is concentrated in one department and a tenure band; an unexplained pay gap in one job family that shrinks once experience is controlled for; engagement drops before attrition.
**Expected analytical outcomes:** a headcount and attrition report; a pay analysis with a test; an engagement-versus-attrition relationship; a cleaned dataset and cleaning log.

## D6. MoveFast (supply chain and logistics)
**Business context.** A distributor with several warehouses and suppliers. Questions: on-time delivery, stock-outs, supplier reliability and shipping cost.
**Used in:** Modules 01, 03, 06, 07.

| Table | Rows (target) | Columns |
| --- | ---: | --- |
| `warehouses` | 12 | `warehouse_id` (key), `city`, `region`, `capacity` |
| `suppliers` | 120 | `supplier_id` (key), `supplier_name`, `country`, `lead_time_days`, `rating` |
| `skus` | 2,500 | `sku_id` (key), `sku_name`, `category`, `supplier_id`, `unit_cost` |
| `inventory` | 400,000 | `snapshot_date`, `warehouse_id`, `sku_id`, `on_hand`, `reorder_point` |
| `purchase_orders` | 60,000 | `po_id` (key), `supplier_id`, `sku_id`, `order_date`, `promised_date`, `received_date`, `qty_ordered`, `qty_received` |
| `shipments` | 90,000 | `shipment_id` (key), `origin_warehouse_id`, `destination_city`, `ship_date`, `delivery_date`, `carrier`, `status`, `weight_kg`, `cost` |

**Built-in data problems:** partial deliveries; weights in pounds for one carrier; negative `on_hand`; `delivered` shipments without a `delivery_date`; duplicate `shipment_id`; carrier name variants.
**Planted findings:** a few suppliers cause most late deliveries; one warehouse has frequent stock-outs; shipping cost per kilogram is far higher for one carrier on one lane.
**Expected analytical outcomes:** an on-time-in-full report; a supplier scorecard; a stock-out analysis; a carrier cost comparison; a small ELT model for the warehouse (Module 07).

## D7. AdPulse (marketing analytics)
**Business context.** A subscription app running paid and organic marketing. Questions: channel performance, funnel, campaign return, and A/B tests.
**Used in:** Modules 01, 03, 04, 05, 06.

| Table | Rows (target) | Columns |
| --- | ---: | --- |
| `channels` | 8 | `channel_id` (key), `channel_name`, `channel_type` |
| `campaigns` | 300 | `campaign_id` (key), `channel_id`, `campaign_name`, `objective`, `start_date`, `end_date`, `budget` |
| `daily_spend` | 60,000 | `date`, `campaign_id`, `impressions`, `clicks`, `spend`, `currency` |
| `web_sessions` | 500,000 | `session_id` (key), `user_id`, `session_start`, `source`, `medium`, `campaign_id`, `landing_page`, `device`, `country` |
| `conversions` | 30,000 | `conversion_id` (key), `session_id`, `user_id`, `conversion_time`, `conversion_type` (signup, subscribe), `revenue` |
| `ab_tests` | 120,000 | `test_id`, `user_id`, `variant` (control, treatment), `assigned_at`, `converted`, `revenue` |

**Built-in data problems:** UTM values in mixed case; sessions with no campaign (direct); a burst of bot traffic; duplicate conversions; two currencies; time-zone differences; one A/B test with a **sample-ratio mismatch** (traffic not split as designed).
**Planted findings:** one channel has the lowest cost per click and the worst conversion; a test shows an apparent win that disappears once the bot traffic and the mismatch are handled; one campaign pays back quickly and is under-funded.
**Expected analytical outcomes:** a channel scorecard (spend, clicks, conversions, cost per acquisition); a funnel; a correct A/B test report that flags the mismatch; a recommendation on budget.

## D8. SalesDrive (sales performance)
**Business context.** A regional sales organisation with reps, territories and quarterly quotas. Questions: attainment against quota, pipeline, discounting and product mix. Also supplied as **Excel workbooks** with the problems spreadsheets have.
**Used in:** Modules 01, 02, 03, 06.

| Table | Rows (target) | Columns |
| --- | ---: | --- |
| `reps` | 60 | `rep_id` (key), `name`, `region`, `hire_date`, `manager_id` |
| `territories` | 25 | `territory_id` (key), `region`, `country` |
| `quotas` | 480 | `rep_id`, `quarter`, `quota_amount` |
| `deals` | 25,000 | `deal_id` (key), `rep_id`, `territory_id`, `customer_name`, `product_line`, `deal_value`, `created_date`, `closed_date`, `status`, `discount_pct` |

**Built-in data problems:** customer name variants; `closed_date` before `created_date`; values stored as text; in the workbook, merged header cells, blank rows, a totals row inside the data and dates stored as text.
**Planted findings:** attainment is uneven by region; heavy discounting correlates with lower margin and does not raise win rate; one product line is carrying the quarter.
**Expected analytical outcomes:** a quota-attainment report; a discount-versus-outcome analysis; a product-mix summary; a one-page sales dashboard.

---

## 🏁 Expected outcomes for every project
Each project states, in its brief: the business question, the dataset and tables, the planted findings a good analysis should surface (not shown to learners
before the review), a list of required checks (for example "totals reconcile to the source"), and the deliverables (a notebook, a query file, a workbook or dashboard,
a one-page summary for a non-technical reader, and a cleaning log). **Numbers in expected outputs come from running the reference solution on the generated data. None are
written here, because the data does not exist until the generator is built.**
