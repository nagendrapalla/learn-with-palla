# Instructor only: statistics solutions (ST-001 to ST-030)

<p align="center">
  <strong>Instructor solutions — never publish on the learner site.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/audience-instructor-dc2626?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/solutions-private-64748b?style=flat-square" />
</p>

---

**Not for learners. Do not publish on the learner site.** Method, tool call and what a correct interpretation sounds like. Numeric answers come from running these on the generated data. Python: `numpy`, `scipy.stats`, `statsmodels`.

**ST-001.** `mean, median, mode`. For right-skewed deal values the median is the typical deal; the mean is pulled up by large deals. Show both and say which to report.
**ST-002.** Standard deviation depends on scale, so use `cv = std/mean`. Compare CVs, not standard deviations.
**ST-003.** `Q1, Q3, IQR = Q3-Q1`; whiskers reach the furthest point within 1.5 × IQR; points beyond are outliers.
**ST-004.** `np.log1p(x)`; compare `scipy.stats.skew` before and after. The transformed distribution is closer to symmetric. Report on the original scale when presenting.
**ST-005.** Compute the overall rate and the rate per segment. The paradox arises when segment mix differs between channels. Show both tables; recommend the segment view for decisions.
**ST-006.** `P(return) = returned / orders`; conditional: `P(return | category)` by group-by. Compare with the overall rate.
**ST-007.** Bayes: `P(fraud|flag) = sens × prevalence / (sens × prevalence + fpr × (1 − prevalence))`. With a low prevalence the result is small even for a good test. Explain with natural frequencies (out of 10,000 transactions).
**ST-008.** `1 - binom.cdf(k-1, n, p)`. Check with a simulation of 100,000 draws.
**ST-009.** `z = (x-mu)/sigma`; `norm.cdf(b)-norm.cdf(a)`. Compare with the observed share; if order values are skewed, say the normal model is a poor fit and show a Q-Q plot.
**ST-010.** Estimate `lambda` from the mean arrivals per hour; `1 - poisson.cdf(k, lam)`. Check that variance is near the mean (a sign Poisson fits).
**ST-011.** `df.sample(n, random_state=1)` and a stratified sample with `groupby(...).sample(frac=...)`. Both sample means are near the population mean; the stratified one varies less.
**ST-012.** Name it: self-selection, survivorship, non-response, convenience sampling. Fix: random sample, follow-up of non-responders, weighting.
**ST-013.** Draw 2,000 samples of size 5, 30 and 200; plot histograms of the means. They tighten and become bell-shaped as n grows.
**ST-014.** `stats.t.interval(0.95, df=n-1, loc=mean, scale=sem)`. Correct reading: "if we repeated this sampling, 95 percent of such intervals would contain the true mean." Not "95 percent chance the mean is in this interval".
**ST-015.** Wilson interval: `statsmodels.stats.proportion.proportion_confint(k, n, method="wilson")`. Works for small counts.
**ST-016.** `n = (z * sigma / E)**2` for a mean; `n = z**2 * p(1-p) / E**2` for a proportion (use p = 0.5 when unknown). List assumptions.
**ST-017.** For each claim: H0 (no effect), H1, alpha. Type I = acting on an effect that is not there (for example, launching a useless feature). Type II = missing a real effect.
**ST-018.** `stats.ttest_1samp(waits, 20, alternative="greater")`. Check approximate normality or a large n; state why one-tailed.
**ST-019.** `stats.ttest_ind(a, b, equal_var=False)` (Welch). Report mean difference with an interval and Cohen's d, not only the p-value.
**ST-020.** `stats.ttest_rel(before, after)`; the pairing removes between-person variance.
**ST-021.** `chi2, p, dof, exp = stats.chi2_contingency(table)`; check all expected counts are at least about 5.
**ST-022.** Three tests at 0.05 give a higher chance of at least one false positive (about 14 percent). Apply Bonferroni (alpha/3) or Holm; the conclusion may weaken.
**ST-023.** `pearsonr` for linear association; `spearmanr` for monotonic or outlier-prone data. Plot first. Correlation is not causation; name a confounder (season).
**ST-024.** `statsmodels.OLS`; slope = extra conversions per extra unit of spend; R² = share of variance explained. Do not extrapolate.
**ST-025.** `OLS("log_salary ~ gender + experience + job_level + department")`. The gender coefficient shrinks when controls are added; say what remains and what the model cannot show.
**ST-026.** Plot residuals against fitted values (patterns suggest non-linearity), a Q-Q plot, and Cook's distance for influential points. Decide: transform, drop with justification, or accept.
**ST-027.** `statsmodels.stats.power.NormalIndPower().solve_power(effect_size, alpha=0.05, power=0.8)`, using `proportion_effectsize(p1, p2)`. State baseline rate, minimum detectable lift, and the runtime given traffic.
**ST-028.** `proportions_ztest([x1,x2],[n1,n2])`; lift with a confidence interval from `confint_proportions_2indep`. Report the lift and the interval, then the decision rule.
**ST-029.** SRM: `chi2_contingency` or `chisquare` of observed arm counts against the intended split; a tiny p-value means the assignment was broken. Remove bots by a stated rule, re-run, and report that the result is not trustworthy until the mismatch is explained.
**ST-030.** Plain language: a p-value is how surprising the data would be if there were no effect, not the chance the result is wrong. Power is the chance to detect a real effect of a given size. "+2 percent but not significant": the interval includes zero and meaningful gains, so the test was too small to decide; run longer or accept uncertainty, and say the cost of each.
