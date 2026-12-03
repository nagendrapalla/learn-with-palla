# Statistics problems (ST-001 to ST-030)

<p align="center">
  <strong>Learner exercise bank for the analyst curriculum.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/audience-learners-0ea5e9?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/type-exercises-16a34a?style=flat-square" />
</p>

---

Each is solved in Python or a spreadsheet on a dataset or a small given sample, then interpreted in a sentence a manager could read. Solutions: [../instructor/statistics.md](../instructor/statistics.md).
Numbers in prompts such as "a test with 95 percent sensitivity" are given in the problem. Computed answers come from the reference solution.

| ID | Title | Level | Dataset | Task and business context | Expected output | Skills | Acceptance criteria | Hint |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ST-001 | What is typical? | B | SalesDrive `deals` | Mean, median and mode of deal value; which describes a typical deal? | Three numbers and a choice with a reason | Central tendency | The choice is justified by the distribution's shape | |
| ST-002 | Which product is more volatile? | B | ShopNova | Standard deviation and coefficient of variation for two products | Two values and a conclusion | Spread | Uses the coefficient of variation because the scales differ | |
| ST-003 | Quartiles and the boxplot | B | `orders` | Read a boxplot and compute the IQR | A boxplot and the quartiles | Percentiles | Whiskers and outliers explained | |
| ST-004 | Skewed revenue | I | `orders` | Revenue is right-skewed; transform it | A before and after histogram | Skewness, log transform | Skewness statistic moves toward zero | |
| ST-005 | Averages that mislead | I | AdPulse | A channel wins overall but loses in every segment | A table and an explanation | Aggregation effects (Simpson's paradox) | Shows both the overall and the segment rates | |
| ST-006 | A return probability | B | ShopNova | Probability an order has a return; conditional on category | Two probabilities | Probability, conditioning | Values equal counts divided correctly | |
| ST-007 | A flagged transaction | I | TrustBank (rates given) | A fraud test has stated sensitivity and false-positive rate; what is the chance a flagged transaction is fraud? | One probability and a plain explanation | Bayes' rule | Uses the base rate; the answer is far from the sensitivity | |
| ST-008 | Conversions in a batch | I | AdPulse | Probability of at least k conversions among n visitors | A probability | Binomial | Matches a simulation within a stated tolerance | |
| ST-009 | Z-scores | I | `orders` | What share of orders falls within a range? Is the normal model reasonable? | A percentage and a check | Normal distribution | A Q-Q plot or histogram is used to judge normality | |
| ST-010 | Arrivals per hour | I | CityCare | Probability of more than k arrivals in an hour | A probability | Poisson | Mean arrival rate is estimated from data | |
| ST-011 | Sample versus population | B | `customers` | Draw a simple random and a stratified sample; compare means | Two sample means and the population mean | Sampling | Seeds are set; stratification variable justified | |
| ST-012 | Spot the bias | I | A survey scenario | Identify the sampling bias | A short written analysis | Bias types | Names the bias and a fix | |
| ST-013 | The central limit theorem | I | `orders` | Simulate sample means of a skewed variable | Histograms for several sample sizes | CLT | Distribution of means approaches normal as n grows | |
| ST-014 | Confidence interval for a mean | I | `orders` | Average order value with an interval | An interval and its interpretation | t interval | Wording is correct (not "95 percent chance the mean is inside") | |
| ST-015 | Confidence interval for a proportion | I | `returns` | Return rate with an interval | An interval | Proportion CI | Method stated; works for a small count | |
| ST-016 | Margin of error and sample size | I | Inline | How many survey responses for a margin of error? | A sample size | Planning | Assumptions listed | |
| ST-017 | Frame three hypotheses | B | Business claims | Write H0, H1 and the errors for three claims | A table | Hypothesis framing | Type I and II errors are named in business terms | |
| ST-018 | Wait times versus a target | I | CityCare | Is average wait above 20 minutes? | A test result and conclusion | One-sample t test | Assumptions checked; tail direction justified | |
| ST-019 | Weekday versus weekend | I | `orders` | Do order values differ? | A test, effect size, interval | Welch t test | Uses unequal variances; reports the difference with a CI | |
| ST-020 | Before and after | I | PeopleOps | Engagement before and after a change, same employees | A test and conclusion | Paired t test | Pairing is respected | |
| ST-021 | Channel and conversion | I | AdPulse | Is conversion independent of channel? | A test and table | Chi-square | Expected counts checked | |
| ST-022 | Three tests, one conclusion | I | AdPulse | Run three comparisons; what changes about your confidence? | A corrected conclusion | Multiple comparisons | Applies and explains a correction | |
| ST-023 | Spend and revenue | B | AdPulse `daily_spend` | Pearson versus Spearman correlation | Two coefficients and a plot | Correlation | Notes outliers and non-causation | |
| ST-024 | Does spend predict conversions? | I | AdPulse | Simple regression | Slope, intercept, R² and meaning | Linear regression | Interprets the slope in business units | |
| ST-025 | Is there a pay gap? | A | PeopleOps | Compare pay by gender with and without controls | Two models and a conclusion | Multiple regression | Coefficient change is explained; limits stated | |
| ST-026 | Check the model | A | PeopleOps | Residual plots and influential points | Plots and a decision | Diagnostics | Names a violated assumption or says none found | |
| ST-027 | How big should the test be? | I | AdPulse | Plan an A/B test for a conversion lift | A sample size and a runtime | Power | States baseline, minimum effect, power and significance level | |
| ST-028 | Analyse an A/B test | I | `ab_tests` | Did the treatment convert better? | Lift with an interval and a test | Two-proportion test | Reports effect size, not only a p-value | |
| ST-029 | When the test cannot be trusted | A · Scenario | `ab_tests` (planted mismatch) | One test has a sample-ratio mismatch and bot traffic | A check, a corrected analysis, a report | SRM check, data validity | Detects the mismatch; explains why the headline result is unreliable | |
| ST-030 | Explain it to a manager | A · Interview | Inline | Explain a p-value, power and an interval; answer "+2 percent but not significant" | A spoken-style written answer | Communication | No jargon without a gloss; ends with a recommendation | |
